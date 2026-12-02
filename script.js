// Controles de navegacion y accesibilidad
const btnMenu = document.getElementById("btnMenu");
const menuPrincipal = document.getElementById("menuPrincipal");

btnMenu.addEventListener("click", function () {
    const abierto = menuPrincipal.classList.toggle("abierto");
    btnMenu.setAttribute("aria-expanded", abierto);
});

const btnTamanoTexto = document.getElementById("btnTamanoTexto");
btnTamanoTexto.addEventListener("click", function () {
    const activo = document.body.classList.toggle("letra-grande");
    btnTamanoTexto.setAttribute("aria-pressed", activo);
    btnTamanoTexto.textContent = activo ? "Letra normal" : "Letra mas grande";
});

const btnAltoContraste = document.getElementById("btnAltoContraste");
btnAltoContraste.addEventListener("click", function () {
    const activo = document.body.classList.toggle("alto-contraste");
    btnAltoContraste.setAttribute("aria-pressed", activo);
    btnAltoContraste.textContent = activo ? "Contraste estandar" : "Alto contraste";
});

// Planificador de rutas, hora sugerida de salida y tramos
const formularioRuta = document.getElementById("formularioRuta");
const inputOrigen = document.getElementById("origen");
const inputDestino = document.getElementById("destino");
const selectTipoHora = document.getElementById("tipoHora");
const inputHora = document.getElementById("hora");
const selectMargen = document.getElementById("margenSeguridad");
const errorRuta = document.getElementById("errorRuta");

const subtituloResultados = document.getElementById("subtituloResultados");
const horaSugeridaTexto = document.getElementById("horaSugeridaTexto");
const detalleSalidaTexto = document.getElementById("detalleSalidaTexto");
const listaRutas = document.getElementById("listaRutas");
const tituloDetalleRuta = document.getElementById("tituloDetalleRuta");
const listaTramos = document.getElementById("listaTramos");
const mapaRealLima = document.getElementById("mapaRealLima");
const etiquetaZonaMapa = document.getElementById("etiquetaZonaMapa");
const avisoRecalculo = document.getElementById("avisoRecalculo");

let rutasActuales = [];
let rutaActivaIndex = 0;

document.getElementById("btnIntercambiar").addEventListener("click", function () {
    const temp = inputOrigen.value;
    inputOrigen.value = inputDestino.value;
    inputDestino.value = temp;
});

function calcularHoraConOffset(horaStr, deltaMinutos) {
    const partes = horaStr.split(":");
    const horas = parseInt(partes[0], 10);
    const minutos = parseInt(partes[1], 10);
    let total = (horas * 60 + minutos + deltaMinutos) % 1440;
    if (total < 0) total += 1440;
    const hFinal = String(Math.floor(total / 60)).padStart(2, "0");
    const mFinal = String(total % 60).padStart(2, "0");
    return hFinal + ":" + mFinal;
}

function obtenerUrlMapa(origen, destino) {
    const texto = (origen + " " + destino).toLowerCase();

    if (texto.includes("monterrico") || texto.includes("villa") || texto.includes("surco") || texto.includes("molina")) {
        return {
            zona: "Zona Sur / Este de Lima (referencia)",
            url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.0150%2C-12.1650%2C-76.9200%2C-12.0750&layer=mapnik&marker=-12.1041%2C-76.9636"
        };
    }

    if (texto.includes("olivos") || texto.includes("smp") || texto.includes("martin") || texto.includes("norte")) {
        return {
            zona: "Zona Norte / Centro de Lima (referencia)",
            url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.0950%2C-12.0650%2C-77.0150%2C-11.9800&layer=mapnik&marker=-12.0150%2C-77.0550"
        };
    }

    return {
        zona: "Zona Oeste / Centro-Sur de Lima (referencia)",
        url: "https://www.openstreetmap.org/export/embed.html?bbox=-77.1050%2C-12.1350%2C-77.0150%2C-12.0650&layer=mapnik&marker=-12.1000%2C-77.0600"
    };
}

function actualizarMapa(origen, destino) {
    const info = obtenerUrlMapa(origen, destino);
    mapaRealLima.src = info.url;
    etiquetaZonaMapa.textContent = info.zona;
}

