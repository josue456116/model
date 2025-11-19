let model, webcam, ctx, maxPredictions;

document.getElementById("btnStart").addEventListener("click", init);

async function init() {
    const base = new URL(".", window.location.href).href;

    const modelURL = base + "model.json";
    const metadataURL = base + "metadata.json";

    model = await tmPose.load(modelURL, metadataURL);
    maxPredictions = model.getTotalClasses();

    const size = 400;
    const flip = true;

    webcam = new tmPose.Webcam(size, size, flip);
    await webcam.setup();
    await webcam.play();

    const canvas = document.createElement("canvas");
    canvas.width = size;
    canvas.height = size;
    ctx = canvas.getContext("2d");

    document.getElementById("webcam-container").appendChild(canvas);

    window.requestAnimationFrame(loop);
}

async function loop() {
    webcam.update();
    await predict();
    window.requestAnimationFrame(loop);
}

async function predict() {
    const { pose, posenetOutput } = await model.estimatePose(webcam.canvas);
    const prediction = await model.predict(posenetOutput);

    ctx.drawImage(webcam.canvas, 0, 0);

    if (pose) {
        const minPartConfidence = 0.5;
        tmPose.drawKeypoints(pose.keypoints, minPartConfidence, ctx);
        tmPose.drawSkeleton(pose.keypoints, minPartConfidence, ctx);
    }

    let texto = "";
    prediction.forEach(p => {
        texto += `${p.className}: ${p.probability.toFixed(2)}<br>`;
    });

    document.getElementById("prediccion").innerHTML = texto;
}
