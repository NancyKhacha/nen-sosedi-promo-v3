'use strict';

// Direct NEN School checkout links for purchase and gift flows.
const SALES = {
  buy: 'https://n-e-n.ru/course/sosedi/enroll/',
  present: 'https://n-e-n.ru/course/sosedi/gift/'
};

const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const topScreen = one('#cover');
const order = one('#order');
const pad = n => String(n).padStart(2, '0');
const clamp = (n, low, high) => Math.min(high, Math.max(low, n));

function icon(button, name, label) {
  one('use', button).setAttribute('href', '#' + name);
  button.setAttribute('aria-label', label);
}

function whenVisible(host, setActive) {
  let visible = false;
  function refresh() {
    setActive(visible && !document.hidden && !reduced.matches && !order.open);
  }
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(host);
  document.addEventListener('visibilitychange', refresh);
  reduced.addEventListener('change', refresh);
  order.addEventListener('close', refresh);
  new MutationObserver(refresh).observe(order, {attributeFilter:['open']});
}

// Silence between the voices keeps a single thought on screen. No image ever moves.
function alternating(host, lines, duration, speak) {
  let index = 0, current, tick, animation;
  function show() {
    animation?.cancel();
    current = speak(index);
    for (const line of lines) line.classList.toggle('lit',line === current);
    tick = setTimeout(() => {
      animation = current.animate([{opacity:1},{opacity:0}],{duration:480,fill:'forwards'});
      animation.onfinish = () => {
        index++;
        show();
      };
    }, duration);
  }
  whenVisible(host, visible => {
    clearTimeout(tick);
    if (animation) {
      animation.onfinish = null;
      animation.cancel();
    }
    if (visible) show();
    if (reduced.matches) {
      index = 0;
      speak(0);
      lines.forEach(el => el.classList.remove('lit'));
    }
  });
}

function coverStory() {
  const voices = all('.aside-thought');
  const captions = voices.map(voice => one('span', voice));
  const thoughts = [
    ['Он меня больше не хочет?', 'Такая я ему не нужна?', 'Тебе противно со мной?', 'Мы теперь только мама и папа?', 'Скажу „нет“, и он уйдет?'],
    ['Она меня разлюбила?', 'А что мне теперь можно?', 'Тиме можно, а мне нет?', 'Меня здесь любит только сын?', 'Если дело не во мне, то в чем?']
  ];
  alternating(topScreen, voices, 3900, n => {
    const who = n % 2;
    const turn = Math.floor(n / 2) % thoughts[who].length;
    captions[who].textContent = thoughts[who][turn];
    if (reduced.matches) captions[1].textContent = thoughts[1][0];
    return voices[who];
  });
}
function familiarThoughts() {
  const host = one('.notification');
  const items = all('li',host);
  alternating(host,items,4470,n => {
    host.classList.toggle('running',!reduced.matches);
    return items[n % items.length];
  });
}

const read = one('#read');
const bar = one('.reader-nav');
const audio = one('.reader audio');
const movie = one('video');
const foldButton = one('#fold');
const reader = one('.reader');
const tabs = all('[role="tab"]');
const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
let selected = 0;
let savedTop = 0;

function showMode(index, folded = false) {
  const previous = panels[selected];
  if (selected === index && !previous.hidden && !folded) return;
  const hasScrolled = reader.getBoundingClientRect().top < 0;
  if (!read.hidden) savedTop = Math.max(0, -reader.getBoundingClientRect().top);

  // The narration and the film share the same 7:52 timeline.
  const playing = one('audio,video', previous);
  if (playing) {
    playing.pause();
    audio.dataset.position = String(playing.currentTime);
  }
  selected = index;
  tabs.forEach((tab, i) => {
    tab.setAttribute('aria-selected', String(index === i));
    tab.tabIndex = index === i ? 0 : -1;
    panels[i].hidden = folded || index !== i;
  });
  const panel = panels[index];
  foldButton.setAttribute('aria-expanded', String(!folded));
  foldButton.setAttribute('aria-controls', panel.id);
  one('span', foldButton).textContent = folded ? 'Развернуть' : 'Свернуть';
  const medium = one('audio,video', panel);
  if (medium && !folded) {
    if (!medium.hasAttribute('src')) {
      medium.preload = 'metadata';
      medium.src = medium.dataset.src;
    }
    const seek = Number(audio.dataset.position || 0);
    medium.currentTime = seek;
    if (medium === audio) timeline(seek);
  }

  if (folded) {
    reader.scrollIntoView({block:'start',behavior:'instant'});
  } else if (index === 0 && savedTop > 0) {
    const y = scrollY + reader.getBoundingClientRect().top;
    scrollTo({top:y + Math.min(savedTop, reader.offsetHeight - innerHeight/2), behavior:'instant'});
  } else if (hasScrolled || bar.getBoundingClientRect().top > innerHeight*.24) {
    reader.scrollIntoView({block:'start',behavior:'instant'});
  }
  updateReading();
}

