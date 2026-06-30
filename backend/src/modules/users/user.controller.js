import prisma from '../../core/config/database.js';
import { hashPassword } from '../../core/utils/hash.js';
import { logAction } from '../../core/utils/audit.js';

/**
 * Get all users (Admin only).
 */
export const getAllUsers = async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        id: 'asc',
      },
    });

    return res.status(200).json({
      data: users,
    });
  } catch (error) {
    console.error('Get all users error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Get user by ID (Admin only).
 */
export const getUserById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    const user = await prisma.user.findUnique({
      where: { id },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        status: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      return res.status(404).json({ message: 'User not found.' });
    }

    return res.status(200).json({
      data: user,
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Create user (Admin only).
 */
export const createUser = async (req, res) => {
  try {
    const { name, email, password, role, status } = req.body;

    if (!name || !email || !password || !role) {
      return res.status(400).json({ message: 'Name, email, password, and role are required.' });
    }

    if (role !== 'admin' && role !== 'journalist' && role !== 'user') {
      return res.status(400).json({ message: "Invalid role. Must be 'admin', 'journalist', or 'user'." });
    }

    // Check if email already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({ message: 'Email is already registered.' });
    }

    const hashedPassword = await hashPassword(password);

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role,
        status: status || 'active',
      },
    });

    // Write audit log
    await logAction('CREATE_USER', `Admin created user: ${user.email} with role: ${user.role}`, req.user.id, req);

    const { password: _, ...userWithoutPassword } = user;

    return res.status(201).json({
      message: 'User created successfully by administrator.',
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Create user error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Update user (Admin only).
 */
export const updateUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { name, email, password, role, status } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    const updateData = {};
    if (name) updateData.name = name;
    
    if (email) {
      // Check if email is already taken by another user
      const duplicateUser = await prisma.user.findFirst({
        where: {
          email,
          id: { not: id },
        },
      });

      if (duplicateUser) {
        return res.status(400).json({ message: 'Email is already in use.' });
      }
      updateData.email = email;
    }

    if (password) {
      updateData.password = await hashPassword(password);
    }

    if (role) {
      if (role !== 'admin' && role !== 'journalist' && role !== 'user') {
        return res.status(400).json({ message: "Invalid role. Must be 'admin', 'journalist', or 'user'." });
      }
      updateData.role = role;
    }

    if (status) {
      if (status !== 'pending' && status !== 'active' && status !== 'suspended') {
        return res.status(400).json({ message: "Invalid status. Must be 'pending', 'active', or 'suspended'." });
      }
      updateData.status = status;
    }

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const updatedUser = await prisma.user.update({
      where: { id },
      data: updateData,
    });

    // Write audit log
    await logAction('UPDATE_USER', `Admin updated user details: ${updatedUser.email} (id: ${updatedUser.id})`, req.user.id, req);

    const { password: _, ...userWithoutPassword } = updatedUser;

    return res.status(200).json({
      message: 'User updated successfully by administrator.',
      data: userWithoutPassword,
    });
  } catch (error) {
    console.error('Update user error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Delete user (Admin only).
 */
export const deleteUser = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid user ID.' });
    }

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({ message: 'User not found.' });
    }

    // Prevent self-deletion
    if (existingUser.id === req.user.id) {
      return res.status(400).json({ message: 'Administrators cannot delete their own accounts.' });
    }

    await prisma.user.delete({
      where: { id },
    });

    // Write audit log
    await logAction('DELETE_USER', `Admin deleted user: ${existingUser.email} (id: ${existingUser.id})`, req.user.id, req);

    return res.status(200).json({
      message: 'User deleted successfully.',
    });
  } catch (error) {
    console.error('Delete user error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
