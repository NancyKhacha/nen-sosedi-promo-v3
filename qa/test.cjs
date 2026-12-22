const { chromium } = require('playwright');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const url = process.env.QA_URL || 'http://127.0.0.1:' + (process.env.PORT || 4185) + '/';
const result = [];
const log = (message) => { result.push(message); console.log(message); };
const errors = [];
const source = process.argv[2] ? fs.readFileSync(process.argv[2],'utf-8').split(/\r?\n/) : null;
const clean = str => str.replace(/\s+/gu,' ').trim();
const element = (pg, selector) => pg.locator(selector).first();
const courseName = 'Соседи по постели';
const courseHeading = 'Курс о том, как остаться любовниками, если стали родителями';

async function visit(browser,width,height,options={}) {
  const page = await browser.newPage({viewport:{width,height},reducedMotion:'reduce', ...options});
  page.setDefaultTimeout(14500);
  page.on('pageerror',err=>errors.push(err.message));
  page.on('response',resp=>{if(resp.status()>=400) errors.push(resp.status()+' '+resp.url())});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  return page;
}

async function checkSeo(browser) {
  const page = await visit(browser,380,931,{javaScriptEnabled:false});
  const canonical = 'https://n-e-n.ru/sosedi/';
  const title = await page.locator('head title').textContent();
  const description = await page.locator('meta[name="description"]').getAttribute('content');
  assert.equal(await page.locator('html').getAttribute('lang'),'ru');
  assert.equal(clean(await page.locator('h1').textContent()),courseHeading);
  assert(await page.locator('h1.subline').isVisible());
  assert.equal(await page.locator('h1').evaluate(n=>getComputedStyle(n).fontWeight),'400');
  assert.equal(await page.locator('.book-name').textContent(),courseName);
  assert(title.startsWith(courseName+' — курс об отношениях'));
  assert(description.startsWith('Совместный курс издания «Нет, это нормально» и сервиса психологической помощи Балансити'));
  assert.equal(await page.locator('link[rel="canonical"]').getAttribute('href'),canonical);
  const og = name => page.locator('meta[property="og:'+name+'"]').getAttribute('content');
  assert.equal(await og('url'),canonical);
  assert.equal(await og('title'),title);
  assert.equal(await page.locator('meta[name="robots" i][content*="noindex" i]').count(),0);
  const course = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
  assert.equal(course['@type'],'Course');
  assert.equal(course.name,courseName);
  assert.equal(course.url,canonical);
  assert.equal(course.image,await og('image'));
  assert.deepEqual(course.provider.map(org=>org.name),['Нет, это нормально','Балансити']);
  assert.equal(course.offers.priceCurrency,'RUB');
  assert.equal(course.offers.price,(await page.locator('#buy').textContent()).replace(/\D/g,''));
  assert.equal(await page.locator('#questions details > summary').count(),9);
  assert(await page.locator('.leaf-copy').isVisible());
  assert.equal(await page.locator('.lookup:visible, .leaf-nav:visible, .date-actions:visible').count(),0);
  assert.equal(await page.locator('#sample-audio').getAttribute('href'),'media/prolog.mp3?v=2');
  const sitemap = await page.request.get(new URL('sitemap.xml',url).href);
  assert.equal(sitemap.status(),200);
  assert((await sitemap.text()).includes('<loc>'+canonical+'</loc>'));
  await page.close();
  log('Static H1, title, partners, canonical, Open Graph, course data and sitemap verified');
}

