import { Router } from 'express';
import { 
  getAllArticles, 
  getArticleById, 
  createArticle, 
  updateArticle, 
  deleteArticle 
} from './article.controller.js';
import { verifyToken } from '../../core/middleware/auth.middleware.js';

const router = Router();

// All article routes require being logged in
router.use(verifyToken);

// Read routes (both user, journalist, and admin)
router.get('/', getAllArticles);
router.get('/:id', getArticleById);

// Write routes (permission and ownership checked dynamically in controller)
router.post('/', createArticle);
router.put('/:id', updateArticle);
router.delete('/:id', deleteArticle);

export default router;
