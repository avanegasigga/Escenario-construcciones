"use strict";

document.addEventListener("DOMContentLoaded", iniciarAplicacion);

function iniciarAplicacion() {

    const botonCalcular =
        document.getElementById("calcularButton");

    const usoAnimales =
        document.getElementById("usoAnimales");

    const tipoAnimal =
        document.getElementById("tipoAnimal");

    botonCalcular.addEventListener(
        "click",
        calcular
    );

    usoAnimales.addEventListener(
        "change",
        function () {

            if (usoAnimales.value === "NO") {

                tipoAnimal.value = "NO_APLICA";
                tipoAnimal.disabled = true;

            } else {

                tipoAnimal.disabled = false;

                if (
                    usoAnimales.value === "SI" &&
                    tipoAnimal.value === "NO_APLICA"
                ) {
                    tipoAnimal.value = "";
                }
            }
        }
    );
}


function calcular() {

    const datos = obtenerDatos();

    if (!validarDatos(datos)) {
        return;
    }

    const distanciaMinima =
        calcularDistanciaMinima(
            datos.tension,
            datos.distanciaEje
        );

    const cumpleDistancia =
        calcularCumplimientoDistancia(
            datos.distanciaEje,
            distanciaMinima
        );

    const puedeAlbergarPersonas =
        calcularAlberguePersonas(
            datos.estructuraSegura,
            datos.serviciosBasicos,
            datos.espaciosSuficientes
        );

    const puedeAlbergarAnimales =
        calcularAlbergueAnimales(
            datos.usoAnimales
        );

    const albergueFinal =
        calcularAlbergueFinal(
            datos.albergaPersonas,
            puedeAlbergarPersonas,
            puedeAlbergarAnimales
        );

    const condicionAlbergue =
        calcularCondicionAlbergue(
            albergueFinal
        );

    const escenario =
        calcularEscenario(
            datos.tipoConstruccion,
            cumpleDistancia,
            condicionAlbergue
        );

    const gestion =
        calcularGestion(
            escenario
        );

    mostrarResultados({
        distanciaMinima,
        cumpleDistancia,
        puedeAlbergarPersonas,
        puedeAlbergarAnimales,
        albergueFinal,
        condicionAlbergue,
        escenario,
        gestion
    });

    aplicarEstilosResultados({
        distanciaMinima,
        cumpleDistancia,
        condicionAlbergue,
        escenario
    });

    desplazarAResultados();
}


function obtenerDatos() {

    return {
        tipoConstruccion:
            valor("tipoConstruccion"),

        uso:
            valor("uso"),

        tension:
            valor("tension"),

        distanciaEjeTexto:
            valor("distanciaEje"),

        distanciaEje:
            Number(valor("distanciaEje")),

        albergaPersonas:
            valor("albergaPersonas"),

        estructuraSegura:
            valor("estructuraSegura"),

        serviciosBasicos:
            valor("serviciosBasicos"),

        espaciosSuficientes:
            valor("espaciosSuficientes"),

        usoAnimales:
            valor("usoAnimales"),

        tipoAnimal:
            valor("tipoAnimal")
    };
}


function validarDatos(datos) {

    if (datos.tipoConstruccion === "") {
        return mostrarError(
            "Seleccione el tipo de construcción."
        );
    }

    if (datos.uso === "") {
        return mostrarError(
            "Seleccione el uso de la construcción."
        );
    }

    if (datos.tension === "") {
        return mostrarError(
            "Seleccione el nivel de tensión."
        );
    }

    if (datos.distanciaEjeTexto === "") {
        return mostrarError(
            "Ingrese la distancia al eje."
        );
    }

    if (Number.isNaN(datos.distanciaEje)) {
        return mostrarError(
            "La distancia al eje debe ser un número válido."
        );
    }

    if (datos.distanciaEje < 0) {
        return mostrarError(
            "La distancia al eje no puede ser negativa."
        );
    }

    if (datos.albergaPersonas === "") {
        return mostrarError(
            "Seleccione si la construcción alberga personas."
        );
    }

    if (datos.estructuraSegura === "") {
        return mostrarError(
            "Seleccione si la estructura es segura."
        );
    }

    if (datos.serviciosBasicos === "") {
        return mostrarError(
            "Seleccione si cuenta con servicios básicos."
        );
    }

    if (datos.espaciosSuficientes === "") {
        return mostrarError(
            "Seleccione si cuenta con espacios suficientes."
        );
    }

    if (datos.usoAnimales === "") {
        return mostrarError(
            "Seleccione si existe uso de animales."
        );
    }

    if (
        datos.usoAnimales === "SI" &&
        (
            datos.tipoAnimal === "" ||
            datos.tipoAnimal === "NO_APLICA"
        )
    ) {
        return mostrarError(
            "Seleccione un tipo de animal."
        );
    }

    return true;
}


