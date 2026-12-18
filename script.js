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
    });
  });
});
const cfg = window.PORTFOLIO_ASSETS || {projects:{},contact:{}};
document.querySelectorAll('.extra-evidence').forEach(el => {
  const data = cfg.projects?.[el.dataset.project] || {};
  const images = data.images || [];
  images.forEach(item => {
    const figure = document.createElement('figure');
    const link = document.createElement('a');
    link.href = item.src; link.target = '_blank'; link.rel = 'noopener';
    const img = document.createElement('img');
    img.src = item.src; img.alt = item.caption; img.loading = 'lazy';
    img.addEventListener('error', () => { img.remove(); link.textContent = 'Image unavailable — please check file path'; });
    const caption = document.createElement('figcaption');
    caption.textContent = item.caption;
    link.append(img); figure.append(link,caption); el.append(figure);
  });
  if (data.report) {
    const a = document.createElement('a'); a.href = data.report; a.className = 'evidence-link'; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = 'View full project report (PDF) ↗'; el.append(a);
  } else if (!images.length && el.dataset.project !== 'scsc') {
    const p = document.createElement('p'); p.className = 'evidence-pending'; p.textContent = 'Supporting evidence to be added.'; el.append(p);
  }
});
const contacts = document.getElementById('contact-links');
const c = cfg.contact || {};
for (const [key, label] of [['email','Email'],['linkedin','LinkedIn'],['cv','View CV (PDF)']]) {
  if (!c[key]) continue;
  const a = document.createElement('a'); a.href = key === 'email' ? 'mailto:'+c[key] : c[key]; a.textContent = label;
  if(key !== 'email'){a.target = '_blank';a.rel='noopener';}
  contacts.append(a);
}
