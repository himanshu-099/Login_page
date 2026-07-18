/* =========================================================
   ELEMENT REFERENCES
   ========================================================= */
const form = document.getElementById('loginForm');
const usernameInput = document.getElementById('username');
const passwordInput = document.getElementById('password');
const usernameError = document.getElementById('usernameError');
const passwordError = document.getElementById('passwordError');
const usernameStatus = document.getElementById('usernameStatus');
const statusMsg = document.getElementById('statusMsg');
const togglePass = document.getElementById('togglePass');
const submitBtn = form.querySelector('.submit-btn');
const strengthMeter = document.getElementById('strengthMeter');
const strengthLabel = document.getElementById('strengthLabel');
const customCheckbox = document.getElementById('customCheckbox');
const rememberInput = document.getElementById('remember');
const themeToggle = document.getElementById('themeToggle');
const toast = document.getElementById('toast');

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* =========================================================
   NOTE ON DATA HANDLING
   This is a portfolio/demo login screen. No credentials are
   ever sent to a server, third-party API, or email address.
   "Signing in" is simulated entirely in the browser so anyone
   trying the demo (recruiters included) can safely type a
   real-looking password without it going anywhere.
   Only the *username* is optionally remembered locally via
   localStorage — never the password.
   ========================================================= */

/* =========================================================
   PREMIUM PAGE LOADER
   Purely cosmetic: the CSS animation fades and hides the
   loader on its own, this just removes it from the a11y
   tree/tab order once it's done so it can't trap focus.
   ========================================================= */
(function initPageLoader() {
  const loader = document.getElementById('pageLoader');
  if (!loader) return;
  const remove = () => loader.remove();
  if (reducedMotion) {
    remove();
    return;
  }
  loader.addEventListener('animationend', remove, { once: true });
  // Safety net in case the animationend event doesn't fire for any reason
  setTimeout(remove, 2000);
})();

/* =========================================================
   THEME TOGGLE (persisted in localStorage)
   ========================================================= */
function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  themeToggle.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
}

(function initTheme() {
  const saved = localStorage.getItem('theme');
  const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  applyTheme(saved || (prefersDark ? 'dark' : 'light'));
})();

themeToggle.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  applyTheme(next);
  localStorage.setItem('theme', next);
});

/* =========================================================
   VALIDATION HELPERS
   ========================================================= */
function setError(input, errorEl, message, statusEl) {
  if (message) {
    input.classList.add('invalid');
    input.classList.remove('valid');
    input.setAttribute('aria-invalid', 'true');
    errorEl.textContent = message;
    if (statusEl) { statusEl.className = 'field-status show bad'; }
  } else {
    input.classList.remove('invalid');
    errorEl.textContent = '';
    input.setAttribute('aria-invalid', 'false');
    if (statusEl) { statusEl.className = 'field-status'; }
  }
}

function markValid(input, statusEl) {
  input.classList.add('valid');
  input.classList.remove('invalid');
  input.setAttribute('aria-invalid', 'false');
  if (statusEl) { statusEl.className = 'field-status show ok'; }
}

function isValidEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
}

usernameInput.addEventListener('input', () => {
  const val = usernameInput.value.trim();
  if (!val) {
    setError(usernameInput, usernameError, '', usernameStatus);
    return;
  }
  if (!isValidEmail(val)) {
    setError(usernameInput, usernameError, 'Enter a valid email address', usernameStatus);
  } else {
    setError(usernameInput, usernameError, '', usernameStatus);
    markValid(usernameInput, usernameStatus);
  }
});

/* =========================================================
   PASSWORD STRENGTH
   ========================================================= */
function getStrength(value) {
  if (!value) return { level: 0, label: '' };
  let score = 0;
  if (value.length >= 6) score++;
  if (value.length >= 10) score++;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score++;
  if (/\d/.test(value)) score++;
  if (/[^A-Za-z0-9]/.test(value)) score++;

  if (score <= 1) return { level: 1, label: 'Weak', cls: 'weak' };
  if (score <= 3) return { level: 2, label: 'Medium', cls: 'medium' };
  return { level: 3, label: 'Strong', cls: 'strong' };
}

passwordInput.addEventListener('input', () => {
  const val = passwordInput.value;

  if (val && val.length < 6) {
    setError(passwordInput, passwordError, 'Password must be at least 6 characters');
  } else {
    setError(passwordInput, passwordError, '');
  }

  const { label, cls } = getStrength(val);
  strengthMeter.className = 'strength-meter' + (cls ? ' ' + cls : '');
  strengthLabel.textContent = label;
  strengthLabel.className = 'strength-label' + (cls ? ' ' + cls : '');
});

/* =========================================================
   SHOW / HIDE PASSWORD
   ========================================================= */
togglePass.addEventListener('click', () => {
  const isHidden = passwordInput.type === 'password';
  passwordInput.type = isHidden ? 'text' : 'password';
  togglePass.textContent = isHidden ? 'HIDE' : 'SHOW';
  togglePass.setAttribute('aria-pressed', isHidden ? 'true' : 'false');
  togglePass.setAttribute('aria-label', isHidden ? 'Hide password' : 'Show password');
});

/* =========================================================
   CUSTOM ANIMATED CHECKBOX (Remember me)
   ========================================================= */
function setChecked(state) {
  rememberInput.checked = state;
  customCheckbox.classList.toggle('checked', state);
  customCheckbox.setAttribute('aria-checked', state ? 'true' : 'false');
}

customCheckbox.addEventListener('click', () => setChecked(!rememberInput.checked));
customCheckbox.addEventListener('keydown', (e) => {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    setChecked(!rememberInput.checked);
  }
});

// Restore remembered username only (never the password)
(function restoreRemembered() {
  const savedUser = localStorage.getItem('rememberedUsername');
  if (savedUser) {
    usernameInput.value = savedUser;
    setChecked(true);
  }
})();

/* =========================================================
   RIPPLE EFFECT (buttons)
   ========================================================= */
function addRipple(e) {
  const btn = e.currentTarget;
  const rect = btn.getBoundingClientRect();
  const ripple = document.createElement('span');
  const size = Math.max(rect.width, rect.height);
  ripple.className = 'ripple';
  ripple.style.width = ripple.style.height = size + 'px';
  ripple.style.left = (e.clientX - rect.left - size / 2) + 'px';
  ripple.style.top = (e.clientY - rect.top - size / 2) + 'px';
  btn.appendChild(ripple);
  setTimeout(() => ripple.remove(), 600);
}
document.querySelectorAll('.submit-btn, .social-link').forEach(btn => {
  btn.style.position = btn.style.position || 'relative';
  btn.style.overflow = 'hidden';
  btn.addEventListener('click', addRipple);
});

/* =========================================================
   TOAST
   ========================================================= */
let toastTimer;
function showToast(message) {
  clearTimeout(toastTimer);
  toast.querySelector('.toast-text').textContent = message;
  toast.classList.add('show');
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3200);
}

/* =========================================================
   SOCIAL BUTTONS
   ========================================================= */
document.querySelectorAll('.social-link').forEach(btn => {
  btn.addEventListener('click', () => {
    const url = btn.dataset.url;
    if (url) {
      window.open(url, '_blank');
    }
  });
});

/* =========================================================
   AMBIENT PARTICLE FIELD (canvas)
   Lightweight drifting dots behind the card. Pauses on
   reduced-motion and when the tab is hidden to save cycles.
   ========================================================= */
(function initParticleField() {
  const canvas = document.getElementById('particleField');
  if (!canvas || reducedMotion) return;
  const ctx = canvas.getContext('2d');
  let particles = [];
  let width, height, dpr;
  let running = true;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    seedParticles();
  }

  function seedParticles() {
    const count = Math.min(50, Math.floor((width * height) / 26000));
    particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      r: Math.random() * 1.6 + 0.6,
      vx: (Math.random() - 0.5) * 0.12,
      vy: (Math.random() - 0.5) * 0.12,
      a: Math.random() * 0.4 + 0.15
    }));
  }

  function isDark() {
    return document.documentElement.getAttribute('data-theme') === 'dark';
  }

  function draw() {
    if (!running) return;
    ctx.clearRect(0, 0, width, height);
    const color = isDark() ? '124,150,255' : '90,110,190';
    particles.forEach(p => {
      p.x += p.vx;
      p.y += p.vy;
      if (p.x < 0) p.x = width; else if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height; else if (p.y > height) p.y = 0;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${color}, ${p.a})`;
      ctx.fill();
    });
    requestAnimationFrame(draw);
  }

  document.addEventListener('visibilitychange', () => {
    running = !document.hidden;
    if (running) requestAnimationFrame(draw);
  });

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(draw);
})();

/* =========================================================
   ANIMATED STATISTIC COUNTERS
   Counts each stat up from 0 to its data-target once the
   stats row scrolls/appears into view (also fires immediately
   since the row is visible on load for most viewports).
   ========================================================= */
(function initStatCounters() {
  const statEls = document.querySelectorAll('.stat-num');
  if (!statEls.length) return;

  function animateCount(el) {
    const target = parseInt(el.dataset.target, 10) || 0;
    const suffix = el.dataset.suffix || '';
    if (reducedMotion) {
      el.textContent = target + suffix;
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      el.textContent = Math.floor(eased * target) + suffix;
      if (progress < 1) requestAnimationFrame(tick);
      else el.textContent = target + suffix;
    }
    requestAnimationFrame(tick);
  }

  const statsRow = document.getElementById('statsRow');
  if ('IntersectionObserver' in window && statsRow) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          statEls.forEach(animateCount);
          observer.disconnect();
        }
      });
    }, { threshold: 0.3 });
    observer.observe(statsRow);
  } else {
    statEls.forEach(animateCount);
  }
})();

/* =========================================================
   CONFETTI BURST
   Small canvas-based celebration fired once, right after a
   successful sign-in. Cleans itself up after finishing.
   ========================================================= */
function fireConfetti() {
  if (reducedMotion) return;
  const canvas = document.getElementById('confettiCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = window.innerWidth * dpr;
  canvas.height = window.innerHeight * dpr;
  canvas.style.width = window.innerWidth + 'px';
  canvas.style.height = window.innerHeight + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const colors = ['#7c5cff', '#33d9e8', '#ff5ea8', '#3e7bfa', '#2fbe8f'];
  const originX = window.innerWidth / 2;
  const originY = window.innerHeight / 2.6;

  const pieces = Array.from({ length: 90 }, () => {
    const angle = Math.random() * Math.PI * 2;
    const speed = Math.random() * 6 + 3;
    return {
      x: originX,
      y: originY,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 3,
      size: Math.random() * 6 + 4,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * 360,
      spin: (Math.random() - 0.5) * 12,
      life: 0
    };
  });

  const gravity = 0.18;
  const maxLife = 90;

  function frame() {
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    let alive = false;
    pieces.forEach(p => {
      if (p.life > maxLife) return;
      alive = true;
      p.vy += gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;
      p.life++;
      const opacity = 1 - p.life / maxLife;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate((p.rotation * Math.PI) / 180);
      ctx.globalAlpha = Math.max(opacity, 0);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      ctx.restore();
    });
    if (alive) {
      requestAnimationFrame(frame);
    } else {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    }
  }
  requestAnimationFrame(frame);
}

/* =========================================================
   FORM SUBMIT — fully client-side simulated sign-in.
   No network request is made and no credentials leave
   the browser at any point.
   ========================================================= */
const redirectBar = document.getElementById('redirectBar');

form.addEventListener('submit', (e) => {
  e.preventDefault();
  statusMsg.textContent = '';
  statusMsg.className = 'status-msg';
  let valid = true;

  const emailVal = usernameInput.value.trim();
  const passVal = passwordInput.value;

  if (!emailVal) {
    setError(usernameInput, usernameError, 'Email is required', usernameStatus);
    valid = false;
  } else if (!isValidEmail(emailVal)) {
    setError(usernameInput, usernameError, 'Enter a valid email address', usernameStatus);
    valid = false;
  }

  if (!passVal) {
    setError(passwordInput, passwordError, 'Password is required');
    valid = false;
  } else if (passVal.length < 6) {
    setError(passwordInput, passwordError, 'Password must be at least 6 characters');
    valid = false;
  }

  if (!valid) return;

  submitBtn.classList.add('loading');
  submitBtn.disabled = true;

  // Simulated network delay — nothing is actually transmitted.
  setTimeout(() => {
    submitBtn.classList.remove('loading');
    submitBtn.classList.add('success');

    if (rememberInput.checked) {
      localStorage.setItem('rememberedUsername', emailVal);
    } else {
      localStorage.removeItem('rememberedUsername');
    }

    statusMsg.textContent = 'Signed in successfully. Welcome!';
    statusMsg.classList.add('success');
    showToast('Welcome back, ' + emailVal.split('@')[0] + '!');
    fireConfetti();

    // Simulated "redirecting to dashboard" progress bar
    redirectBar.classList.add('show');
    setTimeout(() => {
      statusMsg.textContent = 'Redirecting to your dashboard…';
    }, 250);

    setTimeout(() => {
      submitBtn.classList.remove('success');
      submitBtn.disabled = false;
      passwordInput.value = '';
      strengthMeter.className = 'strength-meter';
      strengthLabel.textContent = '';
      redirectBar.classList.remove('show');
      statusMsg.textContent = '';
      statusMsg.className = 'status-msg';
    }, 2400);
  }, 1600);
});
