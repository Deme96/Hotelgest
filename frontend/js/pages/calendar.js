// ============================================================
// Gestão Hotelar - Calendar Page
// ============================================================

import { store , formatCurrency } from '../store.js';
import { t } from '../i18n.js';

const STATUS_LABELS = {
  pending: 'Pendente',
  confirmed: 'Confirmada',
  checked_in: 'Check-in',
  checked_out: 'Check-out',
  cancelled: 'Cancelada',
};

const MONTH_NAMES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const DAY_NAMES = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

let currentYear, currentMonth;
let selectedDate = null;

export function renderCalendar(container) {
  const now = new Date();
  currentYear = now.getFullYear();
  currentMonth = now.getMonth();

  renderCalendarView(container);
}

function renderCalendarView(container) {
  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Calendário</h1>
        <p>Visualize as reservas por data</p>
      </div>
    </div>

    <div class="calendar-header animate-fade-in-up">
      <div class="calendar-nav">
        <button class="btn btn-outline btn-icon" id="prevMonth" title="Mês anterior">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="15 18 9 12 15 6"></polyline></svg>
        </button>
        <h2 id="calendarTitle">${MONTH_NAMES[currentMonth]} ${currentYear}</h2>
        <button class="btn btn-outline btn-icon" id="nextMonth" title="Próximo mês">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="9 18 15 12 9 6"></polyline></svg>
        </button>
      </div>
      <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
        <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-light);">
          <span class="calendar-bubble pending" style="display:inline-block;"></span> Pendente
        </span>
        <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-light);">
          <span class="calendar-bubble confirmed" style="display:inline-block;"></span> Confirmada
        </span>
        <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-light);">
          <span class="calendar-bubble checked_in" style="display:inline-block;"></span> Check-in
        </span>
        <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-light);">
          <span class="calendar-bubble checked_out" style="display:inline-block;"></span> Check-out
        </span>
        <span style="display:flex;align-items:center;gap:4px;font-size:12px;color:var(--color-text-light);">
          <span class="calendar-bubble cancelled" style="display:inline-block;"></span> Cancelada
        </span>
      </div>
    </div>

    <div id="calendarGrid" class="animate-fade-in-up" style="animation-delay:0.15s;"></div>

    <!-- Drawer -->
    <div class="calendar-drawer" id="calendarDrawer">
      <div class="calendar-drawer-header">
        <h3 id="drawerTitle">Reservas do dia</h3>
        <button class="modal-close" id="closeDrawer">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
        </button>
      </div>
      <div class="calendar-drawer-body" id="drawerBody"></div>
    </div>
  `;

  renderGrid();
  bindEvents(container);
}

function renderGrid() {
  const grid = document.getElementById('calendarGrid');
  const title = document.getElementById('calendarTitle');
  title.textContent = `${MONTH_NAMES[currentMonth]} ${currentYear}`;

  const today = new Date();
  const firstDay = new Date(currentYear, currentMonth, 1);
  const lastDay = new Date(currentYear, currentMonth + 1, 0);
  const startDow = firstDay.getDay();
  const daysInMonth = lastDay.getDate();

  // Previous month days
  const prevMonthLast = new Date(currentYear, currentMonth, 0).getDate();

  let html = '<div class="calendar-grid">';

  // Day headers
  DAY_NAMES.forEach(d => {
    html += `<div class="calendar-day-header">${d}</div>`;
  });

  // Previous month filler
  for (let i = startDow - 1; i >= 0; i--) {
    const day = prevMonthLast - i;
    html += `<div class="calendar-day other-month"><span class="calendar-day-number">${day}</span></div>`;
  }

  // Current month days
  for (let d = 1; d <= daysInMonth; d++) {
    const dateStr = `${currentYear}-${String(currentMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = today.getFullYear() === currentYear && today.getMonth() === currentMonth && today.getDate() === d;
    const isSelected = selectedDate === dateStr;
    const reservations = store.getReservationsForDate(dateStr);

    const bubbles = reservations.map(r => `<span class="calendar-bubble ${r.status}"></span>`).join('');

    html += `
      <div class="calendar-day ${isToday ? 'today' : ''} ${isSelected ? 'selected' : ''}" data-date="${dateStr}">
        <span class="calendar-day-number">${d}</span>
        <div class="calendar-bubbles">${bubbles}</div>
      </div>
    `;
  }

  // Next month filler
  const totalCells = startDow + daysInMonth;
  const remaining = totalCells % 7 === 0 ? 0 : 7 - (totalCells % 7);
  for (let i = 1; i <= remaining; i++) {
    html += `<div class="calendar-day other-month"><span class="calendar-day-number">${i}</span></div>`;
  }

  html += '</div>';
  grid.innerHTML = html;

  // Day click events
  grid.querySelectorAll('.calendar-day:not(.other-month)').forEach(el => {
    el.addEventListener('click', () => {
      const date = el.dataset.date;
      selectDate(date);
    });
  });
}

