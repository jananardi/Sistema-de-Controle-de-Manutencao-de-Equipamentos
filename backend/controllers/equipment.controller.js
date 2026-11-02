const prisma = require('../models/prisma');
const storageService = require('../services/storage.service');

exports.getAll = async (req, res) => {
  try {
    const { busca } = req.query;

    const onde = busca ? {
      OR: [
        { nome: { contains: busca, mode: 'insensitive' } },
        { patrimonio: { contains: busca, mode: 'insensitive' } }
      ]
    } : {};

    const equipamentos = await prisma.equipamento.findMany({
      where: onde,
      include: {
        categoria: true,
        local: true
      }
    });

    res.json(equipamentos);
  } catch (error) {
    console.error('Erro ao buscar equipamentos:', error);
    res.status(500).json({ error: 'Erro ao buscar equipamentos' });
  }
};

exports.create = async (req, res) => {
  try {
    const { nome, patrimonio, dataAquisicao, status, categoriaId, localId } = req.body;
    let fotoUrl = null;

    if (req.file) {
      fotoUrl = await storageService.uploadImage(req.file);
    }

    const novoEquipamento = await prisma.equipamento.create({
      data: {
        nome,
        patrimonio,
        dataAquisicao: new Date(dataAquisicao),
        status: status || 'ATIVO',
        fotoUrl,
        categoriaId,
        localId
      }
    });

    res.status(201).json(novoEquipamento);
  } catch (error) {
    console.error('Erro ao cadastrar equipamento:', error);
    res.status(500).json({ error: 'Erro ao cadastrar equipamento' });
  }
};

exports.delete = async (req, res) => {
  try {
    const { id } = req.params;
    await prisma.equipamento.delete({ where: { id } });
    res.json({ message: 'Equipamento excluído com sucesso' });
  } catch (error) {
    console.error('Erro ao excluir equipamento:', error);
    res.status(500).json({ error: 'Erro ao excluir equipamento' });
  }
};