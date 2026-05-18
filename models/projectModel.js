const db = require('../config/db');

class ProjectModel {
  async create(name, description, color, userId) {
    const [result] = await db.execute(
      'INSERT INTO projects (name, description, color, user_id) VALUES (?, ?, ?, ?)',
      [name, description, color || '#007bff', userId]
    );
    return result.insertId;
  }

  async getByUserId(userId) {
    const [rows] = await db.execute(
      `SELECT p.*, (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count
       FROM projects p WHERE p.user_id = ? ORDER BY p.created_at DESC`,
      [userId]
    );
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute(
      `SELECT p.*, (SELECT COUNT(*) FROM tasks t WHERE t.project_id = p.id) AS task_count
       FROM projects p WHERE p.id = ? AND p.user_id = ?`,
      [id, userId]
    );
    return rows[0];
  }

  async update(id, name, description, color, userId) {
    const [result] = await db.execute(
      'UPDATE projects SET name = ?, description = ?, color = ? WHERE id = ? AND user_id = ?',
      [name, description, color, id, userId]
    );
    return result.affectedRows;
  }

  async delete(id, userId) {
    const [result] = await db.execute('DELETE FROM projects WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }
}

module.exports = new ProjectModel();
