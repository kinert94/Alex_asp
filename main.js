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
const submit = form.querySelector('button');
const error = form.querySelector('[role=alert]');
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  error.hidden = true;
  submit.disabled = true;
  submit.textContent = 'Отправляю…';
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  try {
    const response = await fetch(form.action, {
      method: 'POST',
      headers: {Accept: 'application/json'},
      body: new FormData(form),
      signal: controller.signal
    });
    if (!response.ok) throw new Error('Formspree');
    form.reset();
    location.assign('thank-you.html');
  } catch {
    error.hidden = false;
  } finally {
    clearTimeout(timeout);
    submit.disabled = false;
    submit.textContent = 'Отправить заявку';
  }
});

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
