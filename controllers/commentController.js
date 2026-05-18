const CommentModel = require('../models/commentModel');

class CommentController {
  async create(req, res) {
    try {
      const { content } = req.body;
      if (!content) return res.status(400).json({ error: 'Comment content is required' });

      const id = await CommentModel.create(content, req.params.taskId, req.userId);
      const comment = await CommentModel.findById(id, req.userId);
      if (!comment) return res.status(404).json({ error: 'Task not found' });
      res.status(201).json(comment);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const comments = await CommentModel.getByTaskId(req.params.taskId, req.userId);
      res.json(comments);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const affected = await CommentModel.delete(req.params.id, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Comment not found' });
      res.json({ message: 'Comment deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new CommentController();
