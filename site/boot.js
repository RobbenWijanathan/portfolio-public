'use strict';
(() => {
  const boot=document.querySelector('#boot-screen');
  document.addEventListener('DOMContentLoaded',()=>{
    requestAnimationFrame(()=>setTimeout(()=>{
      boot.classList.add('finished');
      setTimeout(()=>boot.remove(),240);
    },matchMedia('(prefers-reduced-motion: reduce)').matches?120:1200));
  },{once:true});
})();