function selectDate(dateStr) {
  selectedDate = dateStr;

  // Update selected state
  document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
  const dayEl = document.querySelector(`.calendar-day[data-date="${dateStr}"]`);
  if (dayEl) dayEl.classList.add('selected');

  // Open drawer
  const drawer = document.getElementById('calendarDrawer');
  const drawerTitle = document.getElementById('drawerTitle');
  const drawerBody = document.getElementById('drawerBody');

  const d = new Date(dateStr + 'T12:00:00');
  drawerTitle.textContent = d.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  const reservations = store.getReservationsForDate(dateStr);

  if (reservations.length === 0) {
    drawerBody.innerHTML = `
      <div class="empty-state" style="padding:32px 0;">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-border)" stroke-width="1.5" style="display:block;margin:0 auto 12px;">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line>
        </svg>
        <p>Nenhuma reserva para esta data.</p>
      </div>
    `;
  } else {
    drawerBody.innerHTML = reservations.map(r => `
      <div class="drawer-reservation" style="border-left-color: var(--color-${r.status === 'checked_in' ? 'checked-in' : r.status === 'checked_out' ? 'checked-out' : r.status});">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
          <h4>${r.guest_name}</h4>
          <span class="badge badge-${r.status}">${STATUS_LABELS[r.status]}</span>
        </div>
        <p><strong>Cómodo:</strong> ${r.room_type_name}</p>
        <p><strong>Check-in:</strong> ${formatDate(r.check_in)}</p>
        <p><strong>Check-out:</strong> ${formatDate(r.check_out)}</p>
        <p><strong>Hóspedes:</strong> ${r.num_guests}</p>
        <p><strong>Total:</strong> ${formatCurrency(r.total_price)}</p>
        ${r.notes ? `<p style="margin-top:8px; font-style:italic; color:var(--color-text-muted);">"${r.notes}"</p>` : ''}
      </div>
    `).join('');
  }

  drawer.classList.add('open');
}

function bindEvents(container) {
  document.getElementById('prevMonth').addEventListener('click', () => {
    currentMonth--;
    if (currentMonth < 0) {
      currentMonth = 11;
      currentYear--;
    }
    selectedDate = null;
    renderGrid();
    document.getElementById('calendarDrawer').classList.remove('open');
  });

  document.getElementById('nextMonth').addEventListener('click', () => {
    currentMonth++;
    if (currentMonth > 11) {
      currentMonth = 0;
      currentYear++;
    }
    selectedDate = null;
    renderGrid();
    document.getElementById('calendarDrawer').classList.remove('open');
  });

  document.getElementById('closeDrawer').addEventListener('click', () => {
    document.getElementById('calendarDrawer').classList.remove('open');
    selectedDate = null;
    document.querySelectorAll('.calendar-day').forEach(el => el.classList.remove('selected'));
  });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}



