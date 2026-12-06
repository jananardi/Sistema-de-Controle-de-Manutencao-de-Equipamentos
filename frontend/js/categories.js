// js/categories.js - Cadastro de Categorias (cadastrar, editar, excluir, listar)
// Página exclusiva do Administrador.
(() => {
    const form = document.getElementById("formCategories");
    const nomeInput = document.getElementById("nome");
    const tabela = document.getElementById("listaCategories");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const btnSalvar = form.querySelector("button[type='submit']");
    const btnCancelar = document.getElementById("btnCancelar");
    const formTitulo = document.getElementById("formTitulo");

    let categorias = [];   // lista completa carregada da API
    let editandoId = null; // id da categoria em edição (null = cadastrando nova)

    // Busca as categorias na API
    async function carregar() {
        tabela.innerHTML = linhaMensagem(2, "Carregando...");
        try {
            categorias = await apiJson("/categorias", {}, "Erro ao carregar categorias");
            renderizar(categorias);
        } catch (error) {
            console.error("Erro ao carregar categorias:", error);
            tabela.innerHTML = linhaMensagem(2, error.message);
        }
    }

    // Monta a tabela. Os botões usam data-acao/data-id (tratados por um único listener)
    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(2, "Nenhuma categoria cadastrada.");
            return;
        }
        tabela.innerHTML = lista.map((c) => `
            <tr>
                <td>${escapeHtml(c.nome)}</td>
                <td class="text-nowrap">
                    <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${c.id}">Editar</button>
                    <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${c.id}">Excluir</button>
                </td>
            </tr>`).join("");
    }

    // Volta o formulário para o modo "cadastrar"
    function limparFormulario() {
        editandoId = null;
        form.reset();
        formTitulo.textContent = "Cadastrar categoria";
        btnSalvar.textContent = "Cadastrar";
        btnCancelar.classList.add("d-none");
    }

    // Coloca os dados da categoria no formulário para edição
    function iniciarEdicao(id) {
        const categoria = categorias.find((c) => c.id === id);
        if (!categoria) return;
        editandoId = id;
        nomeInput.value = categoria.nome;
        formTitulo.textContent = "Editar categoria";
        btnSalvar.textContent = "Salvar alterações";
        btnCancelar.classList.remove("d-none");
        nomeInput.focus();
    }

    async function excluir(id) {
        if (!confirm("Deseja realmente excluir esta categoria?")) return;
        try {
            await apiJson(`/categorias/${id}`, { method: "DELETE" }, "Erro ao excluir categoria");
            notificar("Categoria excluída.");
            if (editandoId === id) limparFormulario();
            await carregar();
        } catch (error) {
            console.error("Erro ao excluir categoria:", error);
            notificar(error.message, "danger");
        }
    }

    // Salvar: POST (nova) ou PUT (edição)
    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const nome = nomeInput.value.trim();

        // Validação no front (o backend valida de novo)
        if (!nome) {
            console.warn("Nome da categoria não informado");
            notificar("Informe o nome da categoria.", "warning");
            return;
        }

        await comBotaoCarregando(btnSalvar, async () => {
            try {
                if (editandoId) {
                    await apiJson(`/categorias/${editandoId}`, corpoJson("PUT", { nome }), "Erro ao salvar categoria");
                    notificar("Categoria atualizada.");
                } else {
                    await apiJson("/categorias", corpoJson("POST", { nome }), "Erro ao salvar categoria");
                    notificar("Categoria cadastrada.");
                }
                limparFormulario();
                await carregar();
            } catch (error) {
                console.error("Erro ao salvar categoria:", error);
                notificar(error.message, "danger");
            }
        });
    });

    btnCancelar.addEventListener("click", limparFormulario);

    // Cliques nos botões Editar/Excluir da tabela
    tabela.addEventListener("click", (event) => {
        const botao = event.target.closest("button[data-acao]");
        if (!botao) return;
        if (botao.dataset.acao === "editar") iniciarEdicao(botao.dataset.id);
        if (botao.dataset.acao === "excluir") excluir(botao.dataset.id);
    });

    // Pesquisa local (filtra a lista já carregada)
    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        const termo = searchInput.value.trim().toLowerCase();
        renderizar(categorias.filter((c) => c.nome.toLowerCase().includes(termo)));
    });

    sessao.then(carregar);
})();