function generarRutas(origen, destino) {
    return [
        {
            tipo: "recomendada",
            etiqueta: "Recomendada",
            servicio: "Corredor + Bus local",
            minutos: 45,
            rango: "40 - 50 min",
            tarifa: 3.50,
            transbordos: 1,
            detalle: "Equilibrio entre puntualidad y costo combinando eje troncal con paradero cercano.",
            tramos: [
                { modo: "Caminata · 5 min", titulo: "Salida desde " + origen, desc: "Camina 350 m hacia el paradero principal del corredor." },
                { modo: "Corredor · 28 min", titulo: "Tramo troncal", desc: "Aborda unidad troncal hasta el punto de transbordo." },
                { modo: "Bus local · 12 min", titulo: "Conexion hacia " + destino, desc: "Transbordo directo de 1 cuadra y llegada al destino." }
            ]
        },
        {
            tipo: "rapida",
            etiqueta: "Mas rapida",
            servicio: "Troncal Metropolitano / Expreso",
            minutos: 36,
            rango: "32 - 42 min",
            tarifa: 4.20,
            transbordos: 1,
            detalle: "Menor tiempo total usando carril segregado en hora punta.",
            tramos: [
                { modo: "Alimentador · 10 min", titulo: "Acceso desde " + origen, desc: "Ingreso rapido hacia estacion troncal." },
                { modo: "Expreso · 20 min", titulo: "Via exclusiva", desc: "Recorrido directo con paradas seleccionadas." },
                { modo: "Caminata · 6 min", titulo: "Llegada a " + destino, desc: "Caminata final de 450 m senalizada." }
            ]
        },
        {
            tipo: "economica",
            etiqueta: "Mas economica",
            servicio: "Linea urbana directa",
            minutos: 58,
            rango: "52 - 68 min",
            tarifa: 2.00,
            transbordos: 0,
            detalle: "Una sola unidad sin transbordos y con la menor tarifa referencial.",
            tramos: [
                { modo: "Caminata · 4 min", titulo: "Paradero inicial en " + origen, desc: "Abordaje en avenida principal." },
                { modo: "Bus urbano · 50 min", titulo: "Ruta continua sin transbordos", desc: "Recorrido directo por avenidas conectadas." },
                { modo: "Caminata · 4 min", titulo: "Descenso en " + destino, desc: "Paradero final a 2 cuadras del destino." }
            ]
        }
    ];
}

function actualizarBannerSalida(ruta) {
    const tipo = selectTipoHora.value;
    const hora = inputHora.value || "08:00";
    const margen = parseInt(selectMargen.value, 10) || 10;

    if (tipo === "llegada") {
        const horaSalida = calcularHoraConOffset(hora, -(ruta.minutos + margen));
        horaSugeridaTexto.textContent = "Sal a las " + horaSalida;
        detalleSalidaTexto.textContent = "Considera " + ruta.minutos + " min de viaje (" + ruta.rango + ") + " + margen + " min de margen preventivo para llegar a las " + hora + ".";
    } else {
        const horaLlegada = calcularHoraConOffset(hora, ruta.minutos);
        horaSugeridaTexto.textContent = "Llegada estimada: " + horaLlegada;
        detalleSalidaTexto.textContent = "Saliendo a las " + hora + " con un recorrido estimado de " + ruta.minutos + " min (" + ruta.rango + ").";
    }
}

function renderizarDetalleTramos(ruta) {
    tituloDetalleRuta.textContent = ruta.servicio + " (" + ruta.rango + " · S/ " + ruta.tarifa.toFixed(2) + ")";
    listaTramos.innerHTML = "";

    ruta.tramos.forEach(function (tramo, idx) {
        const li = document.createElement("li");
        li.className = idx === 1 ? "tramo-item tramo-item--transbordo" : "tramo-item";
        li.innerHTML =
            '<span class="tramo-item__modo">' + tramo.modo + '</span>' +
            '<strong>' + tramo.titulo + '</strong>' +
            '<span>' + tramo.desc + '</span>';
        listaTramos.appendChild(li);
    });
}

function renderizarRutas(lista) {
    listaRutas.innerHTML = "";

    lista.forEach(function (ruta, indice) {
        const card = document.createElement("article");
        card.className = indice === rutaActivaIndex ? "ruta-card seleccionada" : "ruta-card";
        card.setAttribute("tabindex", "0");

        const textoTransbordos = ruta.transbordos === 0 ? "Sin transbordos" : ruta.transbordos + " transbordo";

        card.innerHTML =
            '<div class="ruta-card__top">' +
                '<span class="ruta-card__tag">' + ruta.etiqueta + '</span>' +
                '<strong>' + ruta.minutos + ' min</strong>' +
            '</div>' +
            '<h4>' + ruta.servicio + '</h4>' +
            '<ul class="ruta-card__lista">' +
                '<li><strong>Rango estimado:</strong> ' + ruta.rango + '</li>' +
                '<li><strong>Tarifa ref.:</strong> S/ ' + ruta.tarifa.toFixed(2) + '</li>' +
                '<li><strong>Conexion:</strong> ' + textoTransbordos + '</li>' +
            '</ul>' +
            '<div class="ruta-card__detalle">' + ruta.detalle + '</div>';

        function seleccionarTarjeta() {
            rutaActivaIndex = indice;
            document.querySelectorAll(".ruta-card").forEach(function (item) {
                item.classList.remove("seleccionada");
            });
            card.classList.add("seleccionada");
            actualizarBannerSalida(ruta);
            renderizarDetalleTramos(ruta);
        }

        card.addEventListener("click", seleccionarTarjeta);
        card.addEventListener("keydown", function (e) {
            if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                seleccionarTarjeta();
            }
        });

        listaRutas.appendChild(card);
    });

    if (lista[rutaActivaIndex]) {
        actualizarBannerSalida(lista[rutaActivaIndex]);
        renderizarDetalleTramos(lista[rutaActivaIndex]);
    }
}

