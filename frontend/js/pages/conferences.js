// ============================================================
// Gestão Hotelar - Conference Rooms Page
// ============================================================

import { store, formatCurrency, formatAppDate } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';



export function renderConferences(container) {
  const allRooms = store.getRoomTypes().filter(r => r.accommodation_type === 'conferencia');
  const reservations = store.getReservations().filter(r => {
    const room = store.getRoomTypeById(r.room_type_id);
    return room && room.accommodation_type === 'conferencia';
  });
  const activeReservations = reservations.filter(r => r.status !== 'cancelled' && r.status !== 'checked_out');

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>${iconSvg('microphone', 24)} Salas de Conferência</h1>
        <p>Gerencie reservas e disponibilidade das salas de conferência</p>
      </div>
      <button class="btn btn-primary" id="newConfResBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nova Reserva
      </button>
    </div>

    <!-- Summary Cards -->
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value">${allRooms.length}</div>
        <div class="summary-label">Total de Salas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-confirmed);">${activeReservations.length}</div>
        <div class="summary-label">Reservas Ativas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-pending);">${reservations.filter(r => r.status === 'pending').length}</div>
        <div class="summary-label">Pendentes</div>
      </div>
    </div>

    <!-- Room Cards -->
    <div class="rooms-admin-grid animate-fade-in-up">
      ${allRooms.map(room => renderConferenceRoomCard(room)).join('')}
    </div>

    <!-- Reservations Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.2s;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:16px;">
        <h3 style="margin:0;">Reservas de Salas de Conferência</h3>
      </div>
      <table class="data-table">
        <thead>
          <tr>
            <th>Sala</th>
            <th>Responsável</th>
            <th>Início</th>
            <th>Fim</th>
            <th>Participantes</th>
            <th>Total</th>
            <th>${t('lbl.status')}</th>
          </tr>
        </thead>
        <tbody>
          ${reservations.length === 0 ? `
            <tr><td colspan="7" style="text-align:center; color:var(--color-text-muted); padding:32px;">Nenhuma reserva encontrada</td></tr>
          ` : reservations.map(r => `
            <tr>
              <td><strong>${r.room_type_name}</strong></td>
              <td>${r.guest_name}</td>
              <td>${formatDate(r.check_in)}</td>
              <td>${formatDate(r.check_out)}</td>
              <td>${r.num_guests}</td>
              <td>${formatCurrency(r.total_price)}</td>
              <td><span class="badge badge-${r.status === 'confirmed' ? 'confirmed' : r.status === 'pending' ? 'pending' : r.status === 'checked_in' ? 'checked-in' : r.status === 'cancelled' ? 'cancelled' : 'checked-out'}">${getStatusLabel(r.status)}</span></td>
              <td>
                <button class="btn btn-ghost btn-sm edit-conf-res-btn" data-id="${r.id}">Editar</button>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="confModal" style="display:none;">
      <div class="modal-content" id="confModalContent"></div>
    </div>
  `;

  // New reservation
  document.getElementById('newConfResBtn').addEventListener('click', () => {
    openConfReservationModal(allRooms, container);
  });

  // Edit reservation
  const confTableContainer = container.querySelector('.table-container');
  if (confTableContainer) {
    confTableContainer.addEventListener('click', (e) => {
      const editBtn = e.target.closest('.edit-conf-res-btn');
      if (editBtn) {
        const reservation = store.getReservationById(editBtn.dataset.id);
        if (reservation) openConfReservationModal(allRooms, container, reservation);
      }
    });
  }

  // Modal overlay close
  document.getElementById('confModal').addEventListener('click', (e) => {
    if (e.target.id === 'confModal') {
      document.getElementById('confModal').style.display = 'none';
    }
  });
}

function renderConferenceRoomCard(room) {
  return `
    <div class="room-admin-card" style="background: var(--color-white); border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-md); transition: transform 0.3s, box-shadow 0.3s; border: 1px solid var(--color-border-light);">
      <div style="position:relative; height: 200px; overflow:hidden;">
        <img src="${room.image_url}" alt="${room.name}" style="width:100%; height:100%; object-fit:cover; transition: transform 0.4s;"
             onmouseover="this.style.transform='scale(1.05)'" onmouseout="this.style.transform='scale(1)'"
             onerror="this.style.background='linear-gradient(135deg, #1B263B, #243447)'; this.style.height='100%';">
        <div style="position:absolute; top:12px; left:12px; background:rgba(13,27,42,0.8); color:white; padding:4px 12px; border-radius:20px; font-size:12px; font-weight:600; backdrop-filter:blur(4px);">
          ${iconSvg('microphone')} Sala de Conferência
        </div>
        <div style="position:absolute; bottom:12px; right:12px; background:rgba(197,168,128,0.9); color:white; padding:6px 14px; border-radius:20px; font-size:13px; font-weight:700;">
          ${formatCurrency(room.price_per_night)}/dia
        </div>
      </div>
      <div style="padding:20px;">
        <h3 style="margin:0 0 8px; font-size:18px;">${room.name}</h3>
        <p style="color:var(--color-text-light); font-size:13px; margin:0 0 12px; line-height:1.5;">${room.description}</p>
        <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
          <span style="background:var(--color-cream); padding:4px 10px; border-radius:20px; font-size:12px; color:var(--color-text);">
            ${iconSvg('users', 14)} Até ${room.capacity} pessoas
          </span>
          ${room.amenities.slice(0, 3).map(a => `
            <span style="background:var(--color-cream); padding:4px 10px; border-radius:20px; font-size:12px; color:var(--color-text);">${a}</span>
          `).join('')}
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          ${room.amenities.slice(3).map(a => `
            <span style="background:var(--color-cream-dark); padding:3px 8px; border-radius:12px; font-size:11px; color:var(--color-text-light);">${a}</span>
          `).join('')}
        </div>
      </div>
    </div>
  `;
}

function openConfReservationModal(rooms, parentContainer, reservation = null) {
  const isEdit = !!reservation;
  const modal = document.getElementById('confModal');
  const content = document.getElementById('confModalContent');
  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Reserva' : 'Nova Reserva'} — Sala de Conferência</h2>
      <button class="modal-close" id="closeConfModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="confResForm">
        <div class="form-group">
          <label class="form-label">Sala *</label>
          <select class="form-select" id="crRoom" required>
            ${rooms.map(r => `<option value="${r.id}" ${reservation?.room_type_id === r.id ? 'selected' : ''}>${r.name} (Até ${r.capacity} pessoas — ${formatCurrency(r.price_per_night)}/dia)</option>`).join('')}
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Nome do Responsável *</label>
          <input type="text" class="form-input" id="crName" required placeholder="Nome completo" value="${reservation?.guest_name || ''}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">E-mail *</label>
            <input type="email" class="form-input" id="crEmail" required placeholder="email@exemplo.com" value="${reservation?.guest_email || ''}">
          </div>
          <div class="form-group">
            <label class="form-label">Telefone *</label>
            <input type="tel" class="form-input" id="crPhone" required autocomplete="tel" placeholder="+245 9X XXX XX XX" value="${reservation?.guest_phone || ''}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data Início *</label>
            <input type="date" class="form-input" id="crCheckIn" required min="${today}" value="${reservation?.check_in || today}">
          </div>
          <div class="form-group">
            <label class="form-label">Data Fim *</label>
            <input type="date" class="form-input" id="crCheckOut" required min="${tomorrow}" value="${reservation?.check_out || tomorrow}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Nº de Participantes *</label>
            <input type="number" class="form-input" id="crGuests" min="1" max="100" value="${reservation?.num_guests || 20}" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea class="form-textarea" id="crNotes" placeholder="Necessidades especiais, catering...">${reservation?.notes || ''}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelConfRes">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Atualizar Reserva' : 'Confirmar Reserva'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeConfModal').addEventListener('click', () => { modal.style.display = 'none'; });
  document.getElementById('cancelConfRes').addEventListener('click', () => { modal.style.display = 'none'; });

  document.getElementById('confResForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const roomId = document.getElementById('crRoom').value;
    const room = store.getRoomTypeById(roomId);
    const ci = new Date(document.getElementById('crCheckIn').value);
    const co = new Date(document.getElementById('crCheckOut').value);
    const nights = Math.max(1, Math.ceil((co - ci) / (1000 * 60 * 60 * 24)));
    const reservationData = {
      guest_name: document.getElementById('crName').value,
      guest_email: document.getElementById('crEmail').value,
      guest_phone: document.getElementById('crPhone').value,
      room_type_id: roomId,
      room_type_name: room.name,
      check_in: document.getElementById('crCheckIn').value,
      check_out: document.getElementById('crCheckOut').value,
      num_guests: parseInt(document.getElementById('crGuests').value),
      total_nights: nights,
      total_price: nights * room.price_per_night,
      status: reservation?.status || 'pending',
      notes: document.getElementById('crNotes').value,
    };

    if (isEdit) {
      store.updateReservation(reservation.id, reservationData);
    } else {
      store.addReservation(reservationData);
    }

    modal.style.display = 'none';
    renderConferences(parentContainer);
  });
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
}

function getStatusLabel(status) {
  const labels = { pending: 'Pendente', confirmed: 'Confirmada', checked_in: 'Check-in', checked_out: 'Check-out', cancelled: 'Cancelada' };
  return labels[status] || status;
}

