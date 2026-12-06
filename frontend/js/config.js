const API_PRODUCAO = "https://sistema-manutencao-tvzu.onrender.com/api";
const API_LOCAL = "http://localhost:3000/api";

const API_BASE_URL = ["localhost", "127.0.0.1"].includes(window.location.hostname)
    ? API_LOCAL
    : API_PRODUCAO;
