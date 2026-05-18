const ProjectModel = require('../models/projectModel');

class ProjectController {
  async create(req, res) {
    try {
      const { name, description, color } = req.body;
      if (!name) return res.status(400).json({ error: 'Project name is required' });

      const id = await ProjectModel.create(name, description, color, req.userId);
      const project = await ProjectModel.findById(id, req.userId);
      res.status(201).json(project);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const projects = await ProjectModel.getByUserId(req.userId);
      res.json(projects);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req, res) {
    try {
      const project = await ProjectModel.findById(req.params.id, req.userId);
      if (!project) return res.status(404).json({ error: 'Project not found' });
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const { name, description, color } = req.body;
      const affected = await ProjectModel.update(req.params.id, name, description, color, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Project not found' });

      const project = await ProjectModel.findById(req.params.id, req.userId);
      res.json(project);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const affected = await ProjectModel.delete(req.params.id, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Project not found' });
      res.json({ message: 'Project deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new ProjectController();
