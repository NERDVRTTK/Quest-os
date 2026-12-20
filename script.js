import { apps } from "./modules/apps.js";
import { createScene } from "./modules/scene.js";
import { createCameraController } from "./modules/camera.js";

const scene = createScene(document.querySelector("#scene"));
const cameraController = createCameraController(message => toast(message));

const overlay = document.querySelector("#overlay");
const windowEl = document.querySelector("#window");
const windowTitle = document.querySelector("#window-title");
const windowContent = document.querySelector("#window-content");
let isDragging = false;
let dragOffset = { x:0, y:0 };
let vrMode = false;

function toast(message) {
  const el = document.querySelector("#toast");
  el.textContent = message;
  el.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
}

function card(app) {
  const button = document.createElement("button");
  button.className = "app-card";
  button.dataset.app = app.id;
  button.innerHTML = `<div class="app-card-art" style="--card-bg:${app.bg}"></div><strong>${app.name}</strong>`;
  button.addEventListener("click", () => openApp(app));
  return button;
}

function renderFeatured() {
  const row = document.querySelector("#featured-apps");
  apps.slice(0,4).forEach(app => row.append(card(app)));
}

function openApp(app) {
  if (app.id === "library") return openWindow("Biblioteca", libraryContent());
  if (app.id === "vrbox") return openVR();
  if (app.id === "mixed") return toggleCamera();
  openWindow(app.name, `<div class="setting"><div><strong>${app.name}</strong><small>Aplicativo iniciado no ambiente QUEST OS</small></div><button class="toggle on" aria-label="Aplicativo ativo"><i></i></button></div>`);
  toast(`${app.name} iniciado`);
}

function libraryContent() {
  return `<div class="library-grid">${apps.map(app => `
    <button class="app-card" data-library="${app.id}" style="text-align:left">
      <div class="app-card-art" style="--card-bg:${app.bg}"></div><strong>${app.name}</strong>
    </button>`).join("")}</div>`;
}

function openWindow(title, content) {
  windowTitle.textContent = title;
  windowContent.innerHTML = content;
  overlay.classList.add("open");
  overlay.setAttribute("aria-hidden","false");
  bindLibraryCards();
  toast(`${title} aberto`);
}

function closeWindow() {
  overlay.classList.remove("open");
  overlay.setAttribute("aria-hidden","true");
}

function bindLibraryCards() {
  windowContent.querySelectorAll("[data-library]").forEach(button => {
    button.addEventListener("click", () => openApp(apps.find(app => app.id === button.dataset.library)));
  });
}

function openSettings() {
  openWindow("Configurações", `
    <div class="settings-grid">
      <div class="setting"><div><strong>Modo VR Box</strong><small>Renderização dividida para cada lente</small></div><button class="toggle ${vrMode?"on":""}" id="vr-toggle" aria-label="Alternar VR"><i></i></button></div>
      <div class="setting range-row"><strong>IPD</strong><input id="ipd" type="range" min="58" max="72" value="64"><span id="ipd-value">64 mm</span></div>
      <div class="setting range-row"><strong>Brilho</strong><input id="brightness" type="range" min="20" max="100" value="85"><span id="brightness-value">85%</span></div>
      <div class="setting"><div><strong>Rastreamento de mãos</strong><small>MediaPipe com câmera real</small></div><button class="toggle on" id="hands-toggle" aria-label="Alternar mãos"><i></i></button></div>
      <div class="setting"><div><strong>Controles Bluetooth</strong><small id="gamepad-name">Nenhum controle detectado</small></div><button class="toggle" id="gamepad-toggle" aria-label="Ativar controles"><i></i></button></div>
    </div>`);
  document.querySelector("#vr-toggle")?.addEventListener("click", openVR);
  document.querySelector("#ipd")?.addEventListener("input", event => document.querySelector("#ipd-value").textContent = `${event.target.value} mm`);
  document.querySelector("#brightness")?.addEventListener("input", event => document.querySelector("#brightness-value").textContent = `${event.target.value}%`);
  document.querySelector("#hands-toggle")?.addEventListener("click", async event => {
    event.currentTarget.classList.toggle("on");
    if (event.currentTarget.classList.contains("on")) await toggleCamera(true);
    else cameraController.stop();
  });
  document.querySelector("#gamepad-toggle")?.addEventListener("click", event => event.currentTarget.classList.toggle("on"));
}

async function toggleCamera(forceOn=false) {
  if (!forceOn && cameraController.isActive()) {
    cameraController.stop();
    scene.setPassThrough(false);
    toast("Pass-through desativado");
  } else {
    try {
      await cameraController.start();
      scene.setPassThrough(true);
    } catch (error) {
      console.warn(error);
    }
  }
}

