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
const unconfirmed = form.querySelector('[role=status]');
const confirmation = document.querySelector('.confirmation');
let redirectTimer;

form.addEventListener('submit', async event => {
  if (submit.disabled) {
    event.preventDefault();
    return;
  }
  // Only retry by native POST on an explicit second submission.
  if (!unconfirmed.hidden || !window.fetch || !window.AbortController) return;
  event.preventDefault();
  submit.disabled = true;
  submit.textContent = 'Отправляю…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {Accept: 'application/json'},
      body: new URLSearchParams(new FormData(form)),
      signal: controller.signal
    });
    if (!response.ok || response.redirected) throw new Error('Unconfirmed submission');
    const result = await response.json();
    // Formspree also signals success with a next URL. Keep our own destination.
    const accepted = result.ok === true || typeof result.next === 'string';
    if (!accepted || result.ok === false || result.error || result.errors?.length) {
      throw new Error('Unconfirmed submission');
    }
  } catch {
    unconfirmed.hidden = false;
    submit.disabled = false;
    submit.textContent = 'Повторить через Formspree';
    return;
  } finally {
    clearTimeout(timeout);
  }

  form.reset();
  confirmation.hidden = false;
  confirmation.querySelector('a').focus({preventScroll:true});
  redirectTimer = setTimeout(() => location.assign('thank-you.html'), 1000);
});

window.addEventListener('pagehide', () => clearTimeout(redirectTimer));
window.addEventListener('pageshow', event => {
  if (!event.persisted) return;
  confirmation.hidden = true;
  unconfirmed.hidden = true;
  submit.disabled = false;
  submit.textContent = 'Отправить заявку';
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
