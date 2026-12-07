// ============================================================
// Gestão Hotelar - Sidebar Component
// ============================================================

import { store } from '../store.js';
import { t } from '../i18n.js';

const MENU_ITEMS = [
  {
    id: 'dashboard',
    i18nKey: 'menu.dashboard',
    hash: '#/admin',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="9"></rect><rect x="14" y="3" width="7" height="5"></rect><rect x="14" y="12" width="7" height="9"></rect><rect x="3" y="16" width="7" height="5"></rect></svg>`
  },
  {
    id: 'calendar',
    i18nKey: 'menu.calendar',
    hash: '#/admin/calendar',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`
  },
  {
    id: 'rooms',
    i18nKey: 'menu.rooms',
    hash: '#/admin/rooms',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>`
  },
  {
    id: 'reservations',
    i18nKey: 'menu.reservations',
    hash: '#/admin/reservations',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>`
  },
  {
    id: 'expenses',
    i18nKey: 'menu.expenses',
    hash: '#/admin/expenses',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>`
  },
  {
    id: 'separator-1',
    type: 'separator',
    i18nKey: 'menu.adminAndServices'
  },
  {
    id: 'meetings',
    i18nKey: 'menu.meetings',
    hash: '#/admin/meetings',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>`
  },
  {
    id: 'conferences',
    i18nKey: 'menu.conferences',
    hash: '#/admin/conferences',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path><path d="M19 10v2a7 7 0 0 1-14 0v-2"></path><line x1="12" y1="19" x2="12" y2="22"></line></svg>`
  },
  {
    id: 'videos',
    i18nKey: 'menu.videos',
    hash: '#/admin/videos',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="5" width="18" height="14" rx="2"></rect><path d="m10 9 5 3-5 3z"></path></svg>`
  },
  {
    id: 'restaurant',
    i18nKey: 'menu.restaurant',
    hash: '#/admin/restaurant',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><line x1="6" y1="1" x2="6" y2="4"></line><line x1="10" y1="1" x2="10" y2="4"></line><line x1="14" y1="1" x2="14" y2="4"></line></svg>`
  },
  {
    id: 'stock',
    i18nKey: 'menu.stock',
    hash: '#/admin/stock',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>`
  },
  {
    id: 'pool',
    i18nKey: 'menu.pool',
    hash: '#/admin/pool',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 20c2-1 4-1 6 0s4 1 6 0 4-1 6 0"></path><path d="M2 16c2-1 4-1 6 0s4 1 6 0 4-1 6 0"></path><line x1="8" y1="4" x2="8" y2="12"></line><line x1="16" y1="4" x2="16" y2="12"></line><path d="M6 4h4"></path><path d="M14 4h4"></path></svg>`
  },
  {
    id: 'hr',
    i18nKey: 'menu.hr',
    hash: '#/admin/hr',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>`
  },
  {
    id: 'separator-2',
    type: 'separator',
    i18nKey: 'menu.accounting'
  },
  {
    id: 'accounting',
    i18nKey: 'menu.accounting',
    hash: '#/admin/accounting',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="18" y1="20" x2="18" y2="10"></line><line x1="12" y1="20" x2="12" y2="4"></line><line x1="6" y1="20" x2="6" y2="14"></line></svg>`
  },
  {
    id: 'separator-3',
    type: 'separator',
    i18nKey: 'menu.systemAdjustments'
  },
  {
    id: 'maintenance',
    i18nKey: 'menu.maintenance',
    hash: '#/admin/maintenance',
    icon: `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>`
  }
];

let sidebarCollapsed = false;

export function renderSidebar(container, activePage) {
  const currentUser = store.getCurrentUser();
  const permissions = store.getUserPermissions(currentUser);

  // Build menu HTML - use simple href for navigation (let browser handle hash links natively)
  let menuHtml = '';
  let pendingSeparator = '';

  for (const item of MENU_ITEMS) {
    if (item.type === 'separator') {
      pendingSeparator = '<div class="sidebar-separator"><span>' + t(item.i18nKey) + '</span></div>';
    } else if (permissions.includes(item.id)) {
      if (pendingSeparator) {
        menuHtml += pendingSeparator;
        pendingSeparator = '';
      }
      const activeClass = activePage === item.id ? ' active' : '';
      menuHtml += '<a href="' + item.hash + '" class="sidebar-link' + activeClass + '">' + item.icon + '<span>' + t(item.i18nKey) + '</span></a>';
    }
  }

  const systemName = store.getSetting('systemName', 'Gestão Hotelar');
  const hotelLogoSvg =
    '<svg class="hotel-header-logo" width="36" height="36" viewBox="0 0 48 48" fill="none" role="img" aria-label="Hotel">' +
      '<rect x="10" y="8" width="28" height="32" rx="3" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>' +
      '<path d="M14 40V16h20v24M24 40v-8h6v8" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>' +
      '<path d="M8 16l16-10 16 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<rect x="17" y="19" width="5" height="5" rx="1" fill="currentColor"/>' +
      '<rect x="26" y="19" width="5" height="5" rx="1" fill="currentColor"/>' +
      '<rect x="17" y="28" width="5" height="5" rx="1" fill="currentColor"/>' +
      '<rect x="26" y="28" width="5" height="5" rx="1" fill="currentColor"/>' +
    '</svg>';

  container.innerHTML = 
    '<div class="sidebar-header">' +
      '<div class="sidebar-logo">' +
        hotelLogoSvg +
        '<span>' + systemName + '</span>' +
      '</div>' +
      '<button class="sidebar-toggle" id="sidebarToggle" title="Recolher menu">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="11 17 6 12 11 7"></polyline><polyline points="18 17 13 12 18 7"></polyline></svg>' +
      '</button>' +
    '</div>' +
    '<nav class="sidebar-nav">' +
      menuHtml +
    '</nav>' +
    '<div class="sidebar-footer">' +
      '<a href="#/" class="sidebar-link">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"></circle><line x1="2" y1="12" x2="22" y2="12"></line><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"></path></svg>' +
        '<span>' + t('login.back') + '</span>' +
      '</a>' +
      '<button class="sidebar-link" id="sidebarLogoutBtn" style="width:100%;text-align:left;background:none;border:none;cursor:pointer;">' +
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path><polyline points="16 17 21 12 16 7"></polyline><line x1="21" y1="12" x2="9" y2="12"></line></svg>' +
        '<span>' + t('menu.logout') + '</span>' +
      '</button>' +
    '</div>';

  // Sidebar collapse toggle
  const toggle = document.getElementById('sidebarToggle');
  const sidebar = container;
  const mainWrapper = document.querySelector('.admin-main-wrapper');

  if (sidebarCollapsed) {
    sidebar.classList.add('collapsed');
    if (mainWrapper) mainWrapper.classList.add('collapsed');
  }

  toggle.addEventListener('click', () => {
    sidebarCollapsed = !sidebarCollapsed;
    sidebar.classList.toggle('collapsed');
    if (mainWrapper) mainWrapper.classList.toggle('collapsed');
  });

  // Logout
  const logoutBtn = document.getElementById('sidebarLogoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      store.logout();
      window.location.hash = '#/login';
    });
  }
}
