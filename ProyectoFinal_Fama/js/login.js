document.getElementById("formLogin").addEventListener("submit", (event) => {

  // Evita que la pagina se recargue al enviar el formulario
  event.preventDefault();

  // Obtener los datos ingresados
  const usuario = document.getElementById("usuario").value.trim();
  const clave = document.getElementById("clave").value;

  // Buscar si existe el usuario y la contraseña
  const encontrado = USUARIOS.find(u =>
    u.usuario === usuario && u.clave === clave
  );

  // Comprobar si los datos son incorrectos
  if (!encontrado) {
    const mensaje = document.getElementById("mensaje");
    mensaje.textContent = "Usuario o contraseña incorrectos";
    return;
  }

  // Guardar los datos de la sesion
  const sesion = {
    usuario: encontrado.usuario,
    nombre: encontrado.nombre,
    rol: encontrado.rol
  };

  localStorage.setItem("usuarioActivo", JSON.stringify(sesion));

  // Redirigir segun el tipo de usuario
  if (encontrado.rol === "admin") {
    window.location.assign("panel.html");
  } else {
    window.location.assign("index.html");
  }

});