function calcularDistanciaMinima(
    tension,
    distanciaEje
) {

    if (distanciaEje === 0) {
        return "PROHIBIDO";
    }

    const distancias = {
        "230": 13.3,
        "500": 23.6,
        "500D": 27.1
    };

    return distancias[tension] || "";
}


function calcularCumplimientoDistancia(
    distanciaEje,
    distanciaMinima
) {

    if (distanciaMinima === "PROHIBIDO") {
        return "PROHIBIDO";
    }

    if (distanciaMinima === "") {
        return "";
    }

    if (distanciaEje >= distanciaMinima) {
        return "CUMPLE";
    }

    return "NO CUMPLE";
}


function calcularAlberguePersonas(
    estructuraSegura,
    serviciosBasicos,
    espaciosSuficientes
) {

    if (
        estructuraSegura === "SI" &&
        serviciosBasicos === "SI" &&
        espaciosSuficientes === "SI"
    ) {
        return "SI";
    }

    return "NO";
}


function calcularAlbergueAnimales(
    usoAnimales
) {

    if (usoAnimales === "SI") {
        return "SI";
    }

    return "NO";
}


function calcularAlbergueFinal(
    albergaPersonas,
    puedeAlbergarPersonas,
    puedeAlbergarAnimales
) {

    if (
        albergaPersonas === "SI" ||
        puedeAlbergarPersonas === "SI" ||
        puedeAlbergarAnimales === "SI"
    ) {
        return "SI";
    }

    return "NO";
}


function calcularCondicionAlbergue(
    albergueFinal
) {

    if (albergueFinal === "NO") {
        return "CUMPLE";
    }

    return "NO CUMPLE";
}


function calcularEscenario(
    tipoConstruccion,
    cumpleDistancia,
    condicionAlbergue
) {

    if (
        cumpleDistancia === "CUMPLE" &&
        condicionAlbergue === "CUMPLE"
    ) {
        return "ESCENARIO I";
    }

    if (
        cumpleDistancia === "CUMPLE" &&
        condicionAlbergue === "NO CUMPLE"
    ) {
        return "ESCENARIO II";
    }

    if (
        tipoConstruccion === "ESTRUCTURA" &&
        cumpleDistancia === "NO CUMPLE" &&
        condicionAlbergue === "CUMPLE"
    ) {
        return "ESCENARIO III";
    }

    if (
        tipoConstruccion === "EDIFICACION" &&
        cumpleDistancia === "NO CUMPLE" &&
        condicionAlbergue === "CUMPLE"
    ) {
        return "ESCENARIO IV";
    }

    if (
        cumpleDistancia === "NO CUMPLE" &&
        condicionAlbergue === "NO CUMPLE"
    ) {
        return "ESCENARIO V";
    }

    if (
        tipoConstruccion === "ESTRUCTURA" &&
        cumpleDistancia === "PROHIBIDO" &&
        condicionAlbergue === "CUMPLE"
    ) {
        return "ESCENARIO VI";
    }

    if (
        cumpleDistancia === "PROHIBIDO"
    ) {
        return "ESCENARIO VII";
    }

    return "SIN CLASIFICAR";
}


