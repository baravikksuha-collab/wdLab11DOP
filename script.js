document.addEventListener('DOMContentLoaded', () => {

    const preloader = document.getElementById('preloader');
    const progressBar = document.getElementById('progress');
    const countEl = document.getElementById('count');
    let progress = 0;

    if (preloader) {
        document.body.style.overflow = 'hidden';
        const fakeLoading = setInterval(() => {
            progress += Math.random() * 6 + 13;
            if (progress >= 100) {
                progress = 100;
                clearInterval(fakeLoading);
                setTimeout(() => {
                    preloader.classList.add('is-flash');
                    setTimeout(() => { preloader.classList.add('is-done'); document.body.style.overflow = ''; }, 100);
                }, 60);
            }
            if (progressBar) progressBar.style.width = progress + '%';
            if (countEl) countEl.textContent = Math.floor(progress);
        }, 100);
    }

    const scrollProgress = document.getElementById('scrollProgress');
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const percent = (scrollTop / docHeight) * 100;
        if (scrollProgress) scrollProgress.style.width = percent + '%';
    }, { passive: true });

    const form = document.getElementById('contactForm');
    if (form) {
        const status = document.getElementById('formStatus');
        const say = (text, type) => { if (status) { status.textContent = text; status.dataset.type = type || ''; } };

        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            const btn = form.querySelector('.submit-btn');
            if (btn.disabled) return;
            if (form.elements['website'] && form.elements['website'].value) return;

            const original = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = '<span>Отправляю…</span>';
            say('');

            const blocks = [
                { type: 'sender', properties: { fullName: form.elements['name'].value.trim() } },
                { type: 'text', name: 'contact', value: form.elements['contact'].value.trim() }
            ];
            const msg = form.elements['message'].value.trim();
            if (msg) blocks.push({ type: 'text', name: 'message', value: msg });

            try {
                let res;
                try {
                    res = await fetch(form.action, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ blocks })
                    });
                } catch (netErr) { const e2 = new Error('network'); e2.network = true; throw e2; }
                const data = await res.json().catch(() => ({}));
                if (!res.ok || data.success === false) {
                    const e3 = new Error(data.message || ('HTTP ' + res.status));
                    e3.code = data.error; e3.status = res.status; throw e3;
                }
                btn.innerHTML = '<span>Отправлено ✓</span>';
                btn.style.background = '#27ae60';
                btn.style.color = '#fff';
                say('Спасибо! Заявка получена, отвечу в течение 24 часов.', 'ok');
                form.reset();
                setTimeout(() => {
                    btn.innerHTML = original; btn.style.background = ''; btn.style.color = '';
                    btn.disabled = false; say(''); window.location.hash = '';
                }, 2500);
            } catch (err) {
                console.error('Ошибка отправки формы:', err);
                btn.innerHTML = original; btn.disabled = false;
                if (err.network) {
                    say('Не удалось связаться с сервером. Откройте сайт через http(s) (не как файл) и проверьте домен в «Авторизованных доменах» формы.', 'error');
                } else if (err.status === 429) {
                    say('Слишком часто. Подождите 5 секунд и отправьте ещё раз.', 'error');
                } else if (err.code === 'FORM_DISABLED' || err.status === 403) {
                    say('Форма отключена или домен не разрешён (' + err.message + ').', 'error');
                } else {
                    say('Ошибка: ' + err.message, 'error');
                }
            }
        });
    }

    initButtons();
    initFX();
});

