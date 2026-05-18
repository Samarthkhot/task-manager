const db = require('../config/db');

class TaskModel {
  async create(title, description, userId, projectId, categoryId, priority, dueDate) {
    const [result] = await db.execute(
      'INSERT INTO tasks (title, description, user_id, project_id, category_id, priority, due_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description, userId, projectId || null, categoryId || null, priority || 'medium', dueDate || null]
    );
    return result.insertId;
  }

  async getByUserId(userId, filters = {}) {
    let sql = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];

    if (filters.status) {
      sql += ' AND status = ?';
      params.push(filters.status);
    }
    if (filters.priority) {
      sql += ' AND priority = ?';
      params.push(filters.priority);
    }
    if (filters.project_id) {
      sql += ' AND project_id = ?';
      params.push(filters.project_id);
    }
    if (filters.category_id) {
      sql += ' AND category_id = ?';
      params.push(filters.category_id);
    }

    sql += ' ORDER BY created_at DESC';

    const [rows] = await db.execute(sql, params);
    return rows;
  }

  async findById(id, userId) {
    const [rows] = await db.execute('SELECT * FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return rows[0];
  }

  async update(id, fields, userId) {
    const allowed = ['title', 'description', 'status', 'priority', 'due_date', 'project_id', 'category_id'];
    const setClauses = [];
    const params = [];

    for (const key of allowed) {
      if (fields[key] !== undefined) {
        setClauses.push(`${key} = ?`);
        params.push(fields[key]);
      }
    }

    if (setClauses.length === 0) return 0;

    params.push(id, userId);
    const [result] = await db.execute(
      `UPDATE tasks SET ${setClauses.join(', ')} WHERE id = ? AND user_id = ?`,
      params
    );
    return result.affectedRows;
  }

  async delete(id, userId) {
    const [result] = await db.execute('DELETE FROM tasks WHERE id = ? AND user_id = ?', [id, userId]);
    return result.affectedRows;
  }
}

module.exports = new TaskModel();