async function checkText(page) {
  const info = await page.evaluate(()=>({
    body:document.body.textContent,
    prologue:document.querySelector('.foreword').textContent+' '+document.getElementById('read').textContent,
    art:[...document.querySelectorAll('#read figure img')].map(img=>img.getAttribute('src')),
    headings:[...document.querySelectorAll('h1')].map(n=>n.textContent),
    book:document.querySelector('.book-name').textContent,
    title:document.title,
    social:document.querySelector('meta[property="og:title"]').content,
    txt:[...document.fonts].map(f=>f.family.replace(/["']/g,'')),
    faq:document.querySelectorAll('details').length,
    faces:document.querySelectorAll('.notification li').length,
    price:(document.body.textContent.replace(/\s+/gu,' ').match(/7 000 ₽/g)||[]).length
  }));
  assert.deepEqual([...new Set(info.txt)].sort(),['Onest','Oranienbaum']);
  assert.deepEqual([info.art.length,info.faq,info.faces,info.price],[8,9,11,1]);
  assert.equal(info.book,courseName);
  assert.deepEqual(info.headings.map(clean),[courseHeading]);
  assert.deepEqual((await page.locator('#questions h2').allTextContents()).map(clean),['Популярные вопросы']);
  assert.equal(await page.locator('#questions .answers').count(),1);
  assert.equal(await page.locator('#questions .answers > details').count(),9);
  for(const name of [info.title,info.social]) assert(name.includes(info.book));
  assert.equal(await page.locator('.foreword > p + figure:has(img) + p').count(),1);
  assert.equal(await page.locator('#read > p + figure:has(img) + p').count(),7);
  assert.match(clean(info.body),/врачи и психологи разбирают каждый вопрос/);
  assert.match(clean(info.body),/Как сохранить отношения после рождения ребенка/);
  assert.match(clean(info.body),/Почему после родов не хочется близости с мужем/);
  if(source) {
    assert.equal(clean(info.prologue),clean(source.slice(49,77).join(' ')));
    const copy=clean(info.body);
    for(const n of [22,23,24,25,26,...Array.from({length:11},(_,n)=>28+n),40,41,42,43,44,45,80,81,82,84,85]) {
      assert.ok(copy.includes(clean(source[n-1].replace(/^• /,''))),'Source mismatch '+n);
    }
    const script = fs.readFileSync(path.resolve(__dirname,'../script.js'),'utf8');
    for (const n of [19,20]) {
      const expected = [...source[n-1].matchAll(/«([^«»]+\?)»/gu)].map(match=>match[1]);
      assert.equal(expected.length,5);
      assert.ok(expected.every(phrase=>clean(script).includes(clean(phrase))));
    }
    log('Copy matches the supplied text, including all 28 paragraphs and cover thoughts');
  }
  log('Two font families, nine inline illustrations, nine answers, eleven questions, one course price');
}

async function action(page, selector) {
  const el=element(page,selector);
  await el.click();
  await page.waitForTimeout(70);
}

async function checkType(page) {
  assert(await page.evaluate(()=>document.fonts.check('400 48px Oranienbaum','НС HC')), 'Display font must load');
  const display=page.locator('.headline span, main h2, .number, .leaf-copy h3, .date-copy h3, .paper>.turn');
  assert.deepEqual(await display.evaluateAll(nodes=>nodes.filter(n=>{
    const style=getComputedStyle(n);
    return !style.fontFamily.startsWith('Oranienbaum') || style.fontWeight!=='400' || n.scrollWidth>n.clientWidth+1;
  }).map(n=>n.textContent)),[], 'Heading font and fit at '+page.viewportSize().width);
}

async function exercise(browser,w,h) {
  const page=await visit(browser,w,h);
  if(w>700) await checkText(page);
  await checkType(page);
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>/mp3|mp4/.test(r.name))));
  const get = selector => element(page,selector);
  const click = selector => action(page,selector);
  const jump=selector=>get(selector).evaluate(el=>el.scrollIntoView({block:'start',behavior:'instant'}));
  const order=await page.evaluate(()=>[...document.querySelectorAll('main section')].map(e=>e.id));
  assert.deepEqual(order,['cover','story','thoughts','research','inside','search','practice','expert','consultation','prologue','questions']);
  assert.equal(await page.locator('.together img').count(),1);
  assert.equal(await page.locator('#cover button, #thoughts button, .cover a, output').count(),0);
  assert.equal(await page.locator('#inside .capture').count(),3);
  assert.equal(await get('.dock time').getAttribute('datetime'),'2026-12-23');
  assert.match(await get('.dock').innerText(),/Продажи открыты/);
  const seq=await page.evaluate(()=>['#prologue-title','.foreword','.reader-nav','#read h3'].map(sel=>document.querySelector(sel).getBoundingClientRect()));
  assert(seq.every((el,i,els)=>!i||el.top>=els[i-1].bottom-1));
  assert.equal(await get('.his').evaluate(n=>getComputedStyle(n).opacity),'1');
  for(const [selector,route] of [['#buy','enroll'],['#present','gift']]) {
    const target=new URL(await get(selector).getAttribute('href'));
    assert.equal(target.origin + target.pathname,'https://n-e-n.ru/course/sosedi/'+route+'/');
    assert.equal(await get(selector).getAttribute('aria-haspopup'),null);
  }
  await jump('#prologue');
  assert(await get('#read').isVisible());
  await jump('#read .turn');
  const original = await page.evaluate(()=>scrollY);
  assert(Math.abs((await get('.reader-nav').boundingBox()).y)<1);
  await click('#fold');assert(!await get('#read').isVisible());
  await click('#fold');assert(await get('#read').isVisible());
  const restored = await page.evaluate(()=>scrollY);
  assert(Math.abs(original-restored)<3,'Restore '+original+' to '+restored);
  log(w+' single image, intro and section order, sales, accessible mode, restored bookmark');
  await click('#listen-tab');
  await page.waitForFunction(()=>document.querySelector('audio').duration>470);
  assert(!await page.evaluate(()=>performance.getEntriesByType('resource').some(r=>new URL(r.name).pathname.endsWith('.mp4'))));
  await click('.play-audio');
  await page.waitForFunction(()=>document.querySelector('audio').currentTime>.15);
  await click('.speed');
  await click('[data-seek="15"]');
  await click('.play-audio');
  const current = await get('audio').evaluate(n=>[n.currentTime,n.playbackRate,n.paused]);
  assert(current[0]>15&&current[1]===1.25&&current[2]);
  await click('#watch-tab');
  await page.waitForFunction(()=>document.querySelector('video').readyState>=1);
  const time = await get('video').evaluate(n=>n.currentTime);
  assert(Math.abs(current[0]-time)<.3, 'Video position '+time+' should be '+current[0]);
  await get('video').evaluate(n=>n.play());
  await page.waitForFunction(t=>document.querySelector('video').currentTime>t+.1,time);
  await click('#listen-tab');
  assert(await get('video').evaluate(n=>n.paused));
  assert((await get('audio').evaluate(n=>n.currentTime))>time);
  await click('#read-tab');
  assert(Math.abs(original - await page.evaluate(()=>scrollY))<3);
  log(w+' audio, speed, seek, video, pause and playback position handoff');
  for(const row of await page.locator('.answers details').all()) {
    await row.evaluate(e=>e.scrollIntoView({block:'center',behavior:'instant'}));
    await row.locator('summary').click();
    const paragraphs = await row.locator('p').all();
    assert(paragraphs.length);
    for (const paragraph of paragraphs) assert(await paragraph.isVisible());
    await row.locator('summary').click();
    for (const paragraph of paragraphs) assert(!await paragraph.isVisible());
  }
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  assert((await get('footer nav').boundingBox()).y+38 < (await get('.dock').boundingBox()).y);
  log(w+' all FAQ and visible footer links');
  await page.close();
}

