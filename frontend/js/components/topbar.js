import { store } from '../store.js';

export function renderTopbar(container) {
  const isDark = store.getTheme() === 'dark';
  const currentUser = store.currentUser;
  const fullName = currentUser?.name || 'Admin';
  const userRole = currentUser?.role || 'Admin';
  const userInitial = fullName.charAt(0).toUpperCase();

  container.innerHTML = `
    <div class="admin-topbar-container">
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
            ${isDark ? '🌙' : '☀️'}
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

  const logoutBtn = container.querySelector('#topbarLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await fetch('/api/logout', { method: 'POST' }).catch(() => {});
      store.logout();
      window.location.hash = '#/login';
    });
  }

  const themeToggleBtn = container.querySelector('#themeToggleBtn');
  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      store.toggleTheme();
      renderTopbar(container);
    });
  }

  const themeSelect = container.querySelector('#themeSelect');
  if (themeSelect) {
    themeSelect.addEventListener('change', (e) => {
      store.setTheme(e.target.value);
      renderTopbar(container);
    });
  }
}
