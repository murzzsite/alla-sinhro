const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/A9RYYR3N4M';

// Add the label of the published link, never raw visitor parameters.
function withChecklistSource(lead) {
  if (typeof URLSearchParams !== 'function') return lead;
  const params = new URLSearchParams(location.search);
  const one = key => params.getAll(key).length === 1 ? params.get(key) : '';
  if (one('utm_campaign') !== 'start27') return lead;
  const labels = new Map([
    ["max_1/channel", "MAX · Будет лучше. Психология и саморазвитие"],
    ["max_2/channel", "MAX · ЦЕННАЯ ПРОСТО ТАК · Психология самоценности"],
    ["max_3/channel", "MAX · Смыслы жизни / Психология между строк"],
    ["max_4/channel", "MAX · Я ВЫБРАЛА СЕБЯ · Женский журнал"],
    ["max_5/channel", "MAX · Психология без сладкой глазури"],
    ["qr/offline", "QR-код"],
    ["vk/post", "ВКонтакте"],
    ["partner/referral", "Партнёр"],
    ["maps/profile", "Карты"],
    ["message/reply", "Личное сообщение"],
    ["checklist/referral", "Памятка без метки площадки"]
  ]);
  const channel = labels.get(one('utm_source') + '/' + one('utm_medium'));
  return channel ? { ...lead, 'Метка источника': channel } : lead;
}
const $ = id => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
let signalName = '', thought = '', topic = '';

/* круг сигналов: тексты из материалов Аллы */
const P = [
  ['☽','Луна','Мир ненадёжен, меня могут бросить','Чувство безопасности напряжено: живёшь в ожидании опасности.','Чтобы её успокоили и дали чувство безопасности.','Не перестать чувствовать, а научиться создавать безопасность внутри себя.'],
  ['♄','Сатурн','Я недостаточно хороша и не справлюсь','Долг и контроль давят: страх ошибки и осуждения.','Чтобы разрешили не быть идеальной.','Отличать реальную ответственность от иллюзорной.'],
  ['♂','Марс','Проглочу и промолчу','Гнев подавлен, уходит в тело и выходит напряжением и паникой.','Чтобы разрешили злиться.','Научиться выражать гнев безопасно.'],
  ['☿','Меркурий','Кручу в голове страшные сценарии','Навязчивые мысли: анализ без остановки и поиск опасности.','Чтобы разрешили не думать.','Отличать реальную опасность от надуманной.'],
  ['♀','Венера','Меня не полюбят и бросят','Тревога из-за отношений: кажется, что любовь надо заслужить.','Чтобы разрешили быть ценной без заслуг.','Чувствовать себя ценной без внешнего подтверждения.'],
  ['♆','Нептун','А вдруг случится что-то ужасное','Фантазии смешиваются с реальностью, страшно то, чего нет.','Чтобы разрешили видеть реальность.','Отличать реальность от своих фантазий.'],
  ['♇','Плутон','Потеряю контроль, и всё рухнет','Глубинный страх разрушения, предательства, исчезновения.','Чтобы доверились и прошли через перемены без страха.','Проходить через кризисы, зная, что после них есть возрождение.']
];
const N = P.length, STEP = 360 / N, wheel = $('wheel'), NS = 'http://www.w3.org/2000/svg';
let angle = 0, target = 0, current = -1, drag = null, moved = 0;
const nodes = P.map((p, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'node'; b.setAttribute('role', 'option');
  b.innerHTML = '<b>' + p[0] + '︎</b>' + p[1];
  b.addEventListener('click', () => { if (moved < 6) go(i); });
  $('nodes').appendChild(b); return b;
});
const line = (parent, x1, y1, x2, y2) => { const l = document.createElementNS(NS, 'line'); Object.entries({x1, y1, x2, y2}).forEach(([k, v]) => l.setAttribute(k, v)); parent.appendChild(l); return l; };
const pt = (deg, r) => [200 + r * Math.sin(deg * Math.PI / 180), 200 - r * Math.cos(deg * Math.PI / 180)];
for (let i = 0; i < 84; i++) { const [a, b] = pt(i * 360 / 84, 188), [c, d] = pt(i * 360 / 84, i % 12 ? 195 : 200); line($('ticks'), a, b, c, d); }
const chords = [];
for (let i = 0; i < N; i++) for (const s of [2, 3]) chords.push({i, j: (i + s) % N, el: line($('chords'), 0, 0, 0, 0)});

