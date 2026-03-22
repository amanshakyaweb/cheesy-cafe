
/* ─── LOADER ─── */
window.addEventListener('load',()=>{
  setTimeout(()=>{
    document.getElementById('loader').classList.add('hide');
  },2000);
});

/* ─── CUSTOM CURSOR ─── */
const cur=document.getElementById('cursor');
const ring=document.getElementById('cursor-ring');
let mx=0,my=0,rx=0,ry=0;
document.addEventListener('mousemove',e=>{
  mx=e.clientX;
  my=e.clientY;
  cur.style.left=mx+'px';
  cur.style.top=my+'px';
});
(function animRing(){
  rx+=(mx-rx)*.12;
  ry+=(my-ry)*.12;
  ring.style.left=rx+'px';
  ring.style.top=ry+'px';
  requestAnimationFrame(animRing);
})();

/* ─── NAV SCROLL ─── */
window.addEventListener('scroll',()=>{
  document.getElementById('navbar').classList.toggle('scrolled',scrollY>60);
});

/* ─── REVEAL OBSERVER ─── */
const revEls=document.querySelectorAll('[data-reveal]');
const revIO=new IntersectionObserver(entries=>{
  entries.forEach((e,i)=>{
    if(e.isIntersecting){
      const delay=parseFloat(e.target.style.getPropertyValue('--d'))||0;
      setTimeout(()=>e.target.classList.add('in-view'),delay*1000);
      revIO.unobserve(e.target);
    }
  });
},{threshold:0.1});
revEls.forEach(el=>revIO.observe(el));

