
// COMPROBAR QUE EL USUARIO SEA CLIENTE
const usuario = protegerPagina("comun");

// EJECUTAR EL CODIGO SI HAY UN USUARIO AUTORIZADO
if (usuario) {

  configurarEncabezado(usuario);

  const seccionReserva = document.getElementById("seccionReserva");
  const misTurnos = document.getElementById("misTurnos");

  // FUNCION PARA CREAR ELEMENTOS HTML
  function crearElemento(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);

    if (texto) {
      elemento.textContent = texto;
    }

    if (clase) {
      elemento.className = clase;
    }

    return elemento;
  }

  // CREAR EL FORMULARIO DE RESERVA
  const formulario = crearElemento("form", "", "card card-body shadow-sm");

  function agregarCampo(nombre, id, tipo) {
    const grupo = crearElemento("div", "", "mb-3");
    const etiqueta = crearElemento("label", nombre, "form-label");
    const campo = crearElemento("input", "", "form-control");

    etiqueta.htmlFor = id;
    campo.id = id;
    campo.type = tipo;
    campo.required = true;

    grupo.appendChild(etiqueta);
    grupo.appendChild(campo);
    formulario.appendChild(grupo);

    return campo;
  }

  const nombre = agregarCampo("Nombre y apellido", "nombre", "text");
  const dni = agregarCampo("DNI", "dni", "text");
  const telefono = agregarCampo("Teléfono", "telefono", "tel");

  // CREAR SELECTOR DE SERVICIOS
  const grupoServicio = crearElemento("div", "", "mb-3");
  const etiquetaServicio = crearElemento("label", "Servicio", "form-label");
  const servicio = crearElemento("select", "", "form-select");

  etiquetaServicio.htmlFor = "servicio";
  servicio.id = "servicio";
  servicio.required = true;

  const opcionInicial = crearElemento("option", "Elegí un servicio");
  opcionInicial.value = "";
  servicio.appendChild(opcionInicial);

  SERVICIOS.forEach(nombreServicio => {
    const opcion = crearElemento("option", nombreServicio);
    opcion.value = nombreServicio;
    servicio.appendChild(opcion);
  });

  grupoServicio.appendChild(etiquetaServicio);
  grupoServicio.appendChild(servicio);
  formulario.appendChild(grupoServicio);

  // CREAR CAMPO DE FECHA
  const grupoFecha = crearElemento("div", "", "mb-3");
  const etiquetaFecha = crearElemento("label", "Fecha", "form-label");
  const fecha = crearElemento("input", "", "form-control");

  etiquetaFecha.htmlFor = "fecha";
  fecha.id = "fecha";
  fecha.type = "date";
  fecha.required = true;

  // EVITAR QUE SE ELIJAN FECHAS ANTERIORES A HOY
  const hoy = new Date();
  const fechaHoy = new Date(
    hoy.getTime() - hoy.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);

  fecha.min = fechaHoy;

  grupoFecha.appendChild(etiquetaFecha);
  grupoFecha.appendChild(fecha);
  formulario.appendChild(grupoFecha);

  // CREAR SELECTOR DE HORARIOS
  const grupoHora = crearElemento("div", "", "mb-3");
  const etiquetaHora = crearElemento("label", "Horario", "form-label");
  const hora = crearElemento("select", "", "form-select");

  etiquetaHora.htmlFor = "hora";
  hora.id = "hora";
  hora.required = true;
  hora.disabled = true;

  const opcionHora = crearElemento("option", "Primero elegí una fecha");
  opcionHora.value = "";
  hora.appendChild(opcionHora);

  grupoHora.appendChild(etiquetaHora);
  grupoHora.appendChild(hora);
  formulario.appendChild(grupoHora);

  // MENSAJES Y BOTON DE RESERVA
  const mensaje = crearElemento("p", "", "mt-2");
  mensaje.setAttribute("aria-live", "polite");

  const botonReservar = crearElemento(
    "button",
    "Reservar turno",
    "btn btn-primary"
  );
  botonReservar.type = "submit";

  formulario.appendChild(botonReservar);
  formulario.appendChild(mensaje);
  seccionReserva.appendChild(formulario);

  // GENERAR HORARIOS DE ATENCION
  function generarHorarios(apertura, cierre, duracion) {
    const horarios = [];

    for (
      let minutos = apertura * 60;
      minutos < cierre * 60;
      minutos += duracion
    ) {
      const h = String(Math.floor(minutos / 60)).padStart(2, "0");
      const m = String(minutos % 60).padStart(2, "0");

      horarios.push(`${h}:${m}`);
    }

    return horarios;
  }

  // COMPROBAR SI UN HORARIO YA ESTA OCUPADO
  function estaOcupado(lista, fechaElegida, horaElegida) {
    return lista.some(turno =>
      turno.fecha === fechaElegida &&
      turno.hora === horaElegida &&
      turno.estado !== "cancelado"
    );
  }

  // MOSTRAR SOLAMENTE LOS HORARIOS LIBRES
  function horariosDisponibles(fechaElegida) {
    const turnos = cargarTurnos();

    return generarHorarios(9, 17, 30).filter(horario =>
      !estaOcupado(turnos, fechaElegida, horario)
    );
  }

  // ACTUALIZAR LOS HORARIOS CUANDO SE ELIGE UNA FECHA
  fecha.addEventListener("change", () => {
    hora.replaceChildren();

    if (!fecha.value) {
      hora.disabled = true;
      hora.appendChild(
        crearElemento("option", "Primero elegí una fecha")
      );
      return;
    }

    const libres = horariosDisponibles(fecha.value);

    hora.disabled = false;

   if (libres.length === 0) {
  const sinHorarios = crearElemento(
    "option",
    "No hay horarios disponibles"
  );

  sinHorarios.value = "";
  hora.appendChild(sinHorarios);
  return;
}

    const opcion = crearElemento("option", "Elegí un horario");
    opcion.value = "";
    hora.appendChild(opcion);

    libres.forEach(horario => {
      const opcionLibre = crearElemento("option", horario);
      opcionLibre.value = horario;
      hora.appendChild(opcionLibre);
    });
  });

  // VALIDAR Y GUARDAR UNA RESERVA
  function validarTurno() {
    const nombreIngresado = nombre.value.trim();
    const dniIngresado = dni.value.trim();
    const telefonoIngresado = telefono.value.trim();
    const servicioElegido = servicio.value;
    const fechaElegida = fecha.value;
    const horaElegida = hora.value;

    // COMPROBAR QUE TODOS LOS CAMPOS ESTEN COMPLETOS
    if (
      !nombreIngresado ||
      !dniIngresado ||
      !telefonoIngresado ||
      !servicioElegido ||
      !fechaElegida ||
      !horaElegida
    ) {
      mensaje.textContent = "Completá todos los campos.";
      return;
    }

    // VALIDAR DNI
    if (!/^\d{7,8}$/.test(dniIngresado)) {
      mensaje.textContent = "El DNI debe tener 7 u 8 números.";
      return;
    }

    // VALIDAR FECHA
    if (fechaElegida < fechaHoy) {
      mensaje.textContent = "No podés elegir una fecha pasada.";
      return;
    }

    // VALIDAR QUE SEA UN DIA LABORABLE
    const dia = new Date(fechaElegida + "T12:00:00").getDay();

    if (dia === 0 || dia === 6) {
      mensaje.textContent = "La peluquería atiende de lunes a viernes.";
      return;
    }

    // COMPROBAR QUE EL HORARIO SIGA DISPONIBLE
    const turnos = cargarTurnos();

    if (estaOcupado(turnos, fechaElegida, horaElegida)) {
      mensaje.textContent = "Ese horario ya está ocupado. Elegí otro.";
      actualizarHorarios();
      return;
    }

    // CREAR EL OBJETO DEL TURNO
    const nuevoTurno = {
      id: Date.now(),
      nombre: nombreIngresado,
      dni: dniIngresado,
      telefono: telefonoIngresado,
      servicio: servicioElegido,
      fecha: fechaElegida,
      hora: horaElegida,
      estado: "pendiente",
      usuario: usuario.usuario
    };

    // GUARDAR EL TURNO
    turnos.push(nuevoTurno);
    guardarTurnos(turnos);

    mensaje.textContent = "¡Tu turno fue reservado correctamente!";
    formulario.reset();

    hora.replaceChildren();
    hora.disabled = true;
    hora.appendChild(
      crearElemento("option", "Primero elegí una fecha")
    );

    mostrarMisTurnos();
  }

  // ACTUALIZAR LOS HORARIOS DISPONIBLES
  function actualizarHorarios() {
    fecha.dispatchEvent(new Event("change"));
  }

  // DETECTAR CUANDO SE ENVIA EL FORMULARIO
  formulario.addEventListener("submit", event => {
    event.preventDefault();
    validarTurno();
  });

  // MOSTRAR LOS TURNOS DEL CLIENTE
  function mostrarMisTurnos() {
    misTurnos.replaceChildren();

    const turnos = cargarTurnos().filter(turno =>
      turno.usuario === usuario.usuario
    );

    if (turnos.length === 0) {
      misTurnos.appendChild(
        crearElemento("p", "Todavía no tenés turnos reservados.")
      );
      return;
    }

    const tabla = crearElemento("table", "", "table table-striped");

    const encabezado = crearElemento("thead");
    const filaEncabezado = crearElemento("tr");

    const columnas = [
      "Fecha",
      "Hora",
      "Servicio",
      "Estado",
      "Acción"
    ];

    columnas.forEach(columna => {
      filaEncabezado.appendChild(
        crearElemento("th", columna)
      );
    });

    encabezado.appendChild(filaEncabezado);
    tabla.appendChild(encabezado);

    const cuerpo = crearElemento("tbody");

    turnos.forEach(turno => {
      const fila = crearElemento("tr");

      [turno.fecha, turno.hora, turno.servicio, turno.estado]
        .forEach(valor => {
          fila.appendChild(crearElemento("td", valor));
        });

      const celdaAccion = crearElemento("td");

      if (turno.estado !== "cancelado") {
        const botonCancelar = crearElemento(
          "button",
          "Cancelar",
          "btn btn-danger btn-sm"
        );

        botonCancelar.addEventListener("click", () => {
          cancelarTurno(turno.id);
        });

        celdaAccion.appendChild(botonCancelar);
      } else {
        celdaAccion.textContent = "Sin acciones";
      }

      fila.appendChild(celdaAccion);
      cuerpo.appendChild(fila);
    });

    tabla.appendChild(cuerpo);
    misTurnos.appendChild(tabla);
  }

  // CANCELAR UN TURNO DEL CLIENTE
  function cancelarTurno(id) {
    const confirmar = window.confirm(
      "¿Estás segura de que querés cancelar este turno?"
    );

    if (!confirmar) {
      return;
    }

    const turnos = cargarTurnos();

    const actualizados = turnos.map(turno => {
      if (
        turno.id === id &&
        turno.usuario === usuario.usuario
      ) {
        return { ...turno, estado: "cancelado" };
      }

      return turno;
    });

    guardarTurnos(actualizados);
    mostrarMisTurnos();
    actualizarHorarios();
  }

  // MOSTRAR LOS TURNOS AL ENTRAR A LA PAGINA
  mostrarMisTurnos();

}

