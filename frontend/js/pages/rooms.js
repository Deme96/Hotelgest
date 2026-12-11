// ============================================================
// Gestão Hotelar - Rooms Management Page
// ============================================================

import { store, formatCurrency, formatAppDate } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';

const ACCOMMODATION_TYPES = [
  { value: 'hotel', label: 'Hotel' },
  { value: 'pousada', label: 'Pousada' },
  { value: 'resort', label: 'Resort' },
  { value: 'hostel', label: 'Hostel' },
  { value: 'apartamento', label: 'Apartamento' },
  { value: 'chale', label: 'Chalé' },
  { value: 'villa', label: 'Villa' },
  { value: 'reuniao', label: 'Sala de Reunião' },
  { value: 'conferencia', label: 'Sala de Conferência' },
];



let editingRoom = null;
let imagePreviewUrl = null;
let roomsStatusTimer = null;

function getRoomAvailability(room) {
  const today = new Date();
  const todayIso = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, '0'),
    String(today.getDate()).padStart(2, '0'),
  ].join('-');

  const reservations = store.getReservations().filter(r =>
    r.room_type_id === room.id &&
    r.status !== 'cancelled' &&
    r.status !== 'checked_out'
  );

  const occupied = reservations.filter(r =>
    r.status === 'checked_in' &&
    r.check_in <= todayIso &&
    todayIso < r.check_out
  );

  if (occupied.length > 0) {
    const occupiedUnits = Math.min(occupied.length, room.total_rooms);
    return {
      label: occupiedUnits >= room.total_rooms ? 'Ocupado agora' : `Ocupado agora · ${occupiedUnits}/${room.total_rooms}`,
      detail: occupied
        .slice(0, 2)
        .map(r => `${r.guest_name} · até ${formatDateShort(r.check_out)}`)
        .join('<br>'),
      color: '#C0392B',
      background: '#FDECEC',
    };
  }

  const reserved = reservations
    .filter(r => r.status !== 'checked_in' && r.check_in > todayIso && r.check_out > todayIso)
    .sort((a, b) => a.check_in.localeCompare(b.check_in));

  if (reserved.length > 0) {
    const next = reserved[0];
    return {
      label: 'Reservado',
      detail: `Ocupação prevista: ${formatDateShort(next.check_in)} · ${next.guest_name}`,
      color: '#B7791F',
      background: '#FFF7DF',
    };
  }

  return {
    label: 'Livre para reserva ou ocupação',
    detail: `${room.total_rooms} unidade${room.total_rooms > 1 ? 's' : ''} disponível${room.total_rooms > 1 ? 's' : ''}`,
    color: '#16833D',
    background: '#ECF8F0',
  };
}

function formatDateShort(dateStr) {
  const date = new Date(dateStr + 'T12:00:00');
  return formatAppDate(date, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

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
      if (confirm('Tem a certeza de que pretende eliminar este alojamento?')) {
        store.deleteRoomType(deleteBtn.dataset.id);
        renderRooms(container);
      }
    }
  });

  document.getElementById('roomModal').addEventListener('click', (e) => {
    if (e.target.id === 'roomModal') closeRoomModal();
  });

  if (roomsStatusTimer) clearInterval(roomsStatusTimer);
  roomsStatusTimer = setInterval(() => {
    if (container.isConnected) {
      renderRooms(container);
    } else {
      clearInterval(roomsStatusTimer);
      roomsStatusTimer = null;
    }
  }, 60000);
}

