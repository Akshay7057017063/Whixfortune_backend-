import db from './db.js';

export const createTables = async () => {
  try {
    await db.execute(`
      CREATE TABLE IF NOT EXISTS roles (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(70) NOT NULL UNIQUE
      )
    `);

    await db.execute(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100),
        email VARCHAR(100) NOT NULL UNIQUE,
        password VARCHAR(255) NOT NULL,
        role_id INT,
        reset_token VARCHAR(255),
        reset_token_expires DATETIME,
        FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
      )
    `);

    // await db.execute(`DELETE FROM users`)

    console.log('Tables created or already exist');
  } catch (err) {
    console.error('Error creating tables:', err.message);
    process.exit(1);
  }
};
