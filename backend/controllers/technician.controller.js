const prisma = require('../models/prisma');

exports.getAll = async (req, res) => {
  try {
    const tecnicos = await prisma.tecnico.findMany();
    res.json(tecnicos);
  } catch (error) {
    console.error('Erro ao listar técnicos:', error);
    res.status(500).json({ error: 'Erro ao buscar técnicos' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome, telefone, email, especialidade } = req.body;
    if (!nome || !email) return res.status(400).json({ error: 'Nome e e-mail são obrigatórios' });

    const novoTecnico = await prisma.tecnico.create({
      data: { nome, telefone, email, especialidade }
    });
    res.status(201).json(novoTecnico);
  } catch (error) {
    console.error('Erro ao criar técnico:', error);
    res.status(500).json({ error: 'Erro ao criar técnico' });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.tecnico.delete({ where: { id } });
    res.json({ message: 'Técnico removido com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir técnico:', error);
    res.status(500).json({ error: 'Erro ao excluir técnico' });
  }
};