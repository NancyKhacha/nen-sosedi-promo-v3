const { chromium } = require('playwright');
const assert = require('node:assert/strict');

const url = new URL(process.env.QA_URL || 'http://127.0.0.1:' + (process.env.PORT || 4185) + '/');
url.search = '?utm_source=test&promo=demo&yclid=123&ignore=private';
const viewports = [[320,568],[360,740],[375,667],[390,844],[414,896],[430,932],[480,800],[768,1024],[930,690],[1024,768],[1280,800],[1440,900],[1920,1080]];

async function screens(page) {
  const viewer = page.locator('#screens-view');
  const links = page.locator('a[data-screen]');
  assert.equal(await links.count(),7);
  const dimensions = await links.locator('img').evaluateAll(async images => Promise.all(images.map(async img => {
    img.loading='eager';
    await img.decode();
    return img.naturalWidth===Number(img.getAttribute('width')) && img.naturalHeight===Number(img.getAttribute('height'));
  })));
  assert(dimensions.every(Boolean));
  assert(await page.locator('#search-screen').isVisible());
  await links.first().click();
  for (let i=0;i<7;i++) {
    assert(await viewer.isVisible());
    assert.equal(await viewer.locator('img').getAttribute('src'),await links.nth(i).evaluate(a=>a.href));
    await page.keyboard.press('ArrowRight');
  }
  await viewer.locator('[data-step="-1"]').click();
  assert.equal(await viewer.locator('strong').innerText(),'Комментарий психолога');
  await page.keyboard.press('Escape');
  assert(await viewer.isHidden());
  assert(await links.first().evaluate(a=>a===document.activeElement));
  await page.setViewportSize({width:390,height:844});
  const tab = name=>page.getByRole('button',{name,exact:true});
  await tab('Упражнение').click();
  await page.waitForSelector('.practice .capture:nth-child(2):not([inert])');
  await page.locator('[data-screen="Упражнение к главе 17"]').click();
  assert.equal(await viewer.locator('strong').innerText(),'Упражнение к главе 17');
  await viewer.locator('[aria-label="Закрыть"]').click();
  await tab('Памятка').click();
  await tab('Видео').click();
  await page.locator('#sample-video').click();
  await page.waitForFunction(()=>document.querySelector('.reader video').currentTime>0);
  await tab('Главы').click();
  await page.locator('#sample-read').click();
  assert(await page.locator('#read').isVisible());
  assert(await page.locator('video').evaluate(video=>video.paused));
  const query = page.locator('#course-query');
  await query.fill('свидание');
  assert.equal(await page.locator('.leaf-copy:visible .leaf-number').innerText(),'ГЛАВА 17');
  await page.locator('#show-chapters').click();
  assert(await page.locator('#search-screen').isVisible());
  assert.equal(await query.inputValue(),'');
  console.log('Seven screenshots, zoom, focus, reading, video and practice screens verified');
}

async function layout(page) {
  await page.locator('#show-chapters').click();
  for (const [width,height] of viewports) {
    await page.setViewportSize({width,height});
    const issues = await page.evaluate(async () => {
      await document.fonts.ready;
      const errors = [];
      const picker = document.querySelector('#chapter-picker');
      const leaf = document.querySelector('.leaf');
      const initialHeight = leaf.offsetHeight;
      const scope = '.inside,.finder,.practice,.psychologist,.consultation';
      for (let n=1;n<=21;n++) {
        picker.value=String(n);
        picker.dispatchEvent(new Event('change'));
        const current = leaf.querySelectorAll('.leaf-copy[aria-hidden="false"]');
        if (current.length!==1 || current[0].querySelector('.leaf-number').textContent!=='Глава '+n ||
            !current[0].querySelector('.minutes').textContent.includes('мин') ||
            !current[0].querySelector('.memo-topic').textContent ||
            !current[0].querySelector('.practice-topic').textContent) errors.push('chapter '+n);
        if (initialHeight!==leaf.offsetHeight || leaf.scrollWidth > leaf.clientWidth + 1) errors.push('size '+n);
      }
      for (const section of document.querySelectorAll(scope)) {
        for (const el of section.querySelectorAll('h2,h3,p:not(.sr-only),label,button,dd,dt,a')) {
          if (el.closest('[inert]')) continue;
          const box = el.getBoundingClientRect();
          if (box.left < -1 || box.right>innerWidth+1 || el.scrollWidth>el.clientWidth+1)
            errors.push(el.outerHTML.slice(0,125));
        }
      }
      if (document.documentElement.scrollWidth>innerWidth) errors.push('page overflow');
      return errors;
    });
    assert.deepEqual(issues,[],width+'px: '+JSON.stringify(issues.slice(0,3)));
  }
  console.log('21 chapter leaves, stable size, headings and controls at '+viewports.length+' widths');
}