/* ─── COUNTER ANIMATION ─── */
function animCount(el){
  const target=parseFloat(el.dataset.count);
  const dec=parseInt(el.dataset.decimal||0);
  const dur=2000;const start=performance.now();
  const tick=now=>{
    const p=Math.min((now-start)/dur,1);
    const ease=1-Math.pow(1-p,4);
    el.textContent=(ease*target).toFixed(dec);
    if(p<1)requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
const counters=document.querySelectorAll('.stat-num[data-count]');
const cntIO=new IntersectionObserver(entries=>{
  entries.forEach(e=>{if(e.isIntersecting){animCount(e.target);cntIO.unobserve(e.target);}});
},{threshold:0.5});
counters.forEach(el=>cntIO.observe(el));

/* ─── PARTICLE CANVAS ─── */
(function(){
  const canvas=document.getElementById('particle-canvas');
  const ctx=canvas.getContext('2d');
  canvas.width=window.innerWidth;canvas.height=window.innerHeight;
  window.addEventListener('resize',()=>{canvas.width=window.innerWidth;canvas.height=window.innerHeight;});
  const pts=[];
  for(let i=0;i<80;i++){
    pts.push({
      x:Math.random()*canvas.width,y:Math.random()*canvas.height,
      vx:(Math.random()-.5)*.3,vy:(Math.random()-.5)*.3,
      r:Math.random()*1.5+.5,
      color:`hsl(${Math.random()<.5?40:5},80%,60%)`
    });
  }
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    pts.forEach(p=>{
      p.x+=p.vx;p.y+=p.vy;
      if(p.x<0)p.x=canvas.width;if(p.x>canvas.width)p.x=0;
      if(p.y<0)p.y=canvas.height;if(p.y>canvas.height)p.y=0;
      ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=p.color;ctx.fill();
    });
    requestAnimationFrame(draw);
  }
  draw();
})();

/* ─── HERO CANVAS (wave) ─── */
(function(){
  const canvas=document.getElementById('hero-canvas');
  const ctx=canvas.getContext('2d');
  function resize(){canvas.width=canvas.offsetWidth;canvas.height=canvas.offsetHeight;}
  resize();window.addEventListener('resize',resize);
  let t=0;
  function draw(){
    ctx.clearRect(0,0,canvas.width,canvas.height);
    for(let layer=0;layer<3;layer++){
      ctx.beginPath();
      const amp=30+layer*15;const freq=0.005-layer*0.001;const speed=0.5+layer*0.3;
      const hue=layer===0?'40,70%,50%':layer===1?'5,80%,55%':'270,60%,50%';
      ctx.moveTo(0,canvas.height*.6);
      for(let x=0;x<=canvas.width;x+=4){
        const y=canvas.height*.6+Math.sin(x*freq+t*speed)*amp+Math.cos(x*freq*.5+t*speed*.7)*amp*.5;
        ctx.lineTo(x,y);
      }
      ctx.lineTo(canvas.width,canvas.height);ctx.lineTo(0,canvas.height);ctx.closePath();
      ctx.fillStyle=`hsla(${hue},0.04)`;ctx.fill();
    }
    t+=0.02;requestAnimationFrame(draw);
  }
  draw();
})();

/* ─── THREE.JS SECTION ─── */
(function(){
  const canvas=document.getElementById('threejs-canvas');
  const renderer=new THREE.WebGLRenderer({canvas,antialias:true,alpha:true});
  renderer.setSize(canvas.offsetWidth,canvas.offsetHeight);
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(60,canvas.offsetWidth/canvas.offsetHeight,.1,100);
  camera.position.set(0,0,5);

  // Spinning torus knot (looks like an abstract dish/plate sculpture)
  const geo1=new THREE.TorusKnotGeometry(1.5,.45,200,20,2,3);
  const mat1=new THREE.MeshStandardMaterial({
    color:0xd4a843,metalness:.9,roughness:.15,
    emissive:0xe03535,emissiveIntensity:.15
  });
  const mesh1=new THREE.Mesh(geo1,mat1);
  scene.add(mesh1);

  // Orbiting sphere
  const sGeo=new THREE.SphereGeometry(.25,32,32);
  const sMat=new THREE.MeshStandardMaterial({color:0xe03535,metalness:.8,roughness:.2,emissive:0xd4a843,emissiveIntensity:.4});
  const sphere=new THREE.Mesh(sGeo,sMat);
  scene.add(sphere);

  // Second orbiting shape
  const oGeo=new THREE.OctahedronGeometry(.2);
  const oMat=new THREE.MeshStandardMaterial({color:0x00c9b1,metalness:.7,roughness:.3});
  const oct=new THREE.Mesh(oGeo,oMat);
  scene.add(oct);

  // Lights
  const amb=new THREE.AmbientLight(0xffffff,.3);scene.add(amb);
  const point1=new THREE.PointLight(0xd4a843,3,20);point1.position.set(3,3,3);scene.add(point1);
  const point2=new THREE.PointLight(0xe03535,2,20);point2.position.set(-3,-2,2);scene.add(point2);
  const point3=new THREE.PointLight(0x6b2fa0,2,15);point3.position.set(0,0,-3);scene.add(point3);
  const dLight=new THREE.DirectionalLight(0xfff5e0,1.5);dLight.position.set(5,5,5);scene.add(dLight);

  // Mouse parallax
  let mx3=0,my3=0;
  document.addEventListener('mousemove',e=>{mx3=(e.clientX/innerWidth-.5)*2;my3=(e.clientY/innerHeight-.5)*2;});

  window.addEventListener('resize',()=>{
    renderer.setSize(canvas.offsetWidth,canvas.offsetHeight);
    camera.aspect=canvas.offsetWidth/canvas.offsetHeight;
    camera.updateProjectionMatrix();
  });

  let t=0;
  (function animate(){
    requestAnimationFrame(animate);t+=0.01;
    mesh1.rotation.x=t*.3;mesh1.rotation.y=t*.5;mesh1.rotation.z=t*.2;
    // color cycle
    mesh1.material.emissiveIntensity=.15+Math.sin(t)*0.1;
    sphere.position.set(Math.cos(t*1.2)*2.8,Math.sin(t*1.2)*2.8,Math.sin(t)*0.5);
    sphere.rotation.y=t*2;
    oct.position.set(Math.cos(t*0.8+2)*2.5,Math.sin(t*0.6+1)*2.5,Math.cos(t)*1);
    oct.rotation.x=t*3;oct.rotation.z=t*2;
    // point light color cycle
    point1.color.setHSL((t*.05)%1,.8,.6);
    point2.color.setHSL((t*.05+.33)%1,.8,.5);
    // camera parallax
    camera.position.x+=(mx3*.5-camera.position.x)*.05;
    camera.position.y+=(-my3*.3-camera.position.y)*.05;
    camera.lookAt(0,0,0);
    renderer.render(scene,camera);
  })();
})();

/* ─── 3D SCROLL TRACK ─── */
const track=document.getElementById('scroll3dTrack');
track.addEventListener('scroll',()=>{
  const items=track.querySelectorAll('.scroll3d-item');
  const tc=track.scrollLeft+track.clientWidth/2;
  items.forEach(item=>{
    const ic=item.offsetLeft+item.offsetWidth/2;
    const dist=Math.abs(tc-ic);
    item.classList.toggle('active',dist<item.offsetWidth/2+10);
  });
});
// auto center scroll
setTimeout(()=>{
  const items=track.querySelectorAll('.scroll3d-item');
  const mid=items[Math.floor(items.length/2)];
  track.scrollLeft=mid.offsetLeft-track.clientWidth/2+mid.offsetWidth/2;
},100);

/* ─── 3D CARD MOUSEMOVE TILT ─── */
document.querySelectorAll('.dish3d-card').forEach(card=>{
  card.addEventListener('mousemove',e=>{
    const r=card.getBoundingClientRect();
    const x=(e.clientX-r.left)/r.width-.5;
    const y=(e.clientY-r.top)/r.height-.5;
    card.style.transform=`rotateX(${-y*18}deg) rotateY(${x*18}deg) translateY(-16px) scale(1.03)`;
  });
  card.addEventListener('mouseleave',()=>{card.style.transform='';});
});

/* ─── FORM SUBMIT ─── */
document.getElementById('submitBtn').addEventListener('click',function(){
  this.textContent='✓ Reservation Confirmed!';
  this.style.background='linear-gradient(135deg,#1a9b4b,#2dd16a)';
  setTimeout(()=>{
    this.textContent='Confirm Reservation';
    this.style.background='';
  },3500);
});

/* ─── MODAL ─── */
function openModal(src){
  document.getElementById('modal-img').src=src;
  document.getElementById('modal').classList.add('open');
}
function closeModal(){document.getElementById('modal').classList.remove('open');}
document.getElementById('modal').addEventListener('click',function(e){if(e.target===this)closeModal();});

/* ─── COLOR SCROLL BG ─── */
window.addEventListener('scroll',()=>{
  const p=scrollY/document.body.scrollHeight;
  document.querySelectorAll('.cbg').forEach((b,i)=>{
    const hue=((p*360+i*120)%360);
    b.style.background=`radial-gradient(circle,hsl(${hue},70%,50%),hsl(${(hue+60)%360},60%,40%))`;
  });
});

/* ─── 3D IMG STRIP TILT ON MOUSEMOVE ─── */
document.querySelector('.strip-inner').addEventListener('mousemove',e=>{
  const rect=e.currentTarget.getBoundingClientRect();
  const x=(e.clientX-rect.left)/rect.width;
  e.currentTarget.style.transform=`rotateY(${(x-.5)*12}deg)`;
});
document.querySelector('.strip-inner').addEventListener('mouseleave',e=>{
  e.currentTarget.style.transform='';
});