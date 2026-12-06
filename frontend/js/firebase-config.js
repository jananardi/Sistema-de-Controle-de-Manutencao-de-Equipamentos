const firebaseConfig = {
  apiKey: "AIzaSyB7UNfrp4ZKTFSQXnrRVVujwGLBoJdDNs4",
  authDomain: "sistema-manutencao-9ae00.firebaseapp.com",
  projectId: "sistema-manutencao-9ae00",
  storageBucket: "sistema-manutencao-9ae00.firebasestorage.app",
  messagingSenderId: "883380865100",
  appId: "1:883380865100:web:85f1a63cc641399fe28ce9",
  measurementId: "G-DZQ4RPR9TE"
};

// Inicializa o Firebase e cria o objeto "auth" usado no login, logout e apiFetch
firebase.initializeApp(firebaseConfig);
const auth = firebase.auth();
