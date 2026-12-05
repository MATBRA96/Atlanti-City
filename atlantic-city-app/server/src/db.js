const sql = require('mssql');

const config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'atlantic_city',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  options: { encrypt: true, trustServerCertificate: true },
};

let poolPromise = null;

function getPool() {
  if (!poolPromise) poolPromise = new sql.ConnectionPool(config).connect();
  return poolPromise;
}

// Consultas parametrizadas: cada valor se envía como parámetro (@nombre), nunca concatenado.
async function query(texto, params = {}) {
  const pool = await getPool();
  const req = pool.request();
  for (const [nombre, valor] of Object.entries(params)) {
    req.input(nombre, typeof valor === 'number' ? sql.Int : sql.NVarChar, valor);
  }
  return req.query(texto);
}

async function close() {
  if (poolPromise) {
    const pool = await poolPromise;
    await pool.close();
    poolPromise = null;
  }
}

module.exports = { query, close };