function readerControls() {
  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => showMode(i));
    tab.addEventListener('keydown', ev => {
      const keys = { ArrowRight:(i+1)%3, ArrowLeft:(i+2)%3, Home:0, End:2 };
      if (!(ev.key in keys)) return;
      ev.preventDefault();
      tabs[keys[ev.key]].focus({preventScroll:true});
      showMode(keys[ev.key]);
    });
  });
  foldButton.addEventListener('click', () => showMode(selected, !panels[selected].hidden));
}

const slider = one('.track input');
const play = one('.play-audio');
const speeds = [1, 1.25, 1.5, 1.75, 2, .75];
const stamp = sec => Math.floor(sec / 60) + ':' + pad(Math.floor(sec % 60));
function timeline(at = audio.currentTime) {
  const length = audio.duration || 472;
  slider.max = length;
  slider.value = at;
  slider.setAttribute('aria-valuetext',stamp(at));
  one('.track').style.setProperty('--elapsed', at/length*100+'%');
  one('#current').textContent = stamp(at);
  one('#total').textContent = stamp(Math.round(length));
}

function mediaControls() {
  // Amplitude envelope measured in 120 equal intervals of prolog.mp3.
  const levels = [21,27,23,19,22,28,25,21,23,34,20,21,18,32,15,25,31,27,20,23,22,22,17,23,24,19,21,23,17,21,17,13,19,20,17,26,17,19,19,29,17,15,28,17,20,17,22,21,18,17,22,21,24,12,18,12,20,16,18,16,28,18,27,17,19,25,22,24,15,20,20,17,15,22,19,21,18,13,22,25,27,19,22,17,19,19,23,20,17,19,15,22,15,30,13,18,14,19,18,21,23,16,30,19,24,20,20,25,21,18,19,19,16,16,14,16,21,15,17,22];
  const waveform = levels.map((v,i) => 'M' + (i*5+2.5) + ' ' + (36-v) + 'v' + (v*2)).join('');
  one('.track svg').innerHTML = '<path d="' + waveform + '"/><path class="elapsed" d="' + waveform + '"/>';
  audio.addEventListener('timeupdate', () => timeline());
  audio.addEventListener('loadedmetadata', () => timeline());
  play.addEventListener('click', async () => {
    if (!audio.paused) { audio.pause(); return; }
    try { await audio.play(); }
    catch (error) {
      if (error.name !== 'AbortError') one('.sound .error').hidden = false;
    }
  });
  one('#sample-read').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    showMode(0);
  });
  one('#sample-video').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showMode(2);
    reader.scrollIntoView({block:'start'});
    movie.focus({preventScroll:true});
    movie.play().catch(() => { /* The native play control remains available. */ });
  });
  one('#sample-audio').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    showMode(1);
    reader.scrollIntoView({block:'start'});
    play.focus({preventScroll:true});
    if (audio.paused) play.click();
  });
  audio.addEventListener('play', () => icon(play, 'pause', 'Пауза'));
  audio.addEventListener('pause', () => icon(play, 'play', 'Воспроизвести'));
  slider.addEventListener('input', () => {
    audio.currentTime = Number(slider.value);
    timeline();
  });
  all('[data-seek]').forEach(key => key.addEventListener('click', () => {
    audio.currentTime = clamp(audio.currentTime + Number(key.dataset.seek),0,audio.duration||472);
    timeline();
  }));
  const speed = one('.speed');
  speed.addEventListener('click', () => {
    const rate = speeds[(speeds.indexOf(audio.playbackRate)+1) % speeds.length];
    audio.playbackRate = rate;
    speed.textContent = rate.toLocaleString('ru-RU')+'×';
    speed.setAttribute('aria-label', 'Скорость воспроизведения ' + rate.toLocaleString('ru-RU'));
  });
  for (const player of [audio, movie]) {
    player.addEventListener('error', () => { one('.error', player.closest('[role="tabpanel"]')).hidden = false; });
  }
}

