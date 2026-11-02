const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;
const supabaseBucket = process.env.SUPABASE_BUCKET || 'equipamentos-fotos';

const supabase = createClient(supabaseUrl, supabaseKey);

exports.uploadImage = async (file) => {
  if (!file) return null;

  const fileName = `${Date.now()}_${file.originalname}`;

  const { data, error } = await supabase.storage
    .from(supabaseBucket)
    .upload(fileName, file.buffer, {
      contentType: file.mimetype,
    });

  if (error) {
    console.error('Erro no upload para o Supabase Storage:', error);
    throw new Error('Falha ao enviar a imagem');
  }

  const { data: publicUrlData } = supabase.storage
    .from(supabaseBucket)
    .getPublicUrl(fileName);

  return publicUrlData.publicUrl;
};