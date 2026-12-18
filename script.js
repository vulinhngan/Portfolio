const menu = document.querySelector('.nav-toggle');
const nav = document.getElementById('nav');
menu.addEventListener('click', () => {
  const open = menu.getAttribute('aria-expanded') === 'true';
  menu.setAttribute('aria-expanded', String(!open));
  nav.classList.toggle('open', !open);
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  menu.setAttribute('aria-expanded', 'false');
  nav.classList.remove('open');
}));
let revealObserver;
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(btn => {
      const selected = btn === button;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    const category = button.dataset.filter;
    document.querySelectorAll('.project').forEach(card => {
      card.hidden = category !== 'All' && category !== card.dataset.category;
      if (!card.hidden) card.classList.add('revealed');
    });
  });
});
const cfg = window.PORTFOLIO_ASSETS || {};
const profile = document.querySelector('#profile-image');
if (profile && cfg.profile?.src) {
  profile.addEventListener('load', () => {
    profile.hidden = false;
    document.querySelector('#profile-placeholder').hidden = true;
  });
  profile.alt = cfg.profile.alt || 'Portrait of Vu Linh Ngan';
  profile.src = cfg.profile.src;
}
function showEvidence(el, data, emptyMessage) {
  const images = data.images || [];
  const documents = data.documents || [];
  images.forEach(item => {
    const figure = document.createElement('figure');
    const link = document.createElement('a');
    link.href = item.src; link.target = '_blank'; link.rel = 'noopener';
    const img = document.createElement('img');
    img.src = item.src; img.alt = item.caption || 'Portfolio evidence'; img.loading = 'lazy';
    img.addEventListener('error', () => { img.remove(); link.textContent = 'Image unavailable — please check file path'; });
    const caption = document.createElement('figcaption');
    caption.textContent = item.caption || '';
    link.append(img); figure.append(link,caption); el.append(figure);
  });
  function addDocument(src, label) {
    const a = document.createElement('a');
    a.href = src; a.className = 'evidence-link'; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = label + ' ↗'; el.append(a);
  }
  if (data.report) addDocument(data.report, 'View full project report (PDF)');
  documents.forEach(item => addDocument(item.src, item.label || 'View supporting document (PDF)'));
  if (!images.length && !data.report && !documents.length && emptyMessage) {
    const p = document.createElement('p'); p.className = 'evidence-pending'; p.textContent = emptyMessage; el.append(p);
  }
}
document.querySelectorAll('.extra-evidence').forEach(el => {
  showEvidence(el, cfg.projects?.[el.dataset.project] || {}, el.dataset.project === 'scsc' ? '' : 'Supporting evidence to be added.');
});
document.querySelectorAll('.experience-evidence').forEach(el => {
  showEvidence(el, cfg.experience?.[el.dataset.experience] || {}, 'Supporting evidence to be added.');
});
document.querySelectorAll('.award-evidence').forEach(el => {
  showEvidence(el, cfg.awards?.[el.dataset.award] || {}, '');
});
const contacts = document.getElementById('contact-links');
const c = cfg.contact || {};
for (const [key, label] of [['email','Email'],['linkedin','LinkedIn'],['cv','View CV (PDF)']]) {
  if (!c[key]) continue;
  const a = document.createElement('a'); a.href = key === 'email' ? 'mailto:'+c[key] : c[key]; a.textContent = label;
  if(key !== 'email'){a.target = '_blank';a.rel='noopener';}
  contacts.append(a);
}
if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {rootMargin:'0px 0px 35px 0px',threshold:0});
  const items = document.querySelectorAll('.section-head,.about-grid,.education,.credential,.project,.experience,.skills,.cap,.awards article');
  items.forEach(item => {
    item.classList.add('reveal-item');
    if (item.getBoundingClientRect().top < innerHeight) item.classList.add('revealed');
    else revealObserver.observe(item);
  });
  document.documentElement.classList.add('reveal-ready');
}

// Explicit controls make the evidence/development cards usable by keyboard and touch.
document.querySelectorAll('.flip-card').forEach(card => {
  const front = card.querySelector('.flip-front');
  const back = card.querySelector('.flip-back');
  const show = flipped => {
    card.classList.toggle('is-flipped', flipped);
    front.inert = flipped;
    back.inert = !flipped;
    front.setAttribute('aria-hidden', String(flipped));
    back.setAttribute('aria-hidden', String(!flipped));
    front.querySelector('.flip-toggle').setAttribute('aria-expanded', String(flipped));
    back.querySelector('.flip-toggle').setAttribute('aria-expanded', String(flipped));
    (flipped ? back : front).querySelector('.flip-toggle').focus({preventScroll:true});
  };
  front.querySelector('.flip-toggle').addEventListener('click', () => show(true));
  back.querySelector('.flip-toggle').addEventListener('click', () => show(false));
});
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const form = new FormData(contactForm);
  const subject = `Portfolio enquiry — ${form.get('topic')}`;
  const body = `Hello Ngan,\n\n${form.get('message')}\n\n${form.get('name')}\n${form.get('email')}`;
  window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});
