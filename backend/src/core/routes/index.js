import { Router } from 'express';
import authRoutes from '../../modules/auth/auth.routes.js';
import userRoutes from '../../modules/users/user.routes.js';
import articleRoutes from '../../modules/articles/article.routes.js';
import auditRoutes from '../../modules/audit/audit.routes.js';

const router = Router();

router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/articles', articleRoutes);
router.use('/audit-logs', auditRoutes);

export default router;
