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
const statusText = statusLine.querySelector('span');
const thanks = statusLine.querySelector('a');
const formId = new URL(form.action).pathname.split('/').pop();
const clientReady = import('./assets/formspree-core-4.0.0.js')
  .then(module => module.createClient())
  .catch(() => null);
let redirectTimer;

function showStatus(message, sent = false) {
  statusText.textContent = message;
  thanks.hidden = !sent;
  statusLine.hidden = !message;
}

function resetSubmit() {
  submit.disabled = false;
  submit.textContent = 'Отправить заявку';
}

// Never leave the page for a POST or repeat an unconfirmed submission automatically.
form.addEventListener('submit', async event => {
  event.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  submit.textContent = 'Отправляю…';
  showStatus('');
  const data = new FormData(form);
  let timer;
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error('Timeout')), 20000);
    });
    const client = await Promise.race([clientReady, timeout]);
    if (!client) {
      showStatus('Не удалось загрузить форму. Обновите страницу или напишите напрямую по контактам ниже.');
      resetSubmit();
      return;
    }
    const result = await Promise.race([client.submitForm(formId, data), timeout]);
    if (result.kind !== 'success') {
      if (result.getAllFieldErrors().length) {
        showStatus('Проверьте заполненные поля. Если ошибка повторится, напишите напрямую по контактам ниже.');
        resetSubmit();
        return;
      }
      throw new Error('Unconfirmed submission');
    }
  } catch {
    showStatus('Не удалось подтвердить отправку. Введённые данные сохранены в форме. Вы можете связаться со мной по контактам ниже.');
    resetSubmit();
    return;
  } finally {
    clearTimeout(timer);
  }
  form.reset();
  submit.textContent = 'Заявка отправлена';
  showStatus('Спасибо! Заявка отправлена.', true);
  redirectTimer = setTimeout(() => location.assign(thanks.href), 1000);
});
resetSubmit();
window.addEventListener('pagehide', () => clearTimeout(redirectTimer));
window.addEventListener('pageshow', event => {
  if (event.persisted) {
    resetSubmit();
    showStatus('');
  }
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