function show(i) {
  if (i === current) return; current = i;
  const p = P[i]; signalName = p[1] + ': «' + p[2] + '»';
  $('rQuote').textContent = '«' + p[2] + '»';
  $('rName').textContent = 'Об этом сигналит ' + p[1];
  $('rWhat').textContent = p[3]; $('rWant').textContent = p[4]; $('rTask').textContent = p[5];
  $('cGlyph').textContent = p[0] + '︎';
  nodes.forEach((n, k) => { n.classList.toggle('on', k === i); n.setAttribute('aria-selected', k === i); });
  const r = document.querySelector('.reading'); r.classList.remove('swap'); void r.offsetWidth; r.classList.add('swap');
}
function draw() {
  nodes.forEach((n, i) => { const [x, y] = pt(i * STEP + angle, 170); n.style.left = x / 4 + '%'; n.style.top = y / 4 + '%'; });
  chords.forEach(c => { const [a, b] = pt(c.i * STEP + angle, 135), [d, e] = pt(c.j * STEP + angle, 135);
    c.el.setAttribute('x1', a); c.el.setAttribute('y1', b); c.el.setAttribute('x2', d); c.el.setAttribute('y2', e);
    c.el.classList.toggle('hot', c.i === current || c.j === current); });
  $('ticks').setAttribute('transform', 'rotate(' + angle + ' 200 200)');
  show(((Math.round(-angle / STEP) % N) + N) % N);
}
let raf = 0;
function ease() {
  angle += (target - angle) * (calm ? 1 : .14);
  if (Math.abs(target - angle) < .1) { angle = target; draw(); raf = 0; return; }
  draw(); raf = requestAnimationFrame(ease);
}
function settle(t) { target = t; if (!raf) raf = requestAnimationFrame(ease); }
function go(i) { let t = -i * STEP; t += Math.round((angle - t) / 360) * 360; settle(t); }
const deg = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientX - r.left - r.width / 2, r.top + r.height / 2 - e.clientY) * 180 / Math.PI; };
wheel.addEventListener('pointerdown', e => { cancelAnimationFrame(raf); raf = 0; drag = {last: deg(e)}; moved = 0; });
addEventListener('pointermove', e => {
  if (!drag) return;
  let d = deg(e) - drag.last; if (d > 180) d -= 360; if (d < -180) d += 360;
  drag.last = deg(e); angle += d; moved += Math.abs(d); wheel.classList.add('drag'); draw();
});
const end = () => { if (!drag) return; drag = null; wheel.classList.remove('drag'); if (moved >= 6) settle(Math.round(angle / STEP) * STEP); };
addEventListener('pointerup', end); addEventListener('pointercancel', end);
wheel.addEventListener('keydown', e => {
  if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); settle(Math.round(target / STEP) * STEP + (e.key === 'ArrowRight' ? -STEP : STEP)); }
});
draw();

/* сигнал успокаивается по мере скролла */
const cv = $('wave'), cx = cv.getContext('2d'), sec = document.querySelector('.signal'), steps = [...document.querySelectorAll('.steps li')];
let prog = 0, t = 0, seen = false;
function size() { const d = Math.min(devicePixelRatio, 2); cv.width = cv.clientWidth * d; cv.height = cv.clientHeight * d; cx.setTransform(d, 0, 0, d, 0, 0); }
function wave() {
  const w = cv.clientWidth, h = cv.clientHeight, m = h / 2, k = 1 - prog;
  cx.clearRect(0, 0, w, h);
  cx.strokeStyle = '#DDD2CB'; cx.lineWidth = 1; cx.beginPath(); cx.moveTo(0, m); cx.lineTo(w, m); cx.stroke();
  cx.strokeStyle = '#8C1F32'; cx.lineWidth = 2.5; cx.lineJoin = 'round'; cx.beginPath();
  for (let x = 0; x <= w; x += 3) {
    const soft = Math.sin(x * .018 - t) * h * .16;
    const noise = (Math.sin(x * .09 - t * 3.1) + Math.sin(x * .233 + t * 4.7) * .7 + Math.sin(x * .41 - t * 6) * .4) * h * .19;
    const y = m + soft + noise * k * k;
    x ? cx.lineTo(x, y) : cx.moveTo(x, y);
  }
  cx.stroke();
}
function scrolled() {
  const r = sec.getBoundingClientRect();
  prog = calm ? 1 : Math.min(1, Math.max(0, -r.top / (r.height - innerHeight)));
  const s = Math.min(2, Math.floor(prog * 3));
  steps.forEach((li, i) => li.classList.toggle('on', i === s));
  if (calm) wave();
}
function loop() { if (seen && !calm) { t += .02 + (1 - prog) * .05; wave(); } requestAnimationFrame(loop); }
size(); scrolled(); wave(); loop();
addEventListener('scroll', scrolled, {passive: true});
addEventListener('resize', () => { size(); scrolled(); wave(); });
new IntersectionObserver(e => seen = e[0].isIntersecting).observe(sec);

/* мысли */
document.querySelectorAll('.thoughts button').forEach(b => {
  b.setAttribute('aria-pressed', 'false');
  b.addEventListener('click', () => {
    const on = b.getAttribute('aria-pressed') !== 'true';
    document.querySelectorAll('.thoughts button').forEach(x => x.setAttribute('aria-pressed', 'false'));
    b.setAttribute('aria-pressed', on); thought = on ? b.textContent : '';
  });
});

