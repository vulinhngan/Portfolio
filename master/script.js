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
const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let scheduleScrollUpdate = () => {};
document.querySelectorAll('.filter').forEach(button => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.filter').forEach(btn => {
      const selected = btn === button;
      btn.classList.toggle('active', selected);
      btn.setAttribute('aria-pressed', String(selected));
    });
    const category = button.dataset.filter;
    const cards = [...document.querySelectorAll('.project')];
    const appearing = [];
    cards.forEach(card => {
      const wasHidden = card.hidden;
      card.classList.remove('filter-enter');
      card.hidden = category !== 'All' && category !== card.dataset.category;
      if (!card.hidden && wasHidden) {
        if (revealObserver && !card.classList.contains('revealed')) revealObserver.observe(card);
        const top = card.getBoundingClientRect().top;
        if (top < innerHeight + 90 && top > -card.offsetHeight) {
          card.classList.add('revealed');
          appearing.push(card);
        }
      }
    });
    if (!motionPreference.matches) {
      appearing.forEach((card, i) => {
        card.style.setProperty('--filter-delay', Math.min(i, 3) * 55 + 'ms');
        card.classList.add('filter-enter');
      });
    }
    scheduleScrollUpdate();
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
    link.href = item.href || item.src; link.target = '_blank'; link.rel = 'noopener';
    const img = document.createElement('img');
    img.src = item.src; img.alt = [item.title, item.caption].filter(Boolean).join(' — ') || 'Portfolio evidence'; img.loading = 'lazy';
    img.addEventListener('error', () => { img.remove(); link.textContent = 'Image unavailable — please check file path'; });
    const caption = document.createElement('figcaption');
    if (item.title) {
      const title = document.createElement('strong'); title.className = 'evidence-title'; title.textContent = item.title; caption.append(title);
    }
    const description = document.createElement('span'); description.textContent = item.caption || ''; caption.append(description);
    if (item.crop) {
      const crop = document.createElement('div'); crop.className = 'certificate-crop';
      const canvas = document.createElement('div'); canvas.className = 'certificate-canvas'; canvas.append(img); crop.append(canvas); link.append(crop);
      const fit = () => { canvas.style.transform = 'scale(' + crop.clientWidth / 1100 + ')'; };
      if ('ResizeObserver' in window) new ResizeObserver(fit).observe(crop);
      requestAnimationFrame(fit);
    } else link.append(img);
    figure.append(link,caption); el.append(figure);
  });
  function addDocument(src, label) {
    const a = document.createElement('a');
    a.href = src; a.className = 'evidence-link'; a.target = '_blank'; a.rel = 'noopener';
    a.textContent = label + ' ↗'; el.append(a);
  }
  if (data.report) addDocument(data.report, data.reportLabel || 'View full project report (PDF)');
  else if (data.reportParts?.paths?.length) {
    const report = data.reportParts;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'evidence-link single-report';
    button.textContent = 'Download full team report (PDF) ↓';
    const status = document.createElement('p');
    status.className = 'report-status'; status.setAttribute('role', 'status');
    el.append(button, status);
    button.addEventListener('click', async () => {
      button.disabled = true; status.textContent = 'Preparing the complete PDF…';
      try {
        const parts = await Promise.all(report.paths.map(async path => {
          const res = await fetch(path);
          if (!res.ok) throw new Error('Report unavailable');
          return res.arrayBuffer();
        }));
        const pdf = new Blob(parts, {type:'application/pdf'});
        if (pdf.size !== report.bytes) throw new Error('Report size mismatch');
        if (window.crypto?.subtle && report.sha256) {
          const digest = await crypto.subtle.digest('SHA-256', await pdf.arrayBuffer());
          const hex = Array.from(new Uint8Array(digest), x => x.toString(16).padStart(2,'0')).join('');
          if (hex !== report.sha256) throw new Error('Report integrity check failed');
        }
        const url = URL.createObjectURL(pdf);
        const link = document.createElement('a');
        link.href = url; link.download = report.filename;
        document.body.append(link); link.click(); link.remove();
        status.textContent = 'Your complete PDF is ready.';
        setTimeout(() => URL.revokeObjectURL(url), 60000);
      } catch (err) {
        status.textContent = 'The report could not be downloaded. Please try again.';
      } finally { button.disabled = false; }
    });
  }
  documents.forEach(item => addDocument(item.src, item.label || 'View supporting document (PDF)'));
  if (!images.length && !data.report && !data.reportParts && !documents.length && emptyMessage) {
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
const eventGrid = document.getElementById('club-event-grid');
for (const event of cfg.experience?.club?.events || []) {
  const card = document.createElement('article'); card.className = 'club-event';
  const date = document.createElement('p'); date.className = 'event-date'; date.textContent = event.date;
  const title = document.createElement('h5'); title.textContent = event.title;
  const gallery = document.createElement('div'); gallery.className = 'club-event-photos'; gallery.style.setProperty('--photo-count', event.images.length);
  for (const photo of event.images) {
    const link = document.createElement('a'); link.href = photo.src; link.target = '_blank'; link.rel = 'noopener';
    const img = document.createElement('img'); img.src = photo.src; img.alt = photo.alt; img.loading = 'lazy'; link.append(img); gallery.append(link);
  }
  const caption = document.createElement('p'); caption.className = 'event-caption'; caption.textContent = event.caption;
  card.append(date,title,gallery,caption); eventGrid?.append(card);
}
const contacts = document.getElementById('contact-links');
const c = cfg.contact || {};
for (const [key, label] of [['email','Email'],['linkedin','LinkedIn'],['cv','View CV (PDF)']]) {
  if (!c[key]) continue;
  const a = document.createElement('a'); a.href = key === 'email' ? 'mailto:'+c[key] : c[key]; a.textContent = label;
  if(key !== 'email'){a.target = '_blank';a.rel='noopener';}
  contacts.append(a);
}
// Section entrances use a one-shot observer; content stays accessible without JS.
const revealItems = [
  ...document.querySelectorAll('.section-head,.about-grid > *,.education > *,.credential,.project,.project-note,.experience,.skills > div,.awards article,.contact-grid > *')
];
function configureReveal() {
  revealObserver?.disconnect();
  document.documentElement.classList.toggle('motion-enabled', !motionPreference.matches);
  if (motionPreference.matches || !('IntersectionObserver' in window)) {
    document.documentElement.classList.remove('reveal-ready');
    return;
  }
  revealObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, {rootMargin:'0px 0px 45px 0px', threshold:0});
  revealItems.forEach(item => {
    item.classList.add('reveal-item');
    const group = item.parentElement;
    const order = [...group.children].filter(child => revealItems.includes(child)).indexOf(item);
    item.style.setProperty('--reveal-delay', Math.max(0, order % 3) * 65 + 'ms');
    if (item.getBoundingClientRect().top < innerHeight && !item.hidden) item.classList.add('revealed');
    if (!item.classList.contains('revealed')) revealObserver.observe(item);
  });
  document.documentElement.classList.add('reveal-ready');
}
configureReveal();
motionPreference.addEventListener?.('change', configureReveal);

