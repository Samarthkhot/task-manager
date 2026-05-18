const TaskModel = require('../models/taskModel');
const TagModel = require('../models/tagModel');

class TaskController {
  async createTask(req, res) {
    try {
      const { title, description, project_id, category_id, priority, due_date, tags } = req.body;

      if (!title) return res.status(400).json({ error: 'Title is required' });

      const taskId = await TaskModel.create(title, description, req.userId, project_id, category_id, priority, due_date);

      if (tags && Array.isArray(tags)) {
        for (const tagId of tags) {
          await TagModel.attachTag(taskId, tagId, req.userId);
        }
      }

      const task = await TaskModel.findById(taskId, req.userId);
      const taskTags = await TagModel.getByTaskId(taskId, req.userId);
      task.tags = taskTags;

      res.status(201).json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTasks(req, res) {
    try {
      const { status, priority, project_id, category_id } = req.query;
      const tasks = await TaskModel.getByUserId(req.userId, { status, priority, project_id, category_id });

      for (const task of tasks) {
        task.tags = await TagModel.getByTaskId(task.id, req.userId);
      }

      res.json(tasks);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getTaskById(req, res) {
    try {
      const task = await TaskModel.findById(req.params.id, req.userId);
      if (!task) return res.status(404).json({ error: 'Task not found' });

      task.tags = await TagModel.getByTaskId(task.id, req.userId);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async updateTask(req, res) {
    try {
      const { id } = req.params;
      const { title, description, status, priority, due_date, project_id, category_id, tags } = req.body;

      const fields = { title, description, status, priority, due_date, project_id, category_id };
      Object.keys(fields).forEach(k => fields[k] === undefined && delete fields[k]);

      const affected = await TaskModel.update(id, fields, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Task not found' });

      if (tags && Array.isArray(tags)) {
        const existingTags = await TagModel.getByTaskId(id, req.userId);
        const existingIds = existingTags.map(t => t.id);
        const toRemove = existingIds.filter(tid => !tags.includes(tid));
        const toAdd = tags.filter(tid => !existingIds.includes(tid));

        for (const tagId of toRemove) {
          await TagModel.detachTag(id, tagId, req.userId);
        }
        for (const tagId of toAdd) {
          await TagModel.attachTag(id, tagId, req.userId);
        }
      }

      const task = await TaskModel.findById(id, req.userId);
      task.tags = await TagModel.getByTaskId(id, req.userId);
      res.json(task);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async deleteTask(req, res) {
    try {
      const { id } = req.params;
      const affected = await TaskModel.delete(id, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Task not found' });
      res.json({ message: 'Task deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new TaskController();
