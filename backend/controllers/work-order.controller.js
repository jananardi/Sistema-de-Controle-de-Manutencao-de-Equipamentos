const prisma = require('../models/prisma');

exports.getAll = async (req, res) => {
  try {
    const ordens = await prisma.ordemServico.findMany({
      include: {
        equipamento: true,
        tecnico: true
      }
    });
    res.json(ordens);
  } catch (error) {
    console.error('Erro ao buscar Ordens de Serviço:', error);
    res.status(500).json({ error: 'Erro ao buscar ordens de serviço' });
  }
};

exports.create = async (req, res) => {
  try {
    const { equipamentoId, tecnicoId, descricao, prioridade } = req.body;

    const novaOS = await prisma.ordemServico.create({
      data: {
        equipamentoId,
        tecnicoId,
        descricao,
        prioridade: prioridade || 'MEDIA',
        status: 'ABERTA'
      }
    });

    await prisma.equipamento.update({
      where: { id: equipamentoId },
      data: { status: 'EM_MANUTENCAO' }
    });

    res.status(201).json(novaOS);
  } catch (error) {
    console.error('Erro ao abrir Ordem de Serviço:', error);
    res.status(500).json({ error: 'Erro ao abrir ordem de serviço' });
  }
};

exports.updateStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, observacao } = req.body;

    const os = await prisma.ordemServico.update({
      where: { id },
      data: {
        status,
        dataConclusao: status === 'CONCLUIDA' ? new Date() : null
      }
    });

    if (status === 'CONCLUIDA') {
      await prisma.historicoManutencao.create({
        data: {
          equipamentoId: os.equipamentoId,
          ordemServicoId: os.id,
          observacoes: observacao || `Manutenção concluída referente à OS: ${os.descricao}`
        }
      });

      await prisma.equipamento.update({
        where: { id: os.equipamentoId },
        data: { status: 'ATIVO' }
      });
    }

    res.json(os);
  } catch (error) {
    console.error('Erro ao atualizar status da OS:', error);
    res.status(500).json({ error: 'Erro ao atualizar ordem de serviço' });
  }
};

exports.getHistoryByEquipment = async (req, res) => {
  try {
    const { equipamentoId } = req.params;
    const historicos = await prisma.historicoManutencao.findMany({
      where: { equipamentoId },
      include: { ordemServico: true },
      orderBy: { data: 'desc' }
    });
    res.json(historicos);
  } catch (error) {
    console.error('Erro ao carregar histórico:', error);
    res.status(500).json({ error: 'Erro ao buscar histórico do equipamento' });
  }
};