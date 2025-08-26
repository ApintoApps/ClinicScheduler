import sql from 'mssql';

const sqlConfig = {
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_DATABASE,
  options: {
    encrypt: process.env.NODE_ENV === 'production', 
    trustServerCertificate: true // Change to false for production with a valid certificate
  }
};

let pool: sql.ConnectionPool | null = null;

export async function getConnection() {
  if (pool) {
    return pool;
  }
  try {
    pool = await sql.connect(sqlConfig);
    console.log('Connected to SQL Server');
    return pool;
  } catch (err) {
    console.error('Database Connection Failed! Bad Config: ', err);
    pool = null; // Reset pool on connection failure
    throw err; // Re-throw error to be handled by the caller
  }
}

export { sql };
