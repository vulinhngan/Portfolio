'use strict';
const $ = (s, scope = document) => scope.querySelector(s);
const $$ = (s, scope = document) => [...scope.querySelectorAll(s)];
const cfg = window.PORTFOLIO_ASSETS || {};
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const clamp = (v, low=0, high=1) => Math.max(low, Math.min(high, v));
const ease = v => v*v*(3-2*v);
const motion = () => reduced.matches ? 'instant' : 'smooth';

// Keep the existing evidence, links and multipart VN30 report verification.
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
    a.textContent = label; el.append(a);
  }
  if (data.report) addDocument(data.report, data.reportLabel || 'View full project report (PDF)');
  else if (data.reportParts?.paths?.length) {
    const report = data.reportParts;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'evidence-link single-report';
    button.textContent = 'Download full team report (PDF)';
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
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const form = new FormData(contactForm);
  const subject = `Portfolio enquiry — ${form.get('topic')}`;
  const body = `Hello Ngan,\n\n${form.get('message')}\n\n${form.get('name')}\n${form.get('email')}`;
  window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});


// A single native dialog keeps the original controls and PDF download listeners alive.
const viewer = $('.viewer');
const viewBody = $('.viewer-body');
let origin = null, returnFocus = null;
function present(title, content, focusEl) {
  if (viewer.open) closeView();
  origin = null;
  if (content.parentNode) {
    origin = document.createComment('Dialog content');
    content.before(origin);
  }
  returnFocus = focusEl || document.activeElement;
  $('#viewer-title').textContent = title;
  viewBody.replaceChildren(content);
  viewer.showModal();
  viewBody.scrollTop = 0;
  $('.close', viewer).focus({preventScroll:true});
}
function restoreView() {
  if (origin) origin.replaceWith(viewBody.firstElementChild);
  else viewBody.replaceChildren();
  origin = null;
  returnFocus?.focus({preventScroll:true});
  returnFocus = null;
}
function closeView() {
  if (!viewer.open) return;
  if (viewBody.firstElementChild?.classList.contains('project-body') && location.hash==='#'+origin?.parentElement?.closest('article')?.id)
    history.replaceState(null,'','#projects');
  viewer.close();
  restoreView();
}
viewer.addEventListener('cancel', e => {e.preventDefault(); closeView()});
viewer.addEventListener('click', e => {
  if (e.target.closest('.close,.flip-return')) closeView();
  if (e.target === viewer) {
    const r = viewer.getBoundingClientRect();
    if (e.clientY < r.top || e.clientY > r.bottom || e.clientX < r.left || e.clientX > r.right) closeView();
  }
});
$$('.work-entry').forEach(job => {
  const button = $('.flip-front button', job);
  const back = $('.flip-back', job);
  button.removeAttribute('aria-expanded');
  button.setAttribute('aria-haspopup','dialog');
  button.addEventListener('click', () => present($('summary strong',job).textContent, back, button));
});
$$('.print').forEach(tile => tile.addEventListener('click', () => {
  const item = $$('.club-event',eventGrid)[+tile.dataset.event];
  if (item) present($('h5',item).textContent, item, tile);
}));
function showProject(card) {
  const control = $('summary',card);
  present($('h3',card).textContent,$('.project-body',card),control);
}
$$('.project').forEach(card => {
  const label = $('h3',card).textContent;
  const control = $('summary',card);
  control.setAttribute('aria-label','Explore project — ' + label);
  control.setAttribute('aria-haspopup','dialog');
  card.addEventListener('click', e => {
    if (e.target.closest('a,button,.project-body') || (!e.target.closest('summary') && window.getSelection()?.toString())) return;
    e.preventDefault();
    const rail=rails.get('projects');
    rail.go(rail.items.indexOf(card),'instant');
    history.replaceState(null,'','#'+card.id);
    showProject(card);
  });
});

