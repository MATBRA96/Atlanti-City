const router = require('express').Router();
const db = require('../db');
const { requerirSesion, requerirRol } = require('../middleware/auth');
const { validarCliente } = require('../validators');

const ERROR_DUPLICADO = [2627, 2601]; // violación de UNIQUE en SQL Server

router.use(requerirSesion);

router.get('/', async (req, res, next) => {
  try {
    const q = `%${req.query.q || ''}%`;
    const { recordset } = await db.query(
      `SELECT * FROM clientes
       WHERE documento LIKE @q OR nombres + ' ' + apellidos LIKE @q
       ORDER BY apellidos, nombres`,
      { q }
    );
    res.json(recordset);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  const errores = validarCliente(req.body);
  if (errores.length) return res.status(400).json({ errores });
  const d = req.body;
  try {
    const { recordset } = await db.query(
      `INSERT INTO clientes (documento, nombres, apellidos, telefono, correo, direccion)
       VALUES (@documento, @nombres, @apellidos, @telefono, @correo, @direccion);
       SELECT SCOPE_IDENTITY() AS id_cliente;`,
      {
        documento: d.documento.trim(),
        nombres: d.nombres.trim(),
        apellidos: d.apellidos.trim(),
        telefono: d.telefono || null,
        correo: d.correo || null,
        direccion: d.direccion || null,
      }
    );
    res.status(201).json({ id_cliente: recordset[0].id_cliente });
  } catch (err) {
    if (ERROR_DUPLICADO.includes(err.number)) {
      return res.status(409).json({ error: 'Ya existe un cliente con ese documento.' });
    }
    next(err);
  }
});

router.put('/:id', requerirRol('Administrador', 'Empleado'), async (req, res, next) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identificador no válido.' });
  const errores = validarCliente(req.body, { requiereDocumento: false });
  if (errores.length) return res.status(400).json({ errores });
  const d = req.body;
  try {
    const { rowsAffected } = await db.query(
      `UPDATE clientes SET nombres = @nombres, apellidos = @apellidos, telefono = @telefono,
       correo = @correo, direccion = @direccion WHERE id_cliente = @id`,
      {
        nombres: d.nombres.trim(),
        apellidos: d.apellidos.trim(),
        telefono: d.telefono || null,
        correo: d.correo || null,
        direccion: d.direccion || null,
        id,
      }
    );
    if (rowsAffected[0] === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/desactivar', requerirRol('Administrador'), async (req, res, next) => {
  const id = Number.parseInt(req.params.id, 10);
  if (!Number.isInteger(id)) return res.status(400).json({ error: 'Identificador no válido.' });
  try {
    const { rowsAffected } = await db.query(
      "UPDATE clientes SET estado = 'inactivo' WHERE id_cliente = @id",
      { id }
    );
    if (rowsAffected[0] === 0) return res.status(404).json({ error: 'Cliente no encontrado.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
