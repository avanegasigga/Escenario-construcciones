"use strict";

document.addEventListener("DOMContentLoaded", () => {
    const form = document.getElementById("evaluationForm");
    const usoAnimales = document.getElementById("usoAnimales");
    const tipoAnimal = document.getElementById("tipoAnimal");
    const aviso = document.getElementById("aviso");

    // Aviso: evitar caracteres no numericos, incluidos e, +, - y puntos.
    aviso.addEventListener("input", () => {
        aviso.value = aviso.value.replace(/[^0-9]/g, "");
    });

    function actualizarTipoAnimal() {
        if (usoAnimales.value === "NO") {
            tipoAnimal.value = "NO_APLICA";
            tipoAnimal.disabled = true;
        } else {
            tipoAnimal.disabled = false;
            if (usoAnimales.value === "SI" && tipoAnimal.value === "NO_APLICA") {
                tipoAnimal.value = "";
            }
        }
    }
    usoAnimales.addEventListener("change", actualizarTipoAnimal);
    actualizarTipoAnimal();
    form.addEventListener("submit", event => {
        event.preventDefault();
        calcular();
    });
});

function valor(id) {
    return document.getElementById(id).value.trim();
}
function error(mensaje, id) {
    window.alert(mensaje);
    if (id) document.getElementById(id).focus();
    return false;
}
function obtenerDatos() {
    const distanciaEjeTexto = valor("distanciaEje");
    return {
        aviso: valor("aviso"), linea: valor("linea"), torre: valor("torre"), zona: valor("zona"),
        tipoConstruccion: valor("tipoConstruccion"), uso: valor("uso"),
        tension: valor("tension"), distanciaEjeTexto,
        distanciaEje: distanciaEjeTexto === "" ? NaN : Number(distanciaEjeTexto),
        albergaPersonas: valor("albergaPersonas"),
        estructuraSegura: valor("estructuraSegura"),
        serviciosBasicos: valor("serviciosBasicos"),
        espaciosSuficientes: valor("espaciosSuficientes"),
        usoAnimales: valor("usoAnimales"), tipoAnimal: valor("tipoAnimal")
    };
}
function validarDatos(d) {
    if (!/^[0-9]+$/.test(d.aviso) || !/[1-9]/.test(d.aviso)) return error("Aviso debe contener un número entero positivo.", "aviso");
    if (!d.linea) return error("Seleccione una Línea.", "linea");
    if (!d.zona) return error("Seleccione una Zona.", "zona");
    if (!d.torre) return error("Ingrese la Torre.", "torre");
    if (!/^[\p{L}\p{N}]+$/u.test(d.torre)) return error("Torre solo admite letras y números, sin espacios ni símbolos.", "torre");
    if (!d.tipoConstruccion) return error("Seleccione el tipo de construcción.", "tipoConstruccion");
    if (!d.uso) return error("Seleccione el uso.", "uso");
    if (!d.tension) return error("Seleccione el nivel de tensión.", "tension");
    if (!Number.isFinite(d.distanciaEje) || d.distanciaEje < 0) return error("Ingrese una distancia al eje válida, mayor o igual a 0.", "distanciaEje");
    for (const [id, nombre] of [["albergaPersonas","Alberga Personas"],["estructuraSegura","Estructura Segura"],["serviciosBasicos","Servicios Básicos"],["espaciosSuficientes","Espacios Suficientes"],["usoAnimales","Uso Animales"]]) {
        if (!d[id]) return error(`Seleccione ${nombre}.`, id);
    }
    if (d.usoAnimales === "SI" && (!d.tipoAnimal || d.tipoAnimal === "NO_APLICA")) return error("Seleccione un tipo de animal.", "tipoAnimal");
    return true;
}