async function normal(browser) {
  const page=await visit(browser,390,844,{reducedMotion:'no-preference'});
  const pg = selector=>element(page,selector);
  const image = await pg('.together img').boundingBox();
  assert(image && image.width===390);
  assert(!await pg('.portrait').isVisible());
  assert((await pg('.hers').boundingBox()).x>=194);
  assert((await pg('.his').boundingBox()).x<60);
  const voice = which=>pg('.'+which).evaluate(el=>Number(getComputedStyle(el).opacity));
  assert.equal(await voice('hers'),1);
  assert.equal(await voice('his'),0);
  await page.waitForFunction(()=>document.querySelector('#cover .his.lit')!==null);
  await page.waitForTimeout(770);
  assert.equal(await voice('hers'),0);
  assert.equal(await voice('his'),1);
  assert.deepEqual(await pg('.together img').boundingBox(),image);
  await page.waitForSelector('.binding.ready');
  const st = async fraction=>{
    await page.evaluate(f=>scrollTo(0,innerHeight*f),fraction);
    await page.waitForTimeout(140);
    return pg('.binding canvas').evaluate(c=>c.toDataURL('image/jpeg',.4).length);
  };
  const closed=await st(.43), opened=await st(.63), later=await st(1.25);
  assert.equal(new Set([closed,opened,later]).size,3);
  assert.equal(await st(.43),closed);
  await st(0);
  assert.deepEqual(await pg('.together img').boundingBox(),image);
  log('Reversible book and still cover');
  await pg('#thoughts').evaluate(n=>n.scrollIntoView({behavior:'instant',block:'center'}));
  const lit=()=>pg('.notification li.lit').textContent();
  const before=await lit();
  await page.waitForFunction(text=>document.querySelector('.notification li.lit')?.textContent!==text,before);
  assert.notEqual(await lit(),before);
  await pg('.figures').evaluate(n=>n.scrollIntoView({behavior:'instant',block:'center'}));
  assert.deepEqual(await page.locator('.number').allTextContents(),['250','37','51']);
  await pg('#inside').evaluate(n=>n.scrollIntoView({behavior:'instant',block:'start'}));
  await page.getByRole('button',{name:'Аудио',exact:true}).click();
  await page.waitForSelector('#inside .screen-rail figure:nth-child(2):not([inert])');
  await page.waitForFunction(()=>document.querySelector('#inside .screen-rail').scrollLeft>300);
  for(const selector of ['.foreword figure','#read figure:nth-of-type(4)']) {
    const illustration=pg(selector);
    await illustration.evaluate(n=>n.scrollIntoView({behavior:'instant',block:'center'}));
    const a=await illustration.boundingBox();
    await page.evaluate(()=>scrollBy(0,180));
    const b=await illustration.boundingBox();
    assert(Math.abs(a.y-b.y-180)<1,'Illustrations scroll with the manuscript');
  }
  assert.equal(await page.locator('#prologue figure img').evaluateAll(nodes=>nodes.every(img=>
    getComputedStyle(img).position==='static' && getComputedStyle(img.parentElement).position==='static'
  )),true);
  await page.emulateMedia({reducedMotion:'reduce'});
  await page.waitForTimeout(150);
  assert.equal(await pg('.table').evaluate(n=>getComputedStyle(n).position),'relative');
  assert.equal(await page.locator('.notification li').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).opacity==='1')), true);
  log('Alternating still scene, questions, research, motion and live reduced motion switch');
  await page.close();
}

