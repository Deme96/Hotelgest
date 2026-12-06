// ============================================================
// Gestão Hotelar - Hash Router
// ============================================================

import { store } from './store.js?v=1781532428963';
import { renderClientPage } from './pages/client.js?v=1781532428963';
import { renderDashboard } from './pages/dashboard.js?v=1781532428963';
import { renderCalendar } from './pages/calendar.js?v=1781532428963';
import { renderRooms } from './pages/rooms.js?v=1781532428963';
import { renderReservations } from './pages/reservations.js?v=1781532428963';
import { renderExpenses } from './pages/expenses.js?v=1781532428963';
import { renderRestaurant } from './pages/restaurant.js?v=1781532428963';
import { renderStock } from './pages/stock.js?v=1781532428963';
import { renderPool } from './pages/pool.js?v=1781532428963';
import { renderHR } from './pages/hr.js?v=1781532428963';
import { renderSidebar } from './components/sidebar.js?v=1781532428963';
import { renderAccounting } from './pages/accounting.js?v=1781532428963';
import { renderMaintenance } from './pages/maintenance.js?v=1781532428963';
import { renderMeetings } from './pages/meetings.js?v=1781532428963';
import { renderConferences } from './pages/conferences.js?v=1781532428963';
import { t } from './i18n.js?v=1781532428963';
import './notifications.js?v=1781532428963';

const app = document.getElementById('app');

function getHash() {
  return window.location.hash.slice(1) || '/';
}

function renderLogin() {
  const currentLogo = store.getSetting('systemLogo', '🏨');
  const systemName = store.getSetting('systemName', 'Gestão Hotelar');
  const logoHtml = currentLogo.startsWith('data:image')
    ? `<img src="${currentLogo}" style="max-width:96px; max-height:96px; border-radius:12px; margin:0 auto 16px; display:block; object-fit:contain;">`
    : `<div class="logo-icon">${currentLogo}</div>`;

  app.innerHTML = `
    <div class="login-page">
      <div class="login-card animate-scale-in">
        <div class="login-header">
          ${logoHtml}
          <h1>${systemName}</h1>
          <p>${t('login.title')}</p>
        </div>
        <div class="login-error" id="loginError">
          ${t('login.error')}
        </div>
        <form id="loginForm">
          <div class="form-group">
            <label class="form-label">${t('login.user')}</label>
            <input type="text" class="form-input" id="loginUser" placeholder="admin" required autocomplete="username">
          </div>
          <div class="form-group">
            <label class="form-label">${t('login.pass')}</label>
            <input type="password" class="form-input" id="loginPass" placeholder="••••" required autocomplete="current-password">
          </div>
          <button type="submit" class="btn btn-primary" style="width:100%;margin-top:8px;">
            ${t('login.enter')}
          </button>
        </form>
        <div style="text-align:center;margin-top:16px;">
          <a href="#/" style="font-size:13px;color:var(--color-text-light);">${t('login.back')}</a>
        </div>
      </div>
    </div>
  `;

  document.getElementById('loginForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const user = document.getElementById('loginUser').value;
    const pass = document.getElementById('loginPass').value;
    if (store.login(user, pass)) {
      navigate('#/admin');
    } else {
      document.getElementById('loginError').classList.add('show');
    }
  });
}

// Updated router with new routes and topbar placeholder
function canAccessAdminPage(page) {
  const currentUser = store.getCurrentUser();
  if (!currentUser) return false;
  return store.getUserPermissions(currentUser).includes(page);
}

function renderAdminPage(page) {
  const currentLogo = store.getSetting('systemLogo', '🏨');
  const systemName = store.getSetting('systemName', 'Gestão Hotelar');

  app.innerHTML = `
    <div class="admin-layout">
      <div class="sidebar-overlay" id="sidebarOverlay"></div>
      <div class="mobile-header" id="mobileHeader">
        <button class="menu-btn" id="mobileMenuBtn">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="3" y1="12" x2="21" y2="12"></line><line x1="3" y1="6" x2="21" y2="6"></line><line x1="3" y1="18" x2="21" y2="18"></line></svg>
        </button>
        <span class="mobile-logo">${systemName}</span>
        <div style="width:40px;"></div>
      </div>
      <div style="display: flex; flex: 1;">
        <aside class="sidebar" id="sidebar"></aside>
        <div class="admin-main-wrapper">
          <div class="admin-topbar" id="topbar"></div>
          <main class="admin-content" id="adminContent"></main>
        </div>
      </div>
    </div>
  `;

  renderSidebar(document.getElementById('sidebar'), page);
  // Render topbar
  import('./components/topbar.js?v=1781532428963').then(mod => {
    mod.renderTopbar(document.getElementById('topbar'));
  });

  const content = document.getElementById('adminContent');

  if (!canAccessAdminPage(page)) {
    content.innerHTML = `
      <div class="table-container" style="padding:24px; text-align:center;">
        <h3 style="margin:0 0 12px;">Acesso Negado</h3>
        <p style="margin:0; color:var(--color-text-light);">Você não tem permissão para acessar esta área.</p>
      </div>
    `;
    return;
  }

  // Mobile menu
  const overlay = document.getElementById('sidebarOverlay');
  const sidebar = document.getElementById('sidebar');

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('mobile-open');
    overlay.classList.toggle('show');
  });

  overlay.addEventListener('click', () => {
    sidebar.classList.remove('mobile-open');
    overlay.classList.remove('show');
  });

  // Render page content
  switch (page) {
    case 'dashboard':
      renderDashboard(content);
      break;
    case 'calendar':
      renderCalendar(content);
      break;
    case 'rooms':
      renderRooms(content);
      break;
    case 'reservations':
      renderReservations(content);
      break;
    case 'expenses':
      renderExpenses(content);
      break;
    case 'restaurant':
      renderRestaurant(content);
      break;
    case 'meetings':
      renderMeetings(content);
      break;
    case 'conferences':
      renderConferences(content);
      break;
    case 'stock':
      renderStock(content);
      break;
    case 'pool':
      renderPool(content);
      break;
    case 'hr':
      renderHR(content);
      break;
    case 'accounting':
      renderAccounting(content);
      break;
    case 'maintenance':
      renderMaintenance(content);
      break;
    default:
      renderDashboard(content);
  }
}

function route() {
  const hash = getHash();

  if (hash === '/' || hash === '') {
    renderClientPage(app);
  } else if (hash.startsWith('/admin')) {
    if (!store.isAuthenticated()) {
      renderLogin();
      return;
    }

    const subPath = hash.replace('/admin', '').replace('/', '');
    let page = subPath || 'dashboard';

    // Auto-redirect to first permitted page if dashboard is blocked
    if (page === 'dashboard' && !canAccessAdminPage('dashboard')) {
      const perms = store.getUserPermissions(store.getCurrentUser());
      if (perms.length > 0 && perms[0] !== 'dashboard') {
        navigate('#/admin/' + perms[0]);
        return;
      }
    }

    renderAdminPage(page);
  } else if (hash === '/login') {
    renderLogin();
  } else {
    renderClientPage(app);
  }
}

export function navigate(hash) {
  window.location.hash = hash;
}

// Initialize
window.addEventListener('languageUpdated', route);
window.addEventListener('currencyUpdated', route);
window.addEventListener('hashchange', route);
window.addEventListener('DOMContentLoaded', async () => {
  await store.initBackend();
  route();
});

// Expose navigate globally
window.navigate = navigate;