// Motor metodologico conservado: los identificadores no participan en estos calculos.
function calcularDistanciaMinima(tension, distanciaEje) {
    if (distanciaEje === 0) return "PROHIBIDO";
    return {"230":13.3,"500":23.6,"500D":27.1}[tension] ?? "";
}
function calcularCumplimientoDistancia(distanciaEje, distanciaMinima) {
    if (distanciaMinima === "PROHIBIDO") return "PROHIBIDO";
    if (distanciaMinima === "") return "";
    return distanciaEje >= distanciaMinima ? "CUMPLE" : "NO CUMPLE";
}
function calcularAlberguePersonas(estructuraSegura, serviciosBasicos, espaciosSuficientes) {
    return estructuraSegura === "SI" && serviciosBasicos === "SI" && espaciosSuficientes === "SI" ? "SI" : "NO";
}
function calcularAlbergueAnimales(usoAnimales) { return usoAnimales === "SI" ? "SI" : "NO"; }
function calcularAlbergueFinal(albergaPersonas, puedeAlbergarPersonas, puedeAlbergarAnimales) {
    return albergaPersonas === "SI" || puedeAlbergarPersonas === "SI" || puedeAlbergarAnimales === "SI" ? "SI" : "NO";
}
function calcularCondicionAlbergue(albergueFinal) { return albergueFinal === "NO" ? "CUMPLE" : "NO CUMPLE"; }
function calcularEscenario(tipoConstruccion, cumpleDistancia, condicionAlbergue) {
    if (cumpleDistancia === "CUMPLE" && condicionAlbergue === "CUMPLE") return "ESCENARIO I";
    if (cumpleDistancia === "CUMPLE" && condicionAlbergue === "NO CUMPLE") return "ESCENARIO II";
    if (tipoConstruccion === "ESTRUCTURA" && cumpleDistancia === "NO CUMPLE" && condicionAlbergue === "CUMPLE") return "ESCENARIO III";
    if (tipoConstruccion === "EDIFICACION" && cumpleDistancia === "NO CUMPLE" && condicionAlbergue === "CUMPLE") return "ESCENARIO IV";
    if (cumpleDistancia === "NO CUMPLE" && condicionAlbergue === "NO CUMPLE") return "ESCENARIO V";
    if (tipoConstruccion === "ESTRUCTURA" && cumpleDistancia === "PROHIBIDO" && condicionAlbergue === "CUMPLE") return "ESCENARIO VI";
    if (cumpleDistancia === "PROHIBIDO") return "ESCENARIO VII";
    return "SIN CLASIFICAR";
}
function calcularGestion(escenario) {
    const gestiones = {
        "ESCENARIO I":"INFORME Y CIERRE DE AVISO",
        "ESCENARIO II":"PROPUESTA DE CONVIVENCIA Y CIERRE",
        "ESCENARIO III":"ANÁLISIS DE FACTORES DE RIESGO. POSIBLE CONVIVENCIA O RETIRO DE CONSTRUCCIÓN",
        "ESCENARIO IV":"RETIRO DE LA CONSTRUCCIÓN",
        "ESCENARIO V":"RETIRO DE LA CONSTRUCCIÓN",
        "ESCENARIO VI":"RETIRO DE LA CONSTRUCCIÓN",
        "ESCENARIO VII":"RETIRO DE LA CONSTRUCCIÓN"
    };
    return gestiones[escenario] || "SIN GESTIÓN CALCULADA";
}
function asignarTexto(id, texto) { document.getElementById(id).textContent = String(texto ?? "-"); }
function aplicarEstiloResultado(id, valorResultado) {
    const el = document.getElementById(id);
    el.classList.remove("result-success","result-warning","result-danger","result-prohibited");
    if (valorResultado === "PROHIBIDO") el.classList.add("result-prohibited");
    else if (["CUMPLE","ESCENARIO I"].includes(valorResultado)) el.classList.add("result-success");
    else if (["NO CUMPLE","ESCENARIO II","ESCENARIO III"].includes(valorResultado)) el.classList.add("result-warning");
    else if (["ESCENARIO IV","ESCENARIO V","ESCENARIO VI","ESCENARIO VII"].includes(valorResultado)) el.classList.add("result-danger");
}
function calcular() {
    const d = obtenerDatos();
    if (!validarDatos(d)) return;
    const distanciaMinima = calcularDistanciaMinima(d.tension,d.distanciaEje);
    const cumpleDistancia = calcularCumplimientoDistancia(d.distanciaEje,distanciaMinima);
    const puedeAlbergarPersonas = calcularAlberguePersonas(d.estructuraSegura,d.serviciosBasicos,d.espaciosSuficientes);
    const puedeAlbergarAnimales = calcularAlbergueAnimales(d.usoAnimales);
    const albergueFinal = calcularAlbergueFinal(d.albergaPersonas,puedeAlbergarPersonas,puedeAlbergarAnimales);
    const condicionAlbergue = calcularCondicionAlbergue(albergueFinal);
    const escenario = calcularEscenario(d.tipoConstruccion,cumpleDistancia,condicionAlbergue);
    const gestion = calcularGestion(escenario);
    const resultados = {
        resultadoAviso:d.aviso, resultadoZona:d.zona, resultadoLinea:d.linea, resultadoTorre:d.torre,
        distanciaMinima:typeof distanciaMinima === "number" ? distanciaMinima.toFixed(1) + " m" : distanciaMinima,
        cumpleDistancia,puedeAlbergarPersonas,puedeAlbergarAnimales,albergueFinal,condicionAlbergue,escenario,gestion
    };
    for (const [id, texto] of Object.entries(resultados)) asignarTexto(id,texto);
    for (const [id, resultado] of Object.entries({distanciaMinima,cumpleDistancia,condicionAlbergue,escenario})) aplicarEstiloResultado(id,resultado);
    if (window.innerWidth <= 1120) document.querySelector(".results-column").scrollIntoView({behavior:"smooth",block:"start"});
}
