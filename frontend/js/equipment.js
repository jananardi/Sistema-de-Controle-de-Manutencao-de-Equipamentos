const API_BASE_URL = "http://localhost:3000/api";

const categoriaSelect = document.getElementById("categoria");
const localSelect = document.getElementById("local");
const formCadastro = document.getElementById("formCadastro");
const listaEquipment = document.getElementById("listaEquipment");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

let equipmentList = [];

async function carregarCategoriasSelect() {
    if (!categoriaSelect) return;
    try {
        const response = await fetch(`${API_BASE_URL}/categorias`);
        if (!response.ok) throw new Error("Erro ao carregar categorias");
        
        const categorias = await response.json();
        categoriaSelect.innerHTML = '<option value="">Selecione a Categoria</option>';

        categorias.forEach(categoria => {
            const option = document.createElement("option");
            option.value = categoria.id;
            option.textContent = categoria.nome;
            categoriaSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar opções de categorias:", error);
    }
}

async function carregarLocaisSelect() {
    if (!localSelect) return;
    try {
        const response = await fetch(`${API_BASE_URL}/locais`);
        if (!response.ok) throw new Error("Erro ao carregar locais");

        const locais = await response.json();
        localSelect.innerHTML = '<option value="">Selecione o Local</option>';

        locais.forEach(local => {
            const option = document.createElement("option");
            option.value = local.id;
            option.textContent = local.nome ? local.nome : `${local.logradouro}, ${local.cidade}`;
            localSelect.appendChild(option);
        });
    } catch (error) {
        console.error("Erro ao carregar opções de locais:", error);
    }
}

async function carregarEquipamentos(termo = "") {
    try {
        const url = termo 
            ? `${API_BASE_URL}/equipamentos?busca=${encodeURIComponent(termo)}` 
            : `${API_BASE_URL}/equipamentos`;

        const response = await fetch(url);
        if (!response.ok) throw new Error("Erro ao carregar equipamentos");

        equipmentList = await response.json();
        equipmentTableRender(equipmentList);
    } catch (error) {
        console.error("Erro ao buscar equipamentos:", error);
    }
}

function equipmentTableRender(lista) {
    if (!listaEquipment) return;
    listaEquipment.innerHTML = "";

    lista.forEach(equipment => {
        const row = document.createElement("tr");

        let statusTexto = "Ativo";
        let statusClasse = "bg-success";

        if (equipment.status === "EM_MANUTENCAO" || equipment.status === "manutencao") {
            statusTexto = "Em manutenção";
            statusClasse = "bg-warning text-dark";
        } else if (equipment.status === "INATIVO" || equipment.status === "inativo") {
            statusTexto = "Inativo";
            statusClasse = "bg-secondary";
        }

        const fotoHtml = equipment.fotoUrl 
            ? `<img src="${equipment.fotoUrl}" alt="${equipment.nome}" class="img-thumbnail" style="max-width: 50px; max-height: 50px; object-fit: cover;">` 
            : `<span class="badge bg-light text-dark border">Sem foto</span>`;

        const dataFormatada = equipment.dataAquisicao 
            ? new Date(equipment.dataAquisicao).toLocaleDateString('pt-BR') 
            : '-';

        row.innerHTML = `
            <td>${equipment.nome}</td>
            <td>${equipment.patrimonio}</td>
            <td>${equipment.categoria ? equipment.categoria.nome : 'Sem Categoria'}</td>
            <td>${equipment.local ? (equipment.local.nome || equipment.local.logradouro) : 'Sem Local'}</td>
            <td>${dataFormatada}</td>
            <td>
                <span class="badge ${statusClasse}">
                    ${statusTexto}
                </span>
            </td>
            <td>${fotoHtml}</td>
            <td>
                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="equipmentExcluir('${equipment.id}')">
                    Excluir
                </button>
            </td>
        `;

        listaEquipment.appendChild(row);
    });
}

if (formCadastro) {
    formCadastro.addEventListener("submit", async function(event) {
        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const patrimonio = document.getElementById("patrimonio").value.trim();
        const categoriaId = document.getElementById("categoria").value;
        const localId = document.getElementById("local").value;
        const dataAquisicao = document.getElementById("dataAquisicao").value;
        const status = document.getElementById("status") ? document.getElementById("status").value : "ATIVO";
        const fotoInput = document.getElementById("foto");

        if (nome === "") {
            alert("Informe o nome do equipamento.");
            return;
        }

        if (!categoriaId || !localId) {
            alert("Selecione uma Categoria e um Local validados.");
            return;
        }

        const formData = new FormData();
        formData.append("nome", nome);
        formData.append("patrimonio", patrimonio || `PAT-${Date.now().toString().slice(-5)}`);
        formData.append("categoriaId", categoriaId);
        formData.append("localId", localId);
        formData.append("dataAquisicao", dataAquisicao || new Date().toISOString());
        formData.append("status", status.toUpperCase());

        if (fotoInput && fotoInput.files[0]) {
            formData.append("foto", fotoInput.files[0]);
        }

        try {
            const response = await fetch(`${API_BASE_URL}/equipamentos`, {
                method: "POST",
                body: formData
            });

            if (!response.ok) throw new Error("Erro ao cadastrar equipamento no servidor");

            await carregarEquipamentos();
            formCadastro.reset();
            alert("Equipamento cadastrado com sucesso!");
        } catch (error) {
            console.error("Erro no POST de equipamento:", error);
            alert("Erro ao cadastrar equipamento. Verifique se o backend está em execução.");
        }
    });
}

if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const termo = searchInput.value.toLowerCase();
        carregarEquipamentos(termo);
    });
}

async function equipmentExcluir(id) {
    if (!confirm("Deseja realmente excluir este equipamento?")) return;

    try {
        const response = await fetch(`${API_BASE_URL}/equipamentos/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Erro ao excluir equipamento");

        console.log("Equipamento removido:", id);
        await carregarEquipamentos();
    } catch (error) {
        console.error("Erro ao excluir equipamento:", error);
        alert("Não foi possível excluir o equipamento.");
    }
}

carregarCategoriasSelect();
carregarLocaisSelect();
carregarEquipamentos();