const prisma = require('../models/prisma');

// Campos permitidos para gravação
const campos = ({ nome, telefone, email, especialidade }) => ({ nome, telefone, email, especialidade });

exports.list = () => prisma.tecnico.findMany({ orderBy: { nome: 'asc' } });
exports.create = (dados) => prisma.tecnico.create({ data: campos(dados) });
exports.update = (id, dados) => prisma.tecnico.update({ where: { id }, data: campos(dados) });
// Técnico com ordens vinculadas não pode ser excluído (P2003 -> 409)
exports.remove = (id) => prisma.tecnico.delete({ where: { id } });
