const router = require('express').Router();
const bcrypt = require('bcrypt');
const db = require('../db');

router.post('/login', async (req, res, next) => {
  try {
    const { nombre_usuario, contrasena } = req.body || {};
    const { recordset } = await db.query(
      `SELECT u.nombre_usuario, u.hash_contrasena, u.nombres, u.apellidos, u.estado, r.nombre_rol
       FROM usuarios u JOIN roles r ON r.id_rol = u.id_rol
       WHERE u.nombre_usuario = @usuario`,
      { usuario: nombre_usuario || '' }
    );
    const u = recordset[0];
    const valida = u && (await bcrypt.compare(String(contrasena || ''), u.hash_contrasena));
    if (!valida || u.estado !== 'activo') {
      return res.status(401).json({ error: 'Usuario o contraseña incorrectos.' });
    }
    req.session.usuario = { nombre: `${u.nombres} ${u.apellidos}`, rol: u.nombre_rol };
    res.json(req.session.usuario);
  } catch (err) {
    next(err);
  }
});

router.post('/logout', (req, res, next) => {
  req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('connect.sid');
    res.json({ ok: true });
  });
});

router.get('/sesion', (req, res) => {
  res.json({ usuario: req.session.usuario || null });
});

module.exports = router;
