import { store } from '../store.js';
import { iconSvg } from '../icons.js';

export function renderTopbar(container) {
  const isDark = store.getTheme() === 'dark';
  const currentUser = store.currentUser;
  const fullName = currentUser?.name || 'Admin';
  const userRole = currentUser?.role || 'Admin';
  const userInitial = fullName.charAt(0).toUpperCase();
  const systemName = store.getSetting('systemName', 'Gestão Hotelar');

  container.innerHTML = `
    <div class="admin-topbar-container">
      <div class="topbar-mobile-brand">
        <button id="mobileMenuBtn" class="topbar-menu-btn" aria-label="Abrir menu" aria-controls="sidebar" aria-expanded="false">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <span class="topbar-hotel-logo" aria-label="Gestão Hotelar">
          <svg width="34" height="34" viewBox="0 0 48 48" fill="none" role="img" aria-label="Hotel">
            <rect x="10" y="8" width="28" height="32" rx="3" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
            <path d="M14 40V16h20v24M24 40v-8h6v8" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
            <path d="M8 16l16-10 16 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
            <rect x="17" y="19" width="5" height="5" rx="1" fill="currentColor"/>
            <rect x="26" y="19" width="5" height="5" rx="1" fill="currentColor"/>
            <rect x="17" y="28" width="5" height="5" rx="1" fill="currentColor"/>
            <rect x="26" y="28" width="5" height="5" rx="1" fill="currentColor"/>
          </svg>
          <span class="topbar-mobile-logo">${systemName}</span>
        </span>
      </div>

      <!-- Left: Empty space -->
      <div class="topbar-spacer"></div>

      <!-- Right: User Info & Logout -->
      <div class="topbar-right-group">
        <!-- User Info -->
        <div class="topbar-user-section">
          <div class="topbar-user-avatar">${userInitial}</div>
          <div class="topbar-user-text">
            <div class="topbar-user-name">${fullName}</div>
            <div class="topbar-user-role">${userRole}</div>
          </div>
        </div>

        <!-- Theme Switcher -->
        <div class="topbar-theme-switcher">
          <button id="themeToggleBtn" class="topbar-action-btn topbar-theme-btn" title="Alternar tema">
            ${iconSvg(isDark ? 'sun' : 'moon', 18)}
          </button>
          <select id="themeSelect" class="topbar-theme-select" title="Tema">
            <option value="light" ${isDark ? '' : 'selected'}>Claro</option>
            <option value="dark" ${isDark ? 'selected' : ''}>Escuro</option>
          </select>
        </div>

        <!-- Logout Button -->
        <button id="topbarLogoutBtn" class="topbar-action-btn topbar-logout-btn" title="Sair do sistema" aria-label="Logout">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
            <polyline points="16 17 21 12 16 7"></polyline>
            <line x1="21" y1="12" x2="9" y2="12"></line>
          </svg>
        </button>
      </div>
    </div>
  `;

  const menuBtn = container.querySelector('#mobileMenuBtn');
  const sidebar = document.getElementById('sidebar');
  const overlay = document.getElementById('sidebarOverlay');
  if (menuBtn && sidebar && overlay) {
    const setMenuOpen = (isOpen) => {
      sidebar.classList.toggle('mobile-open', isOpen);
      overlay.classList.toggle('show', isOpen);
      menuBtn.setAttribute('aria-expanded', String(isOpen));
    };

    menuBtn.addEventListener('click', () => {
      setMenuOpen(!sidebar.classList.contains('mobile-open'));
    });
    overlay.addEventListener('click', () => setMenuOpen(false));
  }

  const logoutBtn = container.querySelector('#topbarLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await fetch('/api/logout', { method: 'POST' }).catch(() => {});
      store.logout();
      window.location.hash = '#/login';
    });
  }

  const themeToggleBtn = container.querySelector('#themeToggleBtn');
  const themeSelect = container.querySelector('#themeSelect');
  const updateThemeControls = () => {
    const theme = store.getTheme();
    if (themeToggleBtn) themeToggleBtn.innerHTML = iconSvg(theme === 'dark' ? 'sun' : 'moon', 18);
    if (themeSelect) themeSelect.value = theme;
  };

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      store.toggleTheme();
      updateThemeControls();
    });
  }

  if (themeSelect) {
    themeSelect.addEventListener('change', (e) => {
      store.setTheme(e.target.value);
      updateThemeControls();
    });
  }
}