function ejecutarBusqueda(origen, destino, hora) {
    rutaActivaIndex = 0;
    avisoRecalculo.hidden = true;
    rutasActuales = generarRutas(origen, destino);
    const etiquetaHora = selectTipoHora.value === "llegada" ? "Meta de llegada: " : "Salida: ";
    subtituloResultados.textContent = 'De "' + origen + '" hacia "' + destino + '" · ' + etiquetaHora + hora;
    renderizarRutas(rutasActuales);
    actualizarMapa(origen, destino);
}

// Carga inicial
ejecutarBusqueda("San Miguel", "Miraflores", "08:00");

document.querySelectorAll(".chip-ejemplo").forEach(function (chip) {
    chip.addEventListener("click", function () {
        inputOrigen.value = chip.dataset.origen;
        inputDestino.value = chip.dataset.destino;
        inputHora.value = chip.dataset.hora;
        selectTipoHora.value = chip.dataset.modo;
        errorRuta.hidden = true;
        ejecutarBusqueda(chip.dataset.origen, chip.dataset.destino, chip.dataset.hora);
    });
});

formularioRuta.addEventListener("submit", function (event) {
    event.preventDefault();

    const origen = inputOrigen.value.trim();
    const destino = inputDestino.value.trim();
    const hora = inputHora.value;

    if (!origen || !destino || !hora) {
        errorRuta.textContent = "Completa punto de partida, destino y hora.";
        errorRuta.hidden = false;
        return;
    }

    errorRuta.hidden = true;
    ejecutarBusqueda(origen, destino, hora);
    document.getElementById("resultadosBloque").scrollIntoView({ behavior: "smooth" });
});

document.querySelectorAll(".btn-orden").forEach(function (boton) {
    boton.addEventListener("click", function () {
        document.querySelectorAll(".btn-orden").forEach(function (b) {
            b.classList.remove("activo");
        });
        boton.classList.add("activo");

        const criterio = boton.dataset.orden;
        const copia = rutasActuales.slice();

        if (criterio === "rapida") {
            copia.sort(function (a, b) { return a.minutos - b.minutos; });
        } else if (criterio === "economica") {
            copia.sort(function (a, b) { return a.tarifa - b.tarifa; });
        } else if (criterio === "menosTransbordos") {
            copia.sort(function (a, b) { return a.transbordos - b.transbordos; });
        }

        rutaActivaIndex = 0;
        rutasActuales = copia;
        renderizarRutas(rutasActuales);
    });
});

// Guardar ruta frecuente y simulacion de recalculo por alerta
document.getElementById("btnGuardarFavorita").addEventListener("click", function () {
    const origen = inputOrigen.value.trim() || "San Miguel";
    const destino = inputDestino.value.trim() || "Miraflores";
    this.textContent = "Guardada (" + origen + " → " + destino + ")";
});

document.getElementById("btnSimularAlertaRuta").addEventListener("click", function () {
    avisoRecalculo.hidden = false;
});

document.getElementById("btnAplicarAlternativa").addEventListener("click", function () {
    const idxRapida = rutasActuales.findIndex(function (r) { return r.tipo === "rapida"; });
    if (idxRapida !== -1) {
        rutaActivaIndex = idxRapida;
        renderizarRutas(rutasActuales);
    }
    avisoRecalculo.hidden = true;
});

// Filtros, confirmaciones y modal de reportes comunitarios
const modalReporte = document.getElementById("modalReporte");
const btnAbrirReporte = document.getElementById("btnAbrirReporte");
const btnCerrarModal = document.getElementById("btnCerrarModal");
const formularioReporte = document.getElementById("formularioReporte");
const listaAlertas = document.getElementById("listaAlertas");
const errorReporte = document.getElementById("errorReporte");

btnAbrirReporte.addEventListener("click", function () {
    errorReporte.hidden = true;
    modalReporte.hidden = false;
});

btnCerrarModal.addEventListener("click", function () {
    modalReporte.hidden = true;
});

