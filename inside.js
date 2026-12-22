'use strict';

(() => {
  // Public chapter teasers from seo/chapters.json plus short promotional descriptions.
  // Never ship the reader's search index, passages, worksheets or private media here.
  const chapters = [
    {
      n: 1,
      title: 'А нам сейчас можно?',
      synopsis: 'Аня скучает по близости, а Максим боится навредить ребенку. Как поговорить о сексе во время беременности, если у каждого свои страхи?',
      memo: 'Как обсудить с врачом близость во время беременности',
      minutes: '10',
      practice: 'О чем вы оба боитесь спросить друг друга',
      aliases: 'секс во время беременности|секс при беременности|навредит ребенку|беременна|триместр|опасно|боюсь за малыша|секс с животом|беременность'
    },
    {
      n: 2,
      title: 'Как мы будем жить потом',
      synopsis: 'Кому вставать ночью, кто будет готовить и когда каждый сможет отдохнуть? Аня и Максим пытаются представить первый месяц дома с младенцем.',
      memo: 'Кто за что отвечает в первые недели дома',
      minutes: '10',
      practice: 'Как объяснить родным, какая помощь вам понадобится',
      aliases: 'подготовка к родам|до родов|договориться заранее|помощь родных|помощь родственников|первые дни дома|подготовиться к рождению'
    },
    {
      n: 3,
      title: 'Он увидит меня такой',
      synopsis: 'Ане хочется, чтобы Максим был рядом во время родов. И все же она боится, что потом он будет смотреть на нее иначе. Что стоит обсудить заранее?',
      memo: 'О чем поговорить перед партнерскими родами',
      minutes: '7',
      practice: 'Как решить, кому и что рассказывать из роддома',
      aliases: 'партнерские роды|рожать вместе|муж на родах|рожать с мужем|увидит роды|разлюбит если|роддом'
    },
    {
      n: 4,
      scene: { seconds:10, wave:'188fa9575216a5534323117aab9b7711773214622211' },
      title: 'Что со мной теперь?',
      synopsis: 'После рождения сына Аня стала переодеваться за закрытой дверью. Как объяснить партнеру, какие прикосновения сейчас приятны, а к каким вы пока не готовы?',
      memo: 'Что рассказать врачу о самочувствии после родов',
      minutes: '5',
      practice: 'Как поддержать партнершу, если комплименты не помогают',
      aliases: 'мое тело|полюбить свое тело|зеркало|стыдно раздеться|некрасивая|внешность|вес|живот после родов|растяжки|не нравлюсь себе'
    },
    {
      n: 5,
      scene: { seconds:32, wave:'fb6a3ee77aa3ca74ccb78619a7ccb96bac55b65ba562' },
      title: 'Мы оба на дне',
      synopsis: 'Аня и Максим подсчитывают, кто сколько спал. Что делать с ночными кормлениями и ранними подъемами, когда оба мечтают хотя бы об одной спокойной ночи?',
      memo: 'Как поделить ночные подъемы, если мама кормит грудью',
      minutes: '5',
      practice: 'Как устроить друг другу передышку, когда малыш плачет',
      aliases: 'сон|не спим|выспаться|не высыпаемся|ночные пробуждения|спать по очереди|кормление грудью|гв|недосып|оба устали|режим сна|кто встает ночью|ночные подъемы'
    },
    {
      n: 6,
      scene: { seconds:18, wave:'bf89976489566636431fc44438aa6743888865246331' },
      title: 'Это не просто усталость',
      synopsis: 'Максим предлагает еще одну ночь посидеть с сыном. Аня пытается объяснить, что дело не только в недосыпе. Как заметить, что близкому нужна помощь?',
      memo: 'К кому обратиться, если после родов тяжело',
      minutes: '5',
      practice: 'Кого можно попросить о помощи даже среди ночи',
      aliases: 'депрессия|выгорание|нет сил|тревожность|плачу|все раздражает|мне плохо|мне нужна помощь|апатия|усталость|не хочу домой|сижу в машине|в машине|не хочу подниматься'
    },
    {
      n: 7,
      scene: { seconds:24, wave:'8c6b7618a6d98894787375736fb7a6517eea74496441' },
      title: 'Пока нельзя',
      synopsis: 'Аня мечтает выспаться, Максим скучает по поцелуям. Как сказать, что вам хочется нежности, если вы пока не готовы к сексу после родов?',
      memo: 'Как договориться об объятиях без продолжения',
      minutes: '7',
      practice: 'Как заговорить о контрацепции еще до возвращения к сексу',
      aliases: 'без секса|объятия|нежность|близость без продолжения|пока нельзя|контрацепция|предохранение'
    },
    {
      n: 8,
      title: 'Первый раз после родов',
      synopsis: 'Максим ждал этого вечера. Аня тоже, но теперь ей страшно попросить остановиться. Как поговорить о первом сексе после родов и о том, что тревожит обоих?',
      memo: 'Как быть, если захочется остановиться',
      minutes: '5',
      practice: 'Как сказать «стоп», даже если идея была вашей',
      aliases: 'первый раз после родов|первый секс|секс после родов|сексуальная жизнь после родов|страх близости|страшно|вернуться к сексу|боюсь начинать|когда можно после родов'
    },
    {
      n: 9,
      title: 'Больно, и это не в голове',
      synopsis: 'Шов зажил, а во время секса по-прежнему больно. Как рассказать об этом партнеру, какие вопросы задать врачу и что делать, если близость стала пугать?',
      memo: 'Как подготовиться к приему у гинеколога',
      minutes: '15–20',
      practice: 'Как сохранить нежность, если секс причиняет боль',
      aliases: 'боль|мне больно|болит|болезненный секс|шов|швы|зажило|сухость|при проникновении|гинеколог|к гинекологу|дискомфорт'
    },
    {
      n: 10,
      scene: { seconds:9, wave:'1ebf4477355231174352554211131234321122322111' },
      title: 'Я его люблю, но не хочу',
      synopsis: 'Аня любит мужа и скучает по нему. Почему же теперь ей так редко хочется секса? В этой главе пара ищет слова для разговора о разнице в желаниях.',
      memo: 'Как обсудить с врачом потерю желания на фоне лечения',
      minutes: '10',
      practice: 'Что каждый из вас имеет в виду, когда говорит «я подожду»',
      aliases: 'не хочется секса|секса не хочется|не хочу секса|не хочет секса|нет желания|не хочу мужа|он меня не хочет|муж меня не хочет|не возбуждаюсь|либидо|пропало влечение|антидепрессанты|люблю но не хочу|пропало желание'
    },
    {
      n: 11,
      scene: { seconds:11, wave:'4f9484664321474452544441122219ba879476685321' },
      title: 'Не трогай меня',
      synopsis: 'Ребенок весь день провел на руках. К вечеру даже объятия любимого человека становятся лишними. Как попросить паузу и объяснить, что с вами происходит?',
      memo: 'Как попросить о передышке, если вы устали от прикосновений',
      minutes: '8',
      practice: 'Как встретиться вечером, когда один соскучился, а другой мечтает побыть один',
      aliases: 'затроганность|устала от прикосновений|устала от объятий|не хочу чтобы меня трогали|не трогай|касаться|не хочу обниматься|объятия раздражают|не хочу прикосновений|чтобы меня кто то касался'
    },
    {
      n: 12,
      title: 'Ему хочется, мне нет',
      synopsis: 'Аня боится, что Максим воспримет отказ как конец отношений. Как сказать «сегодня я не хочу» и вернуться к разговору, когда оба будут готовы?',
      memo: 'Как сказать «нет» и как принять отказ',
      minutes: '7',
      practice: 'Как поговорить о том, что случилось после отказа',
      aliases: 'отказать|отказ|разное желание|обижается на отказ|он хочет я нет|хочет секса а я нет|сказать нет|согласие|принуждение'
    },
    {
      n: 13,
      scene: { seconds:23, wave:'eba9568565541cdf95588684431b44531dc7841a7542' },
      title: 'Я все тащу на себе',
      synopsis: 'Максим готов делать половину дел. А кто составит список, запишет сына к врачу и вспомнит, что пора купить подгузники? Глава о невидимой части заботы.',
      memo: 'Как поделить дела, чтобы не приходилось напоминать',
      minutes: '15',
      practice: 'Во что обходится бесплатная помощь с ребенком',
      aliases: 'домашние дела|делить быт|быт|все делаю сама|все делать сама|все тащу на себе|не помогает|не замечает|нагрузка|обязанности|уборка|на работу|к работе|помощь бабушки|все не так'
    },
    {
      n: 14,
      scene: { seconds:10, wave:'19ab29542111ccf89659a96811b9834415de95464211' },
      title: 'Мы ругаемся из-за ерунды',
      synopsis: 'Максим купил не тот творог. Через несколько минут Аня и Максим уже спорят о деньгах и родственниках. Как понять, что на самом деле задело каждого?',
      memo: 'Как прервать ссору и вернуться к разговору',
      minutes: '10',
      practice: 'Как заметить, что партнер пытается помириться',
      aliases: 'поругались|ругаемся|ссоримся|ссоры|ссориться|поссорились|из за мелочей|конфликты|скандалы|кружка|помириться|обиды'
    },
    {
      n: 15,
      scene: { seconds:26, wave:'6cca631f61b8ed962a566542bd763941b391872cd941' },
      title: 'У него кто-то есть?',
      synopsis: 'Коллега пишет Максиму поздно вечером. Аня тревожится. Где для каждого из них заканчивается дружеское общение и как договориться о границах в паре?',
      memo: 'О чем спросить, если вас задела переписка партнера',
      minutes: 'по 5',
      practice: 'Что можно рассказывать друзьям о ваших отношениях',
      aliases: 'измена|изменяет|ревность|ревную|у него другая|вика|коллега|переписывается по ночам|доверие|телефон'
    },
    {
      n: 16,
      scene: { seconds:10, wave:'11fbac445751274432112d8a79243316786514534211' },
      title: 'Кажется, любовь закончилась',
      synopsis: 'Аня прикидывает, как будет жить с сыном после развода. Максим готовится к разговору. Что спросить друг у друга, если один из вас сомневается в отношениях?',
      memo: 'Как разобраться в чувствах, если порознь стало легче',
      minutes: 'по 5',
      practice: 'Как заговорить о будущем, когда один из вас сомневается',
      aliases: 'развод|разойтись|любовь прошла|разлюбил|разлюбила|не любит|не люблю|расставание|чужие|одинокой|одиноким|одиночество|отдалились|сохранить отношения'
    },
    {
      n: 17,
      scene: { seconds:12, wave:'1facacb7aaa341ba21fd949651463311b888b6546331' },
      title: 'Мы больше не пара, только мама и папа',
      synopsis: 'На первом свидании за долгое время Аня и Максим решают не говорить о сыне. Через одиннадцать минут темы кончаются. Как заново узнать друг друга?',
      memo: 'Что делать на свидании, если вы отвыкли бывать вдвоем',
      minutes: '11',
      practice: 'Что вы знаете друг о друге помимо того, кто как укладывает ребенка',
      aliases: 'соседи|стали соседями|свидание|только о ребенке|подгузники|только о подгузниках|поговорить не о чем|пара|родители|романтика|только мама и папа|все время о детях|отношения после рождения ребенка'
    },
    {
      n: 18,
      title: 'Не знаю, как сказать',
      synopsis: 'Они вместе девять лет, а Ане все еще проще написать о своих желаниях, чем сказать вслух. С каких слов начать разговор о том, чего хочется в постели?',
      memo: 'Как подобрать слова для разговора о желаниях',
      minutes: '7',
      practice: 'Что каждый из вас понимает под словами «не торопись»',
      aliases: 'стыдно говорить о сексе|неловко|сказать о желаниях|фантазии|разговор о сексе|говорить про секс'
    },
    {
      n: 19,
      scene: { seconds:13, wave:'1ace66635951396444218f9a655231586aa644342411' },
      title: 'Как нам снова начать',
      synopsis: 'Первые выходные вдвоем. Аня и Максим приготовили вино и клубнику, а к десяти уже спят. Как вернуть близость без обязательной программы на вечер?',
      memo: 'Как провести время вместе, если хочется только спать',
      minutes: 'по 5',
      practice: 'Как заметить момент, когда появляется желание',
      aliases: 'вернуть близость|хочется спать|снова заняться сексом|влечение|вернуть желание|страсть|начать заново'
    },
    {
      n: 20,
      title: 'Ребенок спит с нами',
      synopsis: 'Ане спокойнее, когда сын рядом. Максим скучает по времени вдвоем. Как обсудить совместный сон и найти место для близости, если кровать теперь общая?',
      memo: 'Что можно изменить в привычном ночном распорядке',
      minutes: '10',
      practice: 'О чем на самом деле спорит пара, выбирая, где спать ребенку',
      aliases: 'сон|совместный сон|ребенок спит с нами|кровать|втроем|трое|нет места для секса|детская кроватка'
    },
    {
      n: 21,
      title: 'А может, второго?',
      synopsis: 'Максим уже полгода считает, сколько будет стоить второй ребенок. Аня впервые видит его расчеты. Как обсудить деньги, страхи и желание начать все сначала?',
      memo: 'О чем поговорить до того, как строить планы',
      minutes: '15',
      practice: 'Что для каждого из вас значит «подумаем о втором»',
      aliases: 'второй ребенок|второго|еще одного|снова рожать|деньги|финансы'
    }
  ];

  const find = selector => document.querySelector(selector);
  const input = find('#course-query');
  const picker = find('#chapter-picker');
  const clear = find('#clear-query');
  const leaf = find('.leaf-copy');
  const status = find('#search-status');
  const prev = find('#prev-chapter');
  const next = find('#next-chapter');
  const example = 11;
  let matches = chapters;
  let position = example - 1;

  const normalize = s => s.toLowerCase().replace(/ё/g, 'е').replace(/[^а-яa-z0-9]+/g, ' ').trim();
  const common = new Set(('как что почему если когда это нам нас мне меня его она муж жена кто ' +
    'после родов себя очень совсем мой моя больше только еще уже все так про делать время').split(' '));
  const terms = s => s.split(' ').filter(word => word === 'гв' || (word.length > 2 && !common.has(word)));
  const stem = word => word.length < 5 ? word : word.replace(/(иями|ами|ями|ого|ему|ому|ется|ешь|ет|ем|ит|ут|ют|ла|ли|ся|ов|ей|ом|ой|ая|ые|ый|ий|ие|ию|ях|ах|а|у|я|и|ы|е|о|ю|ь)$/, '');
  const index = chapters.map(chapter => {
    const title = normalize(chapter.title);
    const aliases = chapter.aliases.split('|');
    const primary = terms([title, ...aliases].join(' '));
    const body = terms(normalize([chapter.synopsis, chapter.memo, chapter.practice].join(' ')));
    return { chapter, title, aliases, primary, body };
  });

  // Keep the negation in full phrases like "не хочу секса". Use word forms for other queries.
  function search(query) {
    const q = normalize(query);
    if (!q) return chapters;
    const number = q.match(/^(?:глава )?(\d{1,2})$/);
    if (number) return chapters.filter(c => c.n === Number(number[1]));
    const exact = index.find(row => row.title === q);
    if (exact) return [exact.chapter];
    const words = [...new Set(terms(q))];
    const results = [];
    for (const {chapter, aliases, primary, body} of index) {
      const phrases = aliases.filter(alias => (' ' + q + ' ').includes(' ' + alias + ' '));
      const longest = Math.max(0, ...phrases.map(alias => alias.split(' ').length));
      let score = longest * 10;
      let hits = 0;
      for (const word of words) {
        const root = stem(word);
        const match = candidate => candidate === word ||
          (root.length >= 3 && (stem(candidate) === root || candidate.startsWith(word)));
        if (primary.some(match)) score += 5;
        else if (body.some(match)) score += 2;
        else continue;
        hits++;
      }
      if (score && (longest || hits >= Math.ceil(words.length * .6))) results.push({chapter,score});
    }
    const best = Math.max(0, ...results.map(row => row.score));
    return results.filter(row => row.score >= best * .5).sort((a,b) => b.score - a.score).map(row => row.chapter);
  }

  for (const [label, first, last] of [['Беременность',1,3],['До года',4,15],['После года',16,21]]) {
    const group = document.createElement('optgroup');
    group.label = label;
    for (const c of chapters.slice(first-1,last)) group.append(new Option(c.n + '. ' + c.title, c.n));
    picker.append(group);
  }

  // These short, self-contained files are excerpts of the public prologue only.
  // Keep the full prologue's reading and playback positions independent.
  const scene = find('#scene-audio');
  const players = document.querySelectorAll('.reader audio, .reader video');
  let active;
  const clock = seconds => '0:' + String(seconds).padStart(2, '0');
  function paintScene() {
    if (!active) return;
    const {button, seconds} = active;
    const paused = scene.paused;
    const elapsed = scene.ended ? 0 : scene.currentTime;
    const progress = elapsed / (scene.duration || seconds);
    button.querySelector('use').setAttribute('href', paused ? '#play' : '#pause');
    const label = paused ? (elapsed ? 'Продолжить сцену из пролога' : 'Послушать сцену из пролога') : 'Пауза';
    button.setAttribute('aria-label', label + ', ' + seconds + ' с');
    button.style.setProperty('--playing', Math.min(1, progress) * 100 + '%');
    button.querySelector('.scene-time').textContent = clock(Math.max(0, seconds - Math.floor(elapsed)));
  }
  function releaseScene() {
    if (!active) return;
    scene.pause();
    scene.removeAttribute('src');
    scene.load();
    paintScene();
    active = null;
  }
  for (const player of players) player.addEventListener('play', releaseScene);
  for (const event of ['play','pause','timeupdate','ended']) scene.addEventListener(event, paintScene);
  function addScene(page, chapter) {
    const button = find('#scene-control').content.firstElementChild.cloneNode(true);
    const {seconds,wave} = chapter.scene;
    const bars = [...wave].map((c,i) => {
      const height = parseInt(c,16);
      return 'M' + (i*4+2) + ' ' + (16-height) + 'v' + (height*2);
    }).join('');
    for (const path of button.querySelectorAll('path')) path.setAttribute('d',bars);
    button.querySelector('.scene-time').textContent = clock(seconds);
    button.setAttribute('aria-label','Послушать сцену из пролога, ' + seconds + ' с');
    button.addEventListener('click', async () => {
      if (!scene.paused) { scene.pause(); return; }
      button.querySelector('span').textContent = 'Сцена из пролога';
      for (const player of players) player.pause();
      if (!active || scene.error) {
        active = {button,seconds};
        scene.src = 'media/prolog-scene-' + chapter.n + '.mp3';
      }
      try { await scene.play(); }
      catch (error) {
        if (error.name === 'AbortError' || active?.button !== button) return;
        paintScene();
        button.querySelector('span').textContent = 'Повторить загрузку';
        button.setAttribute('aria-label','Не удалось загрузить сцену. Повторить загрузку');
      }
    });
    page.querySelector('.synopsis').after(button);
  }

  // Stack the leaves in one grid cell. Its tallest leaf keeps the arrows still while browsing.
  const pages = chapters.map(chapter => {
    const page = leaf.cloneNode(true);
    page.querySelector('.leaf-number').textContent = 'Глава ' + chapter.n;
    page.querySelector('h3').textContent = chapter.title;
    page.querySelector('.synopsis').textContent = chapter.synopsis;
    page.querySelector('.memo-topic').textContent = chapter.memo;
    page.querySelector('.minutes').textContent = chapter.minutes + ' мин';
    page.querySelector('.practice-topic').textContent = chapter.practice;
    if (chapter.scene) addScene(page, chapter);
    page.setAttribute('aria-hidden', 'true');
    return page;
  });
  leaf.replaceWith(...pages);
  let visiblePage;

  function display() {
    const chapter = matches[position];
    clear.hidden = !input.value;
    const page = chapter && pages[chapter.n - 1];
    if (visiblePage !== page) {
      releaseScene();
      visiblePage?.setAttribute('aria-hidden', 'true');
      page?.setAttribute('aria-hidden', 'false');
      visiblePage = page;
    }
    find('.no-match').hidden = !!chapter;
    find('.turns').hidden = matches.length < 2;
    picker.value = '';
    if (!chapter) {
      status.textContent = 'Не нашли такую тему. Попробуйте другое слово или выберите главу.';
      return;
    }
    const count = (position + 1) + ' из ' + matches.length;
    find('.leaf-count').textContent = count;
    status.textContent = count + '. Глава ' + chapter.n + '. ' + chapter.title;
  }

  const screen = find('#search-screen');
  const stack = find('.chapter-stack');
  const browse = find('#show-chapters');
  function showChapters(show) {
    stack.hidden = !show;
    screen.hidden = show;
    browse.textContent = show ? 'Вернуться к скриншоту' : 'Листать главы';
    if (!show) releaseScene();
  }
  function update(value) {
    showChapters(true);
    if (input.value !== value) input.value = value;
    matches = search(value);
    position = matches === chapters ? example - 1 : 0;
    display();
  }
  function turn(direction) {
    position = (position + direction + matches.length) % matches.length;
    display();
  }
  input.addEventListener('input', () => update(input.value));
  input.addEventListener('keydown', event => {
    if (event.key === 'Enter' && !event.isComposing) {
      showChapters(true);
      input.blur();
      find('#chapter-result').scrollIntoView({block:'nearest'});
    }
  });
  clear.addEventListener('click', () => { update(''); input.focus({preventScroll:true}); });
  for (const button of document.querySelectorAll('.examples button')) {
    button.addEventListener('click', () => update(button.textContent));
  }
  prev.addEventListener('click', () => turn(-1));
  next.addEventListener('click', () => turn(1));
  function chooseChapter(number) {
    showChapters(true);
    input.value = '';
    matches = chapters;
    position = number - 1;
    display();
  }
  picker.addEventListener('change', () => {
    if (picker.value) chooseChapter(Number(picker.value));
  });
  find('.reset-chapters').addEventListener('click', () => {
    chooseChapter(1);
    picker.focus({preventScroll:true});
  });
  find('#find-thought').addEventListener('click', () => {
    const current = find('.notification.running li.lit');
    if (current) update(current.textContent.replace(/[«»]/g,''));
  });
  find('.lookup').hidden = false;
  find('.leaf-nav').hidden = false;
  update(input.value);
  showChapters(!!input.value);
  browse.addEventListener('click', () => {
    if (stack.hidden) update('');
    else {
      input.value = '';
      clear.hidden = true;
      status.textContent = '';
      showChapters(false);
    }
  });

  // Original conversation starters for the landing page. Only the displayed question is copied.
  const prompt = find('.prompt');
  const copyStatus = find('.copy-status');
  const questions = [
    prompt.textContent,
    'Какую нашу старую привычку тебе хочется вернуть хотя бы на один вечер?',
    'В какой момент на этой неделе тебе особенно не хватало меня рядом?',
    'Если бы мы познакомились сегодня, что мне стоило бы узнать о тебе первым делом?',
    'Над чем мы в последний раз смеялись так, что не могли остановиться?',
    'Какой маленький знак внимания от меня ты до сих пор помнишь?'
  ];
  let question = 0;
  find('#another-prompt').addEventListener('click', () => {
    question = (question + 1) % questions.length;
    prompt.textContent = questions[question];
    copyStatus.textContent = '';
  });
  find('#copy-prompt').addEventListener('click', async () => {
    const text = prompt.textContent;
    try {
      await navigator.clipboard.writeText(text.replace(/\u00a0/g, ' '));
      if (prompt.textContent === text) copyStatus.textContent = 'Вопрос скопирован';
    } catch {
      if (prompt.textContent !== text) return;
      const selection = window.getSelection();
      selection.selectAllChildren(prompt);
      copyStatus.textContent = 'Вопрос выделен. Выберите «Копировать».';
    }
  });
  find('.date-actions').hidden = false;
})();