function calcularGestion(
    escenario
) {

    const gestiones = {
        "ESCENARIO I":
            "INFORME Y CIERRE DE AVISO",

        "ESCENARIO II":
            "PROPUESTA DE CONVIVENCIA Y CIERRE",

        "ESCENARIO III":
            "ANÁLISIS DE FACTORES DE RIESGO. POSIBLE CONVIVENCIA O RETIRO DE CONSTRUCCIÓN",

        "ESCENARIO IV":
            "RETIRO DE LA CONSTRUCCIÓN",

        "ESCENARIO V":
            "RETIRO DE LA CONSTRUCCIÓN",

        "ESCENARIO VI":
            "RETIRO DE LA CONSTRUCCIÓN",

        "ESCENARIO VII":
            "RETIRO DE LA CONSTRUCCIÓN"
    };

    return (
        gestiones[escenario] ||
        "SIN GESTIÓN CALCULADA"
    );
}


function mostrarResultados(
    resultados
) {

    let distanciaMostrada = "-";

    if (
        resultados.distanciaMinima ===
        "PROHIBIDO"
    ) {
        distanciaMostrada =
            "PROHIBIDO";

    } else if (
        typeof resultados.distanciaMinima ===
        "number"
    ) {
        distanciaMostrada =
            resultados.distanciaMinima
                .toFixed(1) + " m";
    }

    asignarTexto(
        "distanciaMinima",
        distanciaMostrada
    );

    asignarTexto(
        "cumpleDistancia",
        resultados.cumpleDistancia
    );

    asignarTexto(
        "puedeAlbergarPersonas",
        resultados.puedeAlbergarPersonas
    );

    asignarTexto(
        "puedeAlbergarAnimales",
        resultados.puedeAlbergarAnimales
    );

    asignarTexto(
        "albergueFinal",
        resultados.albergueFinal
    );

    asignarTexto(
        "condicionAlbergue",
        resultados.condicionAlbergue
    );

    asignarTexto(
        "escenario",
        resultados.escenario
    );

    asignarTexto(
        "gestion",
        resultados.gestion
    );
}


function aplicarEstilosResultados(
    resultados
) {

    aplicarEstiloResultado(
        "distanciaMinima",
        resultados.distanciaMinima
    );

    aplicarEstiloResultado(
        "cumpleDistancia",
        resultados.cumpleDistancia
    );

    aplicarEstiloResultado(
        "condicionAlbergue",
        resultados.condicionAlbergue
    );

    aplicarEstiloResultado(
        "escenario",
        resultados.escenario
    );
}


function aplicarEstiloResultado(
    elementoId,
    valorResultado
) {

    const elemento =
        document.getElementById(elementoId);

    elemento.classList.remove(
        "result-success",
        "result-warning",
        "result-danger",
        "result-prohibited"
    );

    if (
        valorResultado === "CUMPLE" ||
        valorResultado === "ESCENARIO I"
    ) {
        elemento.classList.add(
            "result-success"
        );

        return;
    }

    if (
        valorResultado === "NO CUMPLE" ||
        valorResultado === "ESCENARIO II" ||
        valorResultado === "ESCENARIO III"
    ) {
        elemento.classList.add(
            "result-warning"
        );

        return;
    }

    if (
        valorResultado === "ESCENARIO IV" ||
        valorResultado === "ESCENARIO V" ||
        valorResultado === "ESCENARIO VI" ||
        valorResultado === "ESCENARIO VII"
    ) {
        elemento.classList.add(
            "result-danger"
        );

        return;
    }

    if (valorResultado === "PROHIBIDO") {
        elemento.classList.add(
            "result-prohibited"
        );
    }
}


function valor(
    elementoId
) {

    const elemento =
        document.getElementById(elementoId);

    return elemento.value.trim();
}


function asignarTexto(
    elementoId,
    texto
) {

    const elemento =
        document.getElementById(elementoId);

    elemento.textContent =
        texto || "-";
}


function mostrarError(
    mensaje
) {

    window.alert(mensaje);

    return false;
}


function desplazarAResultados() {

    if (window.innerWidth <= 1120) {

        document
            .querySelector(".results-column")
            .scrollIntoView({
                behavior: "smooth",
                block: "start"
            });
    }
}