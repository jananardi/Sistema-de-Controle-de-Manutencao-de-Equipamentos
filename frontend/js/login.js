const firebaseConfig = {
    apiKey: "SUA_API_KEY_AQUI",
    authDomain: "seu-projeto.firebaseapp.com",
    projectId: "seu-projeto-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abcdef123456"
};

if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();

const formLogin = document.getElementById("formLogin");
const btnRegister = document.getElementById("btnRegister");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const loginAlert = document.getElementById("loginAlert");

function exibirErro(mensagem, isSuccess = false) {
    if (loginAlert) {
        loginAlert.textContent = mensagem;
        loginAlert.className = isSuccess ? "alert alert-success" : "alert alert-danger";
        loginAlert.classList.remove("d-none");
    } else {
        alert(mensagem);
    }
}

if (formLogin) {
    formLogin.addEventListener("submit", async function(event) {
        event.preventDefault();

        const email = emailInput.value.trim();
        const password = passwordInput.value;

        try {
            const userCredential = await auth.signInWithEmailAndPassword(email, password);
            const idToken = await userCredential.user.getIdToken();

            localStorage.setItem("userToken", idToken);
            localStorage.setItem("userEmail", userCredential.user.email);

            window.location.href = "dashboard.html";
        } catch (error) {
            console.error(error);
            exibirErro("E-mail ou senha incorretos.");
        }
    });
}

if (btnRegister) {
    btnRegister.addEventListener("click", async function() {
        const email = emailInput.value.trim();
        const password = passwordInput.value;

        if (!email || !password) {
            exibirErro("Preencha e-mail e senha para criar a conta.");
            return;
        }

        try {
            const userCredential = await auth.createUserWithEmailAndPassword(email, password);
            const idToken = await userCredential.user.getIdToken();

            localStorage.setItem("userToken", idToken);
            localStorage.setItem("userEmail", userCredential.user.email);

            exibirErro("Conta criada com sucesso! Redirecionando...", true);
            setTimeout(() => {
                window.location.href = "dashboard.html";
            }, 1500);
        } catch (error) {
            console.error(error);
            let msg = "Erro ao criar conta.";
            if (error.code === 'auth/weak-password') msg = "A senha deve ter pelo menos 6 caracteres.";
            if (error.code === 'auth/email-already-in-use') msg = "Este e-mail já está cadastrado.";
            exibirErro(msg);
        }
    });
}