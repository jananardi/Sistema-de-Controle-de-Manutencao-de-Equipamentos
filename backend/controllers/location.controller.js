const prisma = require('../models/prisma');

exports.getAll = async (req, res) => {
  try {
    const locais = await prisma.local.findMany();
    res.json(locais);
  } catch (error) {
    console.error('Erro ao listar locais:', error);
    res.status(500).json({ error: 'Erro ao buscar locais' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome, cep, logradouro, bairro, cidade, uf } = req.body;
    
    if (!nome || !cep) {
      return res.status(400).json({ error: 'Nome e CEP são obrigatórios' });
    }

    const novoLocal = await prisma.local.create({
      data: { nome, cep, logradouro, bairro, cidade, uf }
    });

    res.status(201).json(novoLocal);
  } catch (error) {
    console.error('Erro ao cadastrar local:', error);
    res.status(500).json({ error: 'Erro ao cadastrar local' });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.local.delete({ where: { id } });
    res.json({ message: 'Local removido com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir local:', error);
    res.status(500).json({ error: 'Erro ao excluir local' });
  }
};