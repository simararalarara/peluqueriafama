
// Protege la página: solamente puede entrar la administradora.
const usuario = protegerPagina("admin");

if (usuario) {
  configurarEncabezado(usuario);

  const resumen = document.getElementById("resumen");
  const filtros = document.getElementById("filtros");
  const tablaTurnos = document.getElementById("tablaTurnos");

  // Crea elementos HTML de forma segura.
  function crearElemento(etiqueta, texto, clase) {
    const elemento = document.createElement(etiqueta);

    if (texto) elemento.textContent = texto;
    if (clase) elemento.className = clase;

    return elemento;
  }

  // Crea las tarjetas con las estadísticas.
  function mostrarResumen() {
    resumen.replaceChildren();

    const turnos = cargarTurnos();

    const pendientes = turnos.filter(t => t.estado === "pendiente").length;
    const confirmados = turnos.filter(t => t.estado === "confirmado").length;
    const cancelados = turnos.filter(t => t.estado === "cancelado").length;

    const datos = [
      ["Total de turnos", turnos.length],
      ["Pendientes", pendientes],
      ["Confirmados", confirmados],
      ["Cancelados", cancelados]
    ];

    const fila = crearElemento("div", "", "row g-3");

    datos.forEach(dato => {
      const columna = crearElemento("div", "", "col-12 col-sm-6 col-lg-3");
      const tarjeta = crearElemento("div", "", "card card-body shadow-sm h-100");
      const titulo = crearElemento("h5", dato[0], "card-title");
      const cantidad = crearElemento("p", dato[1].toString(), "fs-3 fw-bold mb-0");

      tarjeta.appendChild(titulo);
      tarjeta.appendChild(cantidad);
      columna.appendChild(tarjeta);
      fila.appendChild(columna);
    });

    resumen.appendChild(fila);
  }

  // Crea los filtros y la búsqueda.
  function crearFiltros() {
    filtros.replaceChildren();

    const fila = crearElemento("div", "", "row g-3");

    const grupoFecha = crearElemento("div", "", "col-12 col-md-4");
    const labelFecha = crearElemento("label", "Filtrar por fecha", "form-label");
    const inputFecha = crearElemento("input", "", "form-control");

    inputFecha.type = "date";
    inputFecha.id = "filtroFecha";
    labelFecha.htmlFor = "filtroFecha";

    grupoFecha.appendChild(labelFecha);
    grupoFecha.appendChild(inputFecha);

    const grupoEstado = crearElemento("div", "", "col-12 col-md-4");
    const labelEstado = crearElemento("label", "Filtrar por estado", "form-label");
    const selectEstado = crearElemento("select", "", "form-select");

    selectEstado.id = "filtroEstado";
    labelEstado.htmlFor = "filtroEstado";

    const estados = [
      ["todos", "Todos los estados"],
      ["pendiente", "Pendiente"],
      ["confirmado", "Confirmado"],
      ["cancelado", "Cancelado"]
    ];

    estados.forEach(estado => {
      const opcion = crearElemento("option", estado[1]);
      opcion.value = estado[0];
      selectEstado.appendChild(opcion);
    });

    grupoEstado.appendChild(labelEstado);
    grupoEstado.appendChild(selectEstado);

    const grupoBusqueda = crearElemento("div", "", "col-12 col-md-4");
    const labelBusqueda = crearElemento("label", "Buscar por nombre o DNI", "form-label");
    const inputBusqueda = crearElemento("input", "", "form-control");

    inputBusqueda.type = "search";
    inputBusqueda.id = "buscarTurno";
    inputBusqueda.placeholder = "Escribí un nombre o DNI";
    labelBusqueda.htmlFor = "buscarTurno";

    grupoBusqueda.appendChild(labelBusqueda);
    grupoBusqueda.appendChild(inputBusqueda);

    fila.appendChild(grupoFecha);
    fila.appendChild(grupoEstado);
    fila.appendChild(grupoBusqueda);
    filtros.appendChild(fila);

    // Cada vez que cambia un filtro, se actualiza la tabla.
    inputFecha.addEventListener("change", aplicarFiltros);
    selectEstado.addEventListener("change", aplicarFiltros);
    inputBusqueda.addEventListener("input", aplicarFiltros);
  }

  // Filtra los turnos según los datos ingresados.
  function aplicarFiltros() {
    const fechaElegida = document.getElementById("filtroFecha").value;
    const estadoElegido = document.getElementById("filtroEstado").value;
    const busqueda = document.getElementById("buscarTurno").value
      .trim()
      .toLowerCase();

    let turnos = cargarTurnos();

    if (fechaElegida) {
      turnos = turnos.filter(t => t.fecha === fechaElegida);
    }

    if (estadoElegido !== "todos") {
      turnos = turnos.filter(t => t.estado === estadoElegido);
    }

    if (busqueda) {
      turnos = turnos.filter(t =>
        t.nombre.toLowerCase().includes(busqueda) ||
        t.dni.includes(busqueda)
      );
    }

    mostrarTabla(turnos);
  }

  // Muestra los turnos en una tabla.
  function mostrarTabla(lista) {
    tablaTurnos.replaceChildren();

    if (lista.length === 0) {
      tablaTurnos.appendChild(
        crearElemento("p", "No se encontraron turnos.", "alert alert-info")
      );
      return;
    }

    const contenedor = crearElemento("div", "", "table-responsive");
    const tabla = crearElemento("table", "", "table table-striped table-hover");

    const encabezado = crearElemento("thead");
    const filaEncabezado = crearElemento("tr");

    const columnas = [
      "Fecha", "Hora", "Nombre", "DNI",
      "Teléfono", "Servicio", "Estado", "Usuario", "Acciones"
    ];

    columnas.forEach(columna => {
      filaEncabezado.appendChild(crearElemento("th", columna));
    });

    encabezado.appendChild(filaEncabezado);
    tabla.appendChild(encabezado);

    const cuerpo = crearElemento("tbody");

    lista.forEach(turno => {
      const fila = crearElemento("tr");

      const valores = [
        turno.fecha,
        turno.hora,
        turno.nombre,
        turno.dni,
        turno.telefono,
        turno.servicio,
        turno.estado,
        turno.usuario
      ];

      valores.forEach(valor => {
        fila.appendChild(crearElemento("td", String(valor)));
      });

      const celdaAcciones = crearElemento("td");

      if (turno.estado === "pendiente") {
        const botonConfirmar = crearElemento(
          "button", "Confirmar", "btn btn-success btn-sm me-1 mb-1"
        );

        botonConfirmar.addEventListener("click", () => {
          cambiarEstado(turno.id, "confirmado");
        });

        celdaAcciones.appendChild(botonConfirmar);
      }

      if (turno.estado !== "cancelado") {
        const botonCancelar = crearElemento(
          "button", "Cancelar", "btn btn-danger btn-sm mb-1"
        );

        botonCancelar.addEventListener("click", () => {
          cambiarEstado(turno.id, "cancelado");
        });

        celdaAcciones.appendChild(botonCancelar);
      }

      if (turno.estado === "cancelado") {
        celdaAcciones.textContent = "Sin acciones";
      }

      fila.appendChild(celdaAcciones);
      cuerpo.appendChild(fila);
    });

    tabla.appendChild(cuerpo);
    contenedor.appendChild(tabla);
    tablaTurnos.appendChild(contenedor);
  }

  // Cambia el estado de un turno y guarda los cambios.
  function cambiarEstado(id, nuevoEstado) {
    if (nuevoEstado === "cancelado") {
      const confirmar = window.confirm(
        "¿Seguro que querés cancelar este turno?"
      );

      if (!confirmar) return;
    }

    const turnos = cargarTurnos();

    const actualizados = turnos.map(turno => {
      if (turno.id === id) {
        return { ...turno, estado: nuevoEstado };
      }

      return turno;
    });

    guardarTurnos(actualizados);

    mostrarResumen();
    aplicarFiltros();
  }

  // Inicia el panel de administración.
  crearFiltros();
  mostrarResumen();
  aplicarFiltros();
}
