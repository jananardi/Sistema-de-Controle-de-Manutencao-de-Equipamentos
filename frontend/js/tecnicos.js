let tecnicos = JSON.parse(localStorage.getItem("tecnicos"));

if (!tecnicos || tecnicos.length === 0) {
    tecnicos = [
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

    localStorage.setItem("tecnicos", JSON.stringify(tecnicos));
}

const formTecnico = document.getElementById("formTecnico");
const listaTecnicos = document.getElementById("listaTecnicos");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

function salvarTecnicos() {
    localStorage.setItem("tecnicos", JSON.stringify(tecnicos));
}

function tecnicosTableRender(lista) {
    listaTecnicos.innerHTML = "";

    lista.forEach(tecnico => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${tecnico.nome}</td>
            <td>${tecnico.telefone}</td>
            <td>${tecnico.email}</td>
            <td>
                <span class="badge bg-secondary">
                    ${tecnico.especialidade}
                </span>
            </td>
            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="tecnicoExcluir(${tecnico.id})">
                    Excluir
                </button>
            </td>
        `;

        listaTecnicos.appendChild(row);
    });
}

tecnicosTableRender(tecnicos);

formTecnico.addEventListener("submit", function(event) {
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

    tecnicos.push(novoTecnico);

    salvarTecnicos();
    tecnicosTableRender(tecnicos);

    formTecnico.reset();

    alert("Técnico cadastrado com sucesso!");
});

searchForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = tecnicos.filter(tecnico =>
        tecnico.nome.toLowerCase().includes(termo)
    );

    tecnicosTableRender(resultado);
});

function tecnicoExcluir(id) {
    const index = tecnicos.findIndex(
        tecnico => tecnico.id === id
    );

    if (index === -1) {
        return;
    }

    tecnicos.splice(index, 1);

    salvarTecnicos();
    tecnicosTableRender(tecnicos);
}