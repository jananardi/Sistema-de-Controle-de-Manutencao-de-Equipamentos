const prisma = require('../models/prisma');

// Lista em ordem alfabética
exports.list = () => prisma.categoria.findMany({ orderBy: { nome: 'asc' } });

exports.create = ({ nome }) => prisma.categoria.create({ data: { nome } });

exports.update = (id, { nome }) => prisma.categoria.update({ where: { id }, data: { nome } });

// Se houver equipamentos usando a categoria, o Prisma lança P2003 (tratado no error.middleware)
exports.remove = (id) => prisma.categoria.delete({ where: { id } });