function renderRoomCard(room) {
  const typeLbl = ACCOMMODATION_TYPES.find(t => t.value === room.accommodation_type)?.label || room.accommodation_type;
  const availability = getRoomAvailability(room);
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
          <span>${iconSvg('users', 14)} ${room.capacity} hóspede${room.capacity > 1 ? 's' : ''}</span>
          <span>${iconSvg('home', 14)} ${room.total_rooms} unid.</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">
          ${room.amenities.slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('')}
          ${room.amenities.length > 3 ? `<span class="amenity-tag">+${room.amenities.length - 3}</span>` : ''}
        </div>
        <div style="font-family:var(--font-display);font-size:20px;font-weight:700;color:var(--color-navy);">
          ${formatCurrency(room.price_per_night)} <small style="font-family:var(--font-body);font-size:12px;font-weight:400;color:var(--color-text-light);">/noite</small>
        </div>
        <div class="room-live-status" style="margin-top:12px;padding:10px 12px;border-radius:8px;border-left:4px solid ${availability.color};background:${availability.background};">
          <div style="display:flex;align-items:center;gap:7px;font-size:13px;font-weight:700;color:${availability.color};">
            <span style="width:8px;height:8px;border-radius:50%;background:${availability.color};box-shadow:0 0 0 3px ${availability.background};"></span>
            ${availability.label}
          </div>
          ${availability.detail ? `<div style="margin-top:4px;font-size:12px;color:var(--color-text-light);">${availability.detail}</div>` : ''}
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
          <label class="form-label" for="roomImage">URL da imagem (opcional)</label>
          <input type="url" class="form-input" id="roomImage" value="${isEdit && !room.image_url?.startsWith('data:image/') ? room.image_url : ''}" placeholder="https://...">
        </div>
        <div class="form-group">
          <label class="form-label" for="roomImageFile">Ou carregue uma imagem do computador</label>
          <input type="file" class="form-input" id="roomImageFile" accept="image/jpeg,image/png,image/webp">
          <small style="display:block;margin-top:6px;color:var(--color-text-light);">Imagens até 10 MB. Serão reduzidas para guardar no navegador.</small>
          <img id="roomImagePreview" src="${isEdit ? room.image_url : ''}" alt="Pré-visualização da imagem" style="display:${isEdit && room.image_url ? 'block' : 'none'};width:100%;max-height:180px;object-fit:cover;margin-top:10px;border-radius:8px;">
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
  const imageInput = document.getElementById('roomImage');
  const imageFileInput = document.getElementById('roomImageFile');
  const imagePreview = document.getElementById('roomImagePreview');
  const roomTypeInput = document.getElementById('roomType');
  const capacityInput = document.getElementById('roomCapacity');
  const updateCapacityLimit = () => {
    const capacityLimits = { reuniao: 50, conferencia: 100 };
    capacityInput.max = capacityLimits[roomTypeInput.value] || 20;
  };

  roomTypeInput.addEventListener('change', updateCapacityLimit);
  updateCapacityLimit();

  imageInput.addEventListener('input', () => {
    if (imageFileInput.files.length) {
      imageFileInput.value = '';
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
        imagePreviewUrl = null;
      }
    }
    if (imageInput.value) {
      imagePreview.src = imageInput.value;
      imagePreview.style.display = 'block';
    } else if (!room?.image_url?.startsWith('data:image/')) {
      imagePreview.style.display = 'none';
    }
  });

  imageFileInput.addEventListener('change', () => {
    const [file] = imageFileInput.files;
    if (!file) return;
    if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      alert('Selecione uma imagem JPEG, PNG ou WebP válida.');
      imageFileInput.value = '';
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      imagePreviewUrl = null;
      const fallbackImage = imageInput.value || room?.image_url || '';
      imagePreview.src = fallbackImage;
      imagePreview.style.display = fallbackImage ? 'block' : 'none';
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      alert('A imagem não pode exceder 10 MB.');
      imageFileInput.value = '';
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
      imagePreviewUrl = null;
      const fallbackImage = imageInput.value || room?.image_url || '';
      imagePreview.src = fallbackImage;
      imagePreview.style.display = fallbackImage ? 'block' : 'none';
      return;
    }
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    imagePreviewUrl = URL.createObjectURL(file);
    imagePreview.src = imagePreviewUrl;
    imagePreview.style.display = 'block';
  });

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
  document.getElementById('roomForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    let uploadedImage = '';
    const [imageFile] = imageFileInput.files;
    if (imageFile) {
      try {
        uploadedImage = await compressImage(imageFile);
      } catch (error) {
        alert(error.message);
        return;
      }
    }
    const data = {
      name: document.getElementById('roomName').value,
      description: document.getElementById('roomDesc').value,
      accommodation_type: document.getElementById('roomType').value,
      status: document.getElementById('roomStatus').value,
      capacity: parseInt(document.getElementById('roomCapacity').value),
      total_rooms: parseInt(document.getElementById('roomTotal').value),
      price_per_night: parseFloat(document.getElementById('roomPrice').value),
      image_url: uploadedImage || imageInput.value || room?.image_url || '',
      amenities: currentAmenities,
    };

    try {
      if (isEdit) {
        store.updateRoomType(room.id, data);
      } else {
        store.addRoomType(data);
      }
    } catch (error) {
      alert('Não foi possível guardar os dados. O armazenamento do navegador pode estar cheio. Remova algumas imagens e tente novamente.');
      return;
    }

    closeRoomModal();
    renderRooms(parentContainer);
  });
}

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Não foi possível ler o ficheiro de imagem.'));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error('Não foi possível abrir o ficheiro de imagem.'));
      image.onload = () => {
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        if (!context) {
          reject(new Error('Não foi possível processar a imagem neste navegador.'));
          return;
        }

        for (let maxDimension = 1280; maxDimension >= 640; maxDimension = Math.floor(maxDimension * 0.8)) {
          const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
          canvas.width = Math.round(image.width * scale);
          canvas.height = Math.round(image.height * scale);
          context.drawImage(image, 0, 0, canvas.width, canvas.height);

          try {
            for (const quality of [0.82, 0.7, 0.58, 0.48]) {
              const compressed = canvas.toDataURL('image/jpeg', quality);
              if (compressed.length <= 400 * 1024) {
                resolve(compressed);
                return;
              }
            }
          } catch {
            reject(new Error('Não foi possível processar a imagem neste navegador.'));
            return;
          }
        }
        reject(new Error('A imagem continua demasiado grande após a compressão. Escolha uma imagem mais pequena.'));
      };
      image.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}

function closeRoomModal() {
  if (imagePreviewUrl) {
    URL.revokeObjectURL(imagePreviewUrl);
    imagePreviewUrl = null;
  }
  document.getElementById('roomModal').style.display = 'none';
  editingRoom = null;
}

