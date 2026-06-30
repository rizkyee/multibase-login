import { Router } from 'express';
import { 
  getAllUsers, 
  getUserById, 
  createUser, 
  updateUser, 
  deleteUser 
} from './user.controller.js';
import { verifyToken } from '../../core/middleware/auth.middleware.js';
import { isAdmin } from '../../core/middleware/role.middleware.js';

const router = Router();

// All routes here are restricted to logged-in Admin users only
router.use(verifyToken, isAdmin);

router.get('/', getAllUsers);
router.get('/:id', getUserById);
router.post('/', createUser);
router.put('/:id', updateUser);
router.delete('/:id', deleteUser);

export default router;
