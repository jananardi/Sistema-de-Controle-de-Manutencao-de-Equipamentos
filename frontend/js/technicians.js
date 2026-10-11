let technicians = JSON.parse(localStorage.getItem("technicians"));

if (!technicians || technicians.length === 0) {
    technicians  = [
        {
            id: 1,
            nome: "Carlos Pereira",
            telefone: "(11) 98765-4321",
            email: "carlos.pereira@empresa.com",
            especialidade: "Mecânica Geral"
        },
        {
            id: 2,
            nome: "Mariana Silva Souza",
            telefone: "(19) 99123-8877",
            email: "mariana.silva@empresa.com",
            especialidade: "Pneumática e Hidráulica"
        },
        {
            id: 3,
            nome: "Roberto Carlos Santos",
            telefone: "(13) 99876-1122",
            email: "roberto.carlos@empresa.com",
            especialidade: "Elétrica e Automação"
        }
    ];

    localStorage.setItem("technicians", JSON.stringify(technicians));
}

const formTechnical = document.getElementById("formTechnical");
const listaTechnicians = document.getElementById("listaTechnicians");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

function saveTechnicians() {
    localStorage.setItem("technicians", JSON.stringify(technicians));
}

function techniciansTableRender(lista) {
    listaTechnicians.innerHTML = "";

    lista.forEach(technician => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${technician.nome}</td>
            <td>${technician.telefone}</td>
            <td>${technician.email}</td>
            <td>
                <span class="badge bg-secondary">
                    ${technician.especialidade}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="technicianExcluir(${technician.id})">
                    Excluir
                </button>
            </td>
        `;

        listaTechnicians.appendChild(row);
    });
}

techniciansTableRender(technicians);

formTechnical.addEventListener("submit", function(event) {
    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();
    const telefone = document.getElementById("telefone").value.trim();
    const email = document.getElementById("email").value.trim();
    const especialidade = document.getElementById("especialidade").value.trim();

    if (nome === "") {
        alert("Informe o nome do técnico.");
        return;
    }

    const novoTecnico = {
        id: Date.now(),
        nome: nome,
        telefone: telefone,
        email: email,
        especialidade: especialidade
    };

    technicians.push(novoTecnico);

    saveTechnicians();
    techniciansTableRender(technicians);

    formTechnical.reset();

    alert("Técnico cadastrado com sucesso!");
});

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = technicians.filter(technician =>
        technician.nome.toLowerCase().includes(termo)
    );

    techniciansTableRender(resultado);
});

function technicianExcluir(id) {
    const index = technicians.findIndex(
        technician => technician.id === id
    );

    if (index === -1) {
        return;
    }

    technicians.splice(index, 1);

    saveTechnicians();
    techniciansTableRender(technicians);
}