document.querySelectorAll(".btn-filtro").forEach(function (btn) {
    btn.addEventListener("click", function () {
        document.querySelectorAll(".btn-filtro").forEach(function (b) { b.classList.remove("activo"); });
        btn.classList.add("activo");
        const filtro = btn.dataset.filtro;

        document.querySelectorAll("#listaAlertas .alerta").forEach(function (alerta) {
            alerta.hidden = filtro !== "todas" && alerta.dataset.nivel !== filtro;
        });
    });
});

function enlazarBotonConfirmar(boton) {
    boton.addEventListener("click", function () {
        if (boton.classList.contains("confirmado")) return;
        const votos = parseInt(boton.dataset.votos, 10) + 1;
        boton.dataset.votos = votos;
        boton.classList.add("confirmado");
        boton.textContent = "Confirmado (" + votos + ")";
    });
}

document.querySelectorAll(".btn-confirmar").forEach(enlazarBotonConfirmar);

const reportesRegistrados = new Set();

formularioReporte.addEventListener("submit", function (event) {
    event.preventDefault();

    const nivel = document.getElementById("tipoIncidencia").value;
    const ubicacion = document.getElementById("ubicacionIncidencia").value.trim();
    const detalle = document.getElementById("detalleIncidencia").value.trim();

    if (!ubicacion || !detalle) {
        errorReporte.textContent = "Ingresa la avenida o paradero y una descripcion breve.";
        errorReporte.hidden = false;
        return;
    }

    const claveDuplicado = (nivel + "|" + ubicacion).toLowerCase();
    if (reportesRegistrados.has(claveDuplicado)) {
        errorReporte.textContent = "Ya registraste una alerta similar en ese punto hace unos instantes.";
        errorReporte.hidden = false;
        return;
    }

    reportesRegistrados.add(claveDuplicado);
    errorReporte.hidden = true;

    const etiquetas = {
        alta: "Congestion alta",
        media: "Paradero saturado",
        baja: "Flujo regular"
    };

    const nuevaAlerta = document.createElement("article");
    nuevaAlerta.className = "alerta alerta--" + nivel;
    nuevaAlerta.dataset.nivel = nivel;
    nuevaAlerta.innerHTML =
        '<div class="alerta__top">' +
            '<span class="etiqueta-estado estado--' + nivel + '">' + etiquetas[nivel] + '</span>' +
            '<span class="alerta__tiempo">Hace 1 min</span>' +
        '</div>' +
        '<h3>' + ubicacion + '</h3>' +
        '<p>' + detalle + '</p>' +
        '<div class="alerta__pie">' +
            '<small>Reporte comunitario</small>' +
            '<button type="button" class="btn-confirmar" data-votos="1">Confirmar (1)</button>' +
        '</div>';

    enlazarBotonConfirmar(nuevaAlerta.querySelector(".btn-confirmar"));
    listaAlertas.prepend(nuevaAlerta);
    formularioReporte.reset();
    modalReporte.hidden = true;
});

// Preguntas frecuentes
document.querySelectorAll(".faq__pregunta").forEach(function (boton) {
    boton.addEventListener("click", function () {
        const respuesta = boton.nextElementSibling;
        const signo = boton.querySelector(".faq__signo");
        const abierto = boton.getAttribute("aria-expanded") === "true";

        boton.setAttribute("aria-expanded", !abierto);
        respuesta.hidden = abierto;
        signo.textContent = abierto ? "+" : "-";
    });
});

// Botones de descarga y contacto
const mensajeDescarga = document.getElementById("mensajeDescarga");
document.querySelectorAll(".btn-descarga").forEach(function (boton) {
    boton.addEventListener("click", function () {
        mensajeDescarga.textContent = "Prototipo movil para " + boton.dataset.plataforma + " disponible en validacion academica. Puedes probar el flujo completo aqui mismo.";
        mensajeDescarga.hidden = false;
    });
});

const formularioContacto = document.getElementById("formularioContacto");
const feedbackContacto = document.getElementById("feedbackContacto");

formularioContacto.addEventListener("submit", function (event) {
    event.preventDefault();

    const nombre = document.getElementById("nombreContacto").value.trim();
    const correo = document.getElementById("correoContacto").value.trim();
    const mensaje = document.getElementById("mensajeContacto").value.trim();

    if (!nombre || !correo || !mensaje) {
        feedbackContacto.className = "aviso-error";
        feedbackContacto.textContent = "Completa nombre, correo y mensaje.";
        feedbackContacto.hidden = false;
        return;
    }

    if (!correo.includes("@") || !correo.includes(".")) {
        feedbackContacto.className = "aviso-error";
        feedbackContacto.textContent = "Ingresa un correo electronico con formato valido.";
        feedbackContacto.hidden = false;
        return;
    }

    feedbackContacto.className = "aviso-exito";
    feedbackContacto.textContent = "Gracias, " + nombre + ". Tu comentario fue registrado correctamente.";
    feedbackContacto.hidden = false;
    formularioContacto.reset();
});
