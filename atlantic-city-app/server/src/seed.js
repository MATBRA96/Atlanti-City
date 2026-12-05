const bcrypt = require('bcrypt');
const db = require('./db');

async function main() {
  for (const rol of ['Administrador', 'Empleado']) {
    await db.query(
      'IF NOT EXISTS (SELECT 1 FROM roles WHERE nombre_rol = @rol) INSERT INTO roles (nombre_rol) VALUES (@rol)',
      { rol }
    );
  }
  const hash = await bcrypt.hash(process.env.ADMIN_PASS || 'admin123', 10);
  const usuario = process.env.ADMIN_USER || 'admin';
  await db.query(
    `IF NOT EXISTS (SELECT 1 FROM usuarios WHERE nombre_usuario = @usuario)
     INSERT INTO usuarios (nombre_usuario, hash_contrasena, nombres, apellidos, id_rol)
     SELECT @usuario, @hash, 'Admin', 'Sistema', id_rol FROM roles WHERE nombre_rol = 'Administrador'`,
    { usuario, hash }
  );
  console.log('Roles y administrador creados (si no existían).');
  await db.close();
}

main().catch(async (err) => {
  console.error(err);
  await db.close();
  process.exit(1);
});
