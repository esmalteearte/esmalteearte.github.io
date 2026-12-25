{
const $=(s,c=document)=>c.querySelector(s),$$=(s,c=document)=>[...c.querySelectorAll(s)],raiz=document.documentElement;
const mexe=raiz.classList.contains('anima')&&window.gsap&&window.ScrollTrigger;

// ---------- menu, barra e botão fixo
const bm=$('.abre-menu'),menu=$('#menu');let lenis;
const abreMenu=on=>{raiz.classList.toggle('menu-on',on);bm.setAttribute('aria-expanded',on);bm.setAttribute('aria-label',on?'Fechar menu':'Abrir menu');menu.inert=!on;on?lenis?.stop():lenis?.start()};
bm.onclick=()=>abreMenu(!raiz.classList.contains('menu-on'));
menu.onclick=e=>{if(e.target.closest('a'))abreMenu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&raiz.classList.contains('menu-on')){abreMenu(false);bm.focus()}});
const barra=$('.barra'),olhaBarra=()=>barra.classList.toggle('cheia',scrollY>innerHeight*.38);addEventListener('scroll',olhaBarra,{passive:true});olhaBarra();
const fixo=$('.fixo'),naTela=new Set(),olhaBotao=new IntersectionObserver(es=>{es.forEach(e=>e.isIntersecting?naTela.add(e.target):naTela.delete(e.target));estadoFixo()});
const estadoFixo=()=>fixo.classList.toggle('on',scrollY>innerHeight*.75&&![...naTela].some(b=>!b.closest('.abre')));
$$('.botao:not(.fixo)').forEach(b=>olhaBotao.observe(b));addEventListener('scroll',estadoFixo,{passive:true});

// ---------- dúvidas: abre e fecha com altura animada
$$('details').forEach(d=>{const r=$('.resp',d);$('summary',d).onclick=e=>{
  if(!mexe){d.classList.toggle('aberto',!d.open);return}
  e.preventDefault();const abrir=!d.classList.contains('aberto');d.classList.toggle('aberto',abrir);if(abrir){const h=d.open?r.offsetHeight:0;d.open=true;r.style.height=h+'px'}
  gsap.killTweensOf(r);gsap.to(r,{height:abrir?r.scrollHeight:0,duration:.6,ease:'power3.inOut',onComplete:()=>{if(!abrir)d.open=false;else r.style.height='auto';ScrollTrigger.refresh()}});if(abrir)gsap.fromTo(r.firstElementChild,{y:18,opacity:0},{y:0,opacity:1,duration:.6,delay:.12,ease:'power2.out',overwrite:true});
}});

// ---------- cetim vivo da abertura
const cv=$('.abre canvas');
if(cv&&mexe&&innerWidth>=900){const peq=false,f=cetim(cv,{cores:['#B98476','#E3C4BA','#FBEDE6'],s:.4,z:peq?.95:1.05});
  if(f){const tam=()=>{const k=Math.min(devicePixelRatio,1.5)*(peq?.6:.7);cv.width=cv.clientWidth*k;cv.height=cv.clientHeight*k};tam();addEventListener('resize',tam);
    let quando=4,ant=0,vis=true;new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(cv);
    const roda=t=>{requestAnimationFrame(roda);if(!vis||scrollY>innerHeight||t-ant<30)return;quando+=Math.min(t-ant,60)/1000*1.5;ant=t;f(quando)};
    f(4);cv.classList.add('vivo');requestAnimationFrame(roda)}}

