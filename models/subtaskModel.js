const db = require('../config/db');

class SubtaskModel {
  async create(title, taskId, userId) {
    const [task] = await db.execute('SELECT id FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
    if (!task[0]) return null;
    const [result] = await db.execute(
      'INSERT INTO subtasks (title, task_id) VALUES (?, ?)',
      [title, taskId]
    );
    return result.insertId;
  }

  async getByTaskId(taskId, userId) {
    const [rows] = await db.execute(
      `SELECT s.* FROM subtasks s
       JOIN tasks t ON s.task_id = t.id
       WHERE s.task_id = ? AND t.user_id = ?
       ORDER BY s.created_at ASC`,
      [taskId, userId]
    );
    return rows;
  }

  async toggleComplete(id, taskId, userId) {
    const [result] = await db.execute(
      `UPDATE subtasks s
       JOIN tasks t ON s.task_id = t.id
       SET s.is_completed = NOT s.is_completed
       WHERE s.id = ? AND s.task_id = ? AND t.user_id = ?`,
      [id, taskId, userId]
    );
    return result.affectedRows;
  }

  async delete(id, taskId, userId) {
    const [result] = await db.execute(
      `DELETE s FROM subtasks s
       JOIN tasks t ON s.task_id = t.id
       WHERE s.id = ? AND s.task_id = ? AND t.user_id = ?`,
      [id, taskId, userId]
    );
    return result.affectedRows;
  }
}

module.exports = new SubtaskModel();
