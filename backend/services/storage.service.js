const { supabase, supabaseBucket } = require('../config/supabase');
const httpError = require('../utils/httpError');

// Envia a imagem e devolve a URL pública (ou null se não houver arquivo)
exports.uploadImage = async (file) => {
  if (!file) return null;

  if (!supabase) {
    throw httpError(503, 'Upload de imagens indisponível: Supabase Storage não configurado');
  }

  // Nome único: data atual + nome original sem caracteres especiais
  const nomeSeguro = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
  const fileName = `${Date.now()}_${nomeSeguro}`;

  const { error } = await supabase.storage
    .from(supabaseBucket)
    .upload(fileName, file.buffer, { contentType: file.mimetype });

  if (error) {
    console.error('Erro no upload para o Supabase Storage:', error);
    throw httpError(502, 'Falha ao enviar a imagem');
  }

  // O bucket precisa ser PÚBLICO para esta URL abrir no navegador
  const { data } = supabase.storage.from(supabaseBucket).getPublicUrl(fileName);
  console.log('Imagem enviada ao Storage:', fileName);
  return data.publicUrl;
};

// Remove uma imagem a partir da URL pública (usado ao trocar a foto ou excluir o equipamento)
exports.deleteImage = async (publicUrl) => {
  if (!publicUrl || !supabase) return;
  try {
    // Extrai o nome do arquivo que vem depois de "/<bucket>/"
    const marcador = `/${supabaseBucket}/`;
    const indice = publicUrl.indexOf(marcador);
    if (indice === -1) return;
    const fileName = decodeURIComponent(publicUrl.slice(indice + marcador.length));

    const { error } = await supabase.storage.from(supabaseBucket).remove([fileName]);
    if (error) console.warn('Não foi possível remover a imagem antiga:', error.message);
  } catch (error) {
    // Falhar ao apagar a foto não deve impedir a operação principal
    console.warn('Erro ao remover imagem do Storage:', error.message);
  }
};
