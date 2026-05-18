const CategoryModel = require('../models/categoryModel');

class CategoryController {
  async create(req, res) {
    try {
      const { name, color } = req.body;
      if (!name) return res.status(400).json({ error: 'Category name is required' });

      const id = await CategoryModel.create(name, color, req.userId);
      const category = await CategoryModel.findById(id, req.userId);
      res.status(201).json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getAll(req, res) {
    try {
      const categories = await CategoryModel.getByUserId(req.userId);
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async getById(req, res) {
    try {
      const category = await CategoryModel.findById(req.params.id, req.userId);
      if (!category) return res.status(404).json({ error: 'Category not found' });
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async update(req, res) {
    try {
      const { name, color } = req.body;
      const affected = await CategoryModel.update(req.params.id, name, color, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Category not found' });

      const category = await CategoryModel.findById(req.params.id, req.userId);
      res.json(category);
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }

  async delete(req, res) {
    try {
      const affected = await CategoryModel.delete(req.params.id, req.userId);
      if (affected === 0) return res.status(404).json({ error: 'Category not found' });
      res.json({ message: 'Category deleted successfully' });
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  }
}

module.exports = new CategoryController();
