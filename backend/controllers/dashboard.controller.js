const prisma = require('../models/prisma');

exports.getMetrics = async (req, res) => {
  try {
    const ativos = await prisma.equipamento.count({
      where: { status: 'ATIVO' }
    });

    const emManutencao = await prisma.equipamento.count({
      where: { status: 'EM_MANUTENCAO' }
    });

    const preventivas = await prisma.ordemServico.count({
      where: {
        descricao: { contains: 'preventiva', mode: 'insensitive' }
      }
    });

    res.json({
      equipamentosAtivos: ativos,
      equipamentosManutencao: emManutencao,
      manutencoesPreventivas: preventivas
    });
  } catch (error) {
    console.error('Erro ao obter métricas do Dashboard:', error);
    res.status(500).json({ error: 'Erro ao carregar Dashboard' });
  }
};