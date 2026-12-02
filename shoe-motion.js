(() => {
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),fine=matchMedia('(hover:hover) and (pointer:fine)');
 const items=[...document.querySelectorAll('.shoe-lineup figure')].map((figure,i)=>({figure,img:figure.querySelector('img'),i,x:0,y:0,vx:0,vy:0,rect:figure.getBoundingClientRect()}));
 let pointer=null,frame=0,previous=0;
 const measure=()=>items.forEach(item=>item.rect=item.figure.getBoundingClientRect());
 document.addEventListener('pointermove',e=>{if(fine.matches&&e.pointerType!=='touch'&&!e.target.closest('header,aside'))pointer={x:e.clientX,y:e.clientY};else pointer=null;},{passive:true});
 const leave=()=>{pointer=null;};document.documentElement.addEventListener('pointerleave',leave);window.addEventListener('blur',leave);document.getElementById('menu').addEventListener('click',leave);
 function draw(now){frame=0;if(reduce.matches||document.hidden)return;const dt=Math.min((now-(previous||now))/1000,.032);previous=now;
 items.forEach(o=>{const r=o.rect,cx=r.left+r.width/2,cy=r.top+r.height/2;let tx=0,ty=0;
 if(pointer){const dx=pointer.x-cx,dy=pointer.y-cy,d=Math.hypot(dx,dy),reach=Math.max(200,r.width*.95),force=Math.max(0,1-d/reach);tx=-dx/Math.max(d,70)*10*force;ty=-dy/Math.max(d,70)*8*force;}
 o.vx+=((tx-o.x)*100-o.vx*11)*dt;o.vy+=((ty-o.y)*100-o.vy*11)*dt;o.x+=o.vx*dt;o.y+=o.vy*dt;
 const t=now/1000,phase=o.i*2.1;const floatY=Math.sin(t*(1.04-o.i*.08)+phase)*5,floatX=Math.sin(t*.48+phase)*1.5;
 o.img.style.translate=`${(o.x+floatX).toFixed(3)}px ${(o.y+floatY).toFixed(3)}px`;
 });frame=requestAnimationFrame(draw);}
 function start(){if(frame)cancelAnimationFrame(frame);frame=0;previous=0;if(reduce.matches){items.forEach(o=>o.img.style.removeProperty('translate'));return;}measure();if(!document.hidden)frame=requestAnimationFrame(draw);}
 window.addEventListener('resize',measure);window.addEventListener('scroll',measure,{passive:true});new ResizeObserver(measure).observe(document.querySelector('.shoe-lineup'));reduce.addEventListener('change',start);document.addEventListener('visibilitychange',start);start();
})();

document.querySelectorAll('.shoe-lineup img[data-cursor-label]').forEach((image) => {
  const label = document.createElement('span');
  label.className = 'shoe-cursor-label';
  label.dataset.color = image.dataset.cursorColor;
  label.textContent = image.dataset.cursorLabel;
  label.setAttribute('aria-hidden', 'true');
  document.body.append(label);

  const offset = 14;
  const edge = 8;

  function trackPointer(event) {
    if (event.pointerType === 'touch') return;

    const width = label.offsetWidth;
    const height = label.offsetHeight;
    const right = document.documentElement.clientWidth - width - edge;
    const bottom = document.documentElement.clientHeight - height - edge - 6;
    const x = event.clientX + offset <= right ? event.clientX + offset : event.clientX - offset - width;
    const y = event.clientY + offset <= bottom ? event.clientY + offset : event.clientY - offset - height;

    label.style.left = `${Math.max(edge, Math.min(x, right))}px`;
    label.style.top = `${Math.max(edge, Math.min(y, bottom))}px`;
    label.classList.add('is-visible');
  }

  function hideLabel() {
    label.classList.remove('is-visible');
  }

  image.addEventListener('pointerenter', trackPointer);
  image.addEventListener('pointermove', trackPointer);
  image.addEventListener('pointerleave', hideLabel);
  image.addEventListener('pointercancel', hideLabel);
  window.addEventListener('blur', hideLabel);
});