// Native scrolling preserves trackpads, finger swipes, focus and browser zoom.
const tabs = $$('[role="tab"]');
const panels = $$('.panel');
const showcase = $('#showcase');
const portfolio = $('.portfolio-body');
const runway = document.createElement('div');
runway.className = 'runway';
portfolio.before(runway);
runway.append(portfolio);
const rails = new Map();
let selected = 'projects';
let travel = 0, lastProgress = -1;
const filters = $$('.filter');
const picker = document.createElement('select');
picker.className = 'filter-picker';
picker.setAttribute('aria-label','Filter projects');
filters.forEach(b => {
  picker.add(new Option(b.textContent,b.dataset.filter));
  b.addEventListener('click', () => filterWorks(b.dataset.filter));
});
$('.filters').after(picker);
picker.addEventListener('change', () => filterWorks(picker.value));

class Rail {
  constructor(panel) {
    this.panel = panel;
    this.track = $('.track',panel);
    this.nav = $('.steps',panel);
    this.cards = $$('.card',this.track);
    this.index = 0;
    this.prev = $('.prev',panel);
    this.next = $('.next',panel);
    this.prev.addEventListener('click', () => this.go(this.index-1));
    this.next.addEventListener('click', () => this.go(this.index+1));
    this.track.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)) return;
      e.preventDefault();
      const to = {Home:0,End:this.items.length-1,ArrowLeft:this.index-1,ArrowRight:this.index+1};
      this.go(to[e.key]);
      if (e.target !== this.track) this.track.focus({preventScroll:true});
    });
    this.track.addEventListener('scroll', () => {
      if (this.frame) return;
      this.frame = requestAnimationFrame(() => {
        this.frame = null;
        if (!this.panel.hidden) this.setCurrent(Math.round(this.track.scrollLeft / this.step));
      });
    }, {passive:true});
    for(const name of ['pointerdown','touchstart','focusin']) {
      this.track.addEventListener(name, () => takeControl(), {passive:true});
    }
    this.track.addEventListener('wheel', e => {
      if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) takeControl();
    }, {passive:true});
    this.populate();
  }
  populate(category='All') {
    this.nav.replaceChildren();
    this.items = this.cards.filter(card => {
      card.hidden = category !== 'All' && category !== card.dataset.category;
      return !card.hidden;
    });
    this.items.forEach((card,i) => {
      const dot = document.createElement('button');
      dot.setAttribute('aria-label','Show ' + $('h3',card).textContent);
      dot.addEventListener('click', () => this.go(i));
      this.nav.append(dot);
    });
    this.prev.hidden = this.next.hidden = this.nav.hidden = this.items.length < 2;
    this.arrangeEdges();
    this.setCurrent(0);
    this.position();
  }
  arrangeEdges() {
    this.edges?.forEach(el=>el.remove());
    this.edges=[];
    if(this.items.length<2) return;
    // Show adjacent cards at either end, while keeping the real cards in tab order.
    [this.items.at(-1),this.items[0]].forEach((source,i) => {
      const edge=document.createElement('div');
      edge.className='edge '+(i?'edge-right ':'edge-left ')+(source.classList.contains('skill')?'skill':source.classList.contains('award')?'award':'project');
      edge.setAttribute('aria-hidden','true');
      for (const item of source.children) {
        const copy=(item.tagName==='DETAILS'?item.querySelector('summary'):item).cloneNode(true);
        const surface=document.createElement('div');
        surface.inert=true;
        surface.className='ghost-inner';
        surface.append(copy);
        edge.append(surface);
      }
      edge.addEventListener('click',()=>{
        if(source.classList.contains('project')) $('summary',source).click();
        else this.go(i?0:-1);
      });
      this.edges.push(edge);
      this.track.parentNode.append(edge);
    });
    this.edgePositions();
  }
  edgePositions() {
    if(!this.edges.length || this.panel.hidden) return;
    const x=this.track.scrollLeft, limit=this.track.scrollWidth-this.track.clientWidth;
    const step=this.step;
    this.edges[0].style.visibility=x>step?'hidden':'visible';
    this.edges[1].style.visibility=limit-x>step?'hidden':'visible';
    this.edges[0].style.transform='translateX('+(-step-x)+'px)';
    this.edges[1].style.transform='translateX('+(step+limit-x)+'px)';
  }
  get step() {
    if (this.items.length < 2) return 1;
    return this.items[1].offsetLeft - this.items[0].offsetLeft;
  }
  setCurrent(n) {
    this.edgePositions();
    this.index = clamp(n,0,this.items.length-1);
    this.items.forEach((card,i) => {
      const active = i===this.index;
      card.classList.toggle('current',active);
      const dot = this.nav.children[i];
      if (active) dot.setAttribute('aria-current','true');
      else dot.removeAttribute('aria-current');
    });
  }
  position(behavior='instant') {
    if (!this.panel.hidden) {
      this.track.scrollTo({left:this.index * this.step,behavior});
      this.edgePositions();
    }
  }
  go(n,behavior=motion()) {
    takeControl();
    this.setCurrent((n+this.items.length) % this.items.length);
    this.position(behavior);
  }
}
function currentRail(){return rails.get(selected)}
function takeControl() {
  // Allow manual interaction to finish the scroll tour without making the visitor scroll
  // past a motionless rail. Keep the current panel at the same position on screen.
  if(!travel) return;
  const at = portfolio.getBoundingClientRect().top;
  const start = runway.getBoundingClientRect().top;
  travel=0;
  currentRail().track.classList.remove('scrubbing');
  runway.style.setProperty('--travel','0px');
  portfolio.style.position='relative';
  portfolio.style.top='auto';
  if (start < at) window.scrollBy({top:start-at,behavior:'instant'});
  schedule();
}
panels.forEach(panel => {
  panel.hidden = panel.id !== selected;
  rails.set(panel.id,new Rail(panel));
});
function filterWorks(category) {
  takeControl();
  picker.value = category;
  filters.forEach(btn => {
    const active = btn.dataset.filter === category;
    btn.setAttribute('aria-pressed',String(active));
    btn.classList.toggle('active',active);
  });
  rails.get('projects').populate(category);
  refreshTravel(true);
  if (!reduced.matches) currentRail().track.animate([{opacity:.28,translate:'0 8px'}, {opacity:1,translate:'0 0'}],{duration:300});
}
function selectPanel(id,byUser=false) {
  if (byUser) takeControl();
  const changed = selected!==id;
  selected = id;
  for (const tab of tabs) {
    const match = tab.getAttribute('aria-controls')===id;
    tab.setAttribute('aria-selected', String(match));
    tab.tabIndex = match?0:-1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !match;
  }
  currentRail().position();
  if (changed && !reduced.matches) currentRail().panel.animate([{opacity:0,translate:'0 12px'},{opacity:1,translate:'0 0'}],{duration:370});
  refreshTravel(byUser);
}
function useTab(tab) {
  const id = tab.getAttribute('aria-controls');
  selectPanel(id,true);
  if (Math.abs(runway.getBoundingClientRect().top)>10) {
    runway.scrollIntoView({behavior:motion(),block:'start'});
  }
  if(location.hash!=='#'+id) history.replaceState(null,'','#'+id);
}
tabs.forEach((tab,i) => {
  tab.tabIndex = i ? -1 : 0;
  tab.addEventListener('click', () => useTab(tab));
  tab.addEventListener('keydown',e => {
    const to = {ArrowRight:i+1,ArrowLeft:i-1,Home:0,End:tabs.length-1}[e.key];
    if(to===undefined) return;
    e.preventDefault();
    const target = tabs[(to+tabs.length)%tabs.length];
    target.focus({preventScroll:true});
    useTab(target);
  });
});

