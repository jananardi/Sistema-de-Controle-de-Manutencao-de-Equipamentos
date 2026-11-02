const btnSidebar = document.getElementById("btnSidebar");
const sidebar = document.querySelector(".sidebar");

const token = localStorage.getItem("userToken");
const isLoginPage = window.location.pathname.includes("login.html");

if (!token && !isLoginPage) {
    window.location.href = "login.html";
}

btnSidebar.addEventListener("click", function () {
    sidebar.classList.toggle("collapsed");
});