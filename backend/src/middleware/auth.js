const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

module.exports = function authMiddleware(req, res, next) {
  const header = req.headers.authorization;

  if (!header || !header.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Требуется авторизация' });
  }

  const token = header.slice('Bearer '.length);

  try {
    const payload = jwt.verify(token, jwtConfig.secret);
    req.user = { id: payload.id, email: payload.email };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Недействительный токен' });
  }
};
