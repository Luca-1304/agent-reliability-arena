document.documentElement.classList.add('js');

const menuButton = document.querySelector('[data-menu]');
const navigation = document.querySelector('[data-nav]');

function setMenu(open) {
  if (!menuButton || !navigation) return;
  navigation.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
}

menuButton?.addEventListener('click', () => {
  setMenu(!navigation?.classList.contains('is-open'));
});

navigation?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenu(false));
});

addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenu(false);
});

const intakeForm = document.querySelector('[data-intake-form]');
const copyIntakeButton = document.querySelector('[data-copy-intake]');
const intakeStatus = document.querySelector('[data-intake-status]');
const intakeRecipient = 'lucapanay@stewardaxiom.com';
const intakeSubject = 'AI Agent Reliability Audit enquiry';
const maxMailtoLength = 1900;
const intakeQuestions = [
  ['purpose', 'Workflow purpose'],
  ['systems', 'Tools or systems changed'],
  ['done', 'What currently counts as done'],
  ['uncertainty', 'Known failure or uncertainty'],
  ['evidence', 'Representative or redacted evidence available'],
];

function intakeText() {
  if (!intakeForm) return '';
  const data = new FormData(intakeForm);
  return intakeQuestions
    .map(([name, label]) => `${label}:\n${String(data.get(name) || '').trim()}`)
    .join('\n\n');
}

function intakeIsValid() {
  if (!intakeForm) return false;
  const valid = intakeForm.reportValidity();
  if (!valid && intakeStatus) {
    intakeStatus.textContent = 'Complete all five fields and confirm the privacy boundary.';
  }
  return valid;
}

const intakeBox = document.querySelector('[data-intake-fallback]');
const intakePreview = document.querySelector('[data-intake-text]');
let intakeRevision = 0;

function resetPreview(message = '') {
  intakeRevision += 1;
  if (intakePreview) intakePreview.textContent = '';
  if (intakeBox) intakeBox.hidden = true;
  if (intakeStatus) intakeStatus.textContent = message;
  return intakeRevision;
}

function showLocalText(body, message) {
  if (intakeStatus) intakeStatus.textContent = message;
  if (!intakePreview || !intakeBox) return;
  intakePreview.textContent = body;
  intakeBox.hidden = false;
  intakePreview.focus();
}

intakeForm?.addEventListener('submit', (event) => {
  event.preventDefault();
  resetPreview();
  if (!intakeIsValid()) return;
  const body = intakeText();
  let href;
  try {
    href = `mailto:${intakeRecipient}?subject=${encodeURIComponent(intakeSubject)}&body=${encodeURIComponent(body)}`;
  } catch {
    showLocalText(body, 'Could not open an email draft. Select the text below.');
    return;
  }
  if (href.length > maxMailtoLength) {
    showLocalText(body, 'The email link is too long. Use “Copy enquiry” instead or select the text below.');
    return;
  }
  if (intakeStatus) {
    intakeStatus.textContent = 'Check your email app. If no draft appears, use Copy enquiry. Nothing has been sent by this page.';
  }
  try {
    window.location.href = href;
  } catch {
    showLocalText(body, 'No email app is available. Select the text below.');
  }
});

copyIntakeButton?.addEventListener('click', async () => {
  const attempt = resetPreview();
  if (!intakeIsValid()) return;
  const body = intakeText();
  try {
    await navigator.clipboard.writeText(intakeText());
    if (attempt === intakeRevision && intakeStatus) {
      intakeStatus.textContent = 'Enquiry copied. Review it before pasting or sending.';
    }
  } catch {
    if (attempt === intakeRevision) {
      showLocalText(body, 'Automatic copying is unavailable. Select the text below.');
    }
  }
});

if (intakeForm) {
  intakeForm.addEventListener('input', () => resetPreview());
  intakeForm.addEventListener('reset', () => resetPreview('Form cleared. Check your clipboard and email app separately.'));
  addEventListener('pagehide', () => {
    intakeForm.reset();
    resetPreview();
  });
  // Enable fields only once the local submit handler is installed.
  intakeForm.querySelectorAll('[data-local-only]').forEach((field) => {
    field.disabled = false;
  });
}