function checkout() {
  const email = 'support@n-e-n.ru';
  const name = one('.book-name').textContent;
  const incoming = new URLSearchParams(location.search);
  const tracked = /^(utm_(source|medium|campaign|content|term)|yclid|gclid|vk_click_id|promo)$/;
  for (const key of ['buy','present']) {
    const link = document.getElementById(key);
    if (SALES[key]) {
      try {
        const target = new URL(SALES[key], location.href);
        incoming.forEach((val, param) => {
          if (tracked.test(param)) target.searchParams.set(param, val);
        });
        link.href = target.href;
      } catch {
        link.href = SALES[key];
      }
      continue;
    }
    const gift = key === 'present';
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', e => {
      e.preventDefault();
      const subject = (gift ? 'Подарить' : 'Купить') + ' курс «' + name + '»';
      const text = 'Здравствуйте! Хочу ' + (gift ? 'подарить' : 'купить') +
        ' курс «' + name + '». Пришлите, пожалуйста, ссылку на ' +
        (gift ? 'оформление подарка.' : 'оплату.');
      one('#order-title').textContent = gift ? 'Подарить курс' : 'Купить курс';
      one('#order-copy').textContent = 'Чтобы получить ссылку на ' +
        (gift ? 'оформление подарка' : 'оплату') + ', напишите в Школу НЭН.';
      one('#contact').href = 'mailto:' + email + '?subject=' + encodeURIComponent(subject) +
        '&body=' + encodeURIComponent(text);
      audio.pause();
      movie.pause();
      order.showModal();
    });
  }
  order.addEventListener('click', e => {
    const r = order.getBoundingClientRect();
    if (e.target === order && (e.clientX<r.left || e.clientX>r.right || e.clientY<r.top || e.clientY>r.bottom)) order.close();
  });
}

checkout();
coverStory();
familiarThoughts();
readerControls();
mediaControls();

// Each movement has a position in the document. No wheel handlers, snap,
// timers or preloader stand between the reader and the next paragraph.
const table = one('.table');
const binding = one('.binding');
const origin = all('.story p');
const overture = one('.overture');
const compact = matchMedia('(max-width:880px), (max-aspect-ratio:11/10)');
const tall = matchMedia('(min-height:570px)');
const dock = one('.dock');
const distance = one('.distance');
const norm = v => clamp(v,0,1);
const ease = t => t*t*(3-2*t);
const curve = (x,start,end) => ease(norm((x-start)/(end-start)));
let render, raf=0, size;
function requestFrame() {
  if(!raf) raf=requestAnimationFrame(updateReading);
}
function setMode() {
  const enhanced = !reduced.matches && tall.matches;
  document.documentElement.classList.toggle('immersive',enhanced);
  layout=null;
  size = topScreen.offsetHeight;
  requestFrame();
}
const art=one('.art');
const pitch=one('.pitch');
const headline=one('.headline');
let layout;
function measureJacket() {
  // Project the centre of the printed title into CSS pixels. The heading
  // stays live until it meets the matching type on the front board.
  const unit=binding.offsetWidth/1536;
  const angle=-.112;
  const x=18, y=(642-456)*.978;
  const start=pitch.offsetTop+headline.offsetTop+headline.offsetHeight*.5;
  layout={
    unit,
    photoWidth:one('.together').offsetWidth,
    dx:binding.offsetLeft-table.offsetWidth/2,
    dy:binding.offsetTop-size/2,
    x:(x*Math.cos(angle)-y*Math.sin(angle))*unit*1.09,
    y:((y*Math.cos(angle)+x*Math.sin(angle))*1.09-34)*unit,
    row:start-pitch.offsetTop,
    center:size/2-start,
    scale:550*unit*1.09/pitch.offsetWidth,
    milestones:origin.map(node=>node.getBoundingClientRect().top+scrollY)
  };
  if(compact.matches) {
    // Time the turns to the paragraphs between the ribbon and the buttons.
    // On wide tablets all three can fit at once. Allow each spread to lie flat.
    const curtain=parseFloat(getComputedStyle(table,'::before').height)||0;
    const focus=(curtain+one('.actions',dock).getBoundingClientRect().top)*.5;
    const release=overture.offsetHeight-table.offsetHeight;
    const finish=Math.max(size*.705,Math.min(layout.milestones[2]-focus,release-size*.06));
    const middle=clamp(layout.milestones[1]-focus,size*.56,finish-size*.145);
    const openAt=clamp(middle-size*.085,size*.49,size*.59);
    const halfTurn=Math.min(.071*size,(middle-openAt)*.74);
    layout.turns={openAt,middle,finish,halfTurn};
  }
}
function turnBook(h) {
  const y=Math.max(0,scrollY);
  if(y>overture.offsetHeight) return;
  if(!layout) measureJacket();
  const phone=compact.matches;
  const p=y/h;
  const end=phone ? .425 : .56;
  const fold=curve(p,0,end);
  const reveal=curve(p,.095,end*.69);
  const stamp=p>=end;
  const coverShadow=1-curve(p,0,end*.31);
  const {unit,photoWidth,dx,dy,x,y:offset,row,center,scale,milestones}=layout;
  const zoom=1+(photoWidth ? 1.28 : .52)*(1-fold);
  // Align the single mobile picture with the matching print on the jacket.
  if(photoWidth && fold>0 && fold<1) {
    const ratio=unit*1.09*zoom;
    const top=h*.5+dy*fold-(456*.978+34/1.09)*ratio;
    const shift=curve(p,0,.135);
    const scale=1+(624*ratio/photoWidth-1)*shift;
    const angle=-.112*fold;
    art.style.transform='translate('+((456*angle*ratio+dx*fold)*shift)+'px,'+((top-18*ratio)*shift)+'px) rotate('+angle+'rad) scale('+scale+')';
  } else {
    art.style.removeProperty('transform');
  }
  topScreen.style.setProperty('--flee',reveal);
  topScreen.style.setProperty('--face',1-reveal);
  topScreen.style.setProperty('--voices',coverShadow);
  topScreen.style.opacity=stamp?'0':'1';
  topScreen.style.pointerEvents=fold>.1?'none':'auto';
  pitch.style.transformOrigin='50% '+row+'px';
  pitch.style.transform='translate('+(dx+x)*fold+'px,'+(center+dy+offset)*fold+'px) rotate('+(-.112*fold)+'rad) scale('+(1+(scale-1)*fold)+')';
  if(topScreen.dataset.paused!==String(stamp)) topScreen.dataset.paused=stamp;
  table.style.setProperty('--veil',reveal);
  binding.style.opacity=String(reveal);
  binding.style.transform='translate(calc(-50% - '+dx*(1-fold)+'px),calc(-50% - '+dy*(1-fold)+'px)) scale('+zoom+') rotate('+(.112*(1-fold))+'rad)';
  if(!reveal || !render) return;
  if(phone) {
    const {openAt,middle,finish,halfTurn}=layout.turns;
    const turn=at=>curve(y,at-halfTurn,at+halfTurn);
    render(curve(p,end+.015,openAt/h) + turn(middle) + turn(finish),stamp);
    return;
  }
  const [a,b,c]=milestones.map(top=>(top-y)/h);
  const level=.49;
  const open=curve(p,end+.06,Math.max((p+a)-level+.045,.98));
  const next=top=>curve(level-top,-.14,.095);
  render(open + next(b)+next(c),stamp);
}
function updateReading() {
  raf=0;
  const motion=!reduced.matches && tall.matches;
  const h=motion?size:innerHeight;
  dock.classList.toggle('away',scrollY>h*.073);
  if(!motion) {
    for(const prop of ['transform','opacity','pointer-events']) topScreen.style.removeProperty(prop);
    for(const prop of ['transform','opacity']) binding.style.removeProperty(prop);
    topScreen.dataset.paused='false';
    topScreen.style.removeProperty('--face');
    topScreen.style.removeProperty('--voices');
    art.style.removeProperty('transform');
    topScreen.style.removeProperty('--flee');
    pitch.style.removeProperty('transform');
    distance.style.removeProperty('--apart');
    render?.(1);
    return;
  }
  turnBook(h);
  if(!read.hidden) {
    const box=distance.getBoundingClientRect();
    if(box.top<h && box.bottom>0) distance.style.setProperty('--apart',curve(box.top/h,.78,.08));
  }

}
setMode();
bindNovel(one('.binding canvas')).then(draw=>{
  if(!draw) return;
  render=draw;
  render(reduced.matches || !tall.matches ? 1 : 0, reduced.matches || !tall.matches);
  binding.classList.add('ready');
  requestFrame();
}).catch(()=>{ /* The two static prints remain in place. */ });
window.addEventListener('scroll',requestFrame,{passive:true});
window.addEventListener('resize',setMode);
window.addEventListener('pageshow',setMode);
document.fonts.ready.then(setMode);
reduced.addEventListener('change',setMode);

// NEN School analytics (production n-e-n.ru only).
if (/(^|\.)n-e-n\.ru$/.test(location.hostname)) {
  (function (m, e, t, r, i, k, a) {
    m[i] = m[i] || function () { (m[i].a = m[i].a || []).push(arguments); };
    m[i].l = 1 * new Date();
    k = e.createElement(t); a = e.getElementsByTagName(t)[0];
    k.async = 1; k.src = r; a.parentNode.insertBefore(k, a);
  })(window, document, 'script', 'https://mc.yandex.ru/metrika/tag.js', 'ym');
  window.ym(41151484, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true });
  window.ym(110396040, 'init', { clickmap: true, trackLinks: true, accurateTrackBounce: true, webvisor: true });
  const track = goal => { try { window.ym && window.ym(110396040, 'reachGoal', goal); } catch { /* noop */ } };
  one('#buy')?.addEventListener('click', () => track('buy_click'));
  one('#present')?.addEventListener('click', () => track('gift_click'));
}
