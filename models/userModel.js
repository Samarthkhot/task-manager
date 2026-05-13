const db = require('../config/db');

class UserModel {
  async create(name, email, hashedPassword) {
    const [result] = await db.execute(
      'INSERT INTO users (name, email, password) VALUES (?, ?, ?)',
      [name, email, hashedPassword]
    );
    return result.insertId;
  }

  async findByEmail(email) {
    const [rows] = await db.execute('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0];
  }

  async findById(id) {
    const [rows] = await db.execute('SELECT id, name, email, created_at FROM users WHERE id = ?', [id]);
    return rows[0];
  }
}

module.exports = new UserModel();