async function mobileLayout(browser) {
  const page=await visit(browser,380,931,{reducedMotion:'no-preference',isMobile:true});
  await page.waitForSelector('.binding.ready');
  const metrics=await page.evaluate(()=>{
    const box=el=>el.getBoundingClientRect();
    const rect=selector=>box(document.querySelector(selector));
    const paras=[...document.querySelectorAll('.story p')].map(box);
    const table=document.querySelector('.table');
    const book=table.querySelector('.binding');
    const veil=parseFloat(getComputedStyle(table,'::before').height);
    const answer=rect('#thoughts .answer');
    const picture=rect('.together img');
    const roots=['.his i','.hers i'].map(selector=>{
      const {x,y,width,height}=rect(selector);
      return [(x+width/2-picture.left)/picture.width,(y+height/2-picture.top)/picture.width];
    });
    return {
      roots,
      centered:Math.abs(answer.left+answer.right-innerWidth)<1 &&
        getComputedStyle(document.querySelector('.answer')).textAlign==='center',
      afterQuote:answer.top-rect('.notification').bottom,
      beforeRings:rect('#research .vignette').top-answer.bottom,
      ribbonGap:veil-32-(book.offsetTop+book.offsetWidth*.36),
      paragraphGap:paras[1].top-paras[0].bottom,
      endGap:box(document.querySelector('#thoughts')).top-paras.at(-1).bottom,
      quoteSize:parseFloat(getComputedStyle(document.querySelector('.notification li')).fontSize)
    };
  });
  assert(metrics.ribbonGap>=24);
  assert(metrics.paragraphGap>=20 && metrics.paragraphGap<=32);
  assert(metrics.endGap>=55 && metrics.endGap<=100);
  assert(metrics.quoteSize<=26);
  const [[mx,my],[ax,ay]]=metrics.roots;
  assert(mx>.31 && mx<.39 && my>.32 && my<.42,'First bubble by Maxim’s head');
  assert(ax>.58 && ax<.69 && ay>.4 && ay<.49,'First bubble by Anya’s head');
  assert(metrics.centered && metrics.afterQuote>=90 && metrics.beforeRings>=96);
  log('380×931 thought bubbles, book clearance, paragraph gaps and centered answer checked');
  for(const [width,height] of [[320,568],[768,1024],[2150,1180]]) {
    await page.setViewportSize({width,height});
    await checkType(page);
  }
  log('Heading and figure widths checked on small phones, tablets and wide screens');
  await page.close();
}

(async()=>{
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    await checkSeo(browser);
    await Promise.all([mobileLayout(browser),normal(browser),exercise(browser,1440,900),exercise(browser,390,844)]);
    assert.deepEqual(errors,[]);
    log('No page or HTTP errors');
  } finally { await browser.close(); }
})().catch(err=>{console.error(err.message.slice(0,600),err.stack.split('\n').slice(-5)); console.log(errors);process.exitCode=1;});
