const db = require('../config/db');

class TaskModel {
  async create(title, description, userId) {
    const [result] = await db.execute(
      'INSERT INTO tasks (title, description, user_id) VALUES (?, ?, ?)',
      [title, description, userId]
    );
    return result.insertId;
  }

  async getByUserId(userId) {
    const [rows] = await db.execute('SELECT * FROM tasks WHERE user_id = ?', [userId]);
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0];
  }

  async update(id, title, description, status, userId) {
    const [result] = await db.execute(
      'UPDATE tasks SET title = ?, description = ?, status = ? WHERE id = ? AND user_id = ?',
      [title, description, status, id, userId]
    );
    return result.affectedRows;
  }

  async delete(id, userId) {
    const [result] = await db.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }
}

module.exports = new TaskModel();