
// USUARIOS DEL SISTEMA
const USUARIOS = [
  { usuario: "admin", clave: "1234", rol: "admin", nombre: "Administradora" },
  { usuario: "sofia", clave: "5678", rol: "comun", nombre: "Sofía" },
  { usuario: "mica", clave: "9012", rol: "comun", nombre: "Micaela" }
];

// SERVICIOS DE LA PELUQUERÍA FAMA
const SERVICIOS = [
  "Corte de cabello",
  "Peinado",
  "Tintura",
  "Nutrición capilar",
  "Alisado"
];

// CARGAR LOS TURNOS GUARDADOS
function cargarTurnos() {
  const texto = localStorage.getItem("turnos");
  return texto ? JSON.parse(texto) : [];
}

// GUARDAR LOS TURNOS
function guardarTurnos(lista) {
  localStorage.setItem("turnos", JSON.stringify(lista));
}

// OBTENER EL USUARIO ACTIVO
function usuarioActivo() {
  return JSON.parse(localStorage.getItem("usuarioActivo"));
}

// PROTEGER LAS PAGINAS
function protegerPagina(rolNecesario) {
  const usuario = usuarioActivo();

  if (!usuario || (rolNecesario && usuario.rol !== rolNecesario)) {
    window.location.assign("login.html");
    return null;
  }

  return usuario;
}

// CERRAR SESION
function cerrarSesion() {
  localStorage.removeItem("usuarioActivo");
  window.location.assign("login.html");
}

// CONFIGURAR EL ENCABEZADO
function configurarEncabezado(usuario) {
  const saludo = document.getElementById("saludo");
  const btnSalir = document.getElementById("btnSalir");

  if (saludo) {
    saludo.textContent = "Hola, " + usuario.nombre;
  }

  if (btnSalir) {
    btnSalir.addEventListener("click", cerrarSesion);
  }
}

