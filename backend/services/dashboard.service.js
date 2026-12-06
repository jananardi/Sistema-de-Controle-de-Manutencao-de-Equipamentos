const prisma = require('../models/prisma');

exports.getMetrics = async () => {
  // As consultas rodam em paralelo (Promise.all) para responder mais rápido
  const [
    equipamentosAtivos,
    equipamentosManutencao,
    manutencoesPreventivas,
    totalEquipamentos,
    ordensAbertas,
  ] = await Promise.all([
    prisma.equipamento.count({ where: { status: 'ATIVO' } }),         // equipamentos ativos
    prisma.equipamento.count({ where: { status: 'EM_MANUTENCAO' } }), // em manutenção
    prisma.ordemServico.count({ where: { tipo: 'PREVENTIVA' } }),     // manutenções preventivas
    prisma.equipamento.count(),                                       // total cadastrado
    prisma.ordemServico.count({ where: { status: { in: ['ABERTA', 'EM_ANDAMENTO'] } } }), // ordens pendentes
  ]);

  return {
    equipamentosAtivos,
    equipamentosManutencao,
    manutencoesPreventivas,
    totalEquipamentos,
    ordensAbertas,
  };
};
