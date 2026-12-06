(() => {
    const form = document.getElementById("formCadastro");
    const formTitulo = document.getElementById("formTitulo");
    const tabela = document.getElementById("listaEquipment");
    const searchForm = document.getElementById("searchForm");
    const searchInput = document.getElementById("searchInput");
    const categoriaSelect = document.getElementById("categoria");
    const localSelect = document.getElementById("local");
    const fotoInput = document.getElementById("foto");
    const fotoAtual = document.getElementById("fotoAtual");
    const btnSalvar = form.querySelector("button[type='submit']");
    const btnCancelar = document.getElementById("btnCancelar");
    const campo = (id) => document.getElementById(id);

    const TEXTO_FOTO = "Imagens de até 5 MB.";
    const COLUNAS = 8;

    let equipamentos = [];
    let editandoId = null;
    let usuario = null;

    // Preenche os selects de Categoria e Local
    async function carregarOpcoes() {
        try {
            const [categorias, locais] = await Promise.all([
                apiJson("/categorias", {}, "Erro ao carregar categorias"),
                apiJson("/locais", {}, "Erro ao carregar locais")
            ]);
            preencherSelect(categoriaSelect, categorias, "Selecione uma categoria", (c) => c.nome);
            preencherSelect(localSelect, locais, "Selecione um local", (l) => `${l.nome} - ${l.cidade}/${l.uf}`);

            if (!categorias.length || !locais.length) {
                console.warn("Cadastre categorias e locais antes dos equipamentos");
                notificar("Cadastre ao menos uma categoria e um local antes de cadastrar equipamentos.", "warning");
            }
        } catch (error) {
            console.error("Erro ao carregar categorias/locais:", error);
            notificar(error.message, "danger");
        }
    }

    // Lista/pesquisa equipamentos (a pesquisa por nome/patrimônio é feita no backend)
    async function carregar(termo = "") {
        tabela.innerHTML = linhaMensagem(COLUNAS, "Carregando...");
        try {
            const query = termo ? `?busca=${encodeURIComponent(termo)}` : "";
            equipamentos = await apiJson(`/equipamentos${query}`, {}, "Erro ao carregar equipamentos");
            renderizar(equipamentos);
        } catch (error) {
            console.error("Erro ao carregar equipamentos:", error);
            tabela.innerHTML = linhaMensagem(COLUNAS, error.message);
        }
    }

    function renderizar(lista) {
        if (!lista.length) {
            tabela.innerHTML = linhaMensagem(COLUNAS, "Nenhum equipamento encontrado.");
            return;
        }
        const admin = ehAdmin(usuario);
        tabela.innerHTML = lista.map((eq) => `
            <tr>
                <td>${escapeHtml(eq.nome)}</td>
                <td>${escapeHtml(eq.patrimonio)}</td>
                <td>${escapeHtml(eq.categoria ? eq.categoria.nome : "-")}</td>
                <td>${escapeHtml(eq.local ? eq.local.nome : "-")}</td>
                <td>${formatarDataDia(eq.dataAquisicao)}</td>
                <td>${badge(STATUS_EQUIPAMENTO_UI, eq.status)}</td>
                <td>${eq.fotoUrl
                    ? `<a href="${escapeHtml(eq.fotoUrl)}" target="_blank" rel="noopener"><img src="${escapeHtml(eq.fotoUrl)}" alt="Foto de ${escapeHtml(eq.nome)}" class="foto-mini"></a>`
                    : `<span class="badge bg-light text-dark border">Sem foto</span>`}</td>
                <td class="text-nowrap">
                    <a class="btn btn-sm btn-outline-secondary" href="history.html?equipamento=${eq.id}">Histórico</a>
                    ${admin ? `
                        <button class="btn btn-sm btn-outline-primary" data-acao="editar" data-id="${eq.id}">Editar</button>
                        <button class="btn btn-sm btn-outline-danger" data-acao="excluir" data-id="${eq.id}">Excluir</button>` : ""}
                </td>
            </tr>`).join("");
    }

    function limparFormulario() {
        editandoId = null;
        form.reset();
        formTitulo.textContent = "Cadastrar equipamento";
        btnSalvar.textContent = "Cadastrar equipamento";
        btnCancelar.classList.add("d-none");
        fotoAtual.textContent = TEXTO_FOTO;
    }

    function iniciarEdicao(id) {
        const eq = equipamentos.find((e) => e.id === id);
        if (!eq) return;
        editandoId = id;
        campo("nome").value = eq.nome;
        campo("patrimonio").value = eq.patrimonio;
        categoriaSelect.value = eq.categoriaId;
        localSelect.value = eq.localId;
        campo("dataAquisicao").value = paraInputDate(eq.dataAquisicao);
        campo("status").value = eq.status;
        fotoInput.value = "";
        fotoAtual.textContent = eq.fotoUrl
            ? "Este equipamento já tem foto. Escolha outra imagem apenas se quiser substituí-la."
            : TEXTO_FOTO;
        formTitulo.textContent = "Editar equipamento";
        btnSalvar.textContent = "Salvar alterações";
        btnCancelar.classList.remove("d-none");
        form.scrollIntoView({ behavior: "smooth" });
    }

    async function excluir(id) {
        if (!confirm("Deseja realmente excluir este equipamento? A foto também será removida.")) return;
        try {
            await apiJson(`/equipamentos/${id}`, { method: "DELETE" }, "Erro ao excluir equipamento");
            notificar("Equipamento excluído.");
            if (editandoId === id) limparFormulario();
            await carregar(searchInput.value.trim());
        } catch (error) {
            console.error("Erro ao excluir equipamento:", error);
            notificar(error.message, "danger");
        }
    }

    form.addEventListener("submit", async (event) => {
        event.preventDefault();

        const dados = {
            nome: campo("nome").value.trim(),
            patrimonio: campo("patrimonio").value.trim(),
            categoriaId: categoriaSelect.value,
            localId: localSelect.value,
            dataAquisicao: campo("dataAquisicao").value,
            status: campo("status").value
        };
        const foto = fotoInput.files[0];

        // Validações no front
        if (!dados.nome || !dados.patrimonio || !dados.categoriaId || !dados.localId || !dados.dataAquisicao) {
            console.warn("Formulário de equipamento incompleto:", dados);
            notificar("Preencha nome, patrimônio, categoria, local e data de aquisição.", "warning");
            return;
        }
        if (!editandoId && !foto) {
            notificar("Selecione uma foto do equipamento.", "warning");
            return;
        }
        if (foto && foto.size > 5 * 1024 * 1024) {
            notificar("A imagem deve ter no máximo 5 MB.", "warning");
            return;
        }

        // FormData = multipart/form-data (necessário para enviar o arquivo da foto)
        const formData = new FormData();
        Object.entries(dados).forEach(([chave, valor]) => formData.append(chave, valor));
        if (foto) formData.append("foto", foto);

        await comBotaoCarregando(btnSalvar, async () => {
            try {
                if (editandoId) {
                    await apiJson(`/equipamentos/${editandoId}`, { method: "PUT", body: formData }, "Erro ao salvar equipamento");
                    notificar("Equipamento atualizado.");
                } else {
                    await apiJson("/equipamentos", { method: "POST", body: formData }, "Erro ao salvar equipamento");
                    notificar("Equipamento cadastrado.");
                }
                limparFormulario();
                await carregar();
            } catch (error) {
                console.error("Erro ao salvar equipamento:", error);
                notificar(error.message, "danger");
            }
        });
    });

    btnCancelar.addEventListener("click", limparFormulario);

    tabela.addEventListener("click", (event) => {
        const botao = event.target.closest("button[data-acao]");
        if (!botao) return;
        if (botao.dataset.acao === "editar") iniciarEdicao(botao.dataset.id);
        if (botao.dataset.acao === "excluir") excluir(botao.dataset.id);
    });

    searchForm.addEventListener("submit", (event) => {
        event.preventDefault();
        carregar(searchInput.value.trim());
    });

    sessao.then((u) => {
        usuario = u;
        if (ehAdmin(usuario)) carregarOpcoes(); // só o Admin usa o formulário
        carregar();
    });
})();
