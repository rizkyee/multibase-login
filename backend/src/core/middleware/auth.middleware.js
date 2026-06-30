import { verifyAccessToken } from '../utils/jwt.js';

/**
 * Middleware to verify JWT Access Token from Authorization header.
 */
export const verifyToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Access denied. No token provided.' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Access denied. Invalid token format (must be Bearer <token>).' });
  }

  const token = parts[1];
  const decoded = verifyAccessToken(token);
  
  if (!decoded) {
    return res.status(401).json({ message: 'Access denied. Invalid or expired token.' });
  }

  req.user = decoded;
  next();
};