// Reading progress, live navigation and subtle, bounded hero parallax.
const pageHeader = document.querySelector('.header');
const progressBar = document.querySelector('.reading-progress > span');
const motionHero = document.querySelector('.hero');
const chapterLinks = [...nav.querySelectorAll('a[href^="#"]')];
const chapters = chapterLinks.map(link => ({link, section: document.querySelector(link.getAttribute('href'))})).filter(item => item.section);
let scrollPending = false;
let activeChapter = null;
function updateScrollMotion() {
  scrollPending = false;
  const scrollTop = Math.max(0, window.scrollY);
  const scrollable = Math.max(1, document.documentElement.scrollHeight - innerHeight);
  const progress = Math.min(1, scrollTop / scrollable);
  if (progressBar) progressBar.style.transform = 'scaleX(' + progress + ')';
  pageHeader?.classList.toggle('is-scrolled', scrollTop > 12);
  if (motionHero && !motionPreference.matches && scrollTop < motionHero.offsetHeight + 80) {
    motionHero.style.setProperty('--hero-shift', Math.min(34, scrollTop * .085) + 'px');
  }
  let current = null;
  const readingLine = (pageHeader?.offsetHeight || 60) + Math.min(130, innerHeight * .15);
  chapters.forEach(chapter => {
    if (chapter.section.getBoundingClientRect().top <= readingLine) current = chapter.link;
  });
  if (scrollable > 0 && progress > .985) current = chapters[chapters.length - 1]?.link || current;
  if (current !== activeChapter) {
    activeChapter?.removeAttribute('aria-current');
    current?.setAttribute('aria-current','location');
    activeChapter = current;
  }
}
scheduleScrollUpdate = () => {
  if (scrollPending) return;
  scrollPending = true;
  requestAnimationFrame(updateScrollMotion);
};
window.addEventListener('scroll', scheduleScrollUpdate, {passive:true});
window.addEventListener('resize', scheduleScrollUpdate, {passive:true});
document.addEventListener('toggle', scheduleScrollUpdate, true);
motionPreference.addEventListener?.('change', scheduleScrollUpdate);
if ('ResizeObserver' in window) new ResizeObserver(scheduleScrollUpdate).observe(document.body);
scheduleScrollUpdate();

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
