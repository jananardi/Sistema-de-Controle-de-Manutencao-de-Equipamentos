const API_URL = "http://localhost:3000/api/tecnicos";

const formTechnical = document.getElementById("formTechnical");
const listaTechnicians = document.getElementById("listaTechnicians");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

let technicians = [];

async function carregarTecnicos() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Erro ao carregar técnicos");
        
        technicians = await response.json();
        techniciansTableRender(technicians);
    } catch (error) {
        console.error("Erro no GET de técnicos:", error);
    }
}

function techniciansTableRender(lista) {
    if (!listaTechnicians) return;
    listaTechnicians.innerHTML = "";

    lista.forEach(technician => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${technician.nome}</td>
            <td>${technician.telefone || '-'}</td>
            <td>${technician.email}</td>
            <td>
                <span class="badge bg-secondary">
                    ${technician.especialidade || 'Geral'}
                </span>
            </td>
            <td>
                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="technicianExcluir('${technician.id}')">
                    Excluir
                </button>
            </td>
        `;

        listaTechnicians.appendChild(row);
    });
}

if (formTechnical) {
    formTechnical.addEventListener("submit", async function(event) {
        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const telefone = document.getElementById("telefone").value.trim();
        const email = document.getElementById("email").value.trim();
        const especialidade = document.getElementById("especialidade").value.trim();

        if (nome === "" || email === "") {
            alert("Informe o nome e o e-mail do técnico.");
            return;
        }

        const novoTecnico = {
            nome: nome,
            telefone: telefone,
            email: email,
            especialidade: especialidade || "Geral"
        };

        try {
            const response = await fetch(API_URL, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(novoTecnico)
            });

            if (!response.ok) throw new Error("Erro ao salvar técnico");

            await carregarTecnicos();
            formTechnical.reset();
            alert("Técnico cadastrado com sucesso!");
        } catch (error) {
            console.error("Erro no POST de técnico:", error);
            alert("Erro ao cadastrar técnico no servidor.");
        }
    });
}

if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const termo = searchInput.value.toLowerCase();

        const resultado = technicians.filter(technician =>
            technician.nome.toLowerCase().includes(termo) ||
            technician.email.toLowerCase().includes(termo) ||
            technician.especialidade.toLowerCase().includes(termo)
        );

        techniciansTableRender(resultado);
    });
}

async function technicianExcluir(id) {
    if (!confirm("Deseja realmente excluir este técnico?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Erro ao excluir técnico");

        await carregarTecnicos();
    } catch (error) {
        console.error("Erro no DELETE de técnico:", error);
        alert("Não foi possível excluir o técnico.");
    }
}

carregarTecnicos();