// Keep the native horizontal scroll and the button selection in sync.
for (const deck of document.querySelectorAll('[data-deck]')) {
  const rail = deck.querySelector('.screen-rail');
  const bar = deck.querySelector('.screen-tabs');
  const buttons = [...bar.children];
  const slides = [...rail.children];
  bar.hidden = false;
  function sync() {
    const distance = rail.scrollWidth - rail.clientWidth;
    const index = distance ? Math.round(rail.scrollLeft * (slides.length - 1) / distance) : 0;
    buttons.forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === index));
      slides[i].inert = distance > 1 && i !== index;
    });
  }
  buttons.forEach((button, i) => button.addEventListener('click', () => {
    rail.scrollTo({left:i * (rail.scrollWidth - rail.clientWidth) / (slides.length - 1)});
  }));
  rail.addEventListener('scroll', sync, {passive:true});
  new ResizeObserver(sync).observe(rail);
  sync();
}

// The links also open the individual screenshots without JavaScript.
(() => {
  const dialog = document.querySelector('#screens-view');
  if (!dialog.showModal) return;
  const links = [...document.querySelectorAll('a[data-screen]')];
  const label = dialog.querySelector('#screen-name');
  const picture = dialog.querySelector('img');
  let current = 0;
  function select(index) {
    current = (index + links.length) % links.length;
    const link = links[current];
    picture.src = link.href;
    picture.alt = link.querySelector('img').alt;
    label.textContent = link.dataset.screen;
  }
  links.forEach((link, index) => {
    link.setAttribute('aria-haspopup','dialog');
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
      event.preventDefault();
      select(index);
      dialog.showModal();
    });
  });
  dialog.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (button?.dataset.step) select(current + Number(button.dataset.step));
    else if (button || event.target === dialog) dialog.close();
  });
  dialog.addEventListener('keydown', event => {
    if (event.key === 'ArrowLeft') select(current - 1);
    if (event.key === 'ArrowRight') select(current + 1);
  });
  let start;
  picture.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  picture.addEventListener('touchend', event => {
    if (!start) return;
    const end = event.changedTouches[0];
    const dx = end.clientX - start.clientX;
    if (Math.abs(dx) > Math.max(50, Math.abs(end.clientY - start.clientY))) select(current + (dx < 0 ? 1 : -1));
    start = null;
  }, {passive:true});
})();
