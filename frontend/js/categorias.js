let categorias = JSON.parse(localStorage.getItem("categorias"));

if (!categorias || categorias.length === 0) {
    categorias = [
        { id: 1, nome: "Elétrica" },
        { id: 2, nome: "Mecânica" },
        { id: 3, nome: "Hidráulica" },
        { id: 4, nome: "TI / Informática" }
    ];

    localStorage.setItem("categorias", JSON.stringify(categorias));
}

const formCategoria = document.getElementById("formCategoria");
const listaCategorias = document.getElementById("listaCategorias");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

function salvarCategorias() {
    localStorage.setItem("categorias", JSON.stringify(categorias));
}

function categoriasTableRender(lista) {

    listaCategorias.innerHTML = "";

    lista.forEach(categoria => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${categoria.nome}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="categoriaExcluir(${categoria.id})">
                    Excluir
                </button>
            </td>
        `;

        listaCategorias.appendChild(row);
    });
}

categoriasTableRender(categorias);


formCategoria.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();

    if (nome === "") {
        alert("Informe o nome da categoria.");
        return;
    }

    const novaCategoria = {
        id: Date.now(),
        nome: nome
    };

    categorias.push(novaCategoria);

    salvarCategorias();

    categoriasTableRender(categorias);

    formCategoria.reset();
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = categorias.filter(categoria =>
        categoria.nome.toLowerCase().includes(termo)
    );

    categoriasTableRender(resultado);
});

function categoriaExcluir(id) {

    const index = categorias.findIndex(
        categoria => categoria.id === id
    );

    if (index === -1) {
        return;
    }

    categorias.splice(index, 1);

    salvarCategorias();

    categoriasTableRender(categorias);
}