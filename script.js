/* ---------- Navigation, scroll progress, section reveals ---------- */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const year = document.getElementById('year');
  if (year) year.textContent = new Date().getFullYear();
  const menu = document.getElementById('menu-toggle'), nav = document.getElementById('navigation');
  menu.addEventListener('click', () => {
    const open = nav.classList.toggle('open'); menu.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded','false');
  }));

  const progress = document.getElementById('progress');
  let scrollTick = false;
  function updateScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.width = (max > 0 ? Math.min(100, scrollY / max * 100) : 0) + '%';
    const sections = [...document.querySelectorAll('main > section')];
    const current = sections.reduce((selected,section) => section.getBoundingClientRect().top < 175 ? section : selected, sections[0]);
    nav.querySelectorAll('a').forEach(link => {
      const active = link.hash === '#' + current.id;
      link.classList.toggle('current', active);
      if (active) link.setAttribute('aria-current','location'); else link.removeAttribute('aria-current');
    });
    scrollTick = false;
  }
  addEventListener('scroll', () => { if (!scrollTick) { scrollTick = true; requestAnimationFrame(updateScroll); } }, {passive:true});
  updateScroll();

  function countUp(span) {
    if (motion.matches) return;
    const target = Number(span.dataset.count), start = performance.now();
    function tick(now) {
      const p = Math.min(1,(now-start)/1100);
      span.textContent = String(Math.round(target * (1-Math.pow(1-p,3))));
      if(p<1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  if ('IntersectionObserver' in window && !motion.matches) {
    document.documentElement.classList.add('motion-ready');
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      entry.target.querySelectorAll('[data-count]').forEach(countUp);
      observer.unobserve(entry.target);
    }), {threshold:.09});
    document.querySelectorAll('.reveal').forEach(el=>observer.observe(el));
  } else document.querySelectorAll('.reveal').forEach(el=>el.classList.add('visible'));

  /* Skill data is limited to the categories and tools supplied in the resume. */
  const skills = {
    programming:['Programming & Web Development','Python','Java','C++','HTML','CSS'],
    crypto:['Cybersecurity','Cryptography','Network Security Fundamentals','Phishing Detection','Security Principles'],
    security:['Operating Systems','Linux','Windows','macOS'],
    tools:['Technical Tools','Git','GitHub','Visual Studio Code','Microsoft Office','Excel'],
    professional:['Professional Skills','Problem-Solving','Analytical Thinking','Leadership','Teamwork','Compliance','Technical Documentation'],
    languages:['Computer Science','Data Structures','Algorithms','Object-Oriented Programming']
  };
  const title = document.getElementById('skill-title'), list = document.getElementById('skill-items');
  document.querySelectorAll('.skill-node').forEach(button => button.addEventListener('click', () => {
    const selected=skills[button.dataset.skill]; if (!selected) return;
    document.querySelectorAll('.skill-node').forEach(node=>{
      const active = node===button; node.classList.toggle('active',active); node.setAttribute('aria-pressed',String(active));
    });
    title.textContent=selected[0]; list.replaceChildren(...selected.slice(1).map(item=>{const li=document.createElement('li');li.textContent=item;return li;}));
    if(!motion.matches && list.animate) list.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:300});
  }));
})();
 
/* ---------- Native canvas graphics ----------
   Each canvas draws a different mathematical pattern. A shared animation loop
   runs only when at least one scene is on screen; reduced motion draws stills. */
