const mysql = require('mysql2');
require('dotenv').config();

// XAMPP MySQL Configuration
const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'luct_reporting',
    port: process.env.DB_PORT || 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
    insecureAuth: true
};

const pool = mysql.createPool(dbConfig);

// Test connection
pool.getConnection((err, connection) => {
    if (err) {
        console.error('❌ Database connection failed:', err.message);
        if (err.code === 'ER_BAD_DB_ERROR') {
            console.log('⚠️  Please create the database first using the schema.sql file');
        }
    } else {
        console.log('✅ Connected to XAMPP MySQL database');
        connection.release();
    }
});

const promisePool = pool.promise();
module.exports = promisePool;