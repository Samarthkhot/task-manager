const db = require('../config/db');

class CommentModel {
  async create(content, taskId, userId) {
    const [result] = await db.execute(
      'INSERT INTO comments (content, task_id, user_id) VALUES (?, ?, ?)',
      [content, taskId, userId]
    );
    return result.insertId;
  }

  async getByTaskId(taskId, userId) {
    const [rows] = await db.execute(
      `SELECT c.*, u.name AS user_name
       FROM comments c
       JOIN users u ON c.user_id = u.id
       JOIN tasks t ON c.task_id = t.id
       WHERE c.task_id = ? AND t.user_id = ?
       ORDER BY c.created_at ASC`,
      [taskId, userId]
    );
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute(
      `SELECT c.*, u.name AS user_name
       FROM comments c
       JOIN users u ON c.user_id = u.id
       JOIN tasks t ON c.task_id = t.id
       WHERE c.id = ? AND t.user_id = ?`,
      [id, userId]
    );
    return rows[0];
  }

  async delete(id, userId) {
    const [result] = await db.execute(
      `DELETE c FROM comments c
       JOIN tasks t ON c.task_id = t.id
       WHERE c.id = ? AND t.user_id = ?`,
      [id, userId]
    );
    return result.affectedRows;
  }
}

module.exports = new CommentModel();