(() => {
  'use strict';
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const scenes=[];
  const TAU=Math.PI*2;
  let frame=0;
  const color=(red,green,blue,a)=>'rgba('+red+','+green+','+blue+','+a+')';
  const mint=a=>color(198,242,98,a), ink=a=>color(61,88,31,a);
  function path(ctx,points,stroke,width=1){
    if(points.length<2)return;ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.beginPath();
    ctx.moveTo(points[0][0],points[0][1]);for(let i=1;i<points.length;i++)ctx.lineTo(points[i][0],points[i][1]);ctx.stroke();
  }
  function dot(ctx,x,y,r,fill){ctx.fillStyle=fill;ctx.beginPath();ctx.arc(x,y,r,0,TAU);ctx.fill()}
  function ring(ctx,cx,cy,rx,ry,rotation,stroke,dash=[]){
    ctx.save();ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.setLineDash(dash);ctx.beginPath();ctx.ellipse(cx,cy,rx,ry,rotation,0,TAU);ctx.stroke();ctx.restore();
  }
  function rotate(x,y,z,a,b){
    const x1=x*Math.cos(a)-z*Math.sin(a),z1=x*Math.sin(a)+z*Math.cos(a);
    return [x1,y*Math.cos(b)-z1*Math.sin(b),y*Math.sin(b)+z1*Math.cos(b)];
  }
  function sphere(scene,t){
    const {ctx,w,h,pointer}=scene,cx=w/2,cy=h/2,r=Math.min(w,h)*.405;
    const angle=t*.36+pointer.x*.35, tilt=.29+pointer.y*.2;
    const project=(lat,lon)=>{
      const x=r*Math.cos(lat)*Math.cos(lon),y=r*Math.sin(lat),z=r*Math.cos(lat)*Math.sin(lon);
      const v=rotate(x,y,z,angle,tilt),scale=1+v[2]/(r*5);
      return [cx+v[0]*scale,cy+v[1]*scale];
    };
    for(let i=-5;i<=5;i++){
      const lat=i*Math.PI/13,pts=[];for(let j=0;j<=64;j++)pts.push(project(lat,j/64*TAU));path(ctx,pts,mint(.29));
    }
    for(let i=0;i<17;i++){
      const pts=[];for(let j=0;j<=46;j++)pts.push(project(-Math.PI/2+j/46*Math.PI,i/17*TAU));path(ctx,pts,mint(.22));
    }
    ring(ctx,cx,cy,r*1.10,r*.48,-.58+t*.035,mint(.63),[4,7]);
    ring(ctx,cx,cy,r*1.17,r*.72,.63,mint(.35));
    for(let i=0;i<8;i++){const a=t*.55+i*TAU/8;dot(ctx,cx+Math.cos(a)*r*1.11,cy+Math.sin(a)*r*1.11,i%3===0?4:2,mint(.8));}
  }
  function wave(scene,t){
    const {ctx,w,h,pointer}=scene;
    const columns=29,rows=22;
    function sample(x,z){
      const u=x/(columns-1)-.5,v=z/(rows-1)-.5;
      const ripple=Math.sin(u*7+t*1.35+pointer.x*2)*Math.cos(v*6-t*.55)*.12;
      return [w*.5+u*w*.78+v*w*.16,h*.53+v*h*.46+ripple*h];
    }
    for(let z=0;z<rows;z++){const points=[];for(let x=0;x<columns;x++)points.push(sample(x,z));path(ctx,points,ink(.36));}
    for(let x=0;x<columns;x+=2){const points=[];for(let z=0;z<rows;z++)points.push(sample(x,z));path(ctx,points,ink(.24));}
    for(let z=0;z<rows;z+=3)for(let x=0;x<columns;x+=3){const p=sample(x,z);dot(ctx,p[0],p[1],1.7,ink(.6));}
  }
  function network(scene,t){
    const {ctx,w,h}=scene,cx=w/2,cy=h/2,r=Math.min(w,h)*.42;
    for(let j=0;j<4;j++)ring(ctx,cx,cy,r*(.45+j*.19),r*(.45+j*.19),0,mint(.13+j*.045),j%2?[4,6]:[]);
    const positions=[[.5,.16],[.13,.48],[.5,.84],[.88,.48]];
    positions.forEach((p,i)=>{
      const x=p[0]*w,y=p[1]*h,mx=cx+(x-cx)*.55;
      path(ctx,[[cx,cy],[mx,cy],[mx,y],[x,y]],mint(.52),1.2);
      const phase=(t*.23+i*.24)%1;
      dot(ctx,cx+(x-cx)*phase,cy+(y-cy)*phase,3.3,mint(.92));
    });
    ring(ctx,cx,cy,r*.98,r*.98,0,mint(.25),[2,8]);
    for(let i=0;i<16;i++){let a=t*.18+i*TAU/16;dot(ctx,cx+Math.cos(a)*r,cy+Math.sin(a)*r,1.9,mint(.58));}
  }
  function constellation(scene,t){
    const {ctx,w,h}=scene,cx=w/2,cy=h/2,r=Math.min(w,h)*.33;
    ring(ctx,cx,cy,r,r,0,mint(.23),[5,7]);ring(ctx,cx,cy,r*1.25,r*1.25,0,mint(.14));
    const map=scene.canvas.parentElement,rect=map.getBoundingClientRect();
    map.querySelectorAll('.skill-node').forEach((button,i)=>{
      const box=button.getBoundingClientRect(),x=box.left-rect.left+box.width/2,y=box.top-rect.top+box.height/2;
      const active=button.classList.contains('active');
      path(ctx,[[cx,cy],[x,y]],mint(active?.85:.22),active?1.8:1);
      const phase=(t*(active?.38:.19)+i*.18)%1;
      dot(ctx,cx+(x-cx)*phase,cy+(y-cy)*phase,active?3.5:2,mint(active?1:.6));
    });
    for(let i=0;i<12;i++){const a=t*.18+i*TAU/12;dot(ctx,cx+Math.cos(a)*r,cy+Math.sin(a)*r,2,mint(.45));}
  }
  function orbit(scene,t){
    const {ctx,w,h}=scene,cx=w/2,cy=h/2,r=Math.min(w,h)*.38;
    for(let i=0;i<5;i++){
      const a=i*Math.PI/5+t*.16;ring(ctx,cx,cy,r,r*.35,a,ink(.38));
      const p=t*.58+i*TAU/5;const x=r*Math.cos(p),y=r*.35*Math.sin(p);
      dot(ctx,cx+x*Math.cos(a)-y*Math.sin(a),cy+x*Math.sin(a)+y*Math.cos(a),3.2,ink(.85));
    }
    ring(ctx,cx,cy,r*1.14,r*1.14,0,ink(.26),[4,6]);
  }
  function contact(scene,t){
    const {ctx,w,h,pointer}=scene,cx=w*.77,cy=h*.47,r=Math.min(w,h)*.47;
    for(let i=0;i<19;i++){
      const size=r*(.3+i*.058),phase=t*.12+i*.17;
      const pts=[];for(let j=0;j<=110;j++){const a=j/110*TAU,amp=1+.09*Math.sin(a*5+phase+pointer.x);
        pts.push([cx+Math.cos(a+phase*.2)*size*amp,cy+Math.sin(a+phase*.2)*size*.7*amp]);}
      path(ctx,pts,mint(.12+i*.008));
    }
    for(let i=0;i<40;i++){const a=i*TAU/40+t*.19,dist=r*(.9+.18*Math.sin(i*2.3+t));dot(ctx,cx+Math.cos(a)*dist,cy+Math.sin(a)*dist*.72,i%8===0?3:1.4,mint(.58));}
  }
  const renderers={sphere,wave,network,constellation,orbit,contact};
  function resize(s){
    const box=s.canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.7);
    s.w=box.width;s.h=box.height;s.canvas.width=Math.round(s.w*dpr);s.canvas.height=Math.round(s.h*dpr);
    s.ctx.setTransform(dpr,0,0,dpr,0,0);draw(s,reduced.matches?0:performance.now()/1000);
  }
  function draw(s,t){if(!s.w||!s.h)return;s.ctx.clearRect(0,0,s.w,s.h);renderers[s.type]?.(s,t);}
  function tick(now){
    frame=0;
    if(document.hidden||reduced.matches)return;
    for(const s of scenes)if(s.visible)draw(s,now/1000);
    if(scenes.some(s=>s.visible))frame=requestAnimationFrame(tick);
  }
  function start(){if(!frame&&!document.hidden&&!reduced.matches&&scenes.some(s=>s.visible))frame=requestAnimationFrame(tick);}
  function stop(){if(frame)cancelAnimationFrame(frame);frame=0;}
  const observer='IntersectionObserver' in window?new IntersectionObserver(entries=>{
    for(const entry of entries){const s=scenes.find(v=>v.canvas===entry.target);if(s){s.visible=entry.isIntersecting;if(reduced.matches&&s.visible)draw(s,0);}}
    if(scenes.some(s=>s.visible))start();else stop();
  },{rootMargin:'60px'}):null;
  for(const canvas of document.querySelectorAll('[data-art]')){
    const ctx=canvas.getContext('2d');if(!ctx)continue;
    const s={canvas,ctx,type:canvas.dataset.art,w:0,h:0,visible:!observer,pointer:{x:0,y:0}};
    scenes.push(s);resize(s);observer?.observe(canvas);
    const area=canvas.parentElement;
    if(s.type==='sphere'||s.type==='wave'||s.type==='contact'){
      area.addEventListener('pointermove',event=>{
        const box=canvas.getBoundingClientRect();
        s.pointer.x=(event.clientX-box.left)/box.width-.5;s.pointer.y=(event.clientY-box.top)/box.height-.5;
      },{passive:true});
      area.addEventListener('pointerleave',()=>{s.pointer.x=s.pointer.y=0;});
    }
  }
  let resizeTimer;
  addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>scenes.forEach(resize),80);},{passive:true});
  document.addEventListener('visibilitychange',()=>document.hidden?stop():start());
  reduced.addEventListener?.('change',()=>{if(reduced.matches){stop();scenes.forEach(s=>draw(s,0));}else start();});
  document.querySelectorAll('.skill-node').forEach(button=>button.addEventListener('click',()=>{if(reduced.matches){const s=scenes.find(v=>v.type==='constellation');if(s)draw(s,0);}}));
  start();
})();


// The HTML's bandit-level value is the single source of truth for the milestones.
(() => {
  const level = Number(document.getElementById('bandit-level')?.textContent);
  const trail = document.getElementById('bandit-trail');
  if (!trail || !Number.isInteger(level) || level < 0) return;
  const milestones = [0];
  for (let i = 5; i <= level; i += 5) milestones.push(i);
  if (milestones.at(-1) !== level) milestones.push(level);
  trail.replaceChildren(...milestones.map(value => {
    const element = document.createElement('span');
    element.textContent = value;
    if (value === level) element.classList.add('current-level');
    return element;
  }));
})();
