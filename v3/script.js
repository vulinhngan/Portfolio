'use strict';
const $ = (selector, root=document) => root.querySelector(selector);
const $$ = (selector, root=document) => [...root.querySelectorAll(selector)];
const menu = $('.nav-toggle');
const nav = $('#nav');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const behavior = () => motion.matches ? 'instant' : 'smooth';
function expandNav(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', event => {
  const open = !nav.classList.contains('open');
  expandNav(open);
  if(open && event.detail===0) $('a',nav).focus({preventScroll:true});
});
document.addEventListener('click', e => {
  if (!e.target.closest('.nav-toggle')) expandNav(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) {
    expandNav(false);
    menu.focus();
  }
});
$('.header').addEventListener('focusout', e => {
  if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) expandNav(false);
});
matchMedia('(max-width:1020px)').addEventListener('change',()=>expandNav(false));

/* Preserve all original project PDF handlers, event photos and certificates. */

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
const contactForm = document.getElementById('contact-form');
contactForm?.addEventListener('submit', event => {
  event.preventDefault();
  if (!contactForm.reportValidity()) return;
  const form = new FormData(contactForm);
  const subject = `Portfolio enquiry — ${form.get('topic')}`;
  const body = `Hello Ngan,\n\n${form.get('message')}\n\n${form.get('name')}\n${form.get('email')}`;
  window.location.href = `mailto:${c.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

const chapters = $$('#nav a,.connect').map(link=>[link,$(link.hash)]);
const header = $('.header'), progress = $('.reading-progress span'), hero = $('#home');
let frame, lastCurrent;
function draw(){
  frame=0;
  const total=Math.max(1,document.documentElement.scrollHeight-innerHeight);
  const top=Math.max(0,window.scrollY);
  const line=header.offsetHeight+Math.min(130,innerHeight*.19);
  const current=top>=total-4 ? chapters.at(-1)[0] :
    chapters.filter(([, section])=>section.getBoundingClientRect().top<=line).at(-1)?.[0];
  if(lastCurrent!==current){
    lastCurrent?.removeAttribute('aria-current');
    current?.setAttribute('aria-current','location');
    lastCurrent=current;
  }
  header.classList.toggle('is-scrolled',top>12);
  progress.style.transform='scaleX('+Math.min(1,top/total)+')';
  if(top<hero.offsetHeight+10)
    hero.style.setProperty('--hero-shift',motion.matches?'0px':(top*.095)+'px');
}
function update(){if(!frame)frame=requestAnimationFrame(draw)}
window.addEventListener('scroll',update,{passive:true});
window.addEventListener('resize',update,{passive:true});
document.addEventListener('toggle',update,true);
if('ResizeObserver' in window)new ResizeObserver(update).observe(document.body);

document.documentElement.classList.add('js');
const entrance = 'IntersectionObserver' in window ? new IntersectionObserver(entries=>{
  entries.forEach(entry=>{
    if(entry.isIntersecting){
      entry.target.classList.remove('waiting');
      entrance.unobserve(entry.target);
    }
  });
},{rootMargin:'0px 0px 60px'}) : null;
$$('.awards article,.contact-grid>*,.projects-section .section-head').forEach(el=>el.classList.add('reveal'));
if(entrance && !motion.matches)$$('.reveal').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight+10){
    el.classList.add('waiting');
    entrance.observe(el);
  }
});

/* Skills. Two copies on each side avoid empty edges on wide screens.
   Only the five original categories are read out by screen readers. */
const track=$('#skill-track'), cards=$$('.skill',track), dots=$$('.pagination button');
const count=cards.length;
const wrap=n=>((n%count)+count)%count;
function ghost(card){
  const edge=card.cloneNode(true);
  edge.removeAttribute('id');
  edge.setAttribute('aria-hidden','true');
  edge.classList.add('ghost');
  return edge;
}
track.prepend(...cards.slice(-2).map(ghost));
track.append(...cards.slice(0,2).map(ghost));
const slides=[...track.children];
let active=0, snapped=2, settle, scrolling, target=null;
function xAt(i){
  return slides[i].offsetLeft - slides[0].offsetLeft;
}
function highlight(i) {
  snapped=Math.min(slides.length-1,Math.max(0,i));
  active=wrap(snapped-2);
  slides.forEach((el,k)=>el.classList.toggle('selected',k===snapped));
  dots.forEach((d,k)=>k===active?d.setAttribute('aria-current','true'):d.removeAttribute('aria-current'));
}
function settleSkill(){
  clearTimeout(settle);
  target=null;
  if(snapped!==active+2) jump(active+2,'instant');
  const label=$('h3',cards[active]).textContent;
  $('#skill-status').textContent=label+', '+(active+1)+' of '+count;
}
function jump(i,mode=behavior()){
  track.scrollTo({left:xAt(i),behavior:mode});
  if(mode==='instant')highlight(i);
}
function move(i){
  if(i<1 || i>count+2){
    jump(active+2,'instant');
    i=wrap(i-2)+2;
  }
  target=i;
  jump(i);
  clearTimeout(settle);
  settle=setTimeout(settleSkill,800);
}
function advance(n){move((target??snapped)+n)}
track.addEventListener('scroll',()=>{
  if(!scrolling)scrolling=requestAnimationFrame(()=>{
    scrolling=0;
    highlight(Math.round(track.scrollLeft/Math.max(1,xAt(1))));
  });
  clearTimeout(settle);
  settle=setTimeout(settleSkill,160);
},{passive:true});
$('.prev').addEventListener('click',()=>advance(-1));
$('.next').addEventListener('click',()=>advance(1));
dots.forEach((b,i)=>b.addEventListener('click',()=>move(i+2)));
slides.forEach((el,i)=>el.addEventListener('click',()=>{
  if(!window.getSelection()?.toString()&&i!==snapped)move(i);
}));
track.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  if(e.key==='Home')move(2);
  else if(e.key==='End')move(count+1);
  else advance(e.key==='ArrowLeft'?-1:1);
});
jump(2,'instant');
if('ResizeObserver' in window)new ResizeObserver(()=>jump(active+2,'instant')).observe(track);

/* Professional experience */
$$('.flip-card').forEach(card=>{
  const front=$('.flip-front',card),back=$('.flip-back',card);
  const first=$('.flip-toggle',front),last=$('.flip-toggle',back);
  const inner=$('.flip-inner',card);
  const setFace=show=>{
    card.classList.toggle('is-flipped',show);
    front.inert=show;
    back.inert=!show;
    front.setAttribute('aria-hidden',String(show));
    back.setAttribute('aria-hidden',String(!show));
    first.setAttribute('aria-expanded',String(show));
    last.setAttribute('aria-expanded',String(!show));
    (show?$('.back-top',back):first).focus({preventScroll:true});
  };
  // Turn the two faces in sequence so each side gets its natural height.
  // The evidence gallery may be many screens taller than the front.
  let turning=false;
  async function flip(show){
    if(turning)return;
    const direction=show?1:-1;
    const turnTo=angle=>'perspective(1900px) rotateY('+angle*direction+'deg) scale('+(angle ? .93 : 1)+')';
    const scrollToCard=()=>card.scrollIntoView({block:'start',behavior:behavior()});
    if(motion.matches||!inner.animate){
      setFace(show);
      scrollToCard();
      return;
    }
    turning=true;
    card.classList.add('turning');
    if(show || card.getBoundingClientRect().top<header.offsetHeight)scrollToCard();
    try {
      await inner.animate([
        {transform:turnTo(0),opacity:1},
        {transform:turnTo(89),opacity:.45}
      ],{duration:235,easing:'cubic-bezier(.48,.04,.89,.57)'}).finished;
      setFace(show);
      if(!show)scrollToCard();
      await inner.animate([
        {transform:turnTo(-89),opacity:.45},
        {transform:turnTo(0),opacity:1}
      ],{duration:370,easing:'cubic-bezier(.12,.64,.24,1)'}).finished;
    }catch{
      setFace(show);
    }finally{
      card.classList.remove('turning');
      turning=false;
    }
  }
  const top=last.cloneNode(true);
  top.classList.add('back-top');
  back.prepend(top);
  first.addEventListener('click',()=>flip(true));
  last.addEventListener('click',()=>flip(false));
  top.addEventListener('click',()=>flip(false));
});

/* Native details are the fallback. Move, never copy, the actual report
   into the reader so its original document controls keep their listeners. */
const reader=$('#reader'), content=$('.reader-content');
const projects=$$('.project'), filters=$$('.filter');
const forecast=$('.forecast');
let openCard=null,returnTarget=null;
const grid=$('.projects-grid');
function filterBy(category){
  filters.forEach(b=>{
    b.classList.toggle('active',b.dataset.filter===category);
    b.setAttribute('aria-pressed',String(b.dataset.filter===category));
  });
  const visible=[];
  projects.forEach(card=>{
    card.classList.remove('filter-enter');
    card.hidden=category!=='All'&&category!==card.dataset.category;
    if(!card.hidden) {
      card.classList.remove('waiting');
      visible.push(card);
    }
  });
  if(!motion.matches){
    // Re-trigger the stagger even when a card stays in the new selection.
    void grid.offsetWidth;
    visible.forEach((card,i)=>{
      card.style.setProperty('--filter-delay',Math.min(i,5)*65+'ms');
      card.classList.add('filter-enter');
    });
  }
  update();
}
filters.forEach(button=>button.addEventListener('click',()=>{if(button.getAttribute('aria-pressed')!=='true')filterBy(button.dataset.filter)}));
function showProject(card,write=true,opener=$('summary',card)){
  if(!reader.showModal||reader.open)return;
  if(card.hidden&&opener!==forecast)filterBy('All');
  returnTarget=opener;
  openCard=card;
  $('#project-title').textContent=$('h3',card).textContent;
  content.replaceChildren($('.metrics',card).cloneNode(true),$('.project-body',card));
  reader.showModal();
  content.scrollTop=0;
  $('.close',reader).focus({preventScroll:true});
  if(write&&location.hash!=='#'+card.id)history.pushState({project:card.id},'','#'+card.id);
}
function closeProject(){
  if(!openCard)return;
  const card=openCard;
  openCard=null;
  $('details',card).append($('.project-body',content));
  content.replaceChildren();
  reader.close();
  returnTarget.focus({preventScroll:true});
  if(location.hash==='#'+card.id)history.replaceState(null,'',returnTarget===forecast?'#home':'#projects');
  returnTarget=null;
}
projects.forEach(card=>{
  $('summary',card).setAttribute('aria-haspopup','dialog');
  card.addEventListener('click',e=>{
    if(!reader.showModal || e.target.closest('a,button,.project-body') || (!e.target.closest('summary') && getSelection()?.toString()))return;
    e.preventDefault();showProject(card);
  });
});
forecast.addEventListener('click',e=>{
  if(!reader.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  e.preventDefault();
  showProject($(forecast.hash),true,forecast);
});
$('.close',reader).addEventListener('click',closeProject);
reader.addEventListener('cancel',e=>{e.preventDefault();closeProject()});
reader.addEventListener('click',e=>{
  if(e.target!==reader)return;
  const r=reader.getBoundingClientRect();
  if(e.clientY<r.top||e.clientY>r.bottom||e.clientX<r.left||e.clientX>r.right)closeProject();
});
function deepLink(){
  const dest=document.getElementById(location.hash.slice(1));
  if(openCard&&dest!==openCard)closeProject();
  if(dest?.classList.contains('project')){
    if(dest.hidden)filterBy('All');
    dest.scrollIntoView({block:'center',behavior:'instant'});
    showProject(dest,false);
  }
}
window.addEventListener('hashchange',deepLink);
motion.addEventListener('change',()=>{
  if(motion.matches)$$('.waiting').forEach(el=>el.classList.remove('waiting'));
  update();
});
if(location.hash)requestAnimationFrame(deepLink);
draw();

