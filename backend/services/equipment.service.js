const prisma = require('../models/prisma');
const storageService = require('./storage.service');
const httpError = require('../utils/httpError');

// Sempre traz junto a categoria e o local do equipamento
const include = { categoria: true, local: true };

// Confere se a categoria e o local informados existem (mensagem de erro mais clara)
async function validarRelacionamentos({ categoriaId, localId }) {
  const [categoria, local] = await Promise.all([
    prisma.categoria.findUnique({ where: { id: categoriaId } }),
    prisma.local.findUnique({ where: { id: localId } }),
  ]);
  if (!categoria) throw httpError(400, 'Categoria não encontrada');
  if (!local) throw httpError(400, 'Local não encontrado');
}

// Lista todos ou pesquisa por nome/patrimônio (sem diferenciar maiúsculas)
exports.list = ({ busca } = {}) => {
  const where = busca
    ? {
        OR: [
          { nome: { contains: busca, mode: 'insensitive' } },
          { patrimonio: { contains: busca, mode: 'insensitive' } },
        ],
      }
    : {};
  return prisma.equipamento.findMany({ where, include, orderBy: { nome: 'asc' } });
};

// Busca um equipamento pelo id
exports.findById = async (id) => {
  const equipamento = await prisma.equipamento.findUnique({ where: { id }, include });
  if (!equipamento) throw httpError(404, 'Equipamento não encontrado');
  return equipamento;
};

exports.create = async (dados, file) => {
  await validarRelacionamentos(dados);

  // 1) Envia a foto (se houver) para o Supabase Storage
  const fotoUrl = await storageService.uploadImage(file);

  try {
    // 2) Grava o equipamento com a URL da foto
    return await prisma.equipamento.create({
      data: {
        nome: dados.nome,
        patrimonio: dados.patrimonio,
        dataAquisicao: new Date(dados.dataAquisicao),
        status: dados.status || 'ATIVO',
        fotoUrl,
        categoriaId: dados.categoriaId,
        localId: dados.localId,
      },
      include,
    });
  } catch (error) {
    // Se o banco falhar (ex.: patrimônio duplicado), apaga a foto que acabou de subir
    await storageService.deleteImage(fotoUrl);
    throw error;
  }
};

exports.update = async (id, dados, file) => {
  const atual = await prisma.equipamento.findUnique({ where: { id } });
  if (!atual) throw httpError(404, 'Equipamento não encontrado');

  await validarRelacionamentos(dados);

  const data = {
    nome: dados.nome,
    patrimonio: dados.patrimonio,
    dataAquisicao: new Date(dados.dataAquisicao),
    status: dados.status || atual.status,
    categoriaId: dados.categoriaId,
    localId: dados.localId,
  };

  // Só troca a foto se uma nova foi enviada
  if (file) data.fotoUrl = await storageService.uploadImage(file);

  let atualizado;
  try {
    atualizado = await prisma.equipamento.update({ where: { id }, data, include });
  } catch (error) {
    // Falhou ao salvar: descarta a foto nova
    if (file) await storageService.deleteImage(data.fotoUrl);
    throw error;
  }

  // Foto nova salva com sucesso: remove a antiga do Storage
  if (file) await storageService.deleteImage(atual.fotoUrl);

  return atualizado;
};

exports.remove = async (id) => {
  const atual = await prisma.equipamento.findUnique({ where: { id } });
  if (!atual) throw httpError(404, 'Equipamento não encontrado');

  // Equipamento com ordens/histórico não pode ser excluído (P2003 -> 409)
  await prisma.equipamento.delete({ where: { id } });
  await storageService.deleteImage(atual.fotoUrl);
};