function initButtons(){
  const body=document.body;
  const modal=document.getElementById('contact-modal');
  const syncModal=()=>{
    const open=location.hash==='#contact-modal';
    body.classList.toggle('modal-open',open);
    if(open)setTimeout(()=>{const f=document.getElementById('name');if(f)f.focus({preventScroll:true})},400);
  };
  addEventListener('hashchange',syncModal);
  syncModal();
  if(modal)modal.addEventListener('click',e=>{
    if(e.target!==modal)return;
    history.replaceState(null,'',location.pathname+location.search);
    syncModal();
  });
  document.querySelectorAll('.demo').forEach(b=>{
    const text=b.textContent;
    b.setAttribute('aria-pressed','false');
    b.addEventListener('click',()=>{
      const on=b.classList.toggle('is-pressed');
      b.setAttribute('aria-pressed',String(on));
      b.textContent=on?'Нажато ✓':text;
    });
  });
  const logo=document.querySelector('.hero-brand .logo');
  if(logo){
    logo.style.cursor='pointer';
    logo.addEventListener('click',()=>scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'}));
  }
}

function initFX(){
  const root=document.documentElement, $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
  const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=matchMedia('(hover:hover) and (pointer:fine)').matches;
  const ease='cubic-bezier(.16,1,.3,1)';

  const go=y=>scrollTo({top:Math.max(0,y),behavior:reduce?'auto':'smooth'});
  document.addEventListener('click',e=>{
    const a=e.target.closest('a[href^="#"]');if(!a)return;
    const id=a.getAttribute('href');if(id==='#'||id==='#contact-modal')return;
    const t=id==='#top'?null:$(id);if(id!=='#top'&&!t)return;
    e.preventDefault();go(t?t.getBoundingClientRect().top+scrollY:0);
  });

  const io=(sel,cb,th=.25)=>{const o=new IntersectionObserver(es=>es.forEach(en=>{if(en.isIntersecting){cb(en.target);o.unobserve(en.target)}}),{threshold:th});$$(sel).forEach(n=>o.observe(n))};

  io('.tgrid',g=>[...g.children].forEach((c,i)=>c.animate([{opacity:0,translate:'0 50px'},{opacity:1,translate:'0 0'}],{duration:900,delay:i*130,easing:ease,fill:'backwards'})),.2);
  const tcards=$$('.tcard');
  const tOpen=(c,o)=>{c.classList.toggle('is-open',o);c.setAttribute('aria-expanded',String(o));if(o)c.style.transform=''};
  const tCloseAll=()=>tcards.forEach(x=>tOpen(x,false));
  tcards.forEach(c=>{
    const toggle=()=>{const o=!c.classList.contains('is-open');tCloseAll();tOpen(c,o)};
    c.addEventListener('click',e=>{if(e.target.closest('.demo'))return;toggle()});
    c.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
    let r;
    c.addEventListener('pointerenter',()=>{r=c.getBoundingClientRect();if(fine&&!reduce)c.classList.add('is-tilting')});
    c.addEventListener('pointermove',e=>{
      if(!r)return;const x=e.clientX-r.left,y=e.clientY-r.top;
      if(fine&&!reduce&&!c.classList.contains('is-open'))c.style.transform=`perspective(1000px) rotateX(${(y/r.height-.5)*-6}deg) rotateY(${(x/r.width-.5)*6}deg) scale(1.015)`;
    });
    c.addEventListener('pointerleave',()=>{c.classList.remove('is-tilting');c.style.transform=''});
  });

  const ag=$('.action-group');
  if(ag){
    const pill=document.createElement('span');pill.className='ag-pill';ag.prepend(pill);
    const place=b=>{const g=ag.getBoundingClientRect(),r=b.getBoundingClientRect();
      pill.style.width=r.width+'px';pill.style.height=r.height+'px';pill.style.transform=`translate(${r.left-g.left-1}px,${r.top-g.top-1}px)`};
    const hot=b=>{
      if(!ag.classList.contains('is-hot')){pill.style.transition='none';place(b);pill.offsetWidth;pill.style.transition=''}
      else place(b);
      ag.classList.add('is-hot');
    };
    $$('.action-group .btn').forEach(b=>{b.addEventListener('mouseenter',()=>hot(b));b.addEventListener('focus',()=>hot(b))});
    ag.addEventListener('mouseleave',()=>ag.classList.remove('is-hot'));
    ag.addEventListener('focusout',()=>ag.classList.remove('is-hot'));
  }

  const slides=$$('.slide'), narrow=matchMedia('(max-width:1024px)');
  const counters=new Map();
  slides.forEach(sl=>{
    const el=sl.querySelector('.s-num');if(!el)return;
    const m=el.textContent.trim().match(/^([\d.]+)(.*)$/);if(!m)return;
    counters.set(sl,{el,end:parseFloat(m[1]),dec:(m[1].split('.')[1]||'').length,suf:m[2],raf:0});
  });
  const countUp=sl=>{
    const c=counters.get(sl);if(!c||reduce)return;
    cancelAnimationFrame(c.raf);const t0=performance.now();
    const tick=t=>{const p=Math.min((t-t0)/1300,1);c.el.textContent=(c.end*(1-Math.pow(1-p,3))).toFixed(c.dec)+c.suf;if(p<1)c.raf=requestAnimationFrame(tick)};
    c.raf=requestAnimationFrame(tick);
  };
  const setOpen=(sl,o)=>{
    if(sl.classList.contains('is-open')===o)return;
    sl.classList.toggle('is-open',o);sl.setAttribute('aria-expanded',String(o));
    if(o)countUp(sl);
  };
  const closeAll=()=>slides.forEach(s=>setOpen(s,false));
  slides.forEach(sl=>{
    sl.tabIndex=0;sl.setAttribute('role','button');sl.setAttribute('aria-expanded','false');
    const toggle=()=>{if(narrow.matches)return;const willOpen=!sl.classList.contains('is-open');closeAll();setOpen(sl,willOpen)};
    sl.addEventListener('click',toggle);
    sl.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();toggle()}});
  });
  const syncSlides=()=>slides.forEach(sl=>setOpen(sl,narrow.matches));
  syncSlides();narrow.addEventListener('change',syncSlides);

  const navLinks=$$('.nav-link[data-sec]');
  const secIds=['top','cases','technologies'], secEls=secIds.map(id=>document.getElementById(id));
  const markNav=()=>{let cur=secIds[0];secEls.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<=innerHeight*.5)cur=secIds[i]});navLinks.forEach(a=>a.classList.toggle('is-current',a.dataset.sec===cur))};
  addEventListener('scroll',markNav,{passive:true});addEventListener('resize',markNav);markNav();

  addEventListener('keydown',e=>{if(e.key==='Escape'){if(!narrow.matches)closeAll();tCloseAll();if(location.hash==='#contact-modal')location.hash=''}});

  const cv=$('#aurora'),sec=$('#technologies');
  if(cv){
    const ctx=cv.getContext('2d'),dpr=.4;let w,h,mx=.5,my=.5,vis=true;
    const B=[
      {x:.18,y:.3, r:.5, s:1.0,p:0,m:1,  c:'198,168,124'},
      {x:.78,y:.22,r:.46,s:1.25,p:2,m:1.1,c:'44,66,140'},
      {x:.5, y:.82,r:.58,s:.8, p:4,m:.2, c:'244,241,234'},
      {x:.92,y:.8, r:.4, s:1.4, p:1,m:.8, c:'198,168,124'}
    ];
    const fit=()=>{w=cv.width=sec.clientWidth*dpr;h=cv.height=sec.clientHeight*dpr};fit();addEventListener('resize',fit);
    sec.addEventListener('pointermove',e=>{const r=sec.getBoundingClientRect();mx=(e.clientX-r.left)/r.width;my=(e.clientY-r.top)/r.height},{passive:true});
    new IntersectionObserver(e=>vis=e[0].isIntersecting).observe(sec);
    const draw=t=>{
      if(vis||reduce){
        const k=.62;
        ctx.globalCompositeOperation='source-over';ctx.clearRect(0,0,w,h);
        ctx.globalCompositeOperation='lighter';
        B.forEach(b=>{
          const a=t*.00018*b.s,x=(b.x+.2*Math.sin(a*3+b.p)+.07*(mx-.5))*w,y=(b.y+.17*Math.cos(a*2.4+b.p*1.3)+.07*(my-.5))*h,
                r=b.r*Math.max(w,h)*(.9+.12*Math.sin(a*4+b.p)),g=ctx.createRadialGradient(x,y,0,x,y,r),q=k*b.m;
          g.addColorStop(0,`rgba(${b.c},${q})`);g.addColorStop(.55,`rgba(${b.c},${q*.35})`);g.addColorStop(1,`rgba(${b.c},0)`);
          ctx.fillStyle=g;ctx.fillRect(0,0,w,h);
        });
      }
      if(!reduce)requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}