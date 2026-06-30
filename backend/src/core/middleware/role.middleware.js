/**
 * Middleware to check if the authenticated user is an Admin.
 */
export const isAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ message: 'Unauthorized. Authentication required.' });
  }

  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'Forbidden. Access restricted to administrators.' });
  }

  next();
};
