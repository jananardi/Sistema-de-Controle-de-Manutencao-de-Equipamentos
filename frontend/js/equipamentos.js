let equipamentos = JSON.parse(localStorage.getItem("equipamentos"));

if (!equipamentos || equipamentos.length === 0) {
    equipamentos = [
        {
            id: 1,
            nome: "Torno CNC",
            patrimonio: "PAT-00123",
            categoria: "Usinagem",
            local: "Oficina 02",
            dataAquisicao: "15/03/2024",
            status: "ativo"
        },
        {
            id: 2,
            nome: "Compressor de Ar",
            patrimonio: "PAT-00456",
            categoria: "Pneumática",
            local: "Galpão Principal",
            dataAquisicao: "10/01/2023",
            status: "manutencao"
        }
    ];

    localStorage.setItem("equipamentos", JSON.stringify(equipamentos));
}


const categoriaSelect = document.getElementById("categoria");
const localSelect = document.getElementById("local");

const formCadastro = document.getElementById("formCadastro");
const listaEquipamentos = document.getElementById("listaEquipamentos");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");


function equipamentosTableRender(lista) {

    listaEquipamentos.innerHTML = "";

    lista.forEach(equipamento => {

        const row = document.createElement("tr");

        let statusTexto = "";
        let statusClasse = "";

        if (equipamento.status === "ativo") {
            statusTexto = "Ativo";
            statusClasse = "bg-success";
        } else if (equipamento.status === "manutencao") {
            statusTexto = "Em manutenção";
            statusClasse = "bg-warning text-dark";
        } else {
            statusTexto = "Inativo";
            statusClasse = "bg-secondary";
        }

        row.innerHTML = `
            <td>${equipamento.nome}</td>
            <td>${equipamento.patrimonio}</td>
            <td>${equipamento.categoria}</td>
            <td>${equipamento.local}</td>
            <td>${equipamento.dataAquisicao}</td>

            <td>
                <span class="badge ${statusClasse}">
                    ${statusTexto}
                </span>
            </td>

            <td>Sem foto</td>

            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="equipamentoExcluir(${equipamento.id})">
                    Excluir
                </button>
            </td>
        `;

        listaEquipamentos.appendChild(row);
    });
}


equipamentosTableRender(equipamentos);


// Cadastrar equipamento
formCadastro.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value;
    const patrimonio = document.getElementById("patrimonio").value;
    const categoria = document.getElementById("categoria").value;
    const local = document.getElementById("local").value;
    const dataAquisicao = document.getElementById("dataAquisicao").value;
    const status = document.getElementById("status").value;

    if (nome.trim() === "") {
        alert("Informe o nome do equipamento.");
        return;
    }

    const novoEquipamento = {
        id: Date.now(),
        nome: nome,
        patrimonio: patrimonio,
        categoria: categoria,
        local: local,
        dataAquisicao: dataAquisicao,
        status: status
    };

    equipamentos.push(novoEquipamento);

    localStorage.setItem(
        "equipamentos",
        JSON.stringify(equipamentos)
    );

    equipamentosTableRender(equipamentos);

    formCadastro.reset();

    alert("Equipamento cadastrado com sucesso!");
});


// Pesquisar equipamento
searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = equipamentos.filter(equipamento =>
        equipamento.nome.toLowerCase().includes(termo)
    );

    equipamentosTableRender(resultado);
});


// Carregar categorias e locais
const categorias = JSON.parse(localStorage.getItem("categorias")) || [];
const locais = JSON.parse(localStorage.getItem("locais")) || [];


// Preencher categorias
categorias.forEach(categoria => {

    const option = document.createElement("option");

    option.value = categoria.id;
    option.textContent = categoria.nome;

    categoriaSelect.appendChild(option);
});


// Preencher locais
locais.forEach(local => {

    const option = document.createElement("option");

    option.value = local.id;
    option.textContent = `${local.logradouro}, ${local.numero}`;

    localSelect.appendChild(option);
});


// Excluir equipamento
function equipamentoExcluir(id) {

    const index = equipamentos.findIndex(
        equipamento => equipamento.id === id
    );

    if (index === -1) {
        console.error("Equipamento não encontrado:", id);
        return;
    }

    equipamentos.splice(index, 1);

    localStorage.setItem(
        "equipamentos",
        JSON.stringify(equipamentos)
    );

    equipamentosTableRender(equipamentos);

    console.log("Equipamento removido:", id);
}