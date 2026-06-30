import prisma from '../config/database.js';

/**
 * Log a user action to the AuditLog database table.
 * @param {string} action The category of action (e.g. 'LOGIN', 'CREATE_ARTICLE')
 * @param {string} details Description of what happened
 * @param {number|null} userId The ID of the user performing the action
 * @param {object|null} req Express request object to resolve IP address
 */
export const logAction = async (action, details, userId, req = null) => {
  try {
    let ipAddress = null;
    if (req) {
      ipAddress = req.headers['x-forwarded-for'] || req.socket.remoteAddress || '';
      // Clean up IPv6 mapped IPv4 address format if present
      if (ipAddress.startsWith('::ffff:')) {
        ipAddress = ipAddress.substring(7);
      }
    }
    
    await prisma.auditLog.create({
      data: {
        action,
        details,
        userId: userId || null,
        ipAddress,
      },
    });
  } catch (error) {
    console.error('Audit logging failed:', error);
  }
};
