const prisma = require('../models/prisma');

// Seleciona apenas os campos permitidos (evita gravar campos extras enviados pelo cliente)
const campos = ({ nome, cep, logradouro, numero, complemento, bairro, cidade, uf }) => ({
  nome,
  cep,
  logradouro: logradouro || '',
  numero: numero || null,
  complemento: complemento || null,
  bairro: bairro || '',
  cidade,
  uf,
});

exports.list = () => prisma.local.findMany({ orderBy: { nome: 'asc' } });
exports.create = (dados) => prisma.local.create({ data: campos(dados) });
exports.update = (id, dados) => prisma.local.update({ where: { id }, data: campos(dados) });
// Local com equipamentos vinculados não pode ser excluído (P2003 -> 409)
exports.remove = (id) => prisma.local.delete({ where: { id } });
