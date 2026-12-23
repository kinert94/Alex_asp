const menu = document.querySelector('.menu');
const nav = document.querySelector('#nav');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setMenu(false);
    menu.focus();
  }
});

const form = document.querySelector('form');
const taskType = form.querySelector('#task-type');
const otherDetails = form.querySelector('textarea[name="task"]');
const other = taskType.lastElementChild;
for (const item of document.querySelectorAll('.prices article')) {
  const title = item.querySelector('h3');
  const service = title.dataset.value || title.textContent.trim();
  const label = item.querySelector('.service-name').textContent.trim();
  taskType.add(new Option(item.dataset.request || label, service), other);
}

// Keep the native picker, but let long service names wrap in the closed field.
function showTaskType() {
  const selected = taskType.selectedOptions[0];
  taskType.nextElementSibling.textContent = selected.text;
  otherDetails.disabled = selected !== other;
  otherDetails.closest('label').hidden = otherDetails.disabled;
}
taskType.disabled = false;
taskType.closest('label').hidden = false;
showTaskType();
taskType.addEventListener('change', showTaskType);
window.addEventListener('pageshow', showTaskType);
form.addEventListener('reset', () => queueMicrotask(showTaskType));

const submit = form.querySelector('button[type=submit]');
const statusLine = form.querySelector('[role=status]');
const dialog = document.querySelector('.submission');
const frameBox = dialog.querySelector('.submission-body');
const hint = dialog.querySelector('[role=status]');
const confirmed = dialog.querySelector('a');
const relay = new URL('form-return.html', location.href);
let slowTimer;
let posted = false;

function finishSubmission() {
  form.reset();
  posted = false;
  dialog.close();
  location.assign(confirmed.href);
}

function resetSubmission() {
  clearTimeout(slowTimer);
  frameBox.replaceChildren();
  submit.disabled = false;
  if (posted) {
    statusLine.textContent = 'Окно закрыто. Если вы не видели подтверждения, уточните получение заявки в Telegram.';
    statusLine.hidden = false;
  }
  posted = false;
}

dialog.querySelector('button').addEventListener('click', () => dialog.close());
dialog.addEventListener('close', resetSubmission);
confirmed.addEventListener('click', event => {
  event.preventDefault();
  finishSubmission();
});

form.addEventListener('submit', event => {
  event.preventDefault();
  if (submit.disabled || dialog.open) return;
  submit.disabled = true;
  statusLine.hidden = true;
  confirmed.hidden = true;
  hint.textContent = 'Загружаем форму…';
  const frame = document.createElement('iframe');
  frame.title = 'Проверка и подтверждение Formspree';
  const data = new FormData(form);
  frame.addEventListener('load', () => {
    if (!dialog.open || !frame.isConnected) return;
    const doc = frame.contentDocument;
    if (!doc) {
      // Cross-origin: the frame could contain a challenge, an error or a receipt.
      clearTimeout(slowTimer);
      hint.textContent = 'Пройдите проверку, если она появится. После успешной отправки нажмите «Вернуться на сайт».';
      confirmed.hidden = false;
      return;
    }
    if (doc.URL !== relay.href) return;
    if (posted) {
      const source = doc.referrer && new URL(doc.referrer);
      if (source && source.origin === new URL(form.action).origin &&
          /^\/thanks(?:\/|$)/.test(source.pathname)) {
        finishSubmission();
      } else {
        hint.textContent = 'Если Formspree показал «Спасибо!», подтвердите это ниже.';
        confirmed.hidden = false;
      }
      return;
    }
    // Send from a dedicated return URL. No contact details are put in the URL.
    const outgoing = doc.querySelector('form');
    outgoing.action = form.action;
    for (const [name, value] of data) {
      const input = doc.createElement('input');
      input.type = 'hidden';
      input.name = name;
      input.value = value;
      outgoing.append(input);
    }
    posted = true;
    outgoing.submit();
  });
  slowTimer = setTimeout(() => {
    hint.textContent = 'Ответ задерживается. Можно закрыть окно и связаться напрямую по контактам под формой.';
  }, 12000);
  dialog.showModal();
  frame.src = relay.href;
  frameBox.append(frame);
});
submit.disabled = false;
window.addEventListener('pagehide', () => {
  if (dialog.open) dialog.close();
  resetSubmission();
});

const backTop = document.querySelector('.back-top');
new IntersectionObserver(([hero]) => {
  backTop.hidden = hero.isIntersecting;
}).observe(document.querySelector('.hero'));

// Avoid recording local previews or the contents of the contact form.
if (location.protocol === 'https:' && !['localhost', '127.0.0.1'].includes(location.hostname)) {
  window.ym = window.ym || function () { (ym.a = ym.a || []).push(arguments); };
  ym.l = Date.now();
  const tag = document.createElement('script');
  tag.src = 'https://mc.yandex.ru/metrika/tag.js';
  tag.async = true;
  document.head.append(tag);
  ym(115163811, 'init', {clickmap:true, trackLinks:true, accurateTrackBounce:true, webvisor:false});
}
