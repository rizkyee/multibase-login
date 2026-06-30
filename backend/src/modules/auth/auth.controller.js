import prisma from '../../core/config/database.js';
import { hashPassword, comparePassword } from '../../core/utils/hash.js';
import { generateAccessToken, generateRefreshToken, verifyRefreshToken } from '../../core/utils/jwt.js';
import { logAction } from '../../core/utils/audit.js';

/**
 * Register a new user.
 */
export const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required.' });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    // Hash password
    const hashedPassword = await hashPassword(password);

    // Set role. Default to 'user'. Allow admin or journalist roles if explicitly requested.
    const userRole = role === 'admin' ? 'admin' : (role === 'journalist' ? 'journalist' : 'user');

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: userRole,
      },
    });

    // Write audit log
    await logAction('REGISTER', `User registered: ${user.email} with role: ${user.role}`, user.id, req);

    // Don't return password in response
    const { password: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      message: 'User registered successfully.',
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Register error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Login user and issue tokens.
 */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required.' });
    }

    // Find user
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Compare password
    const isPasswordValid = await comparePassword(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: 'Invalid credentials.' });
    }

    // Check account status
    if (user.status !== 'active') {
      if (user.status === 'pending') {
        return res.status(403).json({ message: 'Akun Anda sedang menunggu persetujuan administrator.' });
      }
      return res.status(403).json({ message: 'Akun Anda telah ditangguhkan.' });
    }

    // Generate tokens
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user);

    // Save refresh token to database
    const expiredAt = new Date();
    expiredAt.setDate(expiredAt.getDate() + 7); // 7 days expiration

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshToken,
        expiredAt,
      },
    });

    // Write audit log
    await logAction('LOGIN', `User logged in: ${user.email}`, user.id, req);

    // Also set refresh token in cookie (optional but secure)
    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      message: 'Login successful.',
      accessToken,
      refreshToken, // Also return in body for easy frontend usage if needed
      user: userWithoutPassword,
    });
  } catch (error) {
    console.error('Login error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Refresh access token using refresh token.
 */
export const refresh = async (req, res) => {
  try {
    // Check both cookie and body/headers
    const refreshToken = req.cookies?.refreshToken || req.body?.refreshToken;

    if (!refreshToken) {
      return res.status(401).json({ message: 'Refresh token is required.' });
    }

    // Verify token structure
    const decoded = verifyRefreshToken(refreshToken);
    if (!decoded) {
      return res.status(401).json({ message: 'Invalid or expired refresh token.' });
    }

    // Verify token in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    if (!tokenRecord || tokenRecord.expiredAt < new Date()) {
      // Clean up database if token expired or is invalid
      if (tokenRecord) {
        await prisma.refreshToken.delete({ where: { id: tokenRecord.id } });
      }
      return res.status(401).json({ message: 'Refresh token expired or invalid.' });
    }

    // Generate new access token
    const accessToken = generateAccessToken(tokenRecord.user);

    return res.status(200).json({
      accessToken,
    });
  } catch (error) {
    console.error('Refresh token error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Logout user.
 */
export const logout = async (req, res) => {
  try {
    let userId = null;
    if (refreshToken) {
      const decoded = verifyRefreshToken(refreshToken);
      if (decoded) userId = decoded.id;
      
      // Remove from database
      await prisma.refreshToken.deleteMany({
        where: { token: refreshToken },
      });
    }

    // Write audit log
    await logAction('LOGOUT', `User logged out`, userId, req);

    // Clear cookie
    res.clearCookie('refreshToken');

    return res.status(200).json({ message: 'Logout successful.' });
  } catch (error) {
    console.error('Logout error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Get profile of current authenticated user.
 */
export const getProfile = async (req, res) => {
  try {
    const userId = req.user.id;

    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const { password: _, ...userWithoutPassword } = user;

    return res.status(200).json({
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Get profile error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Update profile of current user.
 */
export const updateProfile = async (req, res) => {
  try {
    const userId = req.user.id;
    const { name, email, password } = req.body;

    // Validate inputs
    const updateData = {};
    if (name) updateData.name = name;
    
    if (email) {
      // Check if email is already taken by another user
      const existingUser = await prisma.user.findFirst({
        where: {
          email,
          id: { not: userId },
        },
      });

      if (existingUser) {
        return res.status(400).json({ message: 'Email is already in use.' });
      }
      updateData.email = email;
    }

    if (password) {
      updateData.password = await hashPassword(password);
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    // Write audit log
    await logAction('UPDATE_PROFILE', `User updated profile settings: ${updatedUser.email}`, userId, req);

    const { password: _, ...userWithoutPassword } = updatedUser;

    return res.status(200).json({
      message: 'Profile updated successfully.',
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Update profile error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
