const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

// Nome do bucket onde as fotos dos equipamentos são guardadas
const supabaseBucket = process.env.SUPABASE_BUCKET || 'equipamentos-fotos';

// Avisa no console se faltar configuração, a API sobe, mas o upload de fotos não funciona
if (!supabaseUrl || !supabaseKey) {
  console.warn('SUPABASE_URL ou SUPABASE_KEY não configurados: o upload de fotos ficará indisponível.');
}

// Só cria o cliente se as variáveis existirem
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

module.exports = { supabase, supabaseBucket };