$$('.more').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.list;
  const list = document.createElement('div');
  list.className = 'directory';
  for(const card of rails.get(key).cards) {
    const item = document.createElement('button');
    const picture = $('.report,.symbol,.award-evidence img',card);
    if(picture) {
      const copy = picture.cloneNode(true);
      if(copy.tagName==='IMG') copy.alt='';
      item.append(copy);
    }
    item.append($('h3',card).textContent);
    item.addEventListener('click', () => {
      closeView();
      navigate(card.id);
    });
    list.append(item);
  }
  present($('#tab-'+key).textContent,list,button);
}));

// Tour positions are derived from actual element sizes. Short viewports get a standard carousel.
function refreshTravel(manual=false) {
  const rail = currentRail();
  const available = !manual && innerWidth>940 && innerHeight>650 && !reduced.matches;
  travel = available && rail.items.length>1 ? Math.round(Math.min(395,innerHeight*.43)*(rail.items.length-1)) : 0;
  // Never pin the heading behind the menu or the category tabs above the viewport.
  const space = innerHeight - portfolio.offsetHeight;
  const offset = space > -48 ? 0 : Math.max(110 - $('.tabs').offsetTop, Math.min(-60,space));
  runway.style.setProperty('--travel',travel+'px');
  portfolio.style.position = travel?'sticky':'relative';
  portfolio.style.top = travel?offset+'px':'auto';
  for(const entry of rails.values()) entry.track.classList.remove('scrubbing');
  lastProgress=-1;
  schedule();
}
function updateRail() {
  const box=runway.getBoundingClientRect();
  if (box.top>innerHeight*1.4 && !travel && innerWidth>940 && innerHeight>650 && !reduced.matches && currentRail().items.length>1) {
    refreshTravel();
  }
  if (box.top<innerHeight && box.bottom>0) {
    const top=portfolio.getBoundingClientRect().top;
    $('#portfolio-title').style.opacity=clamp(1+top/43);
  }
  if(!travel) return;
  const offset = parseFloat(portfolio.style.top)||0;
  const p = clamp((offset-box.top)/travel);
  const rail = currentRail();
  if (p===lastProgress) return;
  lastProgress=p;
  const pos=p*(rail.items.length-1);
  const whole=Math.floor(pos);
  const blend=ease(clamp((pos-whole-.15)/.7));
  rail.track.classList.toggle('scrubbing', p>0&&p<1);
  rail.track.scrollLeft=(whole+blend)*rail.step;
}

