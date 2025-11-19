let recognizer;
let labels = ["Ruido de fondo", "despedida", "saludo"];

document.getElementById("btnStart").addEventListener("click", init);

async function init() {
    try {
        document.getElementById("estado").innerText = "Cargando modelo...";

        // Obtiene SIEMPRE la carpeta del archivo actual
        const base = new URL(".", window.location.href).href;

        recognizer = speechCommands.create(
            "BROWSER_FFT",
            undefined,
            base + "model.json",
            base + "metadata.json"
        );

        await recognizer.ensureModelLoaded();

        document.getElementById("estado").innerText = "Micrófono activo ✔";
        startListening();

    } catch (err) {
        document.getElementById("estado").innerText = "❌ Error cargando modelo";
        console.error(err);
    }
}

function startListening() {
    recognizer.listen(result => {
        const scores = result.scores;

        let maxProb = 0;
        let index = 0;

        for (let i = 0; i < scores.length; i++) {
            if (scores[i] > maxProb) {
                maxProb = scores[i];
                index = i;
            }
        }

        document.getElementById("prediccion").innerHTML =
            `<b>${labels[index]}</b><br>Confianza: ${(maxProb * 100).toFixed(2)}%`;

    }, {
        includeSpectrogram: false,
        probabilityThreshold: 0.0
    });
}
