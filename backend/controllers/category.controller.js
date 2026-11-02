const prisma = require('../models/prisma');

exports.getAll = async (req, res) => {
  try {
    const categorias = await prisma.categoria.findMany();
    res.json(categorias);
  } catch (error) {
    console.error('Erro ao listar categorias:', error);
    res.status(500).json({ error: 'Erro ao buscar categorias' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });

    const novaCategoria = await prisma.categoria.create({ data: { nome } });
    res.status(201).json(novaCategoria);
  } catch (error) {
    console.error('Erro ao criar categoria:', error);
    res.status(500).json({ error: 'Erro ao criar categoria' });
  }
};

exports.update = async (req, res) => {
  try {
    const { id } = req.params;
    const { nome } = req.body;
    const categoriaAtualizada = await prisma.categoria.update({
      where: { id },
      data: { nome }
    });
    res.json(categoriaAtualizada);
  } catch (error) {
    console.error('Erro ao atualizar categoria:', error);
    res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.categoria.delete({ where: { id } });
    res.json({ message: 'Categoria removida com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir categoria:', error);
    res.status(500).json({ error: 'Erro ao excluir categoria' });
  }
};