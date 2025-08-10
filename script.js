document.addEventListener('DOMContentLoaded', () => {
    const fileInput = document.getElementById('file-input');
    const generateBtn = document.getElementById('generate-btn');
    const resultadoDiv = document.getElementById('resultado');
    const fileStatusSpan = document.getElementById('file-status');
    const loadingDiv = document.getElementById('loading');

    let sorteosHistoricos = [];

    // --- 1. Cargar y procesar el archivo Excel ---
    fileInput.addEventListener('change', (event) => {
        const file = event.target.files[0];
        if (!file) return;

        fileStatusSpan.textContent = 'Cargando archivo...';
        const reader = new FileReader();

        reader.onload = (e) => {
            const data = new Uint8Array(e.target.result);
            const workbook = XLSX.read(data, { type: 'array' });
            const firstSheetName = workbook.SheetNames[0];
            const worksheet = workbook.Sheets[firstSheetName];

            const json = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
           /*  console.log('Datos del archivo:', json); */
            sorteosHistoricos = json
                .slice(1) // Omitir la fila de encabezado
                .map(row => row.slice(0, 5).filter(num => !isNaN(parseInt(num)))) // Tomar las primeras 5 columnas
                .filter(row => row.length === 5); // Asegurarse de que tenemos 5 números

            if (sorteosHistoricos.length > 0) {
                fileStatusSpan.textContent = `✅ Archivo cargado. ${sorteosHistoricos.length} sorteos históricos procesados.`;
                generateBtn.disabled = false;
               
            } else {
                fileStatusSpan.textContent = '❌ Error: No se pudieron procesar los datos. Asegúrate de que las primeras 5 columnas contienen los números.';
            }
        };

        reader.readAsArrayBuffer(file);
    });

    // --- 2. Lógica de generación de números ---
    generateBtn.addEventListener('click', () => {
        if (sorteosHistoricos.length === 0) {
            alert('Por favor, carga primero el archivo Excel con los sorteos.');
            return;
        }

        resultadoDiv.innerHTML = '';
        loadingDiv.classList.remove('hidden');
        generateBtn.disabled = true;

        // Usamos setTimeout para que la UI se actualice y muestre el spinner
        setTimeout(() => {
            let combinacionValida = false;
            let candidato;

            while (!combinacionValida) {
                candidato = generarCandidato();
                if (esCandidatoValido(candidato.numeros)) {
                    combinacionValida = true;
                   mostrarResultado(candidato);
                };
        }
       
        loadingDiv.classList.add('hidden');
        generateBtn.disabled = false;
    }, 50);
});

/**
 * Genera una combinación aleatoria de 5 números y 2 estrellas.
 * @returns {{numeros: number[], estrellas: number[]}}
 */
function generarCandidato() {
    const numeros = new Set();
    while (numeros.size < 5) {
        numeros.add(Math.floor(Math.random() * 50) + 1);
    }

    const estrellas = new Set();
    while (estrellas.size < 2) {
        estrellas.add(Math.floor(Math.random() * 12) + 1);
    }

    return {
        numeros: Array.from(numeros).sort((a, b) => a - b),
        estrellas: Array.from(estrellas).sort((a, b) => a - b),
    };
}

/**
 * Valida si un candidato tiene 3 o más coincidencias con algún sorteo histórico.
 * @param {number[]} numerosCandidatos - Los 5 números a validar.
 * @returns {boolean} - True si es válido, false si no lo es.
 */
function esCandidatoValido(numerosCandidatos) {
    for (const sorteo of sorteosHistoricos) {
        const coincidencias = numerosCandidatos.filter(num => sorteo.includes(num)).length;
        if (coincidencias >= 3) {
/*            console.log('Candidato inválido:', numerosCandidatos, 'Coincidencias:', coincidencias);*/
            return false; // Candidato inválido, se descarta
        }
    }
    return true; // El candidato pasó todas las validaciones
}

/**
 * Muestra la combinación final en la página.
 * @param {{numeros: number[], estrellas: number[]}} combinacion
 */
function mostrarResultado(combinacion) {
    resultadoDiv.innerHTML = ''; // Limpiar resultados anteriores

    combinacion.numeros.forEach(num => {
        const el = document.createElement('div');
        el.className = 'numero';
        el.textContent = num;
        resultadoDiv.appendChild(el);
    });

    combinacion.estrellas.forEach(star => {
        const el = document.createElement('div');
        el.className = 'estrella';
        el.textContent = star;
        resultadoDiv.appendChild(el);
    });
    combinacion.fecha = new Date().toLocaleString();
    /**console.log('Combinación generada:', combinacion);*/
    fileStatusSpan.textContent = '✅ Combinación generada exitosamente.';
    let historial = JSON.parse(localStorage.getItem("historial")) || [];
    historial.push(combinacion);
    localStorage.setItem("historial", JSON.stringify(historial));

}
});
function mostrarGuardadas() {
    const historial = JSON.parse(localStorage.getItem("historial")) || [];
    if (historial.length === 0) {
        document.getElementById("historial").innerHTML = "<p>No hay combinaciones guardadas.</p>";
        return;
    }
    let html = "<h3>Combinaciones Guardadas:</h3><ul>";
    historial.forEach(c => {
        html += `<li>${c.fecha}: ${c.numeros.join(", ")} ⭐ ${c.estrellas.join(", ")}</li>`;
    });
    html += "</ul>";
    document.getElementById("historial").innerHTML = html;
}

function borrarHistorial() {

    

    localStorage.removeItem("historial");
    document.getElementById("resultado").remove();
    localStorage.removeItem("resultado");
    document.getElementById("historial").innerHTML = "<p>Historial eliminado.</p>";
// Llamar a la función para recargar la página
recargarPagina();
}
function recargarPagina() {
  location.reload();
}