/* маршруты */
const R = [
  ['Застряла и не понимаю куда','Почему я снова не там?','Стартовая карта',['Три природных качества, на которые можно опереться','Скрытый ресурс, о котором вы забыли','Что возвращает вас в состояние «я справлюсь»','Самый частый сценарий избегания'],'Появляется точка опоры и понимание, чего хотите именно вы.'],
  ['Живу не свою жизнь','Хочу, но боюсь. Знаю, но не делаю','Собрать себя заново',['Какие части внутри спорят друг с другом','Откуда берётся страх','Ваш внутренний стержень','План действий и вектор на год'],'Не только понять себя, но и знать, что делать дальше.'],
  ['Отношения','Кто рядом с тобой?','Карта отношений',['Ваш повторяющийся сценарий в любви, дружбе и семье','Почему рядом оказываются именно эти люди','Совместимость и дисбаланс в паре','Какой партнёр вам подходит'],'Для тех, кто устал от одиночества, переживает разрыв или хочет исправить отношения.'],
  ['Деньги и дело','Могу больше, но не получается','Финансовая архитектура',['Таланты, которые можно превратить в доход','Подходящий вам способ зарабатывать','Профессиональный образ','План действий'],'Для смены профессии, роста дела и тех, кто устал от чужих шаблонов.'],
  ['Всё сразу','Готова менять системно','Полная перезагрузка',['Разбор себя и вектор на год','Карта отношений','Финансовая архитектура','«Книга твоей жизни»: все выводы в одном PDF'],'Комплексная работа над всеми сферами.']
];
function route(i) {
  const r = R[i]; topic = r[2];
  $('qq').textContent = r[1]; $('qt').textContent = r[2]; $('qr').textContent = r[4];
  $('ql').innerHTML = r[3].map(x => '<li>' + x + '</li>').join('');
  [...$('tabs').children].forEach((b, k) => b.setAttribute('aria-selected', k === i));
}
R.forEach((r, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('role', 'tab'); b.textContent = r[0]; b.addEventListener('click', () => route(i)); $('tabs').appendChild(b); });
route(0); topic = '';
$('tabs').addEventListener('click', () => topic = $('qt').textContent);

/* заявка: добавляем только то, что человек выбрал сам */
let pickedSignal = '', pickedRoute = '';
$('rBtn').addEventListener('click', () => pickedSignal = signalName);
$('qb').addEventListener('click', () => pickedRoute = $('qt').textContent);
const form = $('lead'), note = $('note');
let sendingLead = false;
async function submitLead(options) {
  const request = new AbortController();
  const deadline = setTimeout(() => request.abort(), 15000);
  sendingLead = true;
  try {
    const response = await fetch(LEAD_ENDPOINT, { ...options, signal: request.signal });
    if (!response.ok) throw new Error('HTTP ' + response.status);
    const receipt = await response.json();
    if (!receipt || receipt.ok !== true) throw new Error('No delivery confirmation');
  } finally {
    clearTimeout(deadline);
    sendingLead = false;
  }
}

form.addEventListener('submit', async e => {
  e.preventDefault();
  if (sendingLead) return;
  {
    const fields = e.currentTarget.elements;
    if (fields._gotcha.value || e.currentTarget.querySelector('button[type="submit"]').disabled) return;
    const feedback = document.getElementById('note');
    const contactField = fields.phone;
    const value = contactField.value.trim();
    const digits = value.replace(/\D/g, '');
    const phone = /^\+?[\d\s().–—-]+$/.test(value) && digits.length >= 8 && digits.length <= 15
      && (!/^\+7/.test(value) || digits.length === 11);
    const handle = /[\p{L}]/u.test(value) && value.length >= 3 && !/^(?:https?:\/\/)?t\.me\/?$/i.test(value);
    if (!fields.name.value.trim()) {
      feedback.textContent = 'Укажите, как к вам обращаться.';
      fields.name.focus();
      return;
    }
    if (!phone && !handle) {
      feedback.textContent = 'Укажите полный номер телефона или ник в Telegram.';
      contactField.focus();
      return;
    }
  }
  const btn = form.querySelector('button[type=submit]'), v = n => form.elements[n].value.trim();
  if (!v('name') || !v('phone')) { note.textContent = 'Укажите имя и контакт'; return; }
  if (!form.elements.consent.checked) { note.textContent = 'Нужно согласие на обработку данных'; return; }
  const extra = [pickedSignal && 'Сигнал: ' + pickedSignal, thought && 'Мысль: ' + thought, (pickedRoute || topic) && 'Тема: ' + (pickedRoute || topic)].filter(Boolean);
  const payload = {name: v('name'), phone: v('phone'), message: [v('message'), ...extra].filter(Boolean).join('\n'), _gotcha: v('_gotcha')};
  btn.disabled = true; btn.textContent = 'Отправляем…'; note.textContent = '';
  try {
    await submitLead({method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(withChecklistSource(payload))});
    note.textContent = 'Спасибо! Алла Алексеевна свяжется с вами.'; form.reset();
  } catch (err) {
    console.error(err); note.textContent = 'Не удалось подтвердить отправку. Данные остались в форме. Напишите в Telegram: @Alla_Astro';
  } finally { btn.disabled = false; btn.textContent = 'Отправить заявку'; }
});
document.querySelectorAll('[data-service]').forEach(a => a.addEventListener('click', () => pickedRoute = a.dataset.service));
