import { Router } from 'express';
import { getAllAuditLogs } from './audit.controller.js';
import { verifyToken } from '../../core/middleware/auth.middleware.js';
import { isAdmin } from '../../core/middleware/role.middleware.js';

const router = Router();

// Retrieve all audit logs (Admin only)
router.get('/', verifyToken, isAdmin, getAllAuditLogs);

export default router;
