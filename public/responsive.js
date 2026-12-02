'use strict';
// Match backing-store resolution to the physical display while keeping logical coordinates.
(()=>{
 const stage=canvas.closest('.stage'),shell=document.querySelector('main'),button=$('fullscreen');
 function resize(){
  const availableW=stage.clientWidth,availableH=stage.clientHeight-4;
  if(availableW<1||availableH<1)return;
  const scale=Math.min(availableW/W,availableH/H),cssW=W*scale,cssH=H*scale;
  canvas.style.width=cssW+'px';canvas.style.height=cssH+'px';
  const dpr=Math.min(window.devicePixelRatio||1,3),pixelW=Math.max(1,Math.round(cssW*dpr)),pixelH=Math.max(1,Math.round(cssH*dpr));
  if(canvas.width!==pixelW||canvas.height!==pixelH){canvas.width=pixelW;canvas.height=pixelH;}
  g.setTransform(pixelW/W,0,0,pixelH/H,0,0);
 }
 function fullscreenChanged(){button.textContent=document.fullscreenElement?'Salir de pantalla completa':'⛶ Pantalla completa';button.setAttribute('aria-pressed',String(!!document.fullscreenElement));resize();}
 button.hidden=!document.fullscreenEnabled||typeof shell.requestFullscreen!=='function';
 button.onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await shell.requestFullscreen();}catch(e){status('Pantalla completa no disponible. Podés usar F11.');}};
 if(typeof ResizeObserver==='function')new ResizeObserver(resize).observe(stage);
 window.addEventListener('resize',resize);document.addEventListener('fullscreenchange',fullscreenChanged);
 resize();
})();
