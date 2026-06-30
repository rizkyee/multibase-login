import api from '@/core/api/client.js';

export const articleService = {
  /**
   * Fetch all articles.
   */
  async getAllArticles() {
    const response = await api.get('/articles');
    return response.data;
  },

  /**
   * Fetch article by ID.
   */
  async getArticleById(id) {
    const response = await api.get(`/articles/${id}`);
    return response.data;
  },

  /**
   * [ADMIN] Create a new article.
   */
  async createArticle(data) {
    const response = await api.post('/articles', data);
    return response.data;
  },

  /**
   * [ADMIN] Update article content by ID.
   */
  async updateArticle(id, data) {
    const response = await api.put(`/articles/${id}`, data);
    return response.data;
  },

  /**
   * [ADMIN] Delete an article.
   */
  async deleteArticle(id) {
    const response = await api.delete(`/articles/${id}`);
    return response.data;
  },
};
