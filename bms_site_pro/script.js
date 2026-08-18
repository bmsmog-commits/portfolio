// Minimal site behavior: mobile menu, smooth scroll, content loader
document.addEventListener('DOMContentLoaded', ()=>{
  const menuToggle = document.getElementById('menuToggle');
  const mainNav = document.getElementById('mainNav');
  if(menuToggle){
    // keyboard & a11y-friendly toggle
    menuToggle.setAttribute('aria-expanded','false');
    const toggleMenu = ()=>{
      const open = mainNav.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(open));
      if(open){ mainNav.querySelector('a')?.focus(); }
    };
    menuToggle.addEventListener('click', toggleMenu);
    menuToggle.addEventListener('keydown', (e)=>{ if(e.key==='Enter' || e.key===' ') { e.preventDefault(); toggleMenu(); } });
  }

  // smooth scroll for anchors
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href.length>1){
        const el = document.querySelector(href);
        if(el){ e.preventDefault(); el.scrollIntoView({behavior:'smooth',block:'start'}); }
      }
    });
  });

  // load content.json and populate services + portfolio
  fetch('data/content.json').then(r=>r.json()).then(data=>{
    populateServices(data.services || []);
    populateExpertise(data.expertise || {});
    populatePortfolio(data.portfolio || []);
    populateCerts(data.certificates || []);
    // update profile images if provided in content.json
    if(data.profile) updateProfileImages(data.profile);
  }).catch(()=>{
    // graceful fallback - nothing to populate
  });

  // small PNG fallback data URI (1x1 gray) used when assets missing
  const FALLBACK_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII=';

  function populateServices(services){
    const el = document.getElementById('servicesGrid');
    if(!el) return;
    el.innerHTML = services.map(s=>`<article class="service-card"><h3>${s.title}</h3><p>${s.description}</p><a class="btn" href="#">Explore Service</a></article>`).join('');
  }
  function populateExpertise(ex){
    const el = document.getElementById('expertiseGrid'); if(!el) return;
    let html='';
    for(const group of Object.keys(ex)){
      html += `<div class="expert-group"><h4>${group}</h4><ul>`+ (ex[group]||[]).map(i=>`<li>${i}</li>`).join('') + '</ul></div>'
    }
    el.innerHTML = html;
  }
  function populatePortfolio(items){
    const el = document.getElementById('portfolioGrid'); if(!el) return;
    if(items.length===0){ el.innerHTML = '<p class="muted">No projects yet — add projects to <code>data/content.json</code>.</p>'; return }
    el.innerHTML = items.map(p=>`<article class="portfolio-card"><img src="${p.cover}" alt="${p.title}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_PNG}'"/><h3>${p.title}</h3><p class="muted">${p.category}</p><p>${p.description}</p><a class="btn view-project" href="#" data-slug="${p.slug}">View</a></article>`).join('');
    // bind view buttons
    el.querySelectorAll('.view-project').forEach(btn=>{
      btn.addEventListener('click', (e)=>{
        e.preventDefault();
        const slug = btn.dataset.slug;
        openProjectModal(slug);
      });
    });
    // staggered reveal animation for portfolio cards
    const cards = el.querySelectorAll('.portfolio-card');
    cards.forEach((c,i)=>{ c.style.transitionDelay = `${i*60}ms`; setTimeout(()=>c.classList.add('appear'), 50 + i*60); });
  }
  function populateCerts(certs){
    const el = document.getElementById('certGrid'); if(!el) return;
    if(certs.length===0){ el.innerHTML = '<p class="muted">No certificates yet.</p>'; return }
    el.innerHTML = certs.map(c=>`<div class="cert-card"><img src="${c.image}" alt="${c.title}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_PNG}'"/><div><strong>${c.title}</strong><div class="muted">${c.issuer}</div></div></div>`).join('');
  }

  function updateProfileImages(profile){
    try{
      if(profile.complimentaryCard){ const h = document.getElementById('heroComplimentaryCard'); if(h) h.src = profile.complimentaryCard; const c = document.getElementById('cardComplimentaryCard'); if(c) c.src = profile.complimentaryCard; }
      if(profile.profilePhoto){ const p = document.getElementById('profilePhoto'); if(p) p.src = profile.profilePhoto; const a = document.getElementById('aboutPhoto'); if(a) a.src = profile.profilePhoto; }
      if(profile.headerImage){ const i = document.getElementById('introPhoto'); if(i) i.src = profile.headerImage; }
      // attach error fallbacks
      ['heroComplimentaryCard','cardComplimentaryCard','profilePhoto','aboutPhoto','introPhoto'].forEach(id=>{
        const el = document.getElementById(id); if(el) el.onerror = ()=>{ el.onerror=null; el.src = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR4nGNgYAAAAAMAASsJTYQAAAAASUVORK5CYII='; }
      });
    }catch(e){ console.warn('updateProfileImages error', e); }
  }

  // Project modal / lightbox
  function openProjectModal(slug){
    const modal = getOrCreateModal();
    modal.querySelector('.modal-body').innerHTML = '<p>Loading…</p>';
    modal.classList.add('open');
    // ensure keyboard focus moves into the dialog
    const panel = modal.querySelector('.modal-panel'); if(panel) panel.focus();
    fetch(`assets/portfolio/${slug}/project-info.json`).then(r=>r.json()).then(data=>{
      renderProjectModal(data, modal);
    }).catch(()=>{
      modal.querySelector('.modal-body').innerHTML = '<p class="muted">Project data not found.</p>';
    });
  }
  function renderProjectModal(data, modal){
    const body = modal.querySelector('.modal-body');
    const galleryHtml = (data.gallery||[]).map(g=>`<img src="assets/portfolio/${data.slug}/${g}" loading="lazy" class="lightbox-img" onerror="this.onerror=null;this.src='${FALLBACK_PNG}'"/>`).join('');
    body.innerHTML = `<div class="project-modal"><div class="media"><img src="assets/portfolio/${data.slug}/${data.image||'cover.svg'}" alt="${data.title}" loading="lazy" onerror="this.onerror=null;this.src='${FALLBACK_PNG}'"/></div><div class="meta"><h3>${data.title}</h3><p class="muted">${data.category}</p><h4>Problem</h4><p>${data.problem}</p><h4>Solution</h4><p>${data.solution}</p><h4>Result</h4><p>${data.result}</p><div class="project-links"><a class="btn" href="${data.liveUrl||'#'}" target="_blank" rel="noopener noreferrer">Live</a><a class="btn" href="${data.githubUrl||'#'}" target="_blank" rel="noopener noreferrer">Code</a></div></div></div>` + `<div class="gallery">${galleryHtml}</div>`;
    // bind lightbox
    body.querySelectorAll('.lightbox-img').forEach(img=>img.addEventListener('click', ()=>openLightbox(img.src)));
  }
  function getOrCreateModal(){
    let modal = document.getElementById('projectModal');
    if(modal) return modal;
    modal = document.createElement('div'); modal.id='projectModal'; modal.className='project-modal-root';
    modal.innerHTML = `<div class="modal-panel" role="dialog" aria-modal="true" tabindex="-1"><button class="modal-close" aria-label="Close dialog">✕</button><div class="modal-body"></div></div>`;
    document.body.appendChild(modal);
    const closeBtn = modal.querySelector('.modal-close');
    closeBtn.addEventListener('click', ()=>modal.classList.remove('open'));
    // focus trap
    modal.addEventListener('keydown', (e)=>{
      if(e.key === 'Tab'){
        const focusable = modal.querySelectorAll('a[href], button, input, textarea, [tabindex]:not([tabindex="-1"])');
        if(focusable.length===0) return;
        const first = focusable[0]; const last = focusable[focusable.length-1];
        if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
        else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
      }
      if(e.key === 'Escape') modal.classList.remove('open');
    });
    closeBtn.addEventListener('keydown', (e)=>{ if(e.key==='Enter') modal.classList.remove('open'); });
    modal.addEventListener('click', (e)=>{ if(e.target===modal) modal.classList.remove('open'); });
    return modal;
  }
  function openLightbox(src){
    let lb = document.getElementById('lightbox');
    if(!lb){ lb = document.createElement('div'); lb.id='lightbox'; lb.className='lightbox'; lb.innerHTML = '<div class="lightbox-panel" role="dialog" aria-modal="true" tabindex="-1"><img src="" alt="" tabindex="0"/><button class="lb-close" aria-label="Close image">✕</button></div>'; document.body.appendChild(lb); lb.querySelector('.lb-close').addEventListener('click', ()=>lb.classList.remove('open')); lb.addEventListener('click',(e)=>{ if(e.target===lb) lb.classList.remove('open'); }); }
    lb.querySelector('img').src = src; lb.classList.add('open'); lb.querySelector('.lightbox-panel').focus();
    // ESC to close
    document.addEventListener('keydown', function onEsc(e){ if(e.key==='Escape'){ lb.classList.remove('open'); document.removeEventListener('keydown', onEsc); } });
  }

  // contact form ready state: prevent actual send
  const form = document.getElementById('contactForm');
  if(form){
    form.addEventListener('submit', (e)=>{
      e.preventDefault();
      const status = form.querySelector('.form-status');
      status.textContent = 'Form ready — integrate backend to enable sending.';
      status.classList.add('success');
    })
  }
});
