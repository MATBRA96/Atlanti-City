function requerirSesion(req, res, next) {
  if (!req.session.usuario) {
    return res.status(401).json({ error: 'Debes iniciar sesión.' });
  }
  next();
}

function requerirRol(...roles) {
  return (req, res, next) => {
    if (roles.includes(req.session.usuario?.rol)) return next();
    res.status(403).json({ error: 'No tienes permiso para esta operación.' });
  };
}

module.exports = { requerirSesion, requerirRol };
