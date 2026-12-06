const { body, param, validationResult } = require('express-validator');

// Valores aceitos (iguais aos enums do schema.prisma)
const STATUS_EQUIPAMENTO = ['ATIVO', 'EM_MANUTENCAO', 'INATIVO'];
const STATUS_OS = ['ABERTA', 'EM_ANDAMENTO', 'CONCLUIDA', 'CANCELADA'];
const PRIORIDADES = ['BAIXA', 'MEDIA', 'ALTA'];
const TIPOS_OS = ['PREVENTIVA', 'CORRETIVA'];

// Junta os erros encontrados e devolve: { error, details: [{ campo, mensagem }] }
function handleValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  const details = result.array().map((e) => ({ campo: e.path, mensagem: e.msg }));
  console.warn('Validação falhou:', req.method, req.originalUrl, details);
  return res.status(400).json({ error: 'Dados inválidos', details });
}

// O :id da URL precisa ser um UUID
const idParam = param('id').isUUID().withMessage('ID inválido');

const categoria = [
  body('nome').trim().notEmpty().withMessage('Nome é obrigatório')
    .isLength({ max: 100 }).withMessage('Nome deve ter até 100 caracteres'),
];

const local = [
  body('nome').trim().notEmpty().withMessage('Nome do local é obrigatório'),
  body('cep').trim().matches(/^\d{5}-?\d{3}$/).withMessage('CEP inválido (use 00000-000)'),
  body('logradouro').optional({ values: 'falsy' }).trim(),
  body('numero').optional({ values: 'falsy' }).trim(),
  body('complemento').optional({ values: 'falsy' }).trim(),
  body('bairro').optional({ values: 'falsy' }).trim(),
  body('cidade').trim().notEmpty().withMessage('Cidade é obrigatória'),
  body('uf').trim().isLength({ min: 2, max: 2 }).withMessage('UF deve ter 2 letras').toUpperCase(),
];

const tecnico = [
  body('nome').trim().notEmpty().withMessage('Nome é obrigatório'),
  body('telefone').trim().notEmpty().withMessage('Telefone é obrigatório'),
  body('email').trim().isEmail().withMessage('E-mail inválido').normalizeEmail({ gmail_remove_dots: false }),
  body('especialidade').trim().notEmpty().withMessage('Especialidade é obrigatória'),
];

const equipamento = [
  body('nome').trim().notEmpty().withMessage('Nome é obrigatório'),
  body('patrimonio').trim().notEmpty().withMessage('Patrimônio é obrigatório'),
  body('categoriaId').isUUID().withMessage('Categoria inválida'),
  body('localId').isUUID().withMessage('Local inválido'),
  body('dataAquisicao').isISO8601().withMessage('Data de aquisição inválida'),
  body('status').optional({ values: 'falsy' }).isIn(STATUS_EQUIPAMENTO).withMessage('Status inválido'),
];

const ordemServico = [
  body('equipamentoId').isUUID().withMessage('Equipamento inválido'),
  body('tecnicoId').isUUID().withMessage('Técnico inválido'),
  body('descricao').trim().isLength({ min: 5 }).withMessage('Descrição deve ter ao menos 5 caracteres'),
  body('prioridade').optional({ values: 'falsy' }).isIn(PRIORIDADES).withMessage('Prioridade inválida'),
  body('tipo').optional({ values: 'falsy' }).isIn(TIPOS_OS).withMessage('Tipo inválido'),
];

const statusOrdem = [
  body('status').isIn(STATUS_OS).withMessage('Status inválido'),
  body('observacao').optional({ values: 'falsy' }).isString().trim().isLength({ max: 1000 })
    .withMessage('Observação deve ter até 1000 caracteres'),
];

// Monta a lista final: [validar id?] + regras + handleValidation
const wrap = (rules, withId = false) => [...(withId ? [idParam] : []), ...rules, handleValidation];

module.exports = {
  validateId: [idParam, handleValidation],
  validateCategoria: wrap(categoria),
  validateCategoriaUpdate: wrap(categoria, true),
  validateLocal: wrap(local),
  validateLocalUpdate: wrap(local, true),
  validateTecnico: wrap(tecnico),
  validateTecnicoUpdate: wrap(tecnico, true),
  validateEquipamento: wrap(equipamento),
  validateEquipamentoUpdate: wrap(equipamento, true),
  validateOrdemServico: wrap(ordemServico),
  validateStatusOrdem: wrap(statusOrdem, true),
  validateEquipamentoIdParam: [
    param('equipamentoId').isUUID().withMessage('ID de equipamento inválido'),
    handleValidation,
  ],
};
