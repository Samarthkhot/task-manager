const db = require('../config/db');

class CategoryModel {
  async create(name, color, userId) {
    const [result] = await db.execute(
      'INSERT INTO categories (name, color, user_id) VALUES (?, ?, ?)',
      [name, color || '#6c757d', userId]
    );
    return result.insertId;
  }

  async getByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT c.*, (SELECT COUNT(*) FROM tasks t WHERE t.category_id = c.id) AS task_count
       FROM categories c WHERE c.user_id = ? ORDER BY c.name ASC`,
      [userId]
    );
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute(
      'SELECT * FROM categories WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0];
  }

  async update(id, name, color, userId) {
    const [result] = await db.execute(
      'UPDATE categories SET name = ?, color = ? WHERE id = ? AND user_id = ?',
      [name, color, id, userId]
    );
    return result.affectedRows;
  }

  async delete(id, userId) {
    const [result] = await db.execute('DELETE FROM categories WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }
}

module.exports = new CategoryModel();
