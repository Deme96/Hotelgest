
// ============================================================
// HotelGest - Reservations Management Page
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

const ALL_STATUSES = ['pending', 'confirmed', 'checked_in', 'checked_out', 'cancelled'];



function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' });
}

let searchTerm = '';
let statusFilter = 'all';

export function renderReservations(container) {
  const reservations = getFilteredReservations();
  const allReservations = store.getReservations();

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Reservas</h1>
        <p>${allReservations.length} reserva${allReservations.length !== 1 ? 's' : ''} registada${allReservations.length !== 1 ? 's' : ''}</p>
      </div>
    </div>

    <!-- Search & Filter -->
    <div class="search-bar animate-fade-in-up" style="margin-bottom:24px;">
      <div class="search-input-wrapper">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
        <input type="text" id="reservationSearch" placeholder="Buscar por nome, email ou cómodo..." value="${searchTerm}">
      </div>
      <select class="form-select" id="statusFilter" style="width:auto;min-width:160px;">
        <option value="all" ${statusFilter === 'all' ? 'selected' : ''}>Todos os Status</option>
        ${ALL_STATUSES.map(s => `<option value="${s}" ${statusFilter === s ? 'selected' : ''}>${STATUS_LABELS[s]}</option>`).join('')}
      </select>
    </div>

    <!-- Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.15s;">
      <table class="data-table" id="reservationsTable">
        <thead>
          <tr>
            <th>Hóspede</th>
            <th>Cómodo</th>
            <th>Check-in</th>
            <th>Check-out</th>
            <th>Noites</th>
            <th>Total</th>
            <th>${t('lbl.status')}</th>
          </tr>
        </thead>
        <tbody>
          ${reservations.map(r => renderReservationRow(r)).join('')}
          ${reservations.length === 0 ? `
            <tr>
              <td colspan="7" style="text-align:center;padding:40px;color:var(--color-text-muted);">
                <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--color-border)" stroke-width="1.5" style="display:block;margin:0 auto 12px;">
                  <circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line>
                </svg>
                Nenhuma reserva encontrada.
              </td>
            </tr>
          ` : ''}
        </tbody>
      </table>
    </div>
  `;

  // Search
  document.getElementById('reservationSearch').addEventListener('input', (e) => {
    searchTerm = e.target.value;
    updateTable(container);
  });

  // Status filter
  document.getElementById('statusFilter').addEventListener('change', (e) => {
    statusFilter = e.target.value;
    updateTable(container);
  });

  // Status change dropdowns
  bindStatusChanges(container);
}

function renderReservationRow(r) {
  return `
    <tr>
      <td>
        <div>
          <strong>${r.guest_name}</strong>
          <div style="font-size:12px;color:var(--color-text-muted);">${r.guest_email}</div>
        </div>
      </td>
      <td>${r.room_type_name}</td>
      <td>${formatDate(r.check_in)}</td>
      <td>${formatDate(r.check_out)}</td>
      <td style="text-align:center;">${r.total_nights}</td>
      <td style="font-weight:600;">${formatCurrency(r.total_price)}</td>
      <td>
        <select class="status-select status-change" data-id="${r.id}" style="color:var(--color-${r.status === 'checked_in' ? 'checked-in' : r.status === 'checked_out' ? 'checked-out' : r.status});">
          ${ALL_STATUSES.map(s => `<option value="${s}" ${r.status === s ? 'selected' : ''}>${STATUS_LABELS[s]}</option>`).join('')}
        </select>
      </td>
    </tr>
  `;
}

function getFilteredReservations() {
  let reservations = store.getReservations();

  if (statusFilter !== 'all') {
    reservations = reservations.filter(r => r.status === statusFilter);
  }

  if (searchTerm.trim()) {
    const term = searchTerm.toLowerCase();
    reservations = reservations.filter(r =>
      r.guest_name.toLowerCase().includes(term) ||
      r.guest_email.toLowerCase().includes(term) ||
      r.room_type_name.toLowerCase().includes(term)
    );
  }

  return reservations.sort((a, b) => new Date(b.check_in) - new Date(a.check_in));
}

function updateTable(container) {
  const reservations = getFilteredReservations();
  const tbody = document.querySelector('#reservationsTable tbody');
  if (!tbody) return;

  tbody.innerHTML = reservations.length > 0
    ? reservations.map(r => renderReservationRow(r)).join('')
    : `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma reserva encontrada.</td></tr>`;

  bindStatusChanges(container);
}

function bindStatusChanges(container) {
  document.querySelectorAll('.status-change').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      store.updateReservationStatus(id, newStatus);
      // Update color
      const colorKey = newStatus === 'checked_in' ? 'checked-in' : newStatus === 'checked_out' ? 'checked-out' : newStatus;
      e.target.style.color = `var(--color-${colorKey})`;
    });
  });
}