async function interactions(page) {
  const item = selector => page.locator(selector);
  await page.setViewportSize({width:390,height:844});
  const input = item('#course-query');
  const current = item('.leaf-copy[aria-hidden="false"]');
  const expectChapter = async n => assert.equal(await current.locator('.leaf-number').textContent(),'Глава '+n);
  const links = async () => {
    for(const [id,route] of [['#buy','enroll'],['#present','gift']]) {
      const action = new URL(await item(id).getAttribute('href'));
      assert.equal(action.origin+action.pathname,'https://n-e-n.ru/course/sosedi/'+route+'/');
      assert.deepEqual(Object.fromEntries(action.searchParams),{utm_source:'test',promo:'demo',yclid:'123'});
    }
  };
  await links();
  const requests = [];
  page.on('request',req=>requests.push(req.url()));
  const questions = await item('.notification li').allTextContents();
  const targets = [1,9,6,10,11,13,13,14,17,15,20];
  for (const [i,text] of questions.entries()) {
    await input.fill(text);
    await expectChapter(targets[i]);
  }
  for(const [text,n] of [
    ['Я всё тащу сама',13],['затроганность',11],['Я не хочу секса после родов',10],
    ['Почему мы всё время ссоримся?',14],['быт',13],['партнерские роды',3],
    ['переписка',15],['как вернуть желание',19],['кто встает ночью',5],
    ['хочет второго',21],['Глава 02',2],['муж хочет секса а я нет',12]
  ]) {
    await input.fill(text);
    await expectChapter(n);
  }
  for (const [i,n] of [13,10,14].entries()) {
    await item('.examples button').nth(i).click();
    await expectChapter(n);
  }
  await input.fill('Неизвестный-запрос-71845');
  assert(await item('.no-match').isVisible());
  assert.equal(page.url(),url.href);
  assert(!requests.some(r=>r.includes('71845')||r.includes('.mp3')||r.includes('.mp4')));
  assert.equal(await page.evaluate(()=>localStorage.length+sessionStorage.length),0);
  await links();
  await item('.reset-chapters').click();
  await expectChapter(1);
  assert.equal(await input.inputValue(),'');
  await input.fill('сон');
  await item('#clear-query').click();
  await expectChapter(11);
  await item('#prev-chapter').click();
  await expectChapter(10);
  await item('#next-chapter').click();
  await expectChapter(11);
  await input.fill('сон');
  await input.press('Enter');
  await expectChapter(5);
  await item('#next-chapter').click();
  await expectChapter(20);
  assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>/\.mp[34]/.test(r.name)).length),0);
  console.log('All 11 thoughts, example phrases, custom queries, clear, empty, pagination and checkout parameters');
  const prompts = new Set();
  for(let i=0;i<6;i++) {
    prompts.add(await item('.prompt').innerText());
    await item('#another-prompt').click();
  }
  assert.equal(prompts.size,6);
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}));
  await item('#copy-prompt').click();
  const first = await item('.prompt').textContent();
  assert.equal(await page.evaluate(()=>window.copied),first.replace(/\u00a0/g,' '));
  await page.evaluate(()=>{navigator.clipboard.writeText=async()=>{throw Error('disabled')}});
  await item('#copy-prompt').click();
  assert.equal(await page.evaluate(()=>window.getSelection().toString().replace(/\s/g,' ')),first.replace(/\s/g,' '));
  console.log('Six prompts, clipboard payload and manual selection on clipboard denial');
  const seek = item('#scene-audio');
  for(const n of [4,5,6,7,10,11,13,14,15,16,17,19]) {
    await item('#chapter-picker').selectOption(String(n));
    const button=current.locator('.scene');
    await button.evaluate(el=>el.scrollIntoView({block:'center'}));
    await button.click();
    await page.waitForFunction(()=>document.querySelector('#scene-audio').currentTime>.08);
    const [src,seconds,paused] = await seek.evaluate(el=>[el.src,Math.round(el.duration),el.paused]);
    assert(src.endsWith('prolog-scene-'+n+'.mp3'));
    assert.equal(paused,false);
    await button.click();
    assert(await seek.evaluate(el=>el.paused));
    assert.equal(await button.locator('.scene-time').innerText(),'0:'+String(seconds).padStart(2,'0'));
    await button.click();
    if(n===11){
      await seek.evaluate(el=>{el.currentTime=el.duration-.15});
      await page.waitForFunction(()=>document.querySelector('#scene-audio').ended);
      assert((await button.getAttribute('aria-label')).includes('Послушать'));
    }
  }
  await page.getByRole('button',{name:'Аудио',exact:true}).click();
  await item('#sample-audio').click();
  await page.waitForFunction(()=>document.querySelector('.reader audio').currentTime>.1);
  assert(await seek.evaluate(el=>el.paused&&!el.hasAttribute('src')));
  assert(await item('.play-audio').evaluate(el=>el.getBoundingClientRect().top>0 &&
    el.getBoundingClientRect().bottom<document.querySelector('.actions').getBoundingClientRect().top));
  await item('#chapter-picker').selectOption('11');
  await current.locator('.scene').click();
  await page.waitForFunction(()=>document.querySelector('#scene-audio').currentTime>.1);
  assert(await item('.reader audio').evaluate(el=>el.paused));
  await item('#next-chapter').click();
  assert(await seek.evaluate(el=>el.paused&&!el.hasAttribute('src')));
  console.log('12 audio excerpts, pause, replay, end, stop on page turn and prologue handoff');
  await page.emulateMedia({reducedMotion:'no-preference'});
  await item('#thoughts').evaluate(el=>el.scrollIntoView({block:'center'}));
  await page.waitForSelector('.notification.running li.lit');
  const thought = await item('.notification li.lit').textContent();
  await item('#find-thought').click();
  await page.waitForURL(target=>target.hash==='#search');
  await expectChapter(targets[questions.indexOf(thought)]);
  assert.equal(await input.inputValue(),thought.replace(/[«»]/g,''));
  console.log('Active thought opens corresponding preview');
}

(async () => {
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage({reducedMotion:'reduce'});
    page.setDefaultTimeout(7500);
    const errors=[];
    page.on('pageerror',err=>errors.push(err.message));
    page.on('response',resp=>{if(resp.status()>=400) errors.push(resp.status()+' '+resp.url())});
    await page.goto(url.href);
    await screens(page);
    await page.goto(url.href);
    await layout(page);
    await interactions(page);
    assert.deepEqual(errors,[]);
  } finally { await browser.close(); }
})().catch(err=>{console.error(err);process.exitCode=1});
