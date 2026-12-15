const views = document.querySelectorAll('.spa-view');
const navLinks = document.querySelectorAll('[data-route]');

function navigateTo(route) {
  const targetRoute = route || 'register';
  views.forEach((view) => {
    view.classList.toggle('d-none', view.dataset.view !== targetRoute);
  });
  navLinks.forEach((link) => {
    link.classList.toggle('active', link.dataset.route === targetRoute);
  });
  window.location.hash = `#/${targetRoute}`;
}

navLinks.forEach((link) => {
  link.addEventListener('click', (e) => {
    e.preventDefault();
    navigateTo(link.dataset.route);
  });
});

window.addEventListener('hashchange', () => {
  const route = window.location.hash.replace(/^#\/?/, '') || 'register';
  navigateTo(route);
});

const passwordInput = document.getElementById('password');
const confirmInput = document.getElementById('confirmPassword');
const strengthBar = document.getElementById('strengthBar');
const strengthText = document.getElementById('strengthText');
const matchHint = document.getElementById('matchHint');

function evaluatePassword(pw) {
  let score = 0;
  if (pw.length >= 8) score++;
  if (/[A-Z]/.test(pw)) score++;
  if (/[a-z]/.test(pw) && /\d/.test(pw)) score++;
  if (/[@$!%*?&]/.test(pw)) score++;
  return score;
}

passwordInput.addEventListener('input', () => {
  const score = evaluatePassword(passwordInput.value);
  const levels = [
    { width: '0%', cls: 'bg-secondary', label: 'Enter a password' },
    { width: '25%', cls: 'bg-danger', label: 'Weak' },
    { width: '50%', cls: 'bg-warning', label: 'Fair' },
    { width: '75%', cls: 'bg-info', label: 'Good' },
    { width: '100%', cls: 'bg-success', label: 'Strong' }
  ];
  const current = levels[score];
  strengthBar.style.width = current.width;
  strengthBar.className = `progress-bar ${current.cls}`;
  strengthText.textContent = `Strength: ${current.label}`;
});

function checkMatch() {
  if (!confirmInput.value) {
    matchHint.textContent = '';
    return;
  }
  if (passwordInput.value === confirmInput.value) {
    matchHint.textContent = 'Passwords match';
    matchHint.className = 'form-text text-success';
  } else {
    matchHint.textContent = 'Passwords do not match';
    matchHint.className = 'form-text text-danger';
  }
}

passwordInput.addEventListener('input', checkMatch);
confirmInput.addEventListener('input', checkMatch);

const form = document.getElementById('complexForm');
const alertBox = document.getElementById('formFeedback');
const usersList = document.getElementById('usersList');
const userCountBadge = document.getElementById('userCountBadge');

function renderUsers(users) {
  userCountBadge.textContent = users.length;
  if (!users.length) {
    usersList.innerHTML =
      '<p class="text-muted mb-0">No users registered yet. Submit the form to add one.</p>';
    return;
  }
  usersList.innerHTML = users
    .map(
      (u) => `
      <div class="border rounded p-3 mb-2 bg-white d-flex justify-content-between align-items-center">
        <div>
          <strong>${u.username}</strong>
          <div class="small text-muted">${u.email}</div>
        </div>
        <span class="badge text-bg-primary">${u.role}</span>
      </div>
    `
    )
    .join('');
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const payload = {
    username: document.getElementById('username').value,
    email: document.getElementById('email').value,
    password: passwordInput.value,
    confirmPassword: confirmInput.value,
    role: document.getElementById('role').value
  };

  const clientErrors = [];
  if (payload.username.trim().length < 3) {
    clientErrors.push('Username must be at least 3 characters.');
  }
  if (evaluatePassword(payload.password) < 4) {
    clientErrors.push(
      'Use at least 8 characters with uppercase, lowercase, a number, and a symbol (@$!%*?&).'
    );
  }
  if (payload.password !== payload.confirmPassword) {
    clientErrors.push('Password and confirmation must match.');
  }

  if (clientErrors.length > 0) {
    alertBox.innerHTML = `<div class="alert alert-danger"><ul class="mb-0">${clientErrors
      .map((err) => `<li>${err}</li>`)
      .join('')}</ul></div>`;
    return;
  }

  const res = await fetch('/api/register', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const data = await res.json();

  if (!res.ok) {
    alertBox.innerHTML = `<div class="alert alert-danger"><ul class="mb-0">${data.errors
      .map((err) => `<li>${err}</li>`)
      .join('')}</ul></div>`;
    return;
  }

  alertBox.innerHTML = `<div class="alert alert-success">Registered <strong>${data.user.username}</strong>! Switching to Users view...</div>`;
  form.reset();
  strengthBar.style.width = '0%';
  strengthText.textContent = 'Strength: Enter a password';
  matchHint.textContent = '';
  renderUsers(data.users);

  setTimeout(() => navigateTo('users'), 600);
});

const initialRoute = window.location.hash.replace(/^#\/?/, '') || 'register';
navigateTo(initialRoute);