if(!mexe){raiz.classList.remove('anima')}
else document.fonts.ready.then(()=>{
  gsap.registerPlugin(ScrollTrigger);ScrollTrigger.config({ignoreMobileResize:true});
  if(window.Lenis){lenis=new Lenis({lerp:.09,anchors:true});lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(t=>lenis.raf(t*1000));gsap.ticker.lagSmoothing(0)}

  // separa letras (títulos) e palavras (textos), mantendo a leitura para leitor de tela
  const letras=el=>{const txt=el.textContent;el.innerHTML=`<span aria-hidden="true">${txt.split(' ').map(p=>`<span class="plv">${[...p].map(c=>c==='&'?'<i class="l e">&amp;</i>':`<span class="l">${c}</span>`).join('')}</span>`).join(' ')}</span><span class="so-leitor"></span>`;const s=el.lastChild;s.textContent=txt;s.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap';return $$('.l',el)};
  const palavras=el=>{el.innerHTML=el.textContent.split(' ').map(p=>`<span style="display:inline-block">${p}</span>`).join(' ');return [...el.children]};
  const larg0=innerWidth>=900;
  const sobe=(alvos,o)=>gsap.from(alvos,{y:30,opacity:0,duration:.55,ease:'power2.out',...o});

  $$('.tit').forEach(t=>{const l=letras(t);t.classList.add('ok');if(t.closest('.abre'))sobe(l,{y:46,duration:.8,stagger:.045,delay:.25});
    else sobe(l,{y:t.matches('.nomao')?120:46,stagger:.04,scrollTrigger:{trigger:t,start:t.closest('.galeria')?'top 70%':t.matches('.nomao')?'top bottom-=8':'top 84%',once:true}})});
  $$('.some').forEach((e,i)=>{e.classList.add('ok');sobe(e,{y:20,duration:.7,delay:1.25+i*.15})});
  $$('.pal').forEach(p=>sobe(palavras(p),{y:16,stagger:.018,scrollTrigger:{trigger:p,start:'top 86%',once:true}}));

  // abertura: a persiana fecha enquanto o arco creme sobe
  const per=$('.persiana');per.innerHTML='<i></i>'.repeat(innerWidth<700?14:32);
  gsap.fromTo(per.children,{rotationY:90,transformPerspective:700,autoAlpha:0},{rotationY:0,autoAlpha:1,duration:.5,stagger:.018,ease:'power3.out',scrollTrigger:{trigger:'.palco',start:'top top',end:()=>'+='+innerHeight*.95,scrub:true}});
  gsap.fromTo('.retrato img',{scale:1.22},{scale:1,duration:2.2,ease:'power2.out'});if(larg0)gsap.fromTo('.retrato',{clipPath:'inset(100% 0 0 0)'},{clipPath:'inset(0% 0 0 0)',duration:1.5,ease:'power3.inOut',clearProps:'clipPath'});
  gsap.to('.dizer',{y:-70,ease:'none',scrollTrigger:{trigger:'.palco',start:'top top',end:()=>'+='+innerHeight*.8,scrub:true}});

  // fotos: revelam na diagonal e assentam do zoom
  const fecha='polygon(0 0,0 0,0 0,0 0)',abre='polygon(0 0,200% 0,0 200%,0 200%)';
  $$('.abre-foto').forEach(f=>{const st={trigger:f,start:'top 78%',once:true};gsap.fromTo(f,{clipPath:fecha},{clipPath:abre,duration:1.5,ease:'power2.inOut',clearProps:'clipPath',scrollTrigger:st});gsap.fromTo(f.querySelectorAll('img'),{scale:1.5},{scale:1,duration:1.9,ease:'power2.out',scrollTrigger:st})});
  gsap.fromTo('.estudio figure img',{yPercent:-6},{yPercent:0,ease:'none',scrollTrigger:{trigger:'.estudio',start:'top bottom',end:'bottom top',scrub:true}});

  // serviços: a vitrine troca conforme a linha
  const vit=$$('.vitrine img');let z=1,atual=0;const troca=i=>{if(i===atual)return;atual=i;vit[i].style.zIndex=++z;gsap.fromTo(vit[i],{clipPath:fecha,scale:1.35},{clipPath:abre,scale:1,duration:1,ease:'power2.out',overwrite:true})};
  $$('.tabela a').forEach(a=>{a.addEventListener('pointerenter',e=>e.pointerType==='mouse'&&troca(+a.dataset.i));a.addEventListener('focus',()=>troca(+a.dataset.i))});
  gsap.from('.tabela li',{y:34,opacity:0,duration:.7,stagger:.09,ease:'power2.out',scrollTrigger:{trigger:'.tabela',start:'top 82%',once:true}});

  // letreiro: corre sozinho e acelera com a rolagem
  const anda=gsap.to('.trilho',{xPercent:-100/3,duration:26,ease:'none',repeat:-1});
  ScrollTrigger.create({trigger:'.faixa',start:'top bottom',end:'bottom top',onToggle:s=>s.isActive?anda.play():anda.pause(),onUpdate:s=>{const v=gsap.utils.clamp(-6,6,s.getVelocity()/320);gsap.to(anda,{timeScale:v<0?Math.min(-1,v):Math.max(1,v),duration:.3,overwrite:true})}});

  // galeria: título parado, fotos em arco subindo, "&" desfocado crescendo
  const g=gsap.timeline({scrollTrigger:{trigger:'.galeria',start:'top top',end:'bottom bottom',scrub:.6,invalidateOnRefresh:true}});
  $$('.f').forEach((f,i)=>g.fromTo(f,{y:()=>innerHeight*1.02},{y:()=>-f.offsetHeight-20,duration:1.25,ease:'none',immediateRender:true},.08+i*.44));
  g.fromTo('.grande-e',{scale:.75,opacity:1},{scale:1.7,opacity:.45,duration:g.duration(),ease:'none'},0);

  // passos: o fio se desenha e os números sobem
  const larg=innerWidth>=900;gsap.from('.fio i',{[larg?'scaleX':'scaleY']:0,ease:'none',scrollTrigger:{trigger:'.fio',start:'top 85%',end:'top 40%',scrub:true}});
  $$('.passos li').forEach((l,i)=>gsap.from(l.children,{y:50,opacity:0,duration:.8,stagger:.1,delay:larg?i*.16:0,ease:'power2.out',scrollTrigger:{trigger:l,start:'top 84%',once:true}}));
  gsap.from('.duvidas details',{y:30,opacity:0,duration:.7,stagger:.08,ease:'power2.out',scrollTrigger:{trigger:'.duvidas div',start:'top 82%',once:true}});
  gsap.fromTo('.fim .fundo',{scale:1.35},{scale:1,ease:'none',scrollTrigger:{trigger:'.fim',start:'top bottom',end:'bottom bottom',scrub:true}});
  window.pronto=true;ScrollTrigger.refresh();
  addEventListener('load',()=>{ScrollTrigger.refresh();if(location.hash)$(location.hash)?.scrollIntoView()});
});
}
