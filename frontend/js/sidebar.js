const btnSidebar = document.getElementById("btnSidebar");
const sidebar = document.querySelector(".sidebar");

btnSidebar.addEventListener("click", function () {
    sidebar.classList.toggle("collapsed");
});