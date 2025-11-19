const URL = "./";

let model, webcam, maxPredictions;

document.getElementById("btnStart").addEventListener("click", init);

async function init() {
    try {
        // Primero pedimos acceso para listar cámaras
        await navigator.mediaDevices.getUserMedia({ video: true });

        // Listar cámaras
        const devices = await navigator.mediaDevices.enumerateDevices();
        const cameras = devices.filter(d => d.kind === "videoinput");

        const select = document.getElementById("cameraSelect");
        select.innerHTML = "";

        cameras.forEach((cam, index) => {
            const option = document.createElement("option");
            option.value = cam.deviceId;
            option.text = cam.label || `Cámara ${index + 1}`;
            select.appendChild(option);
        });

        // Cargar modelo
        const modelURL = URL + "model.json";
        const metadataURL = URL + "metadata.json";

        model = await tmImage.load(modelURL, metadataURL);
        maxPredictions = model.getTotalClasses();

        // Inicializar webcam usando el deviceId elegido
        const camID = select.value;

        webcam = new tmImage.Webcam(300, 300, true);
        await webcam.setup({ deviceId: camID }); 
        await webcam.play();

        document.getElementById("webcam-container").appendChild(webcam.canvas);

        window.requestAnimationFrame(loop);

    } catch (error) {
        alert("❌ Error al iniciar la cámara. Revisa permisos.");
        console.error(error);
    }
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const prediction = await model.predict(webcam.canvas);

    let texto = "";
    prediction.forEach(p => {
        texto += `${p.className}: ${p.probability.toFixed(2)}<br>`;
    });

    document.getElementById("prediccion").innerHTML = texto;
}
