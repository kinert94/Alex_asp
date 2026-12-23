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
const returnKey = 'dunaeva.formspree.submittedAt';

// A normal navigation from Formspree is distinct from Back or a page reload.
function handleFormReturn() {
  let submittedAt;
  try {
    submittedAt = Number(sessionStorage.getItem(returnKey));
    sessionStorage.removeItem(returnKey);
  } catch {
    // Storage can be disabled. Never block the native form submission.
    return;
  }
  const elapsed = Date.now() - submittedAt;
  const navigation = performance.getEntriesByType('navigation')[0];
  if (!submittedAt || elapsed < 0 || elapsed > 10 * 60 * 1000 ||
      navigation?.type !== 'navigate' || !document.referrer) return;
  const source = new URL(document.referrer);
  if (source.origin === new URL(form.action).origin &&
      (source.pathname === '/' || source.pathname.startsWith('/thanks'))) {
    location.replace('thank-you.html');
  }
}
handleFormReturn();

let unlockTimer;
function unlockSubmit() {
  clearTimeout(unlockTimer);
  submit.disabled = false;
  submit.textContent = 'Отправить заявку';
}

form.addEventListener('submit', event => {
  if (submit.disabled) {
    event.preventDefault();
    return;
  }
  try {
    sessionStorage.setItem(returnKey, String(Date.now()));
  } catch {
    // Direct POST still works without session storage.
  }
  // Give Formspree the GitHub Pages project path for its return link.
  // Never send a URL containing query parameters.
  if (!location.search && location.protocol === 'https:') {
    const policy = document.createElement('meta');
    policy.name = 'referrer';
    policy.content = 'no-referrer-when-downgrade';
    document.head.append(policy);
  }
  submit.disabled = true;
  submit.textContent = 'Отправляю…';
  unlockTimer = setTimeout(unlockSubmit, 20000);
});

window.addEventListener('pageshow', event => {
  if (event.persisted) {
    unlockSubmit();
    try { sessionStorage.removeItem(returnKey); } catch {}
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
