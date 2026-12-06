// ============================================================
// Dunia Hotel - Rooms Management Page
// ============================================================

import { store , formatCurrency } from '../store.js';
import { t } from '../i18n.js';

const ACCOMMODATION_TYPES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'pousada', label: 'Pousada' },
  { value: 'resort', label: 'Resort' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'apartamento', label: 'Apartamento' },
  { value: 'chale', label: 'Chalé' },
  { value: 'villa', label: 'Villa' },
];



let editingRoom = null;

export function renderRooms(container) {
  const rooms = store.getRoomTypes();

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Cómodos</h1>
        <p>Gerencie os tipos de alojamento disponíveis</p>
      </div>
      <button class="btn btn-primary" id="addRoomBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Novo Cómodo
      </button>
    </div>

    <div class="admin-rooms-grid stagger" id="roomsGrid">
      ${rooms.map(room => renderRoomCard(room)).join('')}
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="roomModal" style="display:none;">
      <div class="modal-content" style="max-width:620px;" id="roomModalContent"></div>
    </div>
  `;

  document.getElementById('addRoomBtn').addEventListener('click', () => openRoomModal(null, container));

  container.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-room-btn');
    const deleteBtn = e.target.closest('.delete-room-btn');

    if (editBtn) {
      const room = store.getRoomTypeById(editBtn.dataset.id);
      if (room) openRoomModal(room, container);
    }
    if (deleteBtn) {
      if (confirm('Tem certeza que deseja excluir este cómodo?')) {
        store.deleteRoomType(deleteBtn.dataset.id);
        renderRooms(container);
      }
    }
  });

  document.getElementById('roomModal').addEventListener('click', (e) => {
    if (e.target.id === 'roomModal') closeRoomModal();
  });
}

function renderRoomCard(room) {
  const typeLbl = ACCOMMODATION_TYPES.find(t => t.value === room.accommodation_type)?.label || room.accommodation_type;
  return `
    <div class="admin-room-card">
      <div class="admin-room-card-image">
        <img src="${room.image_url}" alt="${room.name}" loading="lazy"
             onerror="this.style.background='linear-gradient(135deg, #0D1B2A, #1B263B)'; this.style.height='100%';">
        <span class="room-card-type-badge">${typeLbl}</span>
      </div>
      <div class="admin-room-card-body">
        <div style="display:flex;justify-content:space-between;align-items:start;">
          <h3>${room.name}</h3>
          <span class="badge ${room.status === 'active' ? 'badge-confirmed' : 'badge-cancelled'}">${room.status === 'active' ? 'Ativo' : 'Inativo'}</span>
        </div>
        <p style="color:var(--color-text-light);font-size:13px;margin:8px 0;">${room.description ? room.description.substring(0, 80) + '...' : ''}</p>
        <div style="display:flex;gap:16px;font-size:13px;color:var(--color-text-light);margin-bottom:8px;">
          <span>👥 ${room.capacity} hóspede${room.capacity > 1 ? 's' : ''}</span>
          <span>🏠 ${room.total_rooms} unid.</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
          ${room.amenities.slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('')}
          ${room.amenities.length > 3 ? `<span class="amenity-tag">+${room.amenities.length - 3}</span>` : ''}
        </div>
        <div style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--color-navy);">
          ${formatCurrency(room.price_per_night)} <small style="font-family:var(--font-body);font-size:12px;font-weight:400;color:var(--color-text-light);">/noite</small>
        </div>
        <div class="admin-room-card-actions">
          <button class="btn btn-outline btn-sm edit-room-btn" data-id="${room.id}">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>${t('btn.edit')}</button>
          <button class="btn btn-ghost btn-sm delete-room-btn" data-id="${room.id}" style="color:var(--color-cancelled);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>${t('btn.delete')}</button>
        </div>
      </div>
    </div>
  `;
}

function openRoomModal(room, parentContainer) {
  editingRoom = room;
  const isEdit = !!room;
  const modal = document.getElementById('roomModal');
  const content = document.getElementById('roomModalContent');
  const amenities = isEdit ? room.amenities : [];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Cómodo' : 'Novo Cómodo'}</h2>
      <button class="modal-close" id="closeRoomModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="roomForm">
        <div class="form-group">
          <label class="form-label">Nome *</label>
          <input type="text" class="form-input" id="roomName" value="${isEdit ? room.name : ''}" required placeholder="Ex: Suíte Premium">
        </div>
        <div class="form-group">
          <label class="form-label">Descrição</label>
          <textarea class="form-textarea" id="roomDesc" placeholder="Descreva o cómodo...">${isEdit ? room.description : ''}</textarea>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Tipo de Alojamento *</label>
            <select class="form-select" id="roomType" required>
              ${ACCOMMODATION_TYPES.map(t => `<option value="${t.value}" ${isEdit && room.accommodation_type === t.value ? 'selected' : ''}>${t.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${t('lbl.status')}</label>
            <select class="form-select" id="roomStatus">
              <option value="active" ${isEdit && room.status === 'active' ? 'selected' : ''}>Ativo</option>
              <option value="inactive" ${isEdit && room.status === 'inactive' ? 'selected' : ''}>Inativo</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Capacidade (hóspedes) *</label>
            <input type="number" class="form-input" id="roomCapacity" min="1" max="20" value="${isEdit ? room.capacity : 2}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Total de Quartos/Unidades *</label>
            <input type="number" class="form-input" id="roomTotal" min="1" max="500" value="${isEdit ? room.total_rooms : 1}" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Preço por Noite (XOF) *</label>
          <input type="number" class="form-input" id="roomPrice" min="0" step="0.01" value="${isEdit ? room.price_per_night : ''}" required placeholder="150.00">
        </div>
        <div class="form-group">
          <label class="form-label">URL da Imagem</label>
          <input type="url" class="form-input" id="roomImage" value="${isEdit ? room.image_url : ''}" placeholder="https://...">
        </div>
        <div class="form-group">
          <label class="form-label">Comodidades</label>
          <div class="tags-container" id="tagsContainer">
            ${amenities.map(a => `<span class="tag-item">${a}<span class="tag-remove" data-tag="${a}">×</span></span>`).join('')}
            <input type="text" class="tag-input" id="tagInput" placeholder="Digite e pressione Enter...">
          </div>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelRoomBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar Alterações' : 'Criar Cómodo'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Tags logic
  let currentAmenities = [...amenities];
  const tagsContainer = document.getElementById('tagsContainer');
  const tagInput = document.getElementById('tagInput');

  tagsContainer.addEventListener('click', (e) => {
    const remove = e.target.closest('.tag-remove');
    if (remove) {
      const tag = remove.dataset.tag;
      currentAmenities = currentAmenities.filter(a => a !== tag);
      remove.parentElement.remove();
    }
    tagInput.focus();
  });

  tagInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      const val = tagInput.value.trim();
      if (val && !currentAmenities.includes(val)) {
        currentAmenities.push(val);
        const span = document.createElement('span');
        span.className = 'tag-item';
        span.innerHTML = `${val}<span class="tag-remove" data-tag="${val}">×</span>`;
        tagsContainer.insertBefore(span, tagInput);
      }
      tagInput.value = '';
    }
  });

  // Close
  document.getElementById('closeRoomModal').addEventListener('click', closeRoomModal);
  document.getElementById('cancelRoomBtn').addEventListener('click', closeRoomModal);

  // Submit
  document.getElementById('roomForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById('roomName').value,
      description: document.getElementById('roomDesc').value,
      accommodation_type: document.getElementById('roomType').value,
      status: document.getElementById('roomStatus').value,
      capacity: parseInt(document.getElementById('roomCapacity').value),
      total_rooms: parseInt(document.getElementById('roomTotal').value),
      price_per_night: parseFloat(document.getElementById('roomPrice').value),
      image_url: document.getElementById('roomImage').value,
      amenities: currentAmenities,
    };

    if (isEdit) {
      store.updateRoomType(room.id, data);
    } else {
      store.addRoomType(data);
    }

    closeRoomModal();
    renderRooms(parentContainer);
  });
}

function closeRoomModal() {
  document.getElementById('roomModal').style.display = 'none';
  editingRoom = null;
}

