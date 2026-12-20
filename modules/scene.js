import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.160.1/build/three.module.js";

export function createScene(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias:true, alpha:true, powerPreference:"high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));
  renderer.setSize(innerWidth,innerHeight);
  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x090a10,.018);
  const camera = new THREE.PerspectiveCamera(50,innerWidth/innerHeight,.1,100);
  camera.position.set(0,1.2,5.8);
  const light = new THREE.HemisphereLight(0xbad8ff,0x11111a,2);
  scene.add(light);

  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(34,34),
    new THREE.MeshStandardMaterial({ color:0x11131c, roughness:.72, metalness:.08, transparent:true, opacity:.92 })
  );
  floor.rotation.x = -Math.PI/2;
  floor.position.y = -1.3;
  scene.add(floor);

  const grid = new THREE.GridHelper(34,34,0x354159,0x242938);
  grid.position.y = -1.29;
  grid.material.transparent=true; grid.material.opacity=.32;
  scene.add(grid);

  const halo = new THREE.Group();
  for (let i=0;i<18;i++) {
    const orb = new THREE.Mesh(new THREE.SphereGeometry(.025+(i%3)*.012,8,8),new THREE.MeshBasicMaterial({color:i%4===0?0x77d5d1:0x6a84b7}));
    const angle=i/18*Math.PI*2;
    orb.position.set(Math.cos(angle)*(3+i*.06),-.4+(i%5)*.32,Math.sin(angle)*2.8);
    halo.add(orb);
  }
  scene.add(halo);

  let vrMode=false;
  function animate(t=0) {
    requestAnimationFrame(animate);
    halo.rotation.y=t*.00008;
    camera.position.x=Math.sin(t*.00012)*.12;
    renderer.setScissorTest(vrMode);
    if (vrMode) {
      const w=renderer.domElement.width,h=renderer.domElement.height;
      const eyeW=w/2;
      camera.setViewOffset(w,h,0,0,w,h);
      renderer.setScissor(0,0,eyeW,h); renderer.setViewport(0,0,eyeW,h); camera.position.x=-.035; renderer.render(scene,camera);
      camera.setViewOffset(w,h,eyeW,0,w,h);
      renderer.setScissor(eyeW,0,eyeW,h); renderer.setViewport(eyeW,0,eyeW,h); camera.position.x=.035; renderer.render(scene,camera);
      camera.position.x=0;
      camera.clearViewOffset();
    } else {
      renderer.setViewport(0,0,renderer.domElement.width,renderer.domElement.height);
      renderer.render(scene,camera);
    }
  }
  animate();
  addEventListener("resize",()=>{ renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix(); });
  return { setVRMode(value){vrMode=value}, setPassThrough(value){scene.fog.density=value?.006:.018} };
}
