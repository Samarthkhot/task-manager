const TaskModel = require('../models/taskModel');

class TaskController {
  async createTask(req, res) {
    try {
      const { title, description } = req.body;
      
      if (!title) {
        return res.status(400).json({ error: 'Title is required' });
      }

      const taskId = await TaskModel.create(title, description, req.userId);
      const task = await TaskModel.findById(taskId, req.userId);
      
      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTasks(req, res) {
    try {
      const tasks = await TaskModel.getByUserId(req.userId);
      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateTask(req, res) {
    try {
      const { id } = req.params;
      const { title, description, status } = req.body;

      const affected = await TaskModel.update(id, title, description, status, req.userId);
      
      if (affected === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }

      const task = await TaskModel.findById(id, req.userId);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      
      const affected = await TaskModel.delete(id, req.userId);
      
      if (affected === 0) {
        return res.status(404).json({ error: 'Task not found' });
      }

      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new TaskController();