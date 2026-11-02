const API_URL = "http://localhost:3000/api/categorias";

const formCategories = document.getElementById("formCategories");
const listaCategories = document.getElementById("listaCategories");
const searchForm = document.getElementById("searchForm");
const searchInput = document.getElementById("searchInput");

let categories = [];
let categoryEditingId = null;

async function carregarCategorias() {
    try {
        const response = await fetch(API_URL);
        if (!response.ok) throw new Error("Erro ao carregar categorias");
        
        categories = await response.json();
        categoriesTableRender(categories);
    } catch (error) {
        console.error("Erro no GET de categorias:", error);
    }
}

function categoriesTableRender(lista) {
    if (!listaCategories) return;
    listaCategories.innerHTML = "";

    lista.forEach(category => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${category.nome}</td>
            <td>
                <button 
                    class="btn btn-sm btn-outline-primary"
                    onclick="categoryEditar('${category.id}', '${category.nome}')">
                    Editar
                </button>

                <button 
                    class="btn btn-sm btn-outline-danger"
                    onclick="categoryExcluir('${category.id}')">
                    Excluir
                </button>
            </td>
        `;

        listaCategories.appendChild(row);
    });
}

if (formCategories) {
    formCategories.addEventListener("submit", async function(event) {
        event.preventDefault();

        const nomeInput = document.getElementById("nome");
        const nome = nomeInput ? nomeInput.value.trim() : "";

        if (nome === "") {
            alert("Informe o nome da categoria.");
            return;
        }

        try {
            let response;
            
            if (categoryEditingId) {
                response = await fetch(`${API_URL}/${categoryEditingId}`, {
                    method: "PUT",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nome })
                });
            } else {
                response = await fetch(API_URL, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ nome })
                });
            }

            if (!response.ok) throw new Error("Erro ao salvar categoria");

            categoryEditingId = null;
            formCategories.reset();
            
            const btnSubmit = formCategories.querySelector("button[type='submit']");
            if (btnSubmit) btnSubmit.textContent = "Cadastrar";

            await carregarCategorias();
        } catch (error) {
            console.error("Erro ao salvar categoria:", error);
            alert("Não foi possível salvar a categoria.");
        }
    });
}

function categoryEditar(id, nomeAtual) {
    const nomeInput = document.getElementById("nome");
    if (nomeInput) {
        nomeInput.value = nomeAtual;
        categoryEditingId = id;

        const btnSubmit = formCategories.querySelector("button[type='submit']");
        if (btnSubmit) btnSubmit.textContent = "Atualizar";
    }
}

if (searchForm) {
    searchForm.addEventListener("submit", function(event) {
        event.preventDefault();
        const termo = searchInput.value.toLowerCase();

        const resultado = categories.filter(category =>
            category.nome.toLowerCase().includes(termo)
        );

        categoriesTableRender(resultado);
    });
}

async function categoryExcluir(id) {
    if (!confirm("Deseja realmente excluir esta categoria?")) return;

    try {
        const response = await fetch(`${API_URL}/${id}`, {
            method: "DELETE"
        });

        if (!response.ok) throw new Error("Erro ao excluir categoria");

        await carregarCategorias();
    } catch (error) {
        console.error("Erro ao excluir categoria:", error);
        alert("Não foi possível excluir a categoria.");
    }
}

carregarCategorias();