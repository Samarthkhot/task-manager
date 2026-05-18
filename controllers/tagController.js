const TagModel = require('../models/tagModel');

class TagController {
  async create(req, res) {
    try {
      const { name, color } = req.body;
      if (!name) return res.status(400).json({ error: 'Tag name is required' });

      const id = await TagModel.create(name, color, req.userId);
      const tag = await TagModel.findById(id, req.userId);
      res.status(201).json(tag);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const tags = await TagModel.getByUserId(req.userId);
      res.json(tags);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req, res) {
    try {
      const tag = await TagModel.findById(req.params.id, req.userId);
      if (!tag) return res.status(404).json({ error: 'Tag not found' });
      res.json(tag);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const { name, color } = req.body;
      const affected = await TagModel.update(req.params.id, name, color, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Tag not found' });

      const tag = await TagModel.findById(req.params.id, req.userId);
      res.json(tag);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const affected = await TagModel.delete(req.params.id, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Tag not found' });
      res.json({ message: 'Tag deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getByTask(req, res) {
    try {
      const tags = await TagModel.getByTaskId(req.params.taskId, req.userId);
      res.json(tags);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async attach(req, res) {
    try {
      const { tagId } = req.body;
      const result = await TagModel.attachTag(req.params.taskId, tagId, req.userId);
      if (result === 0) return res.status(404).json({ error: 'Task not found' });
      res.json({ message: 'Tag attached successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async detach(req, res) {
    try {
      const result = await TagModel.detachTag(req.params.taskId, req.params.tagId, req.userId);
      if (result === 0) return res.status(404).json({ error: 'Task or tag not found' });
      res.json({ message: 'Tag detached successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new TagController();
