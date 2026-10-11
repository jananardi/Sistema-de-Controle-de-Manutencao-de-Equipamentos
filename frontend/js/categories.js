let categories = JSON.parse(localStorage.getItem("categories"));

if (!categories || categories.length === 0) {
    categories = [
        { id: 1, nome: "Elétrica" },
        { id: 2, nome: "Mecânica" },
        { id: 3, nome: "Hidráulica" },
        { id: 4, nome: "TI / Informática" }
    ];

    localStorage.setItem("categories", JSON.stringify(categories));
}

const formCategories = document.getElementById("formCategories");
const listaCategories = document.getElementById("listaCategories");

const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

function salvarCategories() {
    localStorage.setItem("categories", JSON.stringify(categories));
}

function categoriesTableRender(lista) {

    listaCategories.innerHTML = "";

    lista.forEach(category => {

        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${category.nome}</td>
            <td>
                <button class="btn btn-sm btn-outline-primary">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="categoryExcluir(${category.id})">
                    Excluir
                </button>
            </td>
        `;

        listaCategories.appendChild(row);
    });
}

categoriesTableRender(categories);


formCategories.addEventListener("submit", function(event) {

    event.preventDefault();

    const nome = document.getElementById("nome").value.trim();

    if (nome === "") {
        alert("Informe o nome da categoria.");
        return;
    }

    const novaCategory = {
        id: Date.now(),
        nome: nome
    };

    categories.push(novaCategory);

    salvarCategories();

    categoriesTableRender(categories);

    formCategories.reset();
});

searchForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const termo = searchInput.value.toLowerCase();

    const resultado = categories.filter(category =>
        category.nome.toLowerCase().includes(termo)
    );

    categoriesTableRender(resultado);
});

function categoryExcluir(id) {

    const index = categories.findIndex(
        category => category.id === id
    );

    if (index === -1) {
        return;
    }

    categories.splice(index, 1);

    salvarCategories();

    categoriesTableRender(categories);
}