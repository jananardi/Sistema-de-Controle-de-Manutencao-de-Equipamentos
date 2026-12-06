const prisma = require('../models/prisma');
const httpError = require('../utils/httpError');

const STATUS_ABERTOS = ['ABERTA', 'EM_ANDAMENTO'];
const STATUS_FINAIS = ['CONCLUIDA', 'CANCELADA'];

// Lista as ordens mais recentes primeiro, com equipamento e técnico
exports.list = () =>
  prisma.ordemServico.findMany({
    include: { equipamento: true, tecnico: true },
    orderBy: { dataAbertura: 'desc' },
  });

// Abre uma nova ordem de serviço
exports.create = async ({ equipamentoId, tecnicoId, descricao, prioridade, tipo }) => {
  const [equipamento, tecnico] = await Promise.all([
    prisma.equipamento.findUnique({ where: { id: equipamentoId } }),
    prisma.tecnico.findUnique({ where: { id: tecnicoId } }),
  ]);
  if (!equipamento) throw httpError(404, 'Equipamento não encontrado');
  if (!tecnico) throw httpError(404, 'Técnico não encontrado');
  if (equipamento.status === 'INATIVO') {
    throw httpError(409, 'Não é possível abrir ordem para um equipamento inativo');
  }

  // Transação: cria a ordem E muda o status do equipamento (ou faz os dois, ou nenhum)
  const [ordem] = await prisma.$transaction([
    prisma.ordemServico.create({
      data: {
        equipamentoId,
        tecnicoId,
        descricao,
        prioridade: prioridade || 'MEDIA',
        tipo: tipo || 'CORRETIVA',
        status: 'ABERTA',
      },
      include: { equipamento: true, tecnico: true },
    }),
    prisma.equipamento.update({ where: { id: equipamentoId }, data: { status: 'EM_MANUTENCAO' } }),
  ]);

  console.log(`OS aberta para o equipamento ${equipamento.patrimonio}`);
  return ordem;
};

// Altera o status: ABERTA -> EM_ANDAMENTO -> CONCLUIDA (ou CANCELADA)
exports.updateStatus = async (id, { status, observacao }) => {
  const ordem = await prisma.ordemServico.findUnique({ where: { id } });
  if (!ordem) throw httpError(404, 'Ordem de serviço não encontrada');

  if (STATUS_FINAIS.includes(ordem.status)) {
    throw httpError(409, 'Esta ordem já foi finalizada e não pode mais ser alterada');
  }

  return prisma.$transaction(async (tx) => {
    // 1) Atualiza a ordem (data de conclusão só quando concluída)
    const atualizada = await tx.ordemServico.update({
      where: { id },
      data: {
        status,
        dataConclusao: status === 'CONCLUIDA' ? new Date() : null,
      },
      include: { equipamento: true, tecnico: true },
    });

    // 2) Concluiu? Registra no histórico de manutenções do equipamento
    if (status === 'CONCLUIDA') {
      await tx.historicoManutencao.create({
        data: {
          equipamentoId: ordem.equipamentoId,
          ordemServicoId: ordem.id,
          observacoes: observacao || `Manutenção concluída referente à OS: ${ordem.descricao}`,
        },
      });
    }

    // 3) Finalizou? Se não sobrou outra ordem aberta, o equipamento volta a ATIVO
    if (STATUS_FINAIS.includes(status)) {
      const outrasAbertas = await tx.ordemServico.count({
        where: { equipamentoId: ordem.equipamentoId, id: { not: id }, status: { in: STATUS_ABERTOS } },
      });
      if (outrasAbertas === 0) {
        await tx.equipamento.update({ where: { id: ordem.equipamentoId }, data: { status: 'ATIVO' } });
      }
    }

    return atualizada;
  });
};

// Dados que acompanham cada registro do histórico
const includeHistorico = {
  equipamento: true,
  ordemServico: { include: { tecnico: true } },
};

// Histórico geral (todas as manutenções concluídas)
exports.history = () =>
  prisma.historicoManutencao.findMany({ include: includeHistorico, orderBy: { data: 'desc' } });

// Histórico de um equipamento específico
exports.historyByEquipment = async (equipamentoId) => {
  const existe = await prisma.equipamento.findUnique({ where: { id: equipamentoId } });
  if (!existe) throw httpError(404, 'Equipamento não encontrado');

  return prisma.historicoManutencao.findMany({
    where: { equipamentoId },
    include: includeHistorico,
    orderBy: { data: 'desc' },
  });
};
