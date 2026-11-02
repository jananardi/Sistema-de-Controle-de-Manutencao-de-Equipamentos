const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/locais', require('./routes/location.routes'));
app.use('/api/categorias', require('./routes/category.routes'));
app.use('/api/tecnicos', require('./routes/technician.routes'));
app.use('/api/dashboard', require('./routes/dashboard.routes'));
app.use('/api/equipamentos', require('./routes/equipment.routes'));
app.use('/api/ordens', require('./routes/work-order.routes'));

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend rodando na porta ${PORT}`);
});