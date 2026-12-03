// PetAtlas — Full-Stack Interactive Pet Life Platform
(function () {
  const API_BASE =
    window.location.port === '5000' || window.location.hostname !== 'localhost'
      ? ''
      : 'http://localhost:5000';

  const qs = (sel, root = document) => root.querySelector(sel);
  const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  const THEMES = ['theme-aurora', 'theme-sunset', 'theme-midnight'];

  const BREEDS_DATA = [
    { name: 'Golden Retriever', temperament: 'Friendly, Intelligent, Devoted', size: 'Large (25-34 kg)', lifespan: '10-12 years', count: 245, img: '/public/pets_dataset/Golden_Retriever/Golden Retriever_1.jpg' },
    { name: 'Labrador Retriever', temperament: 'Outgoing, Gentle, Agile', size: 'Large (25-36 kg)', lifespan: '10-12 years', count: 312, img: '/public/pets_dataset/Labrador_Retriever/Labrador Retriever_1.jpg' },
    { name: 'German Shepherd', temperament: 'Confident, Courageous, Smart', size: 'Large (22-40 kg)', lifespan: '9-13 years', count: 198, img: '/public/pets_dataset/German_Shepherd/German Shepherd_1.jpg' },
    { name: 'Beagle', temperament: 'Curious, Merry, Friendly', size: 'Small-Medium (9-14 kg)', lifespan: '12-15 years', count: 176, img: '/public/pets_dataset/Beagle/Beagle_1.jpg' },
    { name: 'Boxer', temperament: 'Playful, Energetic, Loyal', size: 'Medium-Large (25-32 kg)', lifespan: '10-12 years', count: 134, img: '/public/pets_dataset/Boxer/Boxer_1.jpg' },
    { name: 'Bulldog', temperament: 'Calm, Courageous, Friendly', size: 'Medium (18-23 kg)', lifespan: '8-10 years', count: 156, img: '/public/pets_dataset/Bulldog/Bulldog_1.jpg' },
    { name: 'Dachshund', temperament: 'Clever, Stubborn, Devoted', size: 'Small (7-14 kg)', lifespan: '12-16 years', count: 118, img: '/public/pets_dataset/Dachshund/Dachshund_1.jpg' },
    { name: 'Poodle', temperament: 'Active, Proud, Very Smart', size: 'Varies (4-30 kg)', lifespan: '12-15 years', count: 204, img: '/public/pets_dataset/Poodle/Poodle_1.jpg' },
    { name: 'Rottweiler', temperament: 'Loyal, Loving, Confident Guardian', size: 'Large (35-60 kg)', lifespan: '9-10 years', count: 110, img: '/public/pets_dataset/Rottweiler/Rottweiler_1.jpg' },
    { name: 'Yorkshire Terrier', temperament: 'Affectionate, Sprightly, Tomboyish', size: 'Toy (2-3.5 kg)', lifespan: '11-15 years', count: 142, img: '/public/pets_dataset/Yorkshire_Terrier/Yorkshire Terrier_1.jpg' },
  ];

  const state = {
    themeIndex: 0,
    pets: [],
    selectedPet: null,
    products: [],
    cart: [],
    activeCategory: 'All',
    marketQuery: '',
    marketSort: 'featured',
    activeDiscoverTab: 'datasets',
    posts: [],
    appointments: [],
    orders: [],
    storageMode: 'checking',
    placesData: null,
    placesLoading: false,
    mapMode: 'interactive',
    leafletMap: null,
    leafletMarkers: [],
    gallery: {
      dataset: 'all',
      species: 'all',
      breed: 'all',
      q: '',
      page: 1,
      totalPages: 1,
      total: 0,
      totalUploaded: 0,
      datasets: {},
      breeds: [],
      items: [],
    },
    notifications: [
      { id: 1, text: 'Buddy wellness score rose to 92% this week!', time: '10m ago' },
      { id: 2, text: 'Upcoming reminder: Annual DHPP booster due next month.', time: '2h ago' },
      { id: 3, text: 'Live Veterinary & Medicine Store finder ready for any city/state.', time: 'Just now' },
    ],
    unreadNotifications: 3,
    user: JSON.parse(localStorage.getItem('smartpaws_user') || 'null'),
    token: localStorage.getItem('smartpaws_token') || '',
    activityLogs: [],
    chat: {
      messages: [],
      loading: false,
      configured: false,
      model: 'gemini-2.5-flash',
      pendingImage: '',
    },
  };

  function resolveImage(img) {
    if (!img) return '/public/golden_retriever.jpg';
    if (img.startsWith('http') || img.startsWith('/archive') || img.startsWith('/pets_dataset') || img.startsWith('/public/')) {
      return img;
    }
    if (img.startsWith('public/')) return '/' + img;
    return '/public/' + img.replace(/^\/+/, '');
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function updateNotifBadge() {
    const badge = qs('#notifBadge');
    if (!badge) return;
    if (state.unreadNotifications > 0) {
      badge.textContent = String(state.unreadNotifications);
      badge.classList.remove('hidden');
    } else {
      badge.classList.add('hidden');
    }
  }

  function pushNotification(text) {
    state.notifications.unshift({ id: Date.now(), text, time: 'Just now' });
    state.unreadNotifications += 1;
    updateNotifBadge();
  }

  function showToast(msg, type = 'success') {
    const container = qs('#toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'error' ? '⚠️' : type === 'info' ? 'ℹ️' : '✅';
    el.innerHTML = `<span>${icon}</span><span>${escapeHtml(msg)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translate3d(20px, 0, 0)';
      el.style.transition = 'opacity 0.25s ease, transform 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 3400);
  }

  function openModal(html) {
    const modal = qs('#appModal');
    const body = qs('#modalBody');
    if (!modal || !body) return;
    body.innerHTML = html;
    modal.classList.remove('hidden');
  }

  function closeModal() {
    qs('#appModal')?.classList.add('hidden');
  }

  async function apiFetch(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    if (state.token) {
      headers.Authorization = `Bearer ${state.token}`;
    }
    const res = await fetch(`${API_BASE}${path}`, { ...options, headers });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || data.error || `Request failed (${res.status})`);
    }
    return data;
  }

  // ==================== INTERACTIVE BACKGROUND & LOGO ====================

  function initInteractiveBackground() {
    const glow = qs('#cursorGlow');
    if (glow) {
      let targetX = -500;
      let targetY = -500;
      let currentX = -500;
      let currentY = -500;
      let rafRunning = false;

      const tick = () => {
        currentX += (targetX - currentX) * 0.16;
        currentY += (targetY - currentY) * 0.16;
        glow.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
        if (Math.abs(targetX - currentX) > 0.3 || Math.abs(targetY - currentY) > 0.3) {
          requestAnimationFrame(tick);
        } else {
          rafRunning = false;
        }
      };

      window.addEventListener(
        'pointermove',
        (e) => {
          targetX = e.clientX;
          targetY = e.clientY;
          if (!rafRunning) {
            rafRunning = true;
            requestAnimationFrame(tick);
          }

          const card = e.target?.closest?.('.pet-card, .ai-card, .service-card, .product-card, .action-card');
          if (card) {
            const rect = card.getBoundingClientRect();
            card.style.setProperty('--mx', `${e.clientX - rect.left}px`);
            card.style.setProperty('--my', `${e.clientY - rect.top}px`);
          }
        },
        { passive: true }
      );
    }

    const savedTheme = localStorage.getItem('smartpaws_theme');
    if (savedTheme && THEMES.includes(savedTheme)) {
      state.themeIndex = THEMES.indexOf(savedTheme);
      document.body.classList.remove(...THEMES);
      document.body.classList.add(savedTheme);
    }

    qs('#themeToggleBtn')?.addEventListener('click', () => {
      state.themeIndex = (state.themeIndex + 1) % THEMES.length;
      const nextTheme = THEMES[state.themeIndex];
      document.body.classList.remove(...THEMES);
      document.body.classList.add(nextTheme);
      localStorage.setItem('smartpaws_theme', nextTheme);
      const label = nextTheme === 'theme-aurora' ? 'Aurora Mint' : nextTheme === 'theme-sunset' ? 'Warm Sunset' : 'Midnight Glass';
      showToast(`Background theme: ${label}`, 'info');
    });
  }

  async function initBrandLogo() {
    try {
      const data = await apiFetch('/api/v1/settings');
      if (data?.logoUrl) {
        updateLogoElements(data.logoUrl);
      }
    } catch (_err) {
      // keep default logo
    }

    const uploadBtn = qs('#uploadLogoBtn');
    const fileInput = qs('#logoFileInput');
    uploadBtn?.addEventListener('click', () => fileInput?.click());
    fileInput?.addEventListener('change', () => {
      const file = fileInput.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = async () => {
        const dataUrl = String(reader.result || '');
        try {
          const res = await apiFetch('/api/v1/settings/logo', {
            method: 'POST',
            body: JSON.stringify({ dataUrl }),
          });
          updateLogoElements(res.logoUrl || dataUrl);
          showToast('Your custom logo has been saved and applied!');
        } catch (err) {
          updateLogoElements(dataUrl);
          showToast(err.message || 'Logo preview applied locally');
        }
      };
      reader.readAsDataURL(file);
    });
  }

  function updateLogoElements(url) {
    const brandImg = qs('#brandLogoImg');
    const authImg = qs('.auth-logo');
    if (brandImg) brandImg.src = url;
    if (authImg) authImg.src = url;
  }

  // ==================== DATA LOADING & SESSION VERIFICATION ====================

  async function verifyServerAndSession() {
    try {
      const health = await apiFetch('/api/v1/health');
      state.storageMode = health?.storage || 'memory-fallback';
      const badge = qs('#serverModeBadge');
      if (badge) {
        badge.textContent =
          state.storageMode === 'mongodb' ? '🟢 MongoDB Connected' : '⚡ Local In-Memory Mode';
      }
    } catch (_err) {
      state.storageMode = 'offline';
      const badge = qs('#serverModeBadge');
      if (badge) badge.textContent = '🟠 Offline / Reconnecting';
    }

    if (state.token) {
      try {
        const profile = await apiFetch('/api/v1/auth/profile');
        state.user = {
          _id: profile._id,
          name: profile.name,
          email: profile.email,
          role: profile.role,
          phone: profile.phone || '',
        };
        localStorage.setItem('smartpaws_user', JSON.stringify(state.user));
      } catch (_err) {
        // Stale or invalid token (e.g., server restarted in memory mode) -> clear cleanly
        state.user = null;
        state.token = '';
        localStorage.removeItem('smartpaws_user');
        localStorage.removeItem('smartpaws_token');
      }
    }
  }

  async function loadAccountActivity() {
    try {
      const appts = await apiFetch('/api/v1/appointments');
      state.appointments = Array.isArray(appts) ? appts : [];
    } catch (_err) {
      state.appointments = [];
    }

    if (state.token) {
      try {
        const orders = await apiFetch('/api/v1/orders/myorders');
        state.orders = Array.isArray(orders) ? orders : [];
      } catch (_err) {
        state.orders = [];
      }
    } else {
      state.orders = [];
    }
  }

  async function loadInitialData() {
    await verifyServerAndSession();
    try {
      const [petsData, productsData, postsData, logsData] = await Promise.all([
        apiFetch('/api/v1/pets'),
        apiFetch('/api/v1/products'),
        apiFetch('/api/v1/posts'),
        apiFetch('/api/v1/activity-logs').catch(() => []),
      ]);
      state.pets = Array.isArray(petsData) ? petsData : [];
      state.products = Array.isArray(productsData) ? productsData : [];
      state.posts = Array.isArray(postsData) ? postsData : [];
      state.activityLogs = Array.isArray(logsData) ? logsData : [];
    } catch (err) {
      console.error('Failed loading initial backend data:', err);
    }
    await loadAccountActivity();
    state.selectedPet = state.pets[0] || null;
  }

  // ==================== AUTH & DEDICATED LOGIN / ACCOUNT HUB ====================

  function setAuthFeedback(message = '', type = 'error') {
    const box = qs('#authFeedback');
    if (!box) return;
    if (!message) {
      box.classList.add('hidden');
      box.textContent = '';
      return;
    }
    box.className = `auth-feedback ${type}`;
    box.textContent = message;
  }

  function setButtonBusy(btn, busy, idleText, busyText = 'Please wait...') {
    if (!btn) return;
    btn.disabled = busy;
    btn.textContent = busy ? busyText : idleText;
  }

  async function refreshAccountHubAndRender() {
    await loadAccountActivity();
    updateAuthUI();
  }

  function updateAuthUI() {
    const profileBtn = qs('#profileBtn');
    const headerLoginBtn = qs('#headerLoginBtn');
    const loginForm = qs('#pageLoginForm');
    const regForm = qs('#pageRegisterForm');
    const signedInBox = qs('#authSignedInBox');
    const authTabs = qs('.auth-tabs');
    const wrapper = qs('.auth-wrapper');
    const titleEl = qs('#authCardTitle');
    const subEl = qs('#authCardSubtitle');

    if (profileBtn) {
      profileBtn.textContent = (state.user?.name || 'Y').charAt(0).toUpperCase();
      profileBtn.title = state.user ? `${state.user.name} (${state.user.email})` : 'Account & Login';
    }

    if (state.user) {
      if (headerLoginBtn) {
        headerLoginBtn.textContent = `👤 ${state.user.name}`;
      }
      wrapper?.classList.add('wide');
      if (titleEl) titleEl.textContent = `Welcome, ${state.user.name}`;
      if (subEl) subEl.textContent = 'Manage your PetAtlas profile, booked vet visits, and marketplace orders.';
      setAuthFeedback('');
      loginForm?.classList.add('hidden');
      regForm?.classList.add('hidden');
      authTabs?.classList.add('hidden');

      if (signedInBox) {
        signedInBox.classList.remove('hidden');
        signedInBox.innerHTML = `
          <div class="info-card" style="text-align: left;">
            <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:12px;">
              <div>
                <span class="badge-pill">Active Session · ${escapeHtml(state.user.role || 'owner')}</span>
                <h3 style="margin: 8px 0 2px;">${escapeHtml(state.user.name)}</h3>
                <p style="color: var(--text-secondary); margin: 0; font-size: 13px;">${escapeHtml(state.user.email)}${state.user.phone ? ' · ' + escapeHtml(state.user.phone) : ''}</p>
              </div>
              <div style="display: flex; gap: 10px; flex-wrap: wrap;">
                <button class="btn btn-primary btn-small" id="goToMyPetsBtn">My Pets (${state.pets.length})</button>
                <button class="btn btn-outline btn-small" id="refreshHubBtn">↻ Refresh</button>
                <button class="btn btn-secondary btn-small" id="pageLogoutBtn">Sign Out</button>
              </div>
            </div>
          </div>

          <div class="hub-grid">
            <div class="info-card">
              <h4>✏️ Edit Profile</h4>
              <form id="editProfileForm">
                <div class="form-group">
                  <label for="editProfName">Full Name</label>
                  <input type="text" id="editProfName" class="form-control" value="${escapeHtml(state.user.name)}" required>
                </div>
                <div class="form-grid-2">
                  <div class="form-group">
                    <label for="editProfPhone">Phone</label>
                    <input type="tel" id="editProfPhone" class="form-control" value="${escapeHtml(state.user.phone || '')}" placeholder="+1 555-0199">
                  </div>
                  <div class="form-group">
                    <label for="editProfRole">Role</label>
                    <select id="editProfRole" class="form-control">
                      ${['owner', 'vet', 'breeder', 'shop', 'shelter', 'trainer', 'groomer']
                        .map((r) => `<option value="${r}" ${state.user.role === r ? 'selected' : ''}>${r.charAt(0).toUpperCase() + r.slice(1)}</option>`)
                        .join('')}
                    </select>
                  </div>
                </div>
                <button type="submit" class="btn btn-primary btn-small" id="saveProfileBtn" style="width:100%;">Save Profile Changes</button>
              </form>
            </div>

            <div class="info-card">
              <h4>📅 Vet Appointments (${state.appointments.length})</h4>
              ${
                state.appointments.length === 0
                  ? '<p style="color: var(--text-secondary); font-size: 13px; margin: 0 0 12px;">No appointments booked yet. Visit Vet &amp; Maps to book a clinic.</p><button class="btn btn-outline btn-small" id="hubFindVetBtn">Find Vet Clinics</button>'
                  : state.appointments
                      .slice(0, 4)
                      .map(
                        (a) => `
                        <div class="hub-list-item">
                          <div style="display:flex; justify-content:space-between; gap:8px; align-items:flex-start;">
                            <div>
                              <strong>${escapeHtml(a.providerName)}</strong><br>
                              <span style="color:var(--text-secondary);">${escapeHtml(a.petName)} · ${escapeHtml(a.date)}</span><br>
                              <span style="color:var(--text-secondary); font-size:12px;">${escapeHtml(a.reason)}</span>
                            </div>
                            <button class="btn btn-outline btn-small" data-cancel-appt="${escapeHtml(a.id)}" style="padding:4px 8px; font-size:11px;">Cancel</button>
                          </div>
                        </div>
                      `
                      )
                      .join('')
              }
            </div>
          </div>

          <div class="info-card" style="margin-top: 18px; text-align: left;">
            <h4>🛍️ Recent Marketplace Orders (${state.orders.length})</h4>
            ${
              state.orders.length === 0
                ? '<p style="color: var(--text-secondary); font-size: 13px; margin: 0;">No orders placed yet. Add items from the Marketplace to check out.</p>'
                : state.orders
                    .slice(0, 5)
                    .map(
                      (o) => `
                      <div class="hub-list-item" style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px;">
                        <div>
                          <strong>Order ${escapeHtml(String(o._id).slice(-6).toUpperCase())}</strong> · ${o.orderItems?.length || 0} item(s)
                          <div style="font-size:12px; color:var(--text-secondary);">${escapeHtml(o.shippingAddress?.address || '')} (${escapeHtml(o.paymentMethod || 'card')})</div>
                        </div>
                        <span class="badge-pill">$${Number(o.totalPrice || 0).toFixed(2)}</span>
                      </div>
                    `
                    )
                    .join('')
            }
          </div>
        `;

        qs('#goToMyPetsBtn')?.addEventListener('click', () => switchPage('pets'));
        qs('#pageLogoutBtn')?.addEventListener('click', handleSignOut);
        qs('#refreshHubBtn')?.addEventListener('click', async () => {
          await refreshAccountHubAndRender();
          showToast('Account data synced', 'info');
        });
        qs('#hubFindVetBtn')?.addEventListener('click', () => switchPage('services'));

        qs('#editProfileForm')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const saveBtn = qs('#saveProfileBtn');
          const name = qs('#editProfName').value.trim();
          const phone = qs('#editProfPhone').value.trim();
          const role = qs('#editProfRole').value;
          setButtonBusy(saveBtn, true, 'Save Profile Changes', 'Saving...');
          try {
            const updated = await apiFetch('/api/v1/auth/profile', {
              method: 'PUT',
              body: JSON.stringify({ name, phone, role }),
            });
            state.user = {
              _id: updated._id,
              name: updated.name,
              email: updated.email,
              role: updated.role,
              phone: updated.phone || '',
            };
            state.token = updated.token;
            localStorage.setItem('smartpaws_user', JSON.stringify(state.user));
            localStorage.setItem('smartpaws_token', state.token);
            updateAuthUI();
            renderDashboard();
            showToast('Profile updated!');
          } catch (err) {
            showToast(err.message || 'Could not update profile', 'error');
          } finally {
            setButtonBusy(saveBtn, false, 'Save Profile Changes');
          }
        });

        qsa('[data-cancel-appt]', signedInBox).forEach((btn) => {
          btn.addEventListener('click', async () => {
            const id = btn.dataset.cancelAppt;
            try {
              await apiFetch(`/api/v1/appointments/${encodeURIComponent(id)}`, { method: 'DELETE' });
              state.appointments = state.appointments.filter((a) => a.id !== id);
              updateAuthUI();
              showToast('Appointment cancelled', 'info');
            } catch (err) {
              showToast(err.message || 'Could not cancel appointment', 'error');
            }
          });
        });
      }
    } else {
      if (headerLoginBtn) headerLoginBtn.textContent = 'Sign In';
      wrapper?.classList.remove('wide');
      if (titleEl) titleEl.textContent = 'Welcome to PetAtlas';
      if (subEl) subEl.textContent = 'Sign in or create an account to save pets, bookings, orders, and community posts.';
      authTabs?.classList.remove('hidden');
      signedInBox?.classList.add('hidden');
      const activeMode = qs('.auth-tab.active')?.dataset.authMode || 'login';
      loginForm?.classList.toggle('hidden', activeMode !== 'login');
      regForm?.classList.toggle('hidden', activeMode !== 'register');
    }
  }

  function handleSignOut() {
    state.user = null;
    state.token = '';
    state.orders = [];
    localStorage.removeItem('smartpaws_user');
    localStorage.removeItem('smartpaws_token');
    updateAuthUI();
    renderDashboard();
    showToast('Signed out', 'info');
  }

  function evaluatePasswordStrength(pwd) {
    let score = 0;
    if (pwd.length >= 6) score += 1;
    if (pwd.length >= 10) score += 1;
    if (/[A-Z]/.test(pwd) && /[a-z]/.test(pwd)) score += 1;
    if (/\d/.test(pwd) || /[^A-Za-z0-9]/.test(pwd)) score += 1;
    if (!pwd.length) return { pct: 0, color: '#ef4444', label: 'Enter at least 6 characters' };
    if (score <= 1) return { pct: 28, color: '#ef4444', label: 'Weak — add numbers or uppercase letters' };
    if (score <= 2) return { pct: 58, color: '#f59e0b', label: 'Fair — longer passwords are safer' };
    if (score === 3) return { pct: 80, color: '#10b981', label: 'Good password' };
    return { pct: 100, color: '#059669', label: 'Strong password' };
  }

  async function performLogin(email, password, submitBtn) {
    setAuthFeedback('');
    setButtonBusy(submitBtn, true, 'Sign In to PetAtlas', 'Signing in...');
    try {
      const res = await apiFetch('/api/v1/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      state.user = {
        _id: res._id,
        name: res.name,
        email: res.email,
        role: res.role,
        phone: res.phone || '',
      };
      state.token = res.token;
      localStorage.setItem('smartpaws_user', JSON.stringify(state.user));
      localStorage.setItem('smartpaws_token', state.token);
      await loadAccountActivity();
      updateAuthUI();
      renderDashboard();
      pushNotification(`Signed in as ${res.name}`);
      showToast(`Welcome back, ${res.name}!`);
      switchPage('pets');
    } catch (err) {
      const msg = err.message || 'Invalid email or password';
      setAuthFeedback(msg, 'error');
      showToast(msg, 'error');
    } finally {
      setButtonBusy(submitBtn, false, 'Sign In to PetAtlas');
    }
  }

  function wireLoginPage() {
    qsa('.auth-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        setAuthFeedback('');
        qsa('.auth-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const mode = tab.dataset.authMode;
        qs('#pageLoginForm')?.classList.toggle('hidden', mode !== 'login');
        qs('#pageRegisterForm')?.classList.toggle('hidden', mode !== 'register');
      });
    });

    qsa('[data-toggle-pwd]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const input = qs(`#${btn.dataset.togglePwd}`);
        if (!input) return;
        const nextType = input.type === 'password' ? 'text' : 'password';
        input.type = nextType;
        btn.textContent = nextType === 'password' ? '👁️' : '🙈';
      });
    });

    qs('#pageRegPassword')?.addEventListener('input', (e) => {
      const { pct, color, label } = evaluatePasswordStrength(e.target.value);
      const bar = qs('#pwdStrengthBar');
      const lbl = qs('#pwdStrengthLabel');
      if (bar) {
        bar.style.width = `${pct}%`;
        bar.style.backgroundColor = color;
      }
      if (lbl) lbl.textContent = label;
    });

    qs('#pageLoginForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const email = qs('#pageLoginEmail').value.trim();
      const password = qs('#pageLoginPassword').value;
      if (!email || !password) {
        setAuthFeedback('Please enter both email and password.', 'error');
        return;
      }
      await performLogin(email, password, qs('#loginSubmitBtn'));
    });

    qs('#demoLoginBtn')?.addEventListener('click', async () => {
      qs('#pageLoginEmail').value = 'yash@petatlas.local';
      qs('#pageLoginPassword').value = 'password123';
      await performLogin('yash@petatlas.local', 'password123', qs('#loginSubmitBtn'));
    });

    qs('#pageRegisterForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      setAuthFeedback('');
      const name = qs('#pageRegName').value.trim();
      const email = qs('#pageRegEmail').value.trim();
      const role = qs('#pageRegRole').value;
      const phone = qs('#pageRegPhone').value.trim();
      const password = qs('#pageRegPassword').value;
      const confirmPwd = qs('#pageRegConfirmPassword').value;
      const submitBtn = qs('#registerSubmitBtn');

      if (!name || !email || !password) {
        setAuthFeedback('Name, email, and password are required.', 'error');
        return;
      }
      if (password.length < 6) {
        setAuthFeedback('Password must be at least 6 characters long.', 'error');
        return;
      }
      if (password !== confirmPwd) {
        setAuthFeedback('Passwords do not match. Please re-enter.', 'error');
        return;
      }

      setButtonBusy(submitBtn, true, 'Create Account', 'Creating account...');
      try {
        const res = await apiFetch('/api/v1/auth/register', {
          method: 'POST',
          body: JSON.stringify({ name, email, role, phone, password }),
        });
        state.user = {
          _id: res._id,
          name: res.name,
          email: res.email,
          role: res.role,
          phone: res.phone || phone,
        };
        state.token = res.token;
        localStorage.setItem('smartpaws_user', JSON.stringify(state.user));
        localStorage.setItem('smartpaws_token', state.token);
        await loadAccountActivity();
        updateAuthUI();
        renderDashboard();
        pushNotification(`Welcome to PetAtlas, ${res.name}!`);
        showToast(`Account created! Welcome, ${res.name}!`);
        switchPage('pets');
      } catch (err) {
        const msg = err.message || 'Registration failed';
        setAuthFeedback(msg, 'error');
        showToast(msg, 'error');
      } finally {
        setButtonBusy(submitBtn, false, 'Create Account');
      }
    });

    qs('#headerLoginBtn')?.addEventListener('click', () => switchPage('login'));
    qs('#profileBtn')?.addEventListener('click', () => switchPage('login'));
    updateAuthUI();
  }

  // ==================== HOME & PETS ====================

  function setupHero() {
    const media = qs('#heroImage');
    if (media) {
      media.style.backgroundImage = `url('/public/hero_image.png')`;
    }
  }

  function renderFeaturedPets() {
    const grid = qs('#featuredPets');
    if (!grid) return;

    grid.innerHTML = state.pets
      .slice(0, 8)
      .map((pet) => {
        const img = resolveImage(pet.images?.[0] || pet.image);
        return `
          <div class="pet-card" data-pet-id="${escapeHtml(pet._id)}">
            <div class="pet-card-image" style="background-image: url('${img}')"></div>
            <div class="pet-card-body">
              <div class="pet-card-name">${escapeHtml(pet.name)}</div>
              <div class="pet-card-breed">${escapeHtml(pet.breed)} · ${pet.age || 2}y</div>
              <div class="pet-card-meta">
                <span>${escapeHtml(pet.species || 'Dog')}</span>
                <span>•</span>
                <span>${pet.status === 'adoptable' ? 'Adoptable' : 'Family Pet'}</span>
              </div>
              <button class="pet-card-action" data-view-pet="${escapeHtml(pet._id)}">View Profile</button>
            </div>
          </div>
        `;
      })
      .join('');

    qsa('.pet-card[data-pet-id]', grid).forEach((card) => {
      card.addEventListener('click', () => {
        const pet = state.pets.find((p) => p._id === card.dataset.petId);
        if (pet) openPetProfile(pet);
      });
    });
  }

  function renderDashboard() {
    const heading = qs('#pets-page .page-header h1');
    if (heading) {
      heading.textContent = `Good morning, ${state.user?.name || 'Yash'}`;
    }

    const featured = state.selectedPet || state.pets[0];
    const primaryCard = qs('#petCardPrimary');
    if (primaryCard && featured) {
      const img = resolveImage(featured.images?.[0] || featured.image);
      primaryCard.innerHTML = `
        <div class="pet-card-primary-image" style="background-image: url('${img}')"></div>
        <div class="pet-card-primary-content">
          <h2 class="pet-card-primary-name">${escapeHtml(featured.name)}</h2>
          <p class="pet-card-primary-breed">${escapeHtml(featured.breed || featured.species)}</p>
          <div class="pet-card-primary-meta">
            <div class="pet-card-primary-meta-item">
              <div class="pet-card-primary-meta-label">Age</div>
              <div class="pet-card-primary-meta-value">${featured.age || 3}y</div>
            </div>
            <div class="pet-card-primary-meta-item">
              <div class="pet-card-primary-meta-label">Weight</div>
              <div class="pet-card-primary-meta-value">${featured.weight || 24} kg</div>
            </div>
            <div class="pet-card-primary-meta-item">
              <div class="pet-card-primary-meta-label">Wellness</div>
              <div class="pet-card-primary-meta-value">${featured.wellness || 92}%</div>
            </div>
          </div>
          <div style="margin-top: 24px;">
            <button class="btn btn-primary" id="viewFullProfileBtn" style="width: 100%; background: white; color: var(--primary-dark);">View Full Profile</button>
          </div>
        </div>
      `;
      qs('#viewFullProfileBtn')?.addEventListener('click', () => openPetProfile(featured));
    }

    const wellnessGrid = qs('#wellnessGrid');
    if (wellnessGrid) {
      wellnessGrid.innerHTML = `
        <div class="wellness-card"><div class="wellness-icon">🏃</div><div class="wellness-label">Activity</div><div class="wellness-value">8.2k steps</div><div class="wellness-trend">↑ 12% from yesterday</div></div>
        <div class="wellness-card"><div class="wellness-icon">😴</div><div class="wellness-label">Sleep</div><div class="wellness-value">11h 20m</div><div class="wellness-trend">Healthy pattern</div></div>
        <div class="wellness-card"><div class="wellness-icon">🍖</div><div class="wellness-label">Nutrition</div><div class="wellness-value">On Track</div><div class="wellness-trend">Next meal: 6:00 PM</div></div>
        <div class="wellness-card"><div class="wellness-icon">😊</div><div class="wellness-label">Mood</div><div class="wellness-value">Happy</div><div class="wellness-trend">Playful & alert</div></div>
      `;
    }

    const otherPets = qs('#otherPets');
    if (otherPets) {
      const others = state.pets.filter((p) => p._id !== featured?._id);
      const cardsHtml = others
        .map((p) => {
          const img = resolveImage(p.images?.[0] || p.image);
          return `
            <div class="pet-card" data-other-pet="${escapeHtml(p._id)}">
              <div class="pet-card-image" style="background-image: url('${img}')"></div>
              <div class="pet-card-body">
                <div class="pet-card-name">${escapeHtml(p.name)}</div>
                <div class="pet-card-breed">${escapeHtml(p.breed)}</div>
                <button class="pet-card-action">View Profile</button>
              </div>
            </div>
          `;
        })
        .join('');

      otherPets.innerHTML =
        cardsHtml +
        `
          <div class="pet-card" id="addPetCardBtn" style="border: 2px dashed var(--border); display: flex; align-items: center; justify-content: center; min-height: 260px;">
            <div style="text-align: center;">
              <div style="font-size: 32px; margin-bottom: 8px;">+</div>
              <div style="font-weight: 600; font-size: 14px;">Add Pet</div>
            </div>
          </div>
        `;

      qsa('[data-other-pet]', otherPets).forEach((card) => {
        card.addEventListener('click', () => {
          const pet = state.pets.find((p) => p._id === card.dataset.otherPet);
          if (pet) openPetProfile(pet);
        });
      });
      qs('#addPetCardBtn')?.addEventListener('click', () => openAddPetModal());
    }
  }

  function openPetProfile(pet) {
    state.selectedPet = pet;
    updateChatPetBadge();
    renderPetProfile(pet);
    switchPage('profile');
  }

  function renderPetProfile(pet) {
    if (!pet) return;
    const hero = qs('#profileHero');
    const img = resolveImage(pet.images?.[0] || pet.image);
    if (hero) {
      hero.style.backgroundImage = `url('${img}')`;
      hero.innerHTML = `
        <div class="profile-content" style="right: 32px; display: flex; justify-content: space-between; align-items: flex-end; flex-wrap: wrap; gap: 12px;">
          <div>
            <h1 class="profile-name">${escapeHtml(pet.name)}</h1>
            <p class="profile-breed">${escapeHtml(pet.breed)} · ${escapeHtml(pet.species || 'Dog')}</p>
            <div class="profile-meta">
              <span>Age: ${pet.age || 3} yrs</span><span>•</span>
              <span>Weight: ${pet.weight || 24} kg</span><span>•</span>
              <span>Gender: ${escapeHtml(pet.gender || 'male')}</span><span>•</span>
              <span>Wellness: ${pet.wellness || 92}%</span>
            </div>
          </div>
          <div style="display:flex; gap:8px;">
            <button class="btn btn-primary btn-small" id="editPetProfileBtn">✏️ Edit Pet</button>
            <button class="btn btn-secondary btn-small" id="deletePetProfileBtn" style="background: rgba(239,68,68,0.88); border-color: transparent; color: white;">🗑️ Delete</button>
          </div>
        </div>
      `;
      qs('#editPetProfileBtn')?.addEventListener('click', () => openEditPetModal(pet));
      qs('#deletePetProfileBtn')?.addEventListener('click', () => handleDeletePet(pet));
    }

    qs('#tab-overview').innerHTML = `
      <div class="info-grid">
        <div class="info-card">
          <h4>About ${escapeHtml(pet.name)}</h4>
          <p style="color: var(--text-secondary); margin: 0 0 12px;">${escapeHtml(pet.description || 'Loving companion.')}</p>
          <span class="badge-pill">${pet.status === 'adoptable' ? 'Available for Adoption' : 'Active Family Profile'}</span>
        </div>
        <div class="info-card">
          <h4>Care Summary</h4>
          <ul class="info-list">
            <li>Daily Walk Goal: 45-60 minutes</li>
            <li>Hydration Status: Optimal</li>
            <li>Microchip Status: Registered</li>
          </ul>
        </div>
      </div>
    `;

    const records = pet.healthRecords?.length ? pet.healthRecords : ['Rabies Vaccination (Current)', 'Annual Checkup Passed'];
    qs('#tab-health').innerHTML = `
      <div class="info-grid">
        <div class="info-card">
          <h4>Medical &amp; Vaccination Status</h4>
          <ul class="info-list" style="margin-bottom: 14px;">${records.map((r) => `<li>${escapeHtml(r)}</li>`).join('')}</ul>
          <form id="addHealthRecordForm" style="display:flex; gap:8px;">
            <input type="text" id="newHealthRecordInput" class="form-control" placeholder="Add vaccine or exam note..." required>
            <button type="submit" class="btn btn-primary btn-small">Add</button>
          </form>
        </div>
        <div class="info-card"><h4>Vitals Baseline</h4><ul class="info-list"><li>Resting Heart Rate: 82 bpm</li><li>Body Condition Score: 5 / 9 (Ideal)</li><li>Wellness Index: ${pet.wellness || 92}%</li></ul></div>
      </div>
    `;
    qs('#addHealthRecordForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const note = qs('#newHealthRecordInput').value.trim();
      if (!note) return;
      pet.healthRecords = [note, ...(pet.healthRecords || [])];
      if (state.token) {
        try {
          await apiFetch(`/api/v1/pets/${encodeURIComponent(pet._id)}`, {
            method: 'PUT',
            body: JSON.stringify({ addHealthRecord: note }),
          });
        } catch (_err) {}
      }
      renderPetProfile(pet);
      showToast(`Added health record for ${pet.name}`);
    });

    qs('#tab-behaviour').innerHTML = `
      <div class="info-grid">
        <div class="info-card"><h4>Temperament</h4><ul class="info-list"><li>Social with other dogs: High</li><li>Recall &amp; obedience: Reliable</li></ul></div>
        <div class="info-card"><h4>Mood Trend</h4><p style="color: var(--text-secondary); margin: 0;">Consistent calm sleep and high play engagement over the past 7 days.</p></div>
      </div>
    `;

    qs('#tab-nutrition').innerHTML = `
      <div class="info-grid">
        <div class="info-card"><h4>Daily Meal Plan</h4><ul class="info-list"><li>8:00 AM — 1.5 cups high-protein kibble</li><li>6:00 PM — 1.5 cups kibble + omega-3</li></ul></div>
        <div class="info-card"><h4>Supplements</h4><p style="color: var(--text-secondary); margin: 0;">Daily Probiotic &amp; Omega Soft Chews.</p></div>
      </div>
    `;

    const petLogs = state.activityLogs.filter((l) => !l.petId || l.petId === pet._id);
    qs('#tab-activity').innerHTML = `
      <div class="info-card">
        <h4>Recent Activity &amp; Care Log</h4>
        <ul class="info-list" style="margin-bottom: 14px;">${
          petLogs.length
            ? petLogs.map((l) => `<li><strong>${escapeHtml(l.date)}</strong> — ${escapeHtml(l.title)} (${escapeHtml(l.type)})</li>`).join('')
            : '<li>No logs recorded yet.</li>'
        }</ul>
        <form id="inlineActivityForm" style="display:flex; gap:8px;">
          <input type="text" id="inlineActivityInput" class="form-control" placeholder="Log walk, meal, or medication..." required>
          <button type="submit" class="btn btn-primary btn-small">Log</button>
        </form>
      </div>
    `;
    qs('#inlineActivityForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const title = qs('#inlineActivityInput').value.trim();
      if (!title) return;
      await addActivityLogEntry(pet._id, title, 'Activity');
      renderPetProfile(pet);
      showToast(`Logged activity for ${pet.name}`);
    });

    qs('#tab-records').innerHTML = `
      <div class="info-card"><h4>Stored Veterinary Documents</h4><ul class="info-list"><li>2026 Annual Wellness Certificate.pdf</li><li>Rabies &amp; DHPP Immunization Card.pdf</li></ul></div>
    `;
  }

  async function addActivityLogEntry(petId, title, type = 'Activity') {
    let entry = { id: `log-${Date.now()}`, petId, date: 'Just now', title, type };
    try {
      entry = await apiFetch('/api/v1/activity-logs', {
        method: 'POST',
        body: JSON.stringify({ petId, title, type }),
      });
    } catch (_err) {}
    state.activityLogs.unshift(entry);
  }

  function openEditPetModal(pet) {
    openModal(`
      <h2 style="margin-top: 0;">Edit ${escapeHtml(pet.name)}</h2>
      <form id="editPetForm">
        <div class="form-group"><label for="editPetName">Pet Name</label><input class="form-control" id="editPetName" value="${escapeHtml(pet.name)}" required></div>
        <div class="form-grid-2">
          <div class="form-group"><label for="editPetBreed">Breed</label><input class="form-control" id="editPetBreed" value="${escapeHtml(pet.breed)}" required></div>
          <div class="form-group"><label for="editPetStatus">Status</label>
            <select class="form-control" id="editPetStatus">
              <option value="not_available" ${pet.status === 'not_available' ? 'selected' : ''}>Family Pet</option>
              <option value="adoptable" ${pet.status === 'adoptable' ? 'selected' : ''}>Adoptable</option>
              <option value="for_sale" ${pet.status === 'for_sale' ? 'selected' : ''}>Available</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label for="editPetAge">Age (yrs)</label><input type="number" min="0" max="30" class="form-control" id="editPetAge" value="${pet.age || 2}" required></div>
          <div class="form-group"><label for="editPetWeight">Weight (kg)</label><input type="number" min="1" max="120" class="form-control" id="editPetWeight" value="${pet.weight || 20}" required></div>
        </div>
        <div class="form-group"><label for="editPetWellness">Wellness Score (${pet.wellness || 92}%)</label><input type="range" min="50" max="100" class="form-control" id="editPetWellness" value="${pet.wellness || 92}"></div>
        <div class="form-group"><label for="editPetDesc">Notes</label><textarea class="form-control" id="editPetDesc" rows="2">${escapeHtml(pet.description || '')}</textarea></div>
        <button type="submit" class="btn btn-primary" style="width:100%;">Save Changes</button>
      </form>
    `);

    qs('#editPetForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const payload = {
        name: qs('#editPetName').value.trim(),
        breed: qs('#editPetBreed').value.trim(),
        status: qs('#editPetStatus').value,
        age: Number(qs('#editPetAge').value) || 1,
        weight: Number(qs('#editPetWeight').value) || 15,
        wellness: Number(qs('#editPetWellness').value) || 92,
        description: qs('#editPetDesc').value.trim(),
      };
      Object.assign(pet, payload);
      if (state.token) {
        try {
          await apiFetch(`/api/v1/pets/${encodeURIComponent(pet._id)}`, {
            method: 'PUT',
            body: JSON.stringify(payload),
          });
        } catch (_err) {}
      }
      renderFeaturedPets();
      renderDashboard();
      renderPetProfile(pet);
      closeModal();
      showToast(`Updated ${pet.name}'s profile!`);
    });
  }

  async function handleDeletePet(pet) {
    if (state.pets.length <= 1) {
      showToast('Keep at least one pet profile in your dashboard.', 'error');
      return;
    }
    if (state.token) {
      try {
        await apiFetch(`/api/v1/pets/${encodeURIComponent(pet._id)}`, { method: 'DELETE' });
      } catch (_err) {}
    }
    state.pets = state.pets.filter((p) => p._id !== pet._id);
    state.selectedPet = state.pets[0] || null;
    renderFeaturedPets();
    renderDashboard();
    switchPage('pets');
    showToast(`Removed ${pet.name}`, 'info');
  }

  function wireProfileTabs() {
    qsa('.profile-tabs .tab-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const tabId = btn.dataset.tab;
        qsa('.profile-tabs .tab-btn').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        qsa('.tab-pane').forEach((pane) => {
          pane.classList.add('hidden');
          pane.classList.remove('active');
        });
        const target = qs(`#tab-${tabId}`);
        if (target) {
          target.classList.remove('hidden');
          target.classList.add('active');
        }
      });
    });
  }

  function openAddPetModal(prefillImage = '', prefillBreed = '') {
    openModal(`
      <h2 style="margin-top: 0;">Add Your Pet</h2>
      <form id="addPetForm">
        <div class="form-group">
          <label for="petNameInput">Pet Name</label>
          <input class="form-control" id="petNameInput" required placeholder="e.g., Charlie">
        </div>
        <div class="form-grid-2">
          <div class="form-group">
            <label for="petSpeciesInput">Species</label>
            <select class="form-control" id="petSpeciesInput">
              <option value="Dog">Dog</option>
              <option value="Cat">Cat</option>
            </select>
          </div>
          <div class="form-group">
            <label for="petBreedInput">Breed</label>
            <select class="form-control" id="petBreedInput">
              ${BREEDS_DATA.map((b) => `<option value="${escapeHtml(b.name)}" ${b.name === prefillBreed ? 'selected' : ''}>${escapeHtml(b.name)}</option>`).join('')}
              <option value="Mixed Breed">Mixed Breed</option>
            </select>
          </div>
        </div>
        <div class="form-grid-2">
          <div class="form-group"><label for="petAgeInput">Age (years)</label><input type="number" min="0" max="30" class="form-control" id="petAgeInput" value="2" required></div>
          <div class="form-group"><label for="petGenderInput">Gender</label><select class="form-control" id="petGenderInput"><option value="male">Male</option><option value="female">Female</option></select></div>
        </div>
        <div class="form-group"><label for="petDescInput">Notes</label><textarea class="form-control" id="petDescInput" rows="2" placeholder="Personality, favorite activities..."></textarea></div>
        <button type="submit" class="btn btn-primary" style="width: 100%;">Save Pet Profile</button>
      </form>
    `);

    qs('#addPetForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = qs('#petNameInput').value.trim();
      const species = qs('#petSpeciesInput').value;
      const breed = qs('#petBreedInput').value;
      const age = Number(qs('#petAgeInput').value) || 1;
      const gender = qs('#petGenderInput').value;
      const description = qs('#petDescInput').value.trim() || 'Happy, active companion.';
      const breedMatch = BREEDS_DATA.find((b) => b.name === breed);
      const image = prefillImage || (breedMatch ? breedMatch.img : '/public/golden_retriever.jpg');

      let created = {
        _id: `pet-${Date.now()}`,
        name,
        species,
        breed,
        age,
        weight: 18,
        gender,
        status: 'not_available',
        images: [image],
        description,
        healthRecords: ['Initial Wellness Checkup'],
        wellness: 91,
      };

      if (state.token) {
        try {
          created = await apiFetch('/api/v1/pets', {
            method: 'POST',
            body: JSON.stringify({ name, species, breed, age, gender, description, images: [image] }),
          });
        } catch (err) {
          showToast(err.message || 'Sign in to persist new pets across restarts', 'error');
        }
      }

      state.pets.unshift(created);
      state.selectedPet = created;
      renderFeaturedPets();
      renderDashboard();
      renderPetProfile(created);
      updateAuthUI();
      pushNotification(`Added new pet profile: ${name} (${breed})`);
      closeModal();
      showToast(`${name} added to your pets!`);
      switchPage('pets');
    });
  }

  function wireDashboardActions() {
    qs('#pets-page .btn-small')?.addEventListener('click', () => openAddPetModal());
    qsa('#pets-page .action-grid .action-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const label = btn.innerText.trim();
        if (label.includes('Health Check')) {
          switchPage('ai');
          qs('#chatInput')?.focus();
          return;
        }
        if (label.includes('Appointments')) {
          switchPage('services');
          return;
        }
        openModal(`
          <h2 style="margin-top: 0;">${escapeHtml(label)}</h2>
          <form id="quickLogForm">
            <div class="form-group"><label for="quickLogNote">Entry Details for ${escapeHtml(state.selectedPet?.name || 'your pet')}</label><input class="form-control" id="quickLogNote" required placeholder="e.g., 30-minute walk or vitamin dose"></div>
            <button type="submit" class="btn btn-primary" style="width: 100%;">Save Log</button>
          </form>
        `);
        qs('#quickLogForm')?.addEventListener('submit', async (e) => {
          e.preventDefault();
          const note = qs('#quickLogNote').value.trim();
          await addActivityLogEntry(state.selectedPet?._id || '', note, label);
          if (state.selectedPet) renderPetProfile(state.selectedPet);
          closeModal();
          showToast(`Logged: ${note}`);
        });
      });
    });
  }

  // ==================== PETATLAS GOOGLE GEMINI CHATBOT ====================

  function formatChatText(raw) {
    let safe = escapeHtml(raw || '');
    safe = safe.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    safe = safe.replace(/`([^`]+)`/g, '<code>$1</code>');
    safe = safe.replace(/\n/g, '<br>');
    return safe;
  }

  function updateChatPetBadge() {
    const el = qs('#chatPetBadge');
    if (!el) return;
    if (state.selectedPet) {
      el.textContent = `🐾 Active Pet: ${state.selectedPet.name} (${state.selectedPet.breed})`;
    } else {
      el.textContent = '🐾 General Pet Assistant';
    }
  }

  async function syncChatStatus() {
    const badge = qs('#geminiStatusBadge');
    try {
      const status = await apiFetch('/api/v1/chat/status');
      state.chat.configured = Boolean(status.configured);
      state.chat.model = status.model || 'gemini-2.5-flash';
      if (badge) {
        badge.textContent = state.chat.configured
          ? `✨ Google Gemini Live (${state.chat.model})`
          : '✨ PetAtlas Smart Assistant';
      }
    } catch (_err) {
      if (badge) badge.textContent = '✨ PetAtlas Smart Assistant';
    }
  }

  function renderChatMessages() {
    const container = qs('#chatMessages');
    if (!container) return;

    const welcomeHtml =
      state.chat.messages.length === 0
        ? `
          <div class="chat-msg model">
            <div class="chat-avatar">✨</div>
            <div class="chat-bubble">
              <strong>Hi ${escapeHtml(state.user?.name || 'there')}! I'm the PetAtlas Gemini Assistant.</strong><br>
              Ask me anything about <strong>${escapeHtml(state.selectedPet?.name || 'your pet')}</strong> — diet &amp; meal plans, symptom triage, ingredient safety, breed care, or training tips. You can also attach a photo with 📎!
            </div>
          </div>
        `
        : '';

    const itemsHtml = state.chat.messages
      .map(
        (m, idx) => `
        <div class="chat-msg ${m.role === 'user' ? 'user' : 'model'}">
          <div class="chat-avatar">${m.role === 'user' ? escapeHtml((state.user?.name || 'Y').charAt(0).toUpperCase()) : '✨'}</div>
          <div class="chat-bubble">
            ${m.imageDataUrl ? `<img src="${escapeHtml(m.imageDataUrl)}" alt="Uploaded pet attachment" class="chat-bubble-img">` : ''}
            <div>${formatChatText(m.text)}</div>
            ${
              m.role === 'model'
                ? `<div class="chat-meta">
                    <span>${escapeHtml(m.live ? `Google Gemini (${m.model || state.chat.model})` : 'PetAtlas Guide')}</span>
                    ${m.suggestVetMap ? `<button type="button" class="btn btn-outline btn-small" data-chat-vets="${idx}" style="padding:2px 8px; font-size:11px;">🗺️ Open Vet &amp; Maps</button>` : ''}
                  </div>`
                : ''
            }
          </div>
        </div>
      `
      )
      .join('');

    const typingHtml = state.chat.loading
      ? `
        <div class="chat-msg model">
          <div class="chat-avatar">✨</div>
          <div class="chat-bubble">
            <div class="typing-dots"><span></span><span></span><span></span></div>
          </div>
        </div>
      `
      : '';

    container.innerHTML = welcomeHtml + itemsHtml + typingHtml;
    container.scrollTop = container.scrollHeight;

    qsa('[data-chat-vets]', container).forEach((btn) => {
      btn.addEventListener('click', () => switchPage('services'));
    });
  }

  function renderPendingChatImage() {
    const bar = qs('#chatImagePreviewBar');
    if (!bar) return;
    if (!state.chat.pendingImage) {
      bar.classList.add('hidden');
      bar.innerHTML = '';
      return;
    }
    bar.classList.remove('hidden');
    bar.innerHTML = `
      <img src="${escapeHtml(state.chat.pendingImage)}" alt="Attachment preview">
      <span>Photo ready for Gemini Vision</span>
      <button type="button" class="btn btn-outline btn-small" id="removeChatImgBtn" style="margin-left:auto; padding:3px 8px;">Remove</button>
    `;
    qs('#removeChatImgBtn')?.addEventListener('click', () => {
      state.chat.pendingImage = '';
      if (qs('#chatImageInput')) qs('#chatImageInput').value = '';
      renderPendingChatImage();
    });
  }

  async function sendChatPrompt(text) {
    const trimmed = String(text || '').trim();
    if ((!trimmed && !state.chat.pendingImage) || state.chat.loading) return;

    const userMsg = {
      role: 'user',
      text: trimmed || 'Please analyze this photo for my pet.',
      imageDataUrl: state.chat.pendingImage || '',
    };

    state.chat.messages.push(userMsg);
    state.chat.pendingImage = '';
    if (qs('#chatImageInput')) qs('#chatImageInput').value = '';
    if (qs('#chatInput')) qs('#chatInput').value = '';
    renderPendingChatImage();

    state.chat.loading = true;
    renderChatMessages();

    const sendBtn = qs('#chatSendBtn');
    setButtonBusy(sendBtn, true, 'Send ✨', 'Thinking...');

    try {
      const petContext = state.selectedPet
        ? {
            name: state.selectedPet.name,
            species: state.selectedPet.species,
            breed: state.selectedPet.breed,
            age: state.selectedPet.age,
            weight: state.selectedPet.weight,
            wellness: state.selectedPet.wellness,
            healthRecords: state.selectedPet.healthRecords,
          }
        : undefined;

      const res = await apiFetch('/api/v1/chat', {
        method: 'POST',
        body: JSON.stringify({
          messages: state.chat.messages,
          petContext,
        }),
      });

      state.chat.messages.push({
        role: 'model',
        text: res.reply,
        live: Boolean(res.live),
        model: res.model,
        suggestVetMap: Boolean(res.suggestVetMap),
      });
      await syncChatStatus();
    } catch (err) {
      state.chat.messages.push({
        role: 'model',
        text: err.message || 'Unable to process your question right now. Please try again.',
        live: false,
      });
      showToast(err.message || 'Chat request failed', 'error');
    } finally {
      state.chat.loading = false;
      setButtonBusy(sendBtn, false, 'Send ✨');
      renderChatMessages();
    }
  }

  function initGeminiChat() {
    updateChatPetBadge();
    syncChatStatus();
    renderChatMessages();

    qs('#geminiChatForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      sendChatPrompt(qs('#chatInput')?.value || '');
    });

    qsa('#chatPromptChips .chat-chip').forEach((chip) => {
      chip.addEventListener('click', () => {
        sendChatPrompt(chip.dataset.prompt || chip.textContent);
      });
    });

    qs('#chatAttachBtn')?.addEventListener('click', () => qs('#chatImageInput')?.click());
    qs('#chatImageInput')?.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        state.chat.pendingImage = String(reader.result || '');
        renderPendingChatImage();
      };
      reader.readAsDataURL(file);
    });

    qs('#clearChatBtn')?.addEventListener('click', () => {
      state.chat.messages = [];
      renderChatMessages();
      showToast('Conversation cleared', 'info');
    });
  }

  // ==================== LIVE GOOGLE MAPS + GENUINE VET / MEDICINE / FOOD FINDER ====================

  function setMapMode(mode) {
    state.mapMode = mode;
    const leafletBox = qs('#leafletMapBox');
    const googleFrame = qs('#googleMapFrame');
    qs('#interactiveMapModeBtn')?.classList.toggle('active', mode === 'interactive');
    qs('#googleMapModeBtn')?.classList.toggle('active', mode === 'google');

    if (mode === 'interactive') {
      leafletBox?.classList.remove('hidden');
      googleFrame?.classList.add('hidden');
      setTimeout(() => state.leafletMap?.invalidateSize(), 100);
    } else {
      leafletBox?.classList.add('hidden');
      googleFrame?.classList.remove('hidden');
    }
  }

  function renderLeafletMap(center, places) {
    const container = qs('#leafletMapBox');
    if (!container) return;

    if (typeof window.L === 'undefined') {
      // Fallback gracefully to Google Maps iframe if Leaflet CDN is unavailable
      setMapMode('google');
      return;
    }

    if (!state.leafletMap) {
      state.leafletMap = window.L.map(container).setView([center.lat, center.lng], 13);
      window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(state.leafletMap);
    } else {
      state.leafletMap.setView([center.lat, center.lng], 13);
    }

    state.leafletMarkers.forEach((m) => m.remove());
    state.leafletMarkers = [];

    const centerMarker = window.L.circleMarker([center.lat, center.lng], {
      radius: 9,
      fillColor: '#ef4444',
      color: '#ffffff',
      weight: 2,
      fillOpacity: 0.95,
    })
      .addTo(state.leafletMap)
      .bindPopup(`<strong>📍 ${escapeHtml(center.displayName)}</strong><br>Search Center`);
    state.leafletMarkers.push(centerMarker);

    const bounds = [[center.lat, center.lng]];
    places.forEach((p) => {
      const color = p.category === 'veterinary' ? '#10b981' : p.category === 'pharmacy' ? '#3b82f6' : '#f59e0b';
      const marker = window.L.circleMarker([p.lat, p.lng], {
        radius: 8,
        fillColor: color,
        color: '#ffffff',
        weight: 2,
        fillOpacity: 0.92,
      }).addTo(state.leafletMap);

      marker.bindPopup(`
        <div style="min-width: 220px;">
          <img src="${escapeHtml(p.photo)}" alt="${escapeHtml(p.name)}" style="width:100%;height:90px;object-fit:cover;border-radius:8px;margin-bottom:6px;">
          <div style="font-weight:700;font-size:14px;">${escapeHtml(p.name)}</div>
          <div style="font-size:11px;color:#059669;font-weight:700;margin-bottom:4px;">${escapeHtml(p.categoryLabel)}</div>
          <div style="font-size:12px;margin-bottom:3px;">🛣️ <strong>Street:</strong> ${escapeHtml(p.street)}</div>
          <div style="font-size:12px;margin-bottom:3px;">📍 ${escapeHtml(p.address)}</div>
          <div style="font-size:12px;margin-bottom:6px;">📞 ${escapeHtml(p.phone)}</div>
          <a href="${escapeHtml(p.googleMapsUrl)}" target="_blank" rel="noopener" style="color:#059669;font-weight:700;">Open in Google Maps →</a>
        </div>
      `);
      state.leafletMarkers.push(marker);
      bounds.push([p.lat, p.lng]);
    });

    if (bounds.length > 1) {
      state.leafletMap.fitBounds(bounds, { padding: [30, 30], maxZoom: 14 });
    }
    setTimeout(() => state.leafletMap?.invalidateSize(), 150);
  }

  async function searchRealPlaces({ location, lat, lng, category } = {}) {
    const servicesGrid = qs('#servicesGrid');
    const statusText = qs('#mapStatusText');
    const locQuery = location ?? (qs('#citySearchInput')?.value.trim() || 'Austin, TX');
    const cat = category ?? (qs('#placeCategorySelect')?.value || 'all');

    if (statusText) {
      statusText.textContent = `Searching live veterinary hospitals, doctors, pharmacies, and pet food stores in ${locQuery || 'your area'}...`;
    }
    if (servicesGrid) {
      servicesGrid.innerHTML = `<div class="info-card" style="grid-column: 1 / -1; text-align: center;">Loading genuine local clinics, medicine stores, and pet shops...</div>`;
    }

    try {
      const params = new URLSearchParams({ category: cat });
      if (typeof lat === 'number' && typeof lng === 'number') {
        params.set('lat', String(lat));
        params.set('lng', String(lng));
      } else {
        params.set('location', locQuery);
      }

      const data = await apiFetch(`/api/v1/places/search?${params.toString()}`);
      state.placesData = data;

      if (qs('#citySearchInput') && data.center?.city) {
        qs('#citySearchInput').value = data.center.state
          ? `${data.center.city}, ${data.center.state}`
          : data.center.city;
      }

      const googleFrame = qs('#googleMapFrame');
      if (googleFrame && data.googleEmbedUrl) {
        googleFrame.src = data.googleEmbedUrl;
      }

      renderLeafletMap(data.center, data.places || []);

      if (statusText) {
        statusText.textContent = `Showing ${data.total} genuine places near ${data.center.displayName}`;
      }

      renderPlacesCards(data.places || []);
    } catch (err) {
      if (statusText) statusText.textContent = err.message || 'Location lookup failed';
      if (servicesGrid) {
        servicesGrid.innerHTML = `<div class="info-card" style="grid-column: 1 / -1;">${escapeHtml(err.message)}. Try entering a city and state such as "Austin, TX" or "Mumbai, Maharashtra".</div>`;
      }
    }
  }

  function renderPlacesCards(places) {
    const servicesGrid = qs('#servicesGrid');
    if (!servicesGrid) return;

    if (!places.length) {
      servicesGrid.innerHTML = `<div class="info-card" style="grid-column: 1 / -1;">No matching veterinary clinics, pharmacies, or pet food stores were found in that search radius. Try switching category to "All" or searching a nearby major city.</div>`;
      return;
    }

    servicesGrid.innerHTML = places
      .map(
        (p, idx) => `
        <div class="service-card" data-place-idx="${idx}">
          <div class="service-image" style="background-image: url('${escapeHtml(p.photo)}')"></div>
          <div class="service-body">
            <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:6px;">
              <div class="service-type" style="margin:0;">${escapeHtml(p.categoryLabel)}</div>
              <span class="badge-pill">${p.distanceKm} km</span>
            </div>
            <div class="service-name">${escapeHtml(p.name)}</div>
            <p class="place-detail-line">🛣️ <strong>Street:</strong> ${escapeHtml(p.street)}</p>
            <p class="place-detail-line">📍 ${escapeHtml(p.address)}</p>
            <p class="place-detail-line">👨‍⚕️ ${escapeHtml(p.doctorOrOperator)} · ${escapeHtml(p.specialty)}</p>
            <p class="place-detail-line">🕒 ${escapeHtml(p.openingHours)}</p>
            <p class="place-detail-line">📞 ${
              p.phone.startsWith('+') || /\d{3}/.test(p.phone)
                ? `<a class="place-phone-link" href="tel:${escapeHtml(p.phone)}">${escapeHtml(p.phone)}</a>`
                : escapeHtml(p.phone)
            }</p>
            <div class="place-actions-row">
              <button class="service-btn" data-pin-idx="${idx}" style="background: var(--primary-light); color: var(--primary-dark);">Pin on Map</button>
              <a class="service-btn" href="${escapeHtml(p.directionsUrl)}" target="_blank" rel="noopener" style="background: #eff6ff; color: #1d4ed8; text-align:center; text-decoration:none;">Google Directions</a>
              <button class="service-btn" data-book-idx="${idx}" style="background: var(--primary); color: white;">Book</button>
            </div>
          </div>
        </div>
      `
      )
      .join('');

    qsa('[data-pin-idx]', servicesGrid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = places[Number(btn.dataset.pinIdx)];
        if (!p) return;
        const googleFrame = qs('#googleMapFrame');
        if (googleFrame) {
          googleFrame.src = `https://maps.google.com/maps?q=${encodeURIComponent(`${p.name} ${p.address}`)}&output=embed`;
        }
        if (state.leafletMap && state.mapMode === 'interactive') {
          state.leafletMap.setView([p.lat, p.lng], 16);
          const marker = state.leafletMarkers[Number(btn.dataset.pinIdx) + 1];
          marker?.openPopup();
        }
        qs('.map-section')?.scrollIntoView({ behavior: 'smooth' });
      });
    });

    qsa('[data-book-idx]', servicesGrid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = places[Number(btn.dataset.bookIdx)];
        if (p) openBookingModal(p);
      });
    });
  }

  function openBookingModal(place) {
    openModal(`
      <h2 style="margin-top: 0;">Book Visit: ${escapeHtml(place.name)}</h2>
      <p style="color: var(--text-secondary); font-size: 13px;">📍 ${escapeHtml(place.address)}<br>📞 ${escapeHtml(place.phone)}</p>
      <form id="bookServiceForm">
        <div class="form-group">
          <label for="bookPetSelect">Select Pet</label>
          <select class="form-control" id="bookPetSelect">
            ${state.pets.map((p) => `<option value="${escapeHtml(p.name)}">${escapeHtml(p.name)} (${escapeHtml(p.breed)})</option>`).join('')}
          </select>
        </div>
        <div class="form-group"><label for="bookDateInput">Preferred Date</label><input type="date" class="form-control" id="bookDateInput" required></div>
        <div class="form-group"><label for="bookReasonInput">Visit Reason</label><input class="form-control" id="bookReasonInput" required placeholder="e.g., Vaccination, medicine pickup, consultation"></div>
        <button type="submit" class="btn btn-primary" style="width: 100%;">Confirm Appointment</button>
      </form>
    `);
    qs('#bookServiceForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const petName = qs('#bookPetSelect').value;
      const date = qs('#bookDateInput').value;
      const reason = qs('#bookReasonInput').value.trim();
      try {
        const appt = await apiFetch('/api/v1/appointments', {
          method: 'POST',
          body: JSON.stringify({
            providerName: place.name,
            address: place.address,
            phone: place.phone,
            petName,
            date,
            reason,
          }),
        });
        state.appointments.unshift(appt);
        updateAuthUI();
      } catch (_err) {}
      pushNotification(`Appointment booked: ${petName} at ${place.name} (${date})`);
      closeModal();
      showToast(`Appointment saved for ${petName} at ${place.name} on ${date}!`);
    });
  }

  function wireServicesAndMap() {
    qs('#searchPlacesBtn')?.addEventListener('click', () => searchRealPlaces());
    qs('#placeCategorySelect')?.addEventListener('change', () => searchRealPlaces());
    qs('#citySearchInput')?.addEventListener('keyup', (e) => {
      if (e.key === 'Enter') searchRealPlaces();
    });

    qs('#interactiveMapModeBtn')?.addEventListener('click', () => setMapMode('interactive'));
    qs('#googleMapModeBtn')?.addEventListener('click', () => setMapMode('google'));

    qs('#useMyLocationBtn')?.addEventListener('click', () => {
      if (!navigator.geolocation) {
        showToast('Browser geolocation is unavailable; enter a city or state instead.', 'error');
        return;
      }
      showToast('Detecting your current location...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          searchRealPlaces({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        },
        () => {
          showToast('Location permission denied — enter any city or state manually.', 'error');
        },
        { timeout: 8000 }
      );
    });
  }

  // ==================== MARKETPLACE ====================

  function getCartCount() {
    return state.cart.reduce((sum, item) => sum + (item.qty || 1), 0);
  }

  function updateCartButtonLabel() {
    const btn = qs('#cartSummaryBtn');
    if (btn) btn.textContent = `🛒 Cart (${getCartCount()})`;
  }

  function renderMarketplace() {
    const productGrid = qs('#productsGrid');
    if (!productGrid) return;

    updateCartButtonLabel();

    let filtered =
      state.activeCategory === 'All'
        ? [...state.products]
        : state.products.filter((p) => (p.category || '').toLowerCase() === state.activeCategory.toLowerCase());

    if (state.marketQuery) {
      const q = state.marketQuery.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          (p.title || p.name || '').toLowerCase().includes(q) ||
          (p.description || '').toLowerCase().includes(q) ||
          (p.category || '').toLowerCase().includes(q)
      );
    }

    if (state.marketSort === 'price-asc') {
      filtered.sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (state.marketSort === 'price-desc') {
      filtered.sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    } else if (state.marketSort === 'rating') {
      filtered.sort((a, b) => Number(b.ratings || 0) - Number(a.ratings || 0));
    }

    if (!filtered.length) {
      productGrid.innerHTML = `<div class="info-card" style="grid-column: 1 / -1;">No products match your filters. Try clearing search or choosing "All".</div>`;
      return;
    }

    productGrid.innerHTML = filtered
      .map((p) => {
        const img = resolveImage(p.images?.[0] || p.image);
        return `
          <div class="product-card">
            <div class="product-image" style="background-image: url('${img}')"></div>
            <div class="product-body">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:6px;">
                <div class="product-category">${escapeHtml(p.category)}</div>
                <span style="font-size:12px; color:#f59e0b; font-weight:700;">★ ${Number(p.ratings || 4.8).toFixed(1)}</span>
              </div>
              <div class="product-name">${escapeHtml(p.title || p.name)}</div>
              <p style="font-size:12px; color:var(--text-secondary); margin:0 0 10px; min-height:36px;">${escapeHtml((p.description || '').slice(0, 72))}${(p.description || '').length > 72 ? '...' : ''}</p>
              <div class="product-price">$${Number(p.price || 0).toFixed(2)}</div>
              <button class="product-btn" data-add-cart="${escapeHtml(p._id)}">Add to Cart</button>
            </div>
          </div>
        `;
      })
      .join('');

    qsa('[data-add-cart]', productGrid).forEach((btn) => {
      btn.addEventListener('click', () => {
        const prod = state.products.find((p) => p._id === btn.dataset.addCart);
        if (!prod) return;
        const existing = state.cart.find((c) => c._id === prod._id);
        if (existing) {
          existing.qty = (existing.qty || 1) + 1;
        } else {
          state.cart.push({ ...prod, qty: 1 });
        }
        updateCartButtonLabel();
        showToast(`Added "${prod.title}" to cart`);
      });
    });
  }

  function openCartModal() {
    const total = state.cart.reduce((sum, item) => sum + Number(item.price || 0) * (item.qty || 1), 0);
    openModal(`
      <h2 style="margin-top: 0;">🛒 Your Cart (${getCartCount()})</h2>
      ${
        state.cart.length === 0
          ? '<p style="color: var(--text-secondary);">Your cart is empty. Browse food, toys, beds, and grooming essentials!</p>'
          : `
            <div style="margin-bottom: 14px;">
              ${state.cart
                .map(
                  (item) => `
                  <div class="cart-row">
                    <div>
                      <strong>${escapeHtml(item.title)}</strong>
                      <div style="font-size:12px; color:var(--text-secondary);">$${Number(item.price).toFixed(2)} each</div>
                    </div>
                    <div class="qty-stepper">
                      <button type="button" class="qty-btn" data-cart-dec="${escapeHtml(item._id)}">−</button>
                      <span style="min-width:20px; text-align:center; font-weight:700;">${item.qty || 1}</span>
                      <button type="button" class="qty-btn" data-cart-inc="${escapeHtml(item._id)}">+</button>
                      <button type="button" class="qty-btn" data-cart-del="${escapeHtml(item._id)}" title="Remove">✕</button>
                    </div>
                  </div>
                `
                )
                .join('')}
            </div>
            <p style="font-size: 18px; font-weight: 700; margin: 8px 0 14px;">Total: $${total.toFixed(2)}</p>
            <form id="checkoutForm">
              <div class="form-group">
                <label for="shipAddrInput">Delivery Address</label>
                <input class="form-control" id="shipAddrInput" value="123 Pet Atlas Lane" required>
              </div>
              <div class="form-grid-2">
                <div class="form-group">
                  <label for="shipCityInput">City</label>
                  <input class="form-control" id="shipCityInput" value="Austin" required>
                </div>
                <div class="form-group">
                  <label for="payMethodSelect">Payment</label>
                  <select class="form-control" id="payMethodSelect">
                    <option value="card">Card</option>
                    <option value="upi">UPI</option>
                    <option value="cod">Cash on Delivery</option>
                  </select>
                </div>
              </div>
              <div style="display: flex; gap: 10px;">
                <button type="submit" class="btn btn-primary" id="checkoutBtn" style="flex: 1;">Place Order ($${total.toFixed(2)})</button>
                <button type="button" class="btn btn-secondary" id="clearCartBtn">Clear</button>
              </div>
            </form>
          `
      }
    `);

    qsa('[data-cart-inc]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = state.cart.find((c) => c._id === b.dataset.cartInc);
        if (it) it.qty = (it.qty || 1) + 1;
        updateCartButtonLabel();
        openCartModal();
      })
    );
    qsa('[data-cart-dec]').forEach((b) =>
      b.addEventListener('click', () => {
        const it = state.cart.find((c) => c._id === b.dataset.cartDec);
        if (it) {
          it.qty = (it.qty || 1) - 1;
          if (it.qty <= 0) state.cart = state.cart.filter((c) => c._id !== it._id);
        }
        updateCartButtonLabel();
        openCartModal();
      })
    );
    qsa('[data-cart-del]').forEach((b) =>
      b.addEventListener('click', () => {
        state.cart = state.cart.filter((c) => c._id !== b.dataset.cartDel);
        updateCartButtonLabel();
        openCartModal();
      })
    );

    qs('#clearCartBtn')?.addEventListener('click', () => {
      state.cart = [];
      renderMarketplace();
      closeModal();
    });

    qs('#checkoutForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!state.token) {
        closeModal();
        showToast('Please sign in to save your order.', 'info');
        switchPage('login');
        return;
      }
      const address = qs('#shipAddrInput').value.trim();
      const city = qs('#shipCityInput').value.trim();
      const paymentMethod = qs('#payMethodSelect').value;
      try {
        await apiFetch('/api/v1/orders', {
          method: 'POST',
          body: JSON.stringify({
            orderItems: state.cart.map((c) => ({
              name: c.title,
              qty: c.qty || 1,
              image: resolveImage(c.images?.[0]),
              price: c.price,
              product: c._id,
            })),
            shippingAddress: { address, city, postalCode: '00000', country: 'US' },
            paymentMethod,
            itemsPrice: total,
            taxPrice: 0,
            shippingPrice: 0,
            totalPrice: total,
          }),
        });
        await loadAccountActivity();
        updateAuthUI();
      } catch (err) {
        showToast(err.message || 'Order submission failed', 'error');
        return;
      }
      pushNotification(`Order placed ($${total.toFixed(2)}) for delivery to ${city}`);
      state.cart = [];
      renderMarketplace();
      closeModal();
      showToast('Order placed successfully!');
    });
  }

  function wireMarketplaceFilters() {
    qsa('.marketplace-filters .filter-tag').forEach((tag) => {
      tag.addEventListener('click', () => {
        qsa('.marketplace-filters .filter-tag').forEach((t) => t.classList.remove('active'));
        tag.classList.add('active');
        state.activeCategory = tag.textContent.trim();
        renderMarketplace();
      });
    });
    qs('#marketSearchInput')?.addEventListener('input', (e) => {
      state.marketQuery = e.target.value.trim();
      renderMarketplace();
    });
    qs('#marketSortSelect')?.addEventListener('change', (e) => {
      state.marketSort = e.target.value;
      renderMarketplace();
    });
    qs('#cartSummaryBtn')?.addEventListener('click', openCartModal);
  }

  // ==================== COMMUNITY ====================

  function renderCommunity() {
    const communityFeed = qs('#communityFeed');
    if (!communityFeed) return;

    communityFeed.innerHTML = state.posts
      .map(
        (p) => `
        <div class="post" data-post-id="${p.id}">
          <div class="post-header">
            <div class="post-avatar" style="background: var(--primary); color: white; display: flex; align-items: center; justify-content: center; font-weight: 700;">${escapeHtml(p.avatar)}</div>
            <div class="post-author">
              <p class="post-author-name">${escapeHtml(p.author)} · <span style="color: var(--primary);">${escapeHtml(p.pet)}</span></p>
              <p class="post-time">${escapeHtml(p.time)}</p>
            </div>
            <button class="icon-btn" data-delete-post="${p.id}" title="Delete post" style="font-size:14px;">🗑️</button>
          </div>
          ${p.image ? `<div class="post-image" style="background-image: url('${escapeHtml(p.image)}')"></div>` : ''}
          <div class="post-content">
            <p class="post-text">${escapeHtml(p.content)}</p>
            ${p.comments?.length ? `<div class="comment-box">${p.comments.map((c) => `<div class="comment-item">💬 ${escapeHtml(c)}</div>`).join('')}</div>` : ''}
          </div>
          <div class="post-actions">
            <button class="post-action ${p.liked ? 'liked' : ''}" data-like-post="${p.id}">${p.liked ? '❤️' : '👍'} Like (${p.likes})</button>
            <button class="post-action" data-focus-comment="${p.id}">💬 Comment (${p.comments?.length || 0})</button>
            <button class="post-action" data-share-post="${p.id}">↗️ Share</button>
          </div>
          <form class="inline-comment-row" data-inline-comment="${p.id}">
            <input type="text" class="form-control" placeholder="Write a quick comment and press Enter..." required>
            <button type="submit" class="btn btn-primary btn-small">Post</button>
          </form>
        </div>
      `
      )
      .join('');

    qsa('[data-like-post]', communityFeed).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.likePost);
        try {
          const updated = await apiFetch(`/api/v1/posts/${id}/like`, { method: 'POST' });
          const idx = state.posts.findIndex((x) => x.id === id);
          if (idx >= 0) state.posts[idx] = updated;
          renderCommunity();
        } catch (_err) {}
      });
    });

    qsa('[data-focus-comment]', communityFeed).forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = Number(btn.dataset.focusComment);
        qs(`[data-inline-comment="${id}"] input`)?.focus();
      });
    });

    qsa('[data-inline-comment]', communityFeed).forEach((form) => {
      form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const id = Number(form.dataset.inlineComment);
        const input = form.querySelector('input');
        const comment = input?.value.trim();
        if (!comment) return;
        try {
          const updated = await apiFetch(`/api/v1/posts/${id}/comment`, {
            method: 'POST',
            body: JSON.stringify({ comment }),
          });
          const idx = state.posts.findIndex((x) => x.id === id);
          if (idx >= 0) state.posts[idx] = updated;
          renderCommunity();
          showToast('Comment posted!');
        } catch (_err) {}
      });
    });

    qsa('[data-delete-post]', communityFeed).forEach((btn) => {
      btn.addEventListener('click', async () => {
        const id = Number(btn.dataset.deletePost);
        try {
          await apiFetch(`/api/v1/posts/${id}`, { method: 'DELETE' });
          state.posts = state.posts.filter((p) => p.id !== id);
          renderCommunity();
          showToast('Post deleted', 'info');
        } catch (_err) {}
      });
    });

    qsa('[data-share-post]', communityFeed).forEach((btn) => {
      btn.addEventListener('click', () => showToast('Post link copied!'));
    });
  }

  function wireCommunityComposer() {
    qs('#newPostBtn')?.addEventListener('click', () => {
      let attachedDataUrl = '';
      openModal(`
        <h2 style="margin-top: 0;">Share Your Pet Moment</h2>
        <form id="newPostForm">
          <div class="form-group"><label for="postPetName">Pet Name</label><input class="form-control" id="postPetName" value="${escapeHtml(state.selectedPet?.name || 'Buddy')}" required></div>
          <div class="form-group"><label for="postContentInput">Message</label><textarea class="form-control" id="postContentInput" rows="3" required placeholder="Share a story or milestone..."></textarea></div>
          <div class="form-group">
            <label for="postImageInput">Attach Photo (Optional)</label>
            <input type="file" accept="image/*" class="form-control" id="postImageInput">
            <div id="postImgPreview" class="image-preview-box hidden"></div>
          </div>
          <button type="submit" class="btn btn-primary" style="width: 100%;">Publish Post</button>
        </form>
      `);
      qs('#postImageInput')?.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        const preview = qs('#postImgPreview');
        if (!file || !preview) return;
        const reader = new FileReader();
        reader.onload = () => {
          attachedDataUrl = String(reader.result || '');
          preview.innerHTML = `<img src="${attachedDataUrl}" alt="Post attachment preview">`;
          preview.classList.remove('hidden');
        };
        reader.readAsDataURL(file);
      });
      qs('#newPostForm')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const pet = qs('#postPetName').value.trim();
        const content = qs('#postContentInput').value.trim();
        const author = state.user?.name || 'Yash';
        try {
          const created = await apiFetch('/api/v1/posts', {
            method: 'POST',
            body: JSON.stringify({ author, pet, content, image: attachedDataUrl }),
          });
          state.posts.unshift(created);
          renderCommunity();
        } catch (_err) {}
        closeModal();
        showToast('Moment shared!');
      });
    });
  }

  // ==================== DISCOVER & ALL UPLOADED DATASETS GALLERY ====================

  async function loadGalleryPage(page = 1, shuffle = false) {
    state.gallery.page = page;
    const params = new URLSearchParams({
      dataset: state.gallery.dataset,
      species: state.gallery.species,
      breed: state.gallery.breed,
      q: state.gallery.q,
      page: String(page),
      limit: '24',
    });
    if (shuffle) params.set('shuffle', 'true');

    try {
      const data = await apiFetch(`/api/v1/gallery?${params.toString()}`);
      Object.assign(state.gallery, data);
      renderDiscover('datasets');
    } catch (err) {
      console.error('Gallery error:', err);
    }
  }

  function renderDiscover(tab = state.activeDiscoverTab) {
    state.activeDiscoverTab = tab;
    const discoverContent = qs('#discoverContent');
    if (!discoverContent) return;

    if (tab === 'datasets') {
      const g = state.gallery;
      const ds = g.datasets || {};
      discoverContent.innerHTML = `
        <div class="gallery-toolbar">
          <select class="form-control" id="galleryDatasetFilter" style="max-width: 240px;">
            <option value="all" ${g.dataset === 'all' ? 'selected' : ''}>All Uploaded Datasets (${g.totalUploaded.toLocaleString()})</option>
            <option value="public_dataset" ${g.dataset === 'public_dataset' ? 'selected' : ''}>Dog Breeds Dataset (${(ds.public_dataset || 0).toLocaleString()})</option>
            <option value="PetImages" ${g.dataset === 'PetImages' ? 'selected' : ''}>Cat &amp; Dog PetImages (${(ds.PetImages || 0).toLocaleString()})</option>
            <option value="archive_processed" ${g.dataset === 'archive_processed' ? 'selected' : ''}>Archive Processed (${(ds.archive_processed || 0).toLocaleString()})</option>
          </select>

          <select class="form-control" id="gallerySpeciesFilter" style="max-width: 160px;">
            <option value="all" ${g.species === 'all' ? 'selected' : ''}>All Species</option>
            <option value="dog" ${g.species === 'dog' ? 'selected' : ''}>Dogs</option>
            <option value="cat" ${g.species === 'cat' ? 'selected' : ''}>Cats</option>
          </select>

          <select class="form-control" id="galleryBreedFilter" style="max-width: 210px;">
            <option value="all">All Breeds</option>
            ${(g.breeds || []).map((b) => `<option value="${escapeHtml(b.toLowerCase())}" ${g.breed === b.toLowerCase() ? 'selected' : ''}>${escapeHtml(b)}</option>`).join('')}
          </select>

          <input type="text" class="form-control" id="gallerySearchInput" style="flex: 1; min-width: 180px;" placeholder="Search breed, species, or file..." value="${escapeHtml(g.q)}">
          <button class="btn btn-primary" id="gallerySearchBtn">Filter</button>
          <button class="btn btn-outline" id="galleryShuffleBtn" title="Load random pets">🎲 Surprise Me</button>
        </div>

        <div class="gallery-stats">
          Showing <strong>${g.items.length}</strong> of <strong>${g.total.toLocaleString()}</strong> matching photos (Page ${g.page} of ${g.totalPages.toLocaleString()})
        </div>

        <div class="pet-grid">
          ${g.items
            .map(
              (item, idx) => `
              <div class="pet-card" data-gallery-idx="${idx}">
                <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.breed)}" loading="lazy" class="pet-card-image" onerror="this.src='/public/golden_retriever.jpg'">
                <div class="pet-card-body">
                  <div class="pet-card-name">${escapeHtml(item.breed)}</div>
                  <div class="pet-card-breed">${escapeHtml(item.species)} · ${escapeHtml(item.dataset)}</div>
                  <button class="pet-card-action">Inspect Photo</button>
                </div>
              </div>
            `
            )
            .join('')}
        </div>

        <div class="pagination-bar">
          <button class="btn btn-outline btn-small" id="galPrevBtn" ${g.page <= 1 ? 'disabled' : ''}>← Previous</button>
          <span style="font-size: 14px; font-weight: 600;">Page ${g.page} / ${g.totalPages.toLocaleString()}</span>
          <button class="btn btn-outline btn-small" id="galNextBtn" ${g.page >= g.totalPages ? 'disabled' : ''}>Next →</button>
        </div>
      `;

      const applyFilters = () => {
        state.gallery.dataset = qs('#galleryDatasetFilter').value;
        state.gallery.species = qs('#gallerySpeciesFilter').value;
        state.gallery.breed = qs('#galleryBreedFilter').value;
        state.gallery.q = qs('#gallerySearchInput').value.trim();
        loadGalleryPage(1);
      };

      qs('#galleryDatasetFilter')?.addEventListener('change', applyFilters);
      qs('#gallerySpeciesFilter')?.addEventListener('change', applyFilters);
      qs('#galleryBreedFilter')?.addEventListener('change', applyFilters);
      qs('#gallerySearchBtn')?.addEventListener('click', applyFilters);
      qs('#galleryShuffleBtn')?.addEventListener('click', () => loadGalleryPage(1, true));
      qs('#gallerySearchInput')?.addEventListener('keyup', (e) => {
        if (e.key === 'Enter') applyFilters();
      });

      qs('#galPrevBtn')?.addEventListener('click', () => {
        if (state.gallery.page > 1) loadGalleryPage(state.gallery.page - 1);
      });
      qs('#galNextBtn')?.addEventListener('click', () => {
        if (state.gallery.page < state.gallery.totalPages) loadGalleryPage(state.gallery.page + 1);
      });

      qsa('[data-gallery-idx]', discoverContent).forEach((card) => {
        card.addEventListener('click', () => {
          const item = g.items[Number(card.dataset.galleryIdx)];
          if (!item) return;
          openModal(`
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.breed)}" style="width:100%;max-height:360px;object-fit:cover;border-radius:12px;margin-bottom:16px;" onerror="this.src='/public/golden_retriever.jpg'">
            <h2 style="margin:0 0 6px;">${escapeHtml(item.breed)} (${escapeHtml(item.species)})</h2>
            <p style="color:var(--text-secondary);margin:0 0 16px;">Dataset: <strong>${escapeHtml(item.dataset)}</strong> · File: ${escapeHtml(item.id)}</p>
            <button class="btn btn-primary" id="useAsPetPhotoBtn" style="width:100%;">Create Pet Profile With This Photo</button>
          `);
          qs('#useAsPetPhotoBtn')?.addEventListener('click', () => {
            openAddPetModal(item.image, item.breed);
          });
        });
      });
    } else if (tab === 'breeds') {
      discoverContent.innerHTML = `
        <div class="pet-grid">
          ${BREEDS_DATA.map(
            (b) => `
            <div class="pet-card" data-breed-name="${escapeHtml(b.name)}">
              <div class="pet-card-image" style="background-image: url('${b.img}')"></div>
              <div class="pet-card-body">
                <div class="pet-card-name">${escapeHtml(b.name)}</div>
                <div class="pet-card-breed">${b.count} in community</div>
                <button class="pet-card-action">Explore Breed</button>
              </div>
            </div>
          `
          ).join('')}
        </div>
      `;

      qsa('[data-breed-name]', discoverContent).forEach((card) => {
        card.addEventListener('click', () => {
          const breed = BREEDS_DATA.find((b) => b.name === card.dataset.breedName);
          if (!breed) return;
          openModal(`
            <img src="${breed.img}" alt="${escapeHtml(breed.name)}" style="width: 100%; height: 220px; object-fit: cover; border-radius: 12px; margin-bottom: 16px;">
            <h2 style="margin: 0 0 8px;">${escapeHtml(breed.name)}</h2>
            <p><strong>Temperament:</strong> ${escapeHtml(breed.temperament)}</p>
            <p><strong>Typical Size:</strong> ${escapeHtml(breed.size)}</p>
            <p><strong>Lifespan:</strong> ${escapeHtml(breed.lifespan)}</p>
            <button class="btn btn-primary" id="filterBreedPhotosBtn" style="width:100%;">Browse ${escapeHtml(breed.name)} Photos</button>
          `);
          qs('#filterBreedPhotosBtn')?.addEventListener('click', () => {
            closeModal();
            state.gallery.breed = breed.name.toLowerCase();
            state.gallery.dataset = 'public_dataset';
            qsa('.discover-tab').forEach((t) => t.classList.toggle('active', t.dataset.discover === 'datasets'));
            loadGalleryPage(1);
          });
        });
      });
    } else if (tab === 'adoption') {
      const adoptables = state.pets.filter((p) => p.status === 'adoptable');
      const list = adoptables.length ? adoptables : state.pets.slice(0, 3);
      discoverContent.innerHTML = `
        <div class="pet-grid">
          ${list
            .map((p) => {
              const img = resolveImage(p.images?.[0] || p.image);
              return `
                <div class="pet-card">
                  <div class="pet-card-image" style="background-image: url('${img}')"></div>
                  <div class="pet-card-body">
                    <div class="pet-card-name">${escapeHtml(p.name)}</div>
                    <div class="pet-card-breed">${escapeHtml(p.breed)} · ${p.age || 2}y</div>
                    <button class="pet-card-action" data-adopt-pet="${escapeHtml(p._id)}">Inquire to Adopt</button>
                  </div>
                </div>
              `;
            })
            .join('')}
        </div>
      `;
      qsa('[data-adopt-pet]', discoverContent).forEach((btn) => {
        btn.addEventListener('click', () => {
          const pet = state.pets.find((p) => p._id === btn.dataset.adoptPet);
          if (!pet) return;
          openModal(`
            <h2 style="margin-top: 0;">Adopt ${escapeHtml(pet.name)}</h2>
            <p style="color: var(--text-secondary);">${escapeHtml(pet.description)}</p>
            <form id="adoptForm">
              <div class="form-group"><label for="adoptMsgInput">Message to Shelter</label><textarea class="form-control" id="adoptMsgInput" rows="3" required placeholder="Tell us about your home & routine..."></textarea></div>
              <button type="submit" class="btn btn-primary" style="width: 100%;">Submit Adoption Inquiry</button>
            </form>
          `);
          qs('#adoptForm')?.addEventListener('submit', async (e) => {
            e.preventDefault();
            const message = qs('#adoptMsgInput').value.trim();
            try {
              await apiFetch('/api/v1/adoptions', {
                method: 'POST',
                body: JSON.stringify({
                  petId: pet._id,
                  petName: pet.name,
                  breed: pet.breed,
                  applicantName: state.user?.name || 'Pet Parent',
                  message,
                }),
              });
            } catch (_err) {}
            pushNotification(`Adoption inquiry submitted for ${pet.name}`);
            closeModal();
            showToast(`Adoption inquiry sent for ${pet.name}!`);
          });
        });
      });
    } else {
      discoverContent.innerHTML = `
        <div class="info-grid">
          <div class="info-card">
            <h4>Ethical & Health-Screened Breeding</h4>
            <p style="color: var(--text-secondary);">All breeding listings require OFA/hip evaluations, current vaccinations, and verified veterinary clearance.</p>
          </div>
          <div class="info-card">
            <h4>Golden Retriever — Certified Lineage</h4>
            <p style="color: var(--text-secondary);">Genetic panel clear · Age 3y</p>
            <button class="btn btn-outline" id="breedingConnectBtn">Request Health Certificates</button>
          </div>
        </div>
      `;
      qs('#breedingConnectBtn')?.addEventListener('click', () => showToast('Certificate request submitted!'));
    }
  }

  function wireDiscoverTabs() {
    qsa('.discover-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        qsa('.discover-tab').forEach((t) => t.classList.remove('active'));
        tab.classList.add('active');
        const target = tab.dataset.discover;
        if (target === 'datasets' && state.gallery.items.length === 0) {
          loadGalleryPage(1);
        } else {
          renderDiscover(target);
        }
      });
    });
  }

  // ==================== NAVIGATION & HEADER ACTIONS ====================

  function switchPage(pageId) {
    qsa('.page').forEach((p) => p.classList.add('hidden'));
    qs(`#${pageId}-page`)?.classList.remove('hidden');

    qsa('.nav-link').forEach((link) => link.classList.toggle('active', link.dataset.page === pageId));
    qsa('.mobile-nav-item').forEach((item) => item.classList.toggle('active', item.dataset.page === pageId));

    if (pageId === 'profile' && state.selectedPet) renderPetProfile(state.selectedPet);
    if (pageId === 'services' && !state.placesData && !state.placesLoading) {
      state.placesLoading = true;
      searchRealPlaces().finally(() => {
        state.placesLoading = false;
      });
    }
    if (pageId === 'services' && state.leafletMap) {
      setTimeout(() => state.leafletMap?.invalidateSize(), 120);
    }
    if (pageId === 'discover' && state.gallery.items.length === 0) {
      loadGalleryPage(1);
    }

    qs('.main-content')?.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function wireNavigation() {
    qs('.brand')?.addEventListener('click', () => switchPage('home'));

    qsa('.nav-link').forEach((link) => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        switchPage(link.dataset.page);
      });
    });

    qsa('.mobile-nav-item').forEach((item) => {
      item.addEventListener('click', (e) => {
        e.preventDefault();
        switchPage(item.dataset.page);
      });
    });

    qsa('.action-card[data-page]').forEach((card) => {
      card.addEventListener('click', () => switchPage(card.dataset.page));
    });

    qs('[data-action="add-pet"]')?.addEventListener('click', () => openAddPetModal());
    qs('[data-action="find-vets"]')?.addEventListener('click', () => switchPage('services'));
    qs('[data-action="explore"]')?.addEventListener('click', () => switchPage('discover'));
    qs('.featured-section .link-primary')?.addEventListener('click', (e) => {
      e.preventDefault();
      switchPage('discover');
    });

    qs('#modalCloseBtn')?.addEventListener('click', closeModal);
    qs('#appModal')?.addEventListener('click', (e) => {
      if (e.target.id === 'appModal') closeModal();
    });

    const openGlobalSearch = () => {
      openModal(`
        <h2 style="margin-top: 0;">Search PetAtlas <span class="badge-pill" style="vertical-align:middle;">Ctrl+K</span></h2>
        <div class="form-group"><input class="form-control" id="globalSearchInput" placeholder="Search pets, breeds, products, or enter a city for vets..."></div>
        <div id="globalSearchResults"></div>
      `);
      const input = qs('#globalSearchInput');
      const results = qs('#globalSearchResults');
      const run = () => {
        const q = (input?.value || '').trim().toLowerCase();
        if (!q) {
          results.innerHTML = `<p style="color: var(--text-secondary); font-size: 14px;">Try "Golden", "Bed", or type a city name to search vets.</p>`;
          return;
        }
        const items = [
          ...state.pets.filter((p) => p.name.toLowerCase().includes(q) || p.breed.toLowerCase().includes(q)).map((p) => ({ label: `🐾 ${p.name} (${p.breed})`, page: 'pets' })),
          ...BREEDS_DATA.filter((b) => b.name.toLowerCase().includes(q)).map((b) => ({ label: `📸 Photos & Breed: ${b.name}`, page: 'discover' })),
          ...state.products.filter((pr) => (pr.title || '').toLowerCase().includes(q)).map((pr) => ({ label: `🛒 ${pr.title} ($${Number(pr.price).toFixed(2)})`, page: 'marketplace' })),
          { label: `🗺️ Find Veterinary Hospitals & Stores in "${input.value}"`, page: 'services', city: input.value },
        ];
        results.innerHTML = items
          .slice(0, 7)
          .map((m, idx) => `<button class="btn btn-outline" data-sidx="${idx}" style="width: 100%; text-align: left; margin-bottom: 8px;">${escapeHtml(m.label)}</button>`)
          .join('');
        qsa('[data-sidx]', results).forEach((b) => {
          b.addEventListener('click', () => {
            const item = items[Number(b.dataset.sidx)];
            closeModal();
            if (item.city) {
              qs('#citySearchInput').value = item.city;
              switchPage('services');
              searchRealPlaces({ location: item.city });
            } else {
              switchPage(item.page);
            }
          });
        });
      };
      run();
      input?.addEventListener('input', run);
      input?.focus();
    };

    qs('#searchBtn')?.addEventListener('click', openGlobalSearch);

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        openGlobalSearch();
      } else if (e.key === 'Escape') {
        closeModal();
      }
    });

    qs('#notifBtn')?.addEventListener('click', () => {
      state.unreadNotifications = 0;
      updateNotifBadge();
      openModal(`
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:12px;">
          <h2 style="margin: 0;">🔔 Notifications</h2>
        </div>
        <ul class="info-list">
          ${state.notifications.map((n) => `<li><strong>${escapeHtml(n.time)}</strong> — ${escapeHtml(n.text)}</li>`).join('')}
        </ul>
      `);
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    initInteractiveBackground();
    setupHero();
    wireNavigation();
    wireLoginPage();
    wireProfileTabs();
    wireDashboardActions();
    wireServicesAndMap();
    wireMarketplaceFilters();
    wireCommunityComposer();
    wireDiscoverTabs();
    updateNotifBadge();

    await Promise.all([initBrandLogo(), loadInitialData()]);

    updateAuthUI();
    renderFeaturedPets();
    renderDashboard();
    if (state.selectedPet) renderPetProfile(state.selectedPet);
    initGeminiChat();
    renderMarketplace();
    renderCommunity();
    loadGalleryPage(1);

    switchPage('home');
  });
})();
