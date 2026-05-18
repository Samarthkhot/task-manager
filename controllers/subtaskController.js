const SubtaskModel = require('../models/subtaskModel');

class SubtaskController {
  async create(req, res) {
    try {
      const { title } = req.body;
      if (!title) return res.status(400).json({ error: 'Subtask title is required' });

      const id = await SubtaskModel.create(title, req.params.taskId, req.userId);
      if (!id) return res.status(404).json({ error: 'Task not found' });

      const subtasks = await SubtaskModel.getByTaskId(req.params.taskId, req.userId);
      res.status(201).json(subtasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const subtasks = await SubtaskModel.getByTaskId(req.params.taskId, req.userId);
      res.json(subtasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async toggleComplete(req, res) {
    try {
      const affected = await SubtaskModel.toggleComplete(req.params.id, req.params.taskId, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Subtask not found' });

      const subtasks = await SubtaskModel.getByTaskId(req.params.taskId, req.userId);
      res.json(subtasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const affected = await SubtaskModel.delete(req.params.id, req.params.taskId, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Subtask not found' });
      const subtasks = await SubtaskModel.getByTaskId(req.params.taskId, req.userId);
      res.json(subtasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new SubtaskController();
