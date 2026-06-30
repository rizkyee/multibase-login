import prisma from '../../core/config/database.js';
import { logAction } from '../../core/utils/audit.js';

/**
 * Get all articles.
 */
export const getAllArticles = async (req, res) => {
  try {
    const articles = await prisma.article.findMany({
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    return res.status(200).json({
      data: articles,
    });
  } catch (error) {
    console.error('Get all articles error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Get article by ID.
 */
export const getArticleById = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid article ID.' });
    }

    const article = await prisma.article.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            role: true,
          },
        },
      },
    });

    if (!article) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    return res.status(200).json({
      data: article,
    });
  } catch (error) {
    console.error('Get article by ID error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Create a new article (Admin only).
 */
export const createArticle = async (req, res) => {
  try {
    const { title, content } = req.body;
    const userId = req.user.id;

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'journalist') {
      return res.status(403).json({ message: 'Forbidden. Admin or Journalist role required.' });
    }

    if (!title || !content) {
      return res.status(400).json({ message: 'Title and content are required.' });
    }

    const article = await prisma.article.create({
      data: {
        title,
        content,
        createdBy: userId,
      },
    });

    // Write audit log
    await logAction('CREATE_ARTICLE', `User ${req.user.email} (${req.user.role}) created article: "${article.title}" (id: ${article.id})`, userId, req);

    return res.status(201).json({
      message: 'Article created successfully.',
      data: article,
    });
  } catch (error) {
    console.error('Create article error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Update an article (Admin only).
 */
export const updateArticle = async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const { title, content } = req.body;

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid article ID.' });
    }

    // Check if article exists
    const existingArticle = await prisma.article.findUnique({
      where: { id },
    });

    if (!existingArticle) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'journalist') {
      return res.status(403).json({ message: 'Forbidden. Admin or Journalist role required.' });
    }

    // If journalist, verify they are the author (owner) of the article
    if (req.user.role === 'journalist' && existingArticle.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You are not authorized to update this article.' });
    }

    const updateData = {};
    if (title) updateData.title = title;
    if (content) updateData.content = content;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({ message: 'Nothing to update.' });
    }

    const updatedArticle = await prisma.article.update({
      where: { id },
      data: updateData,
    });

    // Write audit log
    await logAction('UPDATE_ARTICLE', `User ${req.user.email} (${req.user.role}) updated article: "${updatedArticle.title}" (id: ${updatedArticle.id})`, req.user.id, req);

    return res.status(200).json({
      message: 'Article updated successfully.',
      data: updatedArticle,
    });
  } catch (error) {
    console.error('Update article error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};

/**
 * Delete an article (Admin only).
 */
export const deleteArticle = async (req, res) => {
  try {
    const id = parseInt(req.params.id);

    if (isNaN(id)) {
      return res.status(400).json({ message: 'Invalid article ID.' });
    }

    // Check if article exists
    const existingArticle = await prisma.article.findUnique({
      where: { id },
    });

    if (!existingArticle) {
      return res.status(404).json({ message: 'Article not found.' });
    }

    // Authorization check
    if (req.user.role !== 'admin' && req.user.role !== 'journalist') {
      return res.status(403).json({ message: 'Forbidden. Admin or Journalist role required.' });
    }

    // If journalist, verify they are the author (owner) of the article
    if (req.user.role === 'journalist' && existingArticle.createdBy !== req.user.id) {
      return res.status(403).json({ message: 'Forbidden. You are not authorized to delete this article.' });
    }

    await prisma.article.delete({
      where: { id },
    });

    // Write audit log
    await logAction('DELETE_ARTICLE', `User ${req.user.email} (${req.user.role}) deleted article: "${existingArticle.title}" (id: ${existingArticle.id})`, req.user.id, req);

    return res.status(200).json({
      message: 'Article deleted successfully.',
    });
  } catch (error) {
    console.error('Delete article error:', error);
    return res.status(500).json({ message: 'Internal server error.' });
  }
};
