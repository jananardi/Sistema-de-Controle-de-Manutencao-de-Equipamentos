const formLogin = document.getElementById("formLogin");
const btnRegister = document.getElementById("btnRegister");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginAlert = document.getElementById("loginAlert");
const btnEntrar = formLogin.querySelector("button[type='submit']");

// Se o usuário já estiver logado, vai direto para o Dashboard
const cancelarVerificacao = auth.onAuthStateChanged((user) => {
    cancelarVerificacao();
    if (user) window.location.href = "dashboard.html";
});

// Mostra uma mensagem de erro (vermelha) ou sucesso (verde) acima do formulário
function exibirMensagem(mensagem, sucesso = false) {
    loginAlert.textContent = mensagem;
    loginAlert.className = sucesso ? "alert alert-success" : "alert alert-danger";
}

// Traduz os códigos de erro do Firebase para mensagens em português
function traduzirErroFirebase(error) {
    switch (error.code) {
        case "auth/invalid-credential":
        case "auth/wrong-password":
        case "auth/user-not-found":
            return "E-mail ou senha incorretos.";
        case "auth/invalid-email":
            return "E-mail inválido.";
        case "auth/too-many-requests":
            return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
        case "auth/network-request-failed":
            return "Sem conexão com a internet.";
        case "auth/weak-password":
            return "A senha deve ter pelo menos 6 caracteres.";
        case "auth/email-already-in-use":
            return "Este e-mail já está cadastrado.";
        default:
            return "Não foi possível autenticar. Tente novamente.";
    }
}

// Habilita/desabilita os botões durante a requisição
function travarBotoes(travar) {
    btnEntrar.disabled = travar;
    btnRegister.disabled = travar;
}

// Entrar: login com e-mail e senha
formLogin.addEventListener("submit", async (event) => {
    event.preventDefault();
    travarBotoes(true);

    try {
        await auth.signInWithEmailAndPassword(emailInput.value.trim(), passwordInput.value);
        console.log("Login realizado com sucesso");
        window.location.href = "dashboard.html";
    } catch (error) {
        console.error("Erro no login:", error.code, error.message);
        exibirMensagem(traduzirErroFirebase(error));
        travarBotoes(false);
    }
});

// Criar nova conta: o usuário novo entra como Técnico
// (ou Administrador, se o e-mail estiver em ADMIN_EMAILS no backend)
btnRegister.addEventListener("click", async () => {
    const email = emailInput.value.trim();
    const password = passwordInput.value;

    if (!email || !password) {
        console.warn("Tentativa de cadastro sem e-mail ou senha");
        exibirMensagem("Preencha e-mail e senha para criar a conta.");
        return;
    }

    travarBotoes(true);
    try {
        await auth.createUserWithEmailAndPassword(email, password);
        exibirMensagem("Conta criada com sucesso! Redirecionando...", true);
        setTimeout(() => (window.location.href = "dashboard.html"), 1000);
    } catch (error) {
        console.error("Erro ao criar conta:", error.code, error.message);
        exibirMensagem(traduzirErroFirebase(error));
        travarBotoes(false);
    }
});
