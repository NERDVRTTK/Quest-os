export function createCameraController(onStatus) {
  let stream = null;
  let hands = null;
  let cameraFeed = null;
  let active = false;

  async function start() {
    if (active) return true;
    const video = document.querySelector("#camera");
    const canvas = document.querySelector("#hand-canvas");
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Câmera não suportada.");
    try {
      stream = await navigator.mediaDevices.getUserMedia({
        audio:false,
        video:{ facingMode:{ ideal:"environment" }, width:{ ideal:1280 }, height:{ ideal:720 }, frameRate:{ ideal:30, max:30 } }
      });
      video.srcObject = stream;
      await video.play();
      active = true;
      document.body.classList.add("pass-through","hands-active");
      await startHands(video, canvas);
      onStatus?.("Câmera e mãos reais ativados");
      return true;
    } catch (error) {
      active = false;
      onStatus?.(error.name === "NotAllowedError" ? "Permissão da câmera negada" : "Não foi possível abrir a câmera");
      throw error;
    }
  }

  async function startHands(video, canvas) {
    if (!window.Hands) throw new Error("MediaPipe Hands não carregou.");
    const ctx = canvas.getContext("2d");
    hands = new window.Hands({ locateFile:file => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}` });
    hands.setOptions({ selfieMode:false, maxNumHands:2, modelComplexity:1, minDetectionConfidence:.55, minTrackingConfidence:.55 });
    hands.onResults(results => {
      canvas.width = video.videoWidth || innerWidth;
      canvas.height = video.videoHeight || innerHeight;
      ctx.clearRect(0,0,canvas.width,canvas.height);
      if (results.multiHandLandmarks) {
        for (const landmarks of results.multiHandLandmarks) {
          window.drawConnectors(ctx, landmarks, window.HAND_CONNECTIONS, { color:"#83d8cf", lineWidth:2 });
          window.drawLandmarks(ctx, landmarks, { color:"#f4fbff", lineWidth:1, radius:3 });
        }
        document.dispatchEvent(new CustomEvent("quest-hands", { detail:{ count:results.multiHandLandmarks.length, hands:results.multiHandLandmarks } }));
      }
    });
    cameraFeed = new window.Camera(video, { onFrame:async()=>{ await hands.send({ image:video }); }, width:1280, height:720 });
    cameraFeed.start();
  }

  function stop() {
    stream?.getTracks().forEach(track => track.stop());
    cameraFeed?.stop();
    hands?.close();
    stream = null; cameraFeed = null; hands = null; active=false;
    document.body.classList.remove("pass-through","hands-active");
  }
  return { start, stop, isActive:()=>active };
}
