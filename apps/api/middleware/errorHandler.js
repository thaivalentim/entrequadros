function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  if (error.status >= 400 && error.status < 500) {
    return res.status(error.status).json({ error: 'Formato da requisição inválido.' });
  }
  console.error('Erro interno do servidor', error);
  return res.status(500).json({ error: 'Erro interno do servidor' });
}

module.exports = errorHandler;
