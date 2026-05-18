const db = require('../config/db');

class TagModel {
  async create(name, color, userId) {
    const [result] = await db.execute(
      'INSERT INTO tags (name, color, user_id) VALUES (?, ?, ?)',
      [name, color || '#28a745', userId]
    );
    return result.insertId;
  }

  async getByUserId(userId) {
    const [rows] = await db.execute(
      'SELECT * FROM tags WHERE user_id = ? ORDER BY name ASC',
      [userId]
    );
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute(
      'SELECT * FROM tags WHERE id = ? AND user_id = ?',
      [id, userId]
    );
    return rows[0];
  }

  async update(id, name, color, userId) {
    const [result] = await db.execute(
      'UPDATE tags SET name = ?, color = ? WHERE id = ? AND user_id = ?',
      [name, color, id, userId]
    );
    return result.affectedRows;
  }

  async delete(id, userId) {
    const [result] = await db.execute('DELETE FROM tags WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }

  async getByTaskId(taskId, userId) {
    const [rows] = await db.execute(
      `SELECT t.* FROM tags t
       JOIN task_tags tt ON t.id = tt.tag_id
       JOIN tasks ta ON tt.task_id = ta.id
       WHERE tt.task_id = ? AND ta.user_id = ?`,
      [taskId, userId]
    );
    return rows;
  }

  async attachTag(taskId, tagId, userId) {
    const [task] = await db.execute('SELECT id FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
    if (!task[0]) return 0;
    await db.execute(
      'INSERT IGNORE INTO task_tags (task_id, tag_id) VALUES (?, ?)',
      [taskId, tagId]
    );
    return 1;
  }

  async detachTag(taskId, tagId, userId) {
    const [task] = await db.execute('SELECT id FROM tasks WHERE id = ? AND user_id = ?', [taskId, userId]);
    if (!task[0]) return 0;
    const [result] = await db.execute(
      'DELETE FROM task_tags WHERE task_id = ? AND tag_id = ?',
      [taskId, tagId]
    );
    return result.affectedRows;
  }
}

module.exports = new TagModel();