// Floating navigation, parallax, portal and event photographs.
const nav = $('#nav'), marker=$('.tracker'), navLinks=$$('a',nav);
const home=$('#home'), about=$('#about'), portal=$('#portfolio'), contact=$('#contact'), intro=$('#intro');
const scene=$('.scene'), sky=$('.mountains'), trees=$('.branches'), ridge=$('.ledge'), identity=$('.identity'), cue=$('.scene .scroll-cue');
const gallery=$('.gallery'), album=$('.album'), prints=$$('.print'), galleryTitle=$('.gallery-label');
const gate=$('.gateway'), word=$('.word'), chars=$$('button',word);
let chosenLetter=3, activeIndex=-1, progress=0, frame=0;
const writeTransform = (el, t) => {el.style.transform=t};
function trackNav(index) {
  if(index===activeIndex) return;
  activeIndex=index;
  navLinks.forEach((a,i) => {
    if (i===index) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
  const active=navLinks[index];
  marker.style.width=active.offsetWidth+'px';
  writeTransform(marker,'translateX('+active.offsetLeft+'px)');
  if(!reduced.matches) $('.companion').animate([{rotate:'-14deg',translate:'0 1px'},{rotate:'12deg',translate:'0 -4px'},{rotate:'0deg',translate:'0 0'}],{duration:520});
}
function animateHome() {
  const box = home.getBoundingClientRect();
  if (box.bottom < -innerHeight) return;
  const v = scene.offsetHeight;
  const p = clamp(-box.top/Math.max(1,box.height-v));
  const opening = ease(clamp(p/.54));
  const lift = ease(clamp((p-.13)/.83));
  const show = ease(clamp((p-.5)/.37));
  writeTransform(trees,'translate3d(0,'+(-v*opening*.13)+'px,0) scale('+(1+1.32*opening)+')');
  trees.style.opacity=1-ease(clamp((p-.18)/.27));
  writeTransform(sky,'translate3d(0,'+(-v*.42*lift)+'px,0) scale('+(1+.13*opening)+')');
  writeTransform(ridge,'translate3d(0,'+(-v*.59*lift)+'px,0) scale('+(1+.14*opening)+')');
  writeTransform(identity,'translate3d(0,'+(v*(.083*opening-.26*lift))+'px,0) scale('+(1+.41*opening)+')');
  identity.style.opacity = 1-ease(clamp((p-.37)/.25));
  const dissolve=1-ease(clamp((p-.68)/.31));
  sky.style.opacity=dissolve;
  ridge.style.opacity=dissolve;
  const ground=edge => edge.toFixed(2)+'%';
  const end = Math.min(84,84-lift*59);
  $('.shade').style.background='linear-gradient(to bottom, transparent '+ground(end-12)+',var(--midnight) '+ground(end)+')';
  cue.style.opacity=1-clamp(p/.16);
  cue.style.visibility=p>.2?'hidden':'visible';
  intro.style.opacity=show;
  intro.style.visibility=show>0?'visible':'hidden';
  writeTransform(intro,'translate3d(0,'+((1-show)*v*.15)+'px,0)');
}
function choose(i){
  chosenLetter=i;
  chars.forEach((c,n) => c.setAttribute('aria-pressed',String(i===n)));
  const letter=chars[i];
  const points=[[.21,.46],[.16,.5],[.21,.45],[.5,.21],[.21,.45],[.16,.5],[.24,.6],[.5,.5],[.16,.5]];
  const [x,y]=points[i];
  word.style.transformOrigin=(letter.offsetLeft+letter.offsetWidth*x)+'px '+(letter.offsetHeight*y)+'px';
}
chars.forEach((char,i) => {
  char.addEventListener('mouseenter', () => {if(progress<.15)choose(i)});
  char.addEventListener('focus', () => {if(progress<.15)choose(i)});
  char.addEventListener('click',()=>{choose(i);navigate('projects')});
});
function animateWord() {
  const bounds=portal.getBoundingClientRect();
  progress=clamp(-bounds.top/Math.max(1,bounds.height-gate.offsetHeight));
  // Bring the cards through the enlarged letter, with no empty screen between sections.
  const reveal=ease(clamp((progress-.66)/.28));
  showcase.style.opacity=reveal;
  showcase.style.pointerEvents=reveal===0?'none':'';
  if(bounds.top>innerHeight || bounds.bottom < -innerHeight) return;
  const z=clamp((progress-.03)/.92);
  const factor=Math.exp(4.35*z*z);
  const item=chars[chosenLetter];
  const center=item.offsetLeft+item.offsetWidth/2;
  const dx=(word.offsetWidth/2-center)*ease(clamp(z*2.3));
  writeTransform(word,'translate3d('+dx+'px,0,0) scale('+factor+')');
  const white=ease(clamp((progress-.69)/.22));
  gate.style.setProperty('--fill',white);
  gate.style.pointerEvents=reveal>0?'none':'auto';
  word.style.visibility=white===1?'hidden':'visible';
  $('.scroll-cue',gate).style.opacity=1-clamp(progress/.28);
}
function animateGallery() {
  const bounds=album.getBoundingClientRect();
  const h=gallery.offsetHeight,w=gallery.offsetWidth;
  if(bounds.top>h*1.2 || bounds.bottom<-.2*h) return;
  const p=clamp((h*.63-bounds.top)/(bounds.height-.42*h));
  const small=w<761;
  const rx=Math.min(w*(small?.35:.33),h*.59);
  const ry=Math.min(h*(small?.31:.292),w*(small?.69:.24));
  const spin=(1-p)*1.68;
  galleryTitle.style.opacity=ease(clamp((p-.4)*2.5));
  prints.forEach((pic,i) => {
    const j=(i*4)%prints.length;
    const t=ease(clamp((p-j*.035)/.67));
    const angle=(i/prints.length)*Math.PI*2 - Math.PI/2+spin;
    const size=(.53+.47*t)*(1+.105*Math.sin(i*2.67+p*3));
    const x=Math.cos(angle)*rx*t, y=Math.sin(angle)*ry*t;
    const turn=(i%2?-1:1)*(4+(i*11)%8)+spin*10;
    pic.style.opacity=ease(clamp(t*3));
    writeTransform(pic,'translate3d('+x+'px,'+y+'px,0) rotate('+turn+'deg) scale('+size+')');
  });
}
function draw() {
  frame=0;
  const threshold=Math.min(185,innerHeight*.32);
  const inWhite=showcase.getBoundingClientRect().top;
  const index=contact.getBoundingClientRect().top<=threshold?3:portal.getBoundingClientRect().top<=threshold?2:about.getBoundingClientRect().top<=threshold?1:0;
  trackNav(index);
  if(home.classList.contains('pin')) animateHome();
  if(portal.classList.contains('pin')) animateWord();
  if(album.classList.contains('pin')) animateGallery();
  nav.classList.toggle('bright',inWhite<95 || (portal.classList.contains('pin') && portal.getBoundingClientRect().top<0 && progress>.8));
  updateRail();
}
function schedule(){if(!frame) frame=requestAnimationFrame(draw)}
function setup() {
  const move=!reduced.matches;
  home.classList.toggle('pin',move && innerHeight>530);
  portal.classList.toggle('pin',move);
  album.classList.toggle('pin',move && innerHeight>530);
  for(const el of [trees,sky,ridge,identity,cue,intro,$('.shade'),gate,word,showcase,$('.scroll-cue',gate),galleryTitle,...prints]) el.removeAttribute('style');
  activeIndex=-1;
  progress=0;
  choose(chosenLetter);
  refreshTravel(false);
  currentRail().position();
  draw();
}

function navigate(id, push=true, behavior=motion()) {
  const destination=document.getElementById(id || 'home');
  if (!destination) return;
  if(viewer.open) closeView();
  if(push && location.hash!=='#'+id) history.pushState(null,'','#'+id);
  const panel=destination.closest('.panel');
  if (panel) {
    if(panel.id==='projects' && destination.hidden && destination.classList.contains('card')) filterWorks('All');
    selectPanel(panel.id);
    const rail=currentRail();
    const n=Math.max(0,rail.items.indexOf(destination));
    const anchor=scrollY+runway.getBoundingClientRect().top;
    if (destination.classList.contains('card')) {
      rail.go(n,'instant');
      scrollTo({top:anchor,behavior:'instant'});
      if(destination.classList.contains('project')) {
        showProject(destination);
      } else {
        const top=rail.track.getBoundingClientRect().top;
        if(top>innerHeight*.48)scrollBy({top:top-130,behavior});
      }
    } else {
      rail.setCurrent(0);
      rail.position('instant');
      lastProgress=-1;
      scrollTo({top:anchor,behavior});
    }
  } else if(id==='intro'&&home.classList.contains('pin')) {
    scrollTo({top:home.offsetHeight-scene.offsetHeight,behavior});
  } else {
    destination.closest('details.record')?.setAttribute('open','');
    destination.scrollIntoView({block:'start',behavior});
  }
}
document.addEventListener('click',e => {
  const a=e.target.closest('a[href^="#"]');
  if(!a || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.defaultPrevented) return;
  const id=a.hash.slice(1);
  if(!document.getElementById(id)) return;
  e.preventDefault();
  navigate(id);
});
window.addEventListener('popstate',()=>navigate(location.hash.slice(1)||'home',false));
window.addEventListener('hashchange',()=>{if(!viewer.open) navigate(location.hash.slice(1)||'home',false,'instant')});

// Local, seamless contour pattern. No image service or tracking requests.
function contours(){
  const width=1480, height=920, step=5;
  const canvas=document.createElement('canvas');
  canvas.width=width*1.5;
  canvas.height=height*1.5;
  const context=canvas.getContext('2d');
  if(!context)return;
  context.scale(1.5,1.5);
  const {sin,cos,PI}=Math;
  function field(x,y){
    let u=x/width*2*PI,v=y/height*2*PI;
    u+=.34*sin(2*v+.58*sin(2*u))+.15*cos(3*u-v);
    v+=.37*cos(2*u-v)+.12*cos(3*v+u);
    return sin(2*u+v)+.85*cos(3*u-2*v)+.5*sin(u-3*v)+.36*cos(4*u+2*v)+.17*sin(4*v-5*u);
  }
  const nx=width/step,ny=height/step;
  const samples=Array.from({length:ny+1},(_,j)=>Array.from({length:nx+1},(_,i)=>field(i*step,j*step)));
  for(let i=-7;i<=7;i++){
    const level=i*.38;
    context.lineWidth=i%4===0?1.3:1;
    context.strokeStyle=i%4===0?'rgba(206,218,255,.31)':'rgba(182,201,255,.18)';
    context.beginPath();
    for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){
      const top=samples[y], btm=samples[y+1], tl=top[x],tr=top[x+1], bl=btm[x],br=btm[x+1];
      const pts=[];
      if((tl>level)!==(tr>level)) pts.push([(level-tl)/(tr-tl),0]);
      if((tr>level)!==(br>level)) pts.push([1,(level-tr)/(br-tr)]);
      if((bl>level)!==(br>level)) pts.push([(level-bl)/(br-bl),1]);
      if((tl>level)!==(bl>level)) pts.push([0,(level-tl)/(bl-tl)]);
      for(let j=0;j<pts.length;j+=2){
        context.moveTo((x+pts[j][0])*step,(y+pts[j][1])*step);
        context.lineTo((x+pts[j+1][0])*step,(y+pts[j+1][1])*step);
      }
    }
    context.stroke();
  }
  canvas.toBlob(blob => {
    if(blob) document.documentElement.style.setProperty('--contours','url('+URL.createObjectURL(blob)+')');
  });
}

// Footer stickers support drag, keyboard nudges, double-click and a group reset.
const playground=$('.playground'), signature=$('.signature');
const stickers=$$('.sticker');
const resetters=stickers.map(sticker => {
  let drag, dx=0,dy=0;
  function shift(x,y){
    dx=clamp(x, -sticker.offsetLeft+3,playground.clientWidth-sticker.offsetLeft-sticker.offsetWidth-3);
    dy=clamp(y,-sticker.offsetTop+3,playground.clientHeight-sticker.offsetTop-sticker.offsetHeight-3);
    sticker.style.translate=dx+'px '+dy+'px';
  }
  function reset(){
    if(!reduced.matches) sticker.animate([{translate:sticker.style.translate||'0px 0px'},{translate:'0px 0px'}],{duration:440,easing:'ease-out'});
    shift(0,0);
  }
  sticker.addEventListener('pointerdown',e => {
    drag={x:e.clientX-dx,y:e.clientY-dy};
    sticker.setPointerCapture(e.pointerId);
  });
  sticker.addEventListener('pointermove',e => {if(drag)shift(e.clientX-drag.x,e.clientY-drag.y)});
  sticker.addEventListener('lostpointercapture',()=>drag=null);
  sticker.addEventListener('dblclick',reset);
  sticker.addEventListener('keydown',e => {
    if(e.key==='Escape') reset();
    const change={ArrowLeft:[-10,0],ArrowRight:[10,0],ArrowUp:[0,-10],ArrowDown:[0,10]}[e.key];
    if(change){e.preventDefault();shift(dx+change[0],dy+change[1])}
  });
  return reset;
});
function replay(){
  resetters.forEach(f=>f());
  if(reduced.matches)return;
  signature.animate([{translate:'0 95%'},{translate:'0 0'}],{duration:880,easing:'cubic-bezier(.14,.8,.2,1)'});
  stickers.forEach((tile,i)=>tile.animate([{scale:0,opacity:0},{scale:1.15,opacity:1,offset:.72},{scale:1}],{duration:485,delay:85*i,fill:'backwards'}));
}
signature.addEventListener('click',replay);

if('IntersectionObserver' in window) {
  const reveal=new IntersectionObserver(entries => entries.forEach(entry => {
    if(!entry.isIntersecting)return;
    if(entry.target===playground)replay();
    else entry.target.classList.add('on');
    reveal.unobserve(entry.target);
  }),{rootMargin:'0px 0px 36px 0px'});
  $$('.enter').forEach(el=>reveal.observe(el));
  reveal.observe(playground);
  document.documentElement.classList.add('reveal');
}
document.documentElement.classList.add('enhanced');
window.addEventListener('scroll',schedule,{passive:true});
let lastWidth=innerWidth, lastHeight=innerHeight;
window.addEventListener('resize',()=>{
  if(innerWidth===lastWidth && innerWidth<850 && Math.abs(innerHeight-lastHeight)<140) return;
  lastWidth=innerWidth;lastHeight=innerHeight;
  setup();
  resetters.forEach(f=>f());
},{passive:true});
document.addEventListener('toggle',schedule,true);
reduced.addEventListener('change',setup);
setup();
if(location.hash)requestAnimationFrame(()=>navigate(location.hash.slice(1),false,'instant'));
if('requestIdleCallback' in window) requestIdleCallback(contours,{timeout:1650});
else setTimeout(contours,300);
