// Cria um erro com código HTTP
// O middleware de erro (error.middleware.js) lê o "status" e responde ao cliente.
module.exports = function httpError(status, message) {
  const error = new Error(message);
  error.status = status;
  return error;
};