function openVR() {
  vrMode = !vrMode;
  document.body.classList.toggle("vr-mode",vrMode);
  scene.setVRMode(vrMode);
  toast(vrMode ? "Modo VR Box ativado" : "Modo VR Box desativado");
}

function openNotifications() {
  openWindow("Notificações", `
    <div class="notification"><i></i><div><strong>QUEST OS iniciado</strong><small>Todos os serviços estão disponíveis</small></div></div>
    <div class="notification"><i></i><div><strong>Rastreamento de mãos</strong><small>Use a câmera para ativar a detecção real</small></div></div>
    <div class="notification"><i></i><div><strong>Controles</strong><small>Conecte um gamepad pelo Android Bluetooth</small></div></div>`);
}

function openProfile() {
  openWindow("Perfil", `<div class="setting"><div><strong>Convidado</strong><small>Perfil local QUEST OS</small></div><button class="toggle on" aria-label="Perfil ativo"><i></i></button></div>
    <div class="setting" style="margin-top:10px"><div><strong>Sincronização</strong><small>Disponível com conta Meta/Windows</small></div><button id="sync-btn" class="toggle" aria-label="Sincronizar"><i></i></button></div>`);
  document.querySelector("#sync-btn")?.addEventListener("click",event => {event.currentTarget.classList.toggle("on");toast("Sincronização preparada")});
}

function updateClock() {
  const now = new Date();
  const time = now.toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"});
  document.querySelector("#clock").textContent = time;
  document.querySelector("#hero-time").textContent = time;
  document.querySelector("#hero-date").textContent = now.toLocaleDateString("pt-BR",{weekday:"long",day:"2-digit",month:"short"});
}

document.querySelector("#quick-camera").addEventListener("click",toggleCamera);
document.querySelector("#settings-btn").addEventListener("click",openSettings);
document.querySelector("#avatar").addEventListener("click",openProfile);
document.querySelector("#library-btn").addEventListener("click",()=>openWindow("Biblioteca",libraryContent()));
document.querySelector("#window-close").addEventListener("click",closeWindow);
overlay.addEventListener("click",event => { if(event.target===overlay) closeWindow(); });

document.querySelectorAll("#universal-menu [data-action]").forEach(button => {
  button.addEventListener("click",()=> {
    document.querySelectorAll("#universal-menu button").forEach(b=>b.classList.remove("active"));
    button.classList.add("active");
    const action=button.dataset.action;
    if(action==="home") closeWindow();
    if(action==="library") openWindow("Biblioteca",libraryContent());
    if(action==="camera") toggleCamera();
    if(action==="notifications") openNotifications();
    if(action==="vr") openVR();
  });
});

document.querySelector("#window-drag").addEventListener("pointerdown",event => {
  isDragging=true;windowEl.setPointerCapture?.(event.pointerId);
  const rect=windowEl.getBoundingRect?.() || windowEl.getBoundingClientRect();
  dragOffset={x:event.clientX-rect.left,y:event.clientY-rect.top};event.preventDefault();
});
windowEl.addEventListener("pointermove",event => {
  if(!isDragging)return;
  const x=Math.max(8,Math.min(innerWidth-windowEl.offsetWidth-8,event.clientX-dragOffset.x));
  const y=Math.max(8,Math.min(innerHeight-windowEl.offsetHeight-8,event.clientY-dragOffset.y));
  windowEl.style.left=`${x}px`;windowEl.style.top=`${y}px`;windowEl.style.transform="none";
});
windowEl.addEventListener("pointerup",()=>{isDragging=false});

function pollGamepads() {
  const pads=navigator.getGamepads?.().filter(Boolean)||[];
  if(pads.length){
    const pad=pads[0];
    document.querySelector("#gamepad-name")?.replaceChildren(document.createTextNode(pad.id));
  }
  requestAnimationFrame(pollGamepads);
}

renderFeatured();
updateClock();
setInterval(updateClock,10000);
pollGamepads();

window.addEventListener("keydown",event=>{ if(event.key==="Escape")closeWindow(); });
window.addEventListener("gamepadconnected",event=>toast(`Controle conectado: ${event.gamepad.id}`));
window.addEventListener("gamepaddisconnected",()=>toast("Controle desconectado"));

setTimeout(()=>document.querySelector("#loading").classList.add("done"),900);
if("serviceWorker" in navigator && location.protocol==="https:") navigator.serviceWorker.register("./sw.js").catch(()=>{});
