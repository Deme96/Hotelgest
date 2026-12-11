// ============================================================
// Gestão Hotelar - Restaurant & Bar Page (Table Map, Reservations & Orders POS)
// ============================================================

import { store, formatCurrency, formatAppDateTime } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';

const TABLE_STATUS_LABELS = {
  available: 'Disponível',
  occupied: 'Ocupada',
  reserved: 'Reservada',
  maintenance: 'Manutenção',
};

const TABLE_STATUS_ICONS = {
  available: `<span style="color:var(--color-confirmed)">${iconSvg('available', 14)}</span>`,
  occupied: `<span style="color:var(--color-cancelled)">${iconSvg('occupied', 14)}</span>`,
  reserved: `<span style="color:var(--color-warning)">${iconSvg('reserved', 14)}</span>`,
  maintenance: `<span style="color:var(--color-text-muted)">${iconSvg('maintenance', 14)}</span>`,
};

const RESERVATION_STATUS_LABELS = {
  confirmed: 'Confirmada',
  active: 'Ativa',
  completed: 'Concluída',
  cancelled: 'Cancelada',
};

const ORDER_STATUS_LABELS = {
  pending: 'Pendente',
  approved: 'Aprovado',
  paid: 'Pago',
  cancelled: 'Cancelado'
};


let activeTab = 'map';
let activeZone = 'restaurant';
let tableViewMode = 'grid';


export function renderRestaurant(container) {
  const tables = store.getTables(activeZone);
  const reservations = store.getTableReservations(activeZone);
  const orders = store.getOrders(activeZone);
  
  const todayReservations = reservations.filter(r => r.date === new Date().toISOString().split('T')[0] && r.status !== 'cancelled' && r.status !== 'completed');

  const totalTables = tables.length;
  const availableTables = tables.filter(t => t.status === 'available').length;
  const occupiedTables = tables.filter(t => t.status === 'occupied').length;

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Restaurante & Bar</h1>
        <p>Mapa de mesas, reservas, pedidos e faturação</p>
      </div>
      <div style="margin-top:16px;text-align:right;">
        <button class="btn btn-outline" id="reportsBtn">${iconSvg('chart')} Relatórios</button>
      </div>
    </div>

    <!-- Zone Tabs -->
    <div class="zone-tabs animate-fade-in" style="animation-delay:0.05s;">
      <button class="zone-tab ${activeZone === 'restaurant' ? 'active' : ''}" data-zone="restaurant">
        ${iconSvg('restaurant')} Restaurante
      </button>
      <button class="zone-tab ${activeZone === 'bar' ? 'active' : ''}" data-zone="bar">
        ${iconSvg('cocktail')} Bar
      </button>
    </div>

    <!-- View Tabs -->
    <div class="tabs-container animate-fade-in" style="animation-delay:0.1s;">
      <button class="tab-btn ${activeTab === 'map' ? 'active' : ''}" data-tab="map">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
        Mapa de Mesas
      </button>
      <button class="tab-btn ${activeTab === 'reservations' ? 'active' : ''}" data-tab="reservations">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
        Reservas (${reservations.filter(r => r.status !== 'completed' && r.status !== 'cancelled').length})
      </button>
      <button class="tab-btn ${activeTab === 'menu' ? 'active' : ''}" data-tab="menu">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 9l6 6 6-6"></path><rect x="3" y="3" width="18" height="18" rx="2"></rect></svg>
        Cardápio (${store.getMenuItems(activeZone).length})
      </button>
      <button class="tab-btn ${activeTab === 'orders' ? 'active' : ''}" data-tab="orders">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
        Pedidos (${orders.filter(o => o.status === 'pending').length})
      </button>
    </div>

    <!-- Summary -->
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value">${totalTables}</div>
        <div class="summary-label">Total de Mesas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-confirmed);">${availableTables}</div>
        <div class="summary-label">Disponíveis</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-cancelled);">${occupiedTables}</div>
        <div class="summary-label">Ocupadas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-primary);">${todayReservations.length}</div>
        <div class="summary-label">Reservas Hoje</div>
      </div>
    </div>

    <!-- Tab Content -->
    <div id="tabContent" class="animate-fade-in-up" style="animation-delay:0.2s;"></div>

    <!-- Modal -->
    <div class="modal-overlay" id="tableModal" style="display:none;">
      <div class="modal-content" id="tableModalContent"></div>
    </div>
  `;

  // Bind Zone Tabs
  container.querySelectorAll('.zone-tab').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeZone = e.currentTarget.dataset.zone;
      renderRestaurant(container);
    });
  });

  // Bind View Tabs
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeTab = e.currentTarget.dataset.tab;
      renderRestaurant(container);
    });
  });

  bindRestaurantEvents(container);

  // Render specific tab content
  const tabContent = document.getElementById('tabContent');
  if (activeTab === 'map') {
    renderTableMap(tabContent, container);
  } else if (activeTab === 'reservations') {
    renderReservationsList(tabContent, container);
  } else if (activeTab === 'menu') {
    renderMenuCardapio(tabContent, container);
  } else if (activeTab === 'orders') {
    renderOrdersList(tabContent, container);
  }
}

function bindRestaurantEvents(container) {
  if (container.dataset.restaurantEventsBound === 'true') return;

  container.addEventListener('click', (e) => {
    let target = e.target;
    while (target && target.nodeType !== 1) {
      target = target.parentNode;
    }
    if (!target) return;

    if (target.closest('#reportsBtn')) {
      openReportsModal(container);
      return;
    }
    const viewModeBtn = target.closest('.view-mode-btn');
    if (viewModeBtn) {
      const selectedView = viewModeBtn.dataset.view;
      if (selectedView) {
        tableViewMode = selectedView;
        renderRestaurant(container);
      }
      return;
    }
    if (target.closest('#addTableBtn')) {
      openTableModal(null, container);
      return;
    }
    if (target.closest('#addTableReservationBtn')) {
      openReservationModal(null, container);
      return;
    }
    if (target.closest('#addOrderBtn')) {
      openOrderModal(null, container);
      return;
    }

    const tableCard = target.closest('.room-card, .room-list-item');
    if (tableCard) {
      const table = store.getTableById(tableCard.dataset.id);
      if (table) openTableModal(table, container);
      return;
    }

    const activateResBtn = target.closest('.activate-res-btn');
    if (activateResBtn) {
      const res = store.getTableReservationById(activateResBtn.dataset.id);
      if (res) {
        store.updateTableReservation(res.id, { status: 'active' });
        if (res.table_id) store.updateTable(res.table_id, { status: 'occupied' });
        renderRestaurant(container);
      }
      return;
    }

    const cancelResBtn = target.closest('.cancel-res-btn');
    if (cancelResBtn) {
      const res = store.getTableReservationById(cancelResBtn.dataset.id);
      if (res) {
        store.updateTableReservation(res.id, { status: 'cancelled' });
        if (res.table_id) store.updateTable(res.table_id, { status: 'available' });
        renderRestaurant(container);
      }
      return;
    }

    const editResBtn = target.closest('.edit-res-btn');
    if (editResBtn) {
      const res = store.getTableReservationById(editResBtn.dataset.id);
      if (res) openReservationModal(res, container);
      return;
    }

    const deleteResBtn = target.closest('.delete-res-btn');
    if (deleteResBtn) {
      const res = store.getTableReservationById(deleteResBtn.dataset.id);
      if (res && confirm('Tem a certeza de que pretende eliminar esta reserva?')) {
        if (res.table_id && res.status !== 'completed' && res.status !== 'cancelled') {
          store.updateTable(res.table_id, { status: 'available' });
        }
        store.deleteTableReservation(deleteResBtn.dataset.id);
        renderRestaurant(container);
      }
      return;
    }

    const editMenuItemBtn = target.closest('.edit-menu-item-btn');
    if (editMenuItemBtn) {
      const item = store.getMenuItemById(editMenuItemBtn.dataset.id);
      if (item) openMenuItemModal(item, container);
      return;
    }

    const deleteMenuItemBtn = target.closest('.delete-menu-item-btn');
    if (deleteMenuItemBtn && confirm('Eliminar este artigo?')) {
      store.deleteMenuItem(deleteMenuItemBtn.dataset.id);
      renderRestaurant(container);
      return;
    }

    const approveOrderBtn = target.closest('.approve-order-btn');
    if (approveOrderBtn) {
      store.updateOrder(approveOrderBtn.dataset.id, { status: 'approved' });
      renderRestaurant(container);
      return;
    }

    const editOrderBtn = target.closest('.edit-order-btn');
    if (editOrderBtn) {
      const order = store.getOrderById(editOrderBtn.dataset.id);
      if (order) openOrderModal(order, container);
      return;
    }

    const payBtn = target.closest('.pay-order-btn');
    if (payBtn) {
      const order = store.getOrderById(payBtn.dataset.id);
      if (order) openPaymentModal(order, container);
      return;
    }

    const printBtn = target.closest('.print-order-btn');
    if (printBtn) {
      printOrderReceipt(printBtn.dataset.id);
      return;
    }
  });

  const modal = document.getElementById('tableModal');
  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target.id === 'tableModal') closeModal();
    });
  }

  container.dataset.restaurantEventsBound = 'true';
}

// ---- TABLE MAP ----
function renderTableMap(tabContent, parentContainer) {
  const tables = store.getTables(activeZone);
  const hasTables = tables.length > 0;

  tabContent.innerHTML = `
    <div class="table-map-header">
      <div class="table-view-toggle">
        <button class="btn btn-ghost view-mode-btn ${tableViewMode === 'grid' ? 'active' : ''}" data-view="grid">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
          Grelha
        </button>
        <button class="btn btn-ghost view-mode-btn ${tableViewMode === 'list' ? 'active' : ''}" data-view="list">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="4" y1="6" x2="20" y2="6"></line><line x1="4" y1="12" x2="20" y2="12"></line><line x1="4" y1="18" x2="20" y2="18"></line></svg>
          Lista
        </button>
      </div>
      <button class="btn btn-primary" id="addTableBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Adicionar Mesa
      </button>
    </div>
    ${hasTables ? (tableViewMode === 'grid' ? renderTableGrid(tables) : renderTableList(tables)) : '<div class="empty-state">Nenhuma mesa registada nesta zona.</div>'}
  `;
}

function renderTableGrid(tables) {
  return `
    <div class="room-grid">
      ${tables.map(renderTableCard).join('')}
    </div>
  `;
}

function renderTableList(tables) {
  return `
    <div class="room-list">
      ${tables.map(renderTableListItem).join('')}
    </div>
  `;
}

function renderTableCard(t) {
  let badgeClass = 'available';
  if (t.status === 'occupied') badgeClass = 'cancelled';
  if (t.status === 'reserved') badgeClass = 'pending';
  if (t.status === 'maintenance') badgeClass = 'maintenance';

  return `
      <div class="room-card" style="cursor:pointer;" data-id="${t.id}">
        <div class="table-avatar">${getTableAvatar(t)}</div>
        <div class="room-header">
          <span class="room-number">${t.number}</span>
          <span class="badge badge-${badgeClass}">${TABLE_STATUS_ICONS[t.status]} ${TABLE_STATUS_LABELS[t.status]}</span>
        </div>
        <div class="room-details">
          <span>${iconSvg('chair', 14)} ${t.capacity} lugares</span>
          ${t.status === 'occupied' && t.current_order ? `<br><span class="room-order-tag">Pedido #${t.current_order.substring(0,6)}</span>` : ''}
        </div>
      </div>
  `;
}

function renderTableListItem(t) {
  let badgeClass = 'available';
  if (t.status === 'occupied') badgeClass = 'cancelled';
  if (t.status === 'reserved') badgeClass = 'pending';
  if (t.status === 'maintenance') badgeClass = 'maintenance';

  return `
      <div class="room-list-item" data-id="${t.id}">
        <div class="table-avatar table-avatar-sm">${getTableAvatar(t)}</div>
        <div class="room-info">
          <div class="room-header">
            <span class="room-number">${t.number}</span>
            <span class="badge badge-${badgeClass}">${TABLE_STATUS_ICONS[t.status]} ${TABLE_STATUS_LABELS[t.status]}</span>
          </div>
          <div class="room-details room-details-inline">
            <span>${iconSvg('chair', 14)} ${t.capacity} lugares</span>
            ${t.status === 'occupied' && t.current_order ? `<span class="room-order-tag">Pedido #${t.current_order.substring(0,6)}</span>` : ''}
          </div>
        </div>
      </div>
  `;
}

function getTableAvatar(table) {
  const value = (table.number || 'Mesa').toString().trim();
  const initials = value.split(/\s+/).slice(0,2).map(word => word[0].toUpperCase()).join('');
  return initials || 'M';
}

function openTableModal(table, parentContainer) {
  const isEdit = !!table;
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Mesa' : 'Nova Mesa'}</h2>
      <button class="modal-close" id="closeTableModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="tableForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Número/Nome da Mesa *</label>
            <input type="text" class="form-input" id="tableNumber" value="${isEdit ? table.number : ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Capacidade *</label>
            <input type="number" class="form-input" id="tableCapacity" min="1" value="${isEdit ? table.capacity : 4}" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select class="form-select" id="tableStatus" required>
              <option value="available" ${isEdit && table.status === 'available' ? 'selected' : ''}>Disponível</option>
              <option value="occupied" ${isEdit && table.status === 'occupied' ? 'selected' : ''}>Ocupada</option>
              <option value="reserved" ${isEdit && table.status === 'reserved' ? 'selected' : ''}>Reservada</option>
              <option value="maintenance" ${isEdit && table.status === 'maintenance' ? 'selected' : ''}>Manutenção</option>
            </select>
          </div>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          ${isEdit ? `<button type="button" class="btn btn-ghost" id="deleteTableBtn" style="color:var(--color-error);margin-right:auto;">Excluir</button>` : ''}
          <button type="button" class="btn btn-outline" id="cancelTableBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar' : 'Criar Mesa'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeTableModal').addEventListener('click', closeModal);
  document.getElementById('cancelTableBtn').addEventListener('click', closeModal);

  if (isEdit) {
    document.getElementById('deleteTableBtn').addEventListener('click', () => {
      if (confirm('Eliminar esta mesa?')) {
        store.deleteTable(table.id);
        closeModal();
        renderRestaurant(parentContainer);
      }
    });
  }

  // Focus the name input for quick typing when creating a new table
  const tableNumberInput = document.getElementById('tableNumber');
  if (tableNumberInput) tableNumberInput.focus();

  document.getElementById('tableForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const tableNumberValue = (document.getElementById('tableNumber').value || '').toString().trim();
    if (!tableNumberValue) {
      alert('O número ou nome da mesa é obrigatório.');
      document.getElementById('tableNumber').focus();
      return;
    }

    // Prevent duplicate names within the same zone (case-insensitive)
    const existing = store.getTables(activeZone).find(t => {
      const n = (t.number || t.label || '').toString().trim().toLowerCase();
      return n === tableNumberValue.toLowerCase() && (!isEdit || t.id !== table.id);
    });
    if (existing) {
      alert('Já existe uma mesa com esse nome nesta zona. Escolha outro nome.');
      document.getElementById('tableNumber').focus();
      return;
    }

    const data = {
      zone: activeZone,
      number: tableNumberValue,
      capacity: parseInt(document.getElementById('tableCapacity').value) || 1,
      status: document.getElementById('tableStatus').value,
    };

    if (isEdit) {
      store.updateTable(table.id, data);
    } else {
      store.addTable(data);
    }
    closeModal();
    renderRestaurant(parentContainer);
  });
}

// ---- RESERVATIONS ----
function renderReservationsList(tabContent, parentContainer) {
  const reservations = store.getTableReservations(activeZone);

  tabContent.innerHTML = `
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addTableReservationBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Reservar Mesa
      </button>
    </div>
    <div class="card">
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Cliente</th>
              <th>Data & Hora</th>
              <th>Mesa</th>
              <th>Pessoas</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${reservations.map(r => renderReservationRow(r)).join('')}
            ${reservations.length === 0 ? '<tr><td colspan="6" style="text-align:center;padding:20px;">Nenhuma reserva encontrada.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>
  `;

}

function renderReservationRow(r) {
  const table = store.getTableById(r.table_id);
  const tableName = table ? table.number : 'Sem mesa';
  const guestName = r.client_name || r.guest_name || r.name || 'Cliente';
  const phone = r.client_phone || r.phone || '';
  const guests = r.num_guests || r.guests || 0;
  
  let badgeClass = 'confirmed';
  if (r.status === 'active') badgeClass = 'primary';
  if (r.status === 'cancelled') badgeClass = 'cancelled';
  if (r.status === 'completed') badgeClass = 'maintenance';

  return `
    <tr>
      <td><strong>${guestName}</strong>${phone ? `<br><small>${phone}</small>` : ''}</td>
      <td>${r.date}<br><small>${r.time}</small></td>
      <td>${tableName}</td>
      <td>${guests} pax</td>
      <td><span class="badge badge-${badgeClass}">${RESERVATION_STATUS_LABELS[r.status]}</span></td>
      <td>
        <div style="display:flex;gap:4px; flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm edit-res-btn" data-id="${r.id}" style="color:var(--color-primary);">Editar</button>
          ${r.status === 'confirmed' ? `
            <button class="btn btn-ghost btn-sm activate-res-btn" data-id="${r.id}" style="color:var(--color-primary);">Ativar (Check-in)</button>
            <button class="btn btn-ghost btn-sm cancel-res-btn" data-id="${r.id}" style="color:var(--color-cancelled);">Cancelar</button>
          ` : ''}
          <button class="btn btn-ghost btn-sm delete-res-btn" data-id="${r.id}">Apagar</button>
        </div>
      </td>
    </tr>
  `;
}

function openReservationModal(res, parentContainer) {
  const isEdit = !!res;
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');
  const tables = store.getTables(activeZone).filter(t => t.status === 'available' || (res && t.id === res.table_id));

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Reserva' : 'Nova Reserva'} — ${activeZone === 'restaurant' ? 'Restaurante' : 'Bar'}</h2>
      <button class="modal-close" id="closeTableModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
    </div>
    <div class="modal-body">
      <form id="resForm">
        <div class="form-group">
          <label class="form-label">Nome do Cliente *</label>
          <input type="text" class="form-input" id="resGuestName" required value="${res?.client_name || res?.guest_name || ''}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data *</label>
            <input type="date" class="form-input" id="resDate" required value="${res?.date || new Date().toISOString().split('T')[0]}">
          </div>
          <div class="form-group">
            <label class="form-label">Hora *</label>
            <input type="time" class="form-input" id="resTime" required value="${res?.time || '20:00'}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Número de Pessoas *</label>
            <input type="number" class="form-input" id="resGuests" min="1" value="${res?.num_guests || res?.guests || 2}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Atribuir Mesa (Opcional)</label>
            <select class="form-select" id="resTableId">
              <option value="">Não atribuir agora</option>
              ${tables.map(t => `<option value="${t.id}" ${res?.table_id === t.id ? 'selected' : ''}>${t.number} (${t.capacity} pax)</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="submit" class="btn btn-primary">${isEdit ? 'Atualizar Reserva' : 'Confirmar Reserva'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';
  document.getElementById('closeTableModal').addEventListener('click', closeModal);

  document.getElementById('resForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const tableId = document.getElementById('resTableId').value;
    const table = tableId ? store.getTableById(tableId) : null;
    const data = {
      zone: activeZone,
      guest_name: document.getElementById('resGuestName').value,
      client_name: document.getElementById('resGuestName').value,
      date: document.getElementById('resDate').value,
      time: document.getElementById('resTime').value,
      guests: parseInt(document.getElementById('resGuests').value),
      num_guests: parseInt(document.getElementById('resGuests').value),
      table_id: tableId,
      table_code: table ? table.code : '',
      status: res?.status || 'confirmed'
    };

    if (isEdit) {
      const previousTableId = res.table_id;
      store.updateTableReservation(res.id, data);
      if (previousTableId && previousTableId !== tableId) {
        store.updateTable(previousTableId, { status: 'available' });
      }
    } else {
      store.addTableReservation(data);
    }

    if (tableId) {
      store.updateTable(tableId, { status: 'reserved' });
    }

    closeModal();
    renderRestaurant(parentContainer);
  });
}

// ---- MENU / CARDÁPIO ----
function renderMenuCardapio(tabContent, parentContainer) {
  const menuItems = store.getMenuItems(activeZone);

  tabContent.innerHTML = `
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addMenuItemBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Adicionar Item
      </button>
    </div>
    <div class="card">
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nome</th>
              <th>Categoria</th>
              <th>Descrição</th>
              <th>Preço</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            ${menuItems.map(item => `
              <tr>
                <td><strong>${item.name}</strong></td>
                <td>${item.category}</td>
                <td style="font-size:12px;color:var(--color-text-light);">${item.description}</td>
                <td>${formatCurrency(item.price)}</td>
                <td><span class="badge ${item.available ? 'badge-confirmed' : 'badge-cancelled'}">${item.available ? 'Disponível' : 'Indisponível'}</span></td>
                <td>
                  <div style="display:flex;gap:4px;">
                    <button class="btn btn-ghost btn-sm edit-menu-item-btn" data-id="${item.id}" style="color:var(--color-primary);">Editar</button>
                    <button class="btn btn-ghost btn-sm delete-menu-item-btn" data-id="${item.id}" style="color:var(--color-cancelled);">Excluir</button>
                  </div>
                </td>
              </tr>
            `).join('')}
            ${menuItems.length === 0 ? '<tr><td colspan="6" style="text-align:center;padding:20px;">Nenhum item no cardápio.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>
  `;

  // Add item handler
  const addBtn = document.getElementById('addMenuItemBtn');
  if (addBtn) {
    addBtn.addEventListener('click', () => openMenuItemModal(null, parentContainer));
  }
}

function openMenuItemModal(item, parentContainer) {
  const isEdit = !!item;
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Item' : 'Novo Item'} — Cardápio</h2>
      <button class="modal-close" id="closeTableModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
    </div>
    <div class="modal-body">
      <form id="menuItemForm">
        <div class="form-group">
          <label class="form-label">Nome do Item *</label>
          <input type="text" class="form-input" id="itemName" value="${item?.name || ''}" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <input type="text" class="form-input" id="itemCategory" value="${item?.category || ''}" placeholder="Ex: Prato Principal" required>
          </div>
          <div class="form-group">
            <label class="form-label">Preço *</label>
            <input type="number" class="form-input" id="itemPrice" step="0.01" min="0" value="${item?.price || 0}" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Descrição</label>
          <textarea class="form-textarea" id="itemDescription" placeholder="Descrição do item">${item?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">
            <input type="checkbox" id="itemAvailable" ${item?.available !== false ? 'checked' : ''} style="margin-right:8px;">
            Disponível
          </label>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelMenuItemBtn">Cancelar</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Atualizar' : 'Adicionar'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeTableModal').addEventListener('click', closeModal);
  document.getElementById('cancelMenuItemBtn').addEventListener('click', closeModal);

  document.getElementById('menuItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      zone: activeZone,
      name: document.getElementById('itemName').value,
      category: document.getElementById('itemCategory').value,
      description: document.getElementById('itemDescription').value,
      price: parseFloat(document.getElementById('itemPrice').value),
      available: document.getElementById('itemAvailable').checked
    };

    if (isEdit) {
      store.updateMenuItem(item.id, data);
    } else {
      store.addMenuItem(data);
    }
    closeModal();
    renderRestaurant(parentContainer);
  });
}

// ---- ORDERS (POS) ----
function renderOrdersList(tabContent, parentContainer) {
  const orders = store.getOrders(activeZone);
  const menuItems = store.getMenuItems(activeZone);

  tabContent.innerHTML = `
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addOrderBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Novo Pedido
      </button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>Nº Pedido</th>
            <th>Data/Hora</th>
            <th>Cliente</th>
            <th>Mesa</th>
            <th>Total</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          ${orders.map(o => renderOrderRow(o)).join('')}
          ${orders.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:20px;">Nenhum pedido registado.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  `;

}

function renderOrderRow(o) {
  const table = store.getTableById(o.table_id);
  const tableName = table ? table.number : 'Sem mesa';
  
  let badgeClass = 'pending';
  if (o.status === 'approved') badgeClass = 'primary';
  if (o.status === 'paid') badgeClass = 'confirmed';
  if (o.status === 'cancelled') badgeClass = 'cancelled';

  return `
    <tr>
      <td><strong style="font-family:monospace;">#${o.id.substring(0,8)}</strong></td>
      <td>${formatAppDateTime(o.created_at)}</td>
      <td><strong>${o.guest_name}</strong></td>
      <td>${tableName}</td>
      <td style="font-weight:bold;color:var(--color-navy);">${formatCurrency(o.total)}</td>
      <td><span class="badge badge-${badgeClass}">${ORDER_STATUS_LABELS[o.status]}</span></td>
      <td>
        <div style="display:flex;gap:4px;">
          ${(o.status === 'pending' || o.status === 'approved' || o.status === 'paid') ? `<button class="btn btn-ghost btn-sm edit-order-btn" data-id="${o.id}" style="color:var(--color-primary);">Editar</button>` : ''}
          ${o.status === 'pending' ? `<button class="btn btn-ghost btn-sm approve-order-btn" data-id="${o.id}" style="color:var(--color-info);">Aprovar</button>` : ''}
          ${o.status === 'approved' ? `<button class="btn btn-ghost btn-sm pay-order-btn" data-id="${o.id}" style="color:var(--color-confirmed);">Pagar</button>` : ''}
          <button class="btn btn-ghost btn-sm print-order-btn" data-id="${o.id}" title="Imprimir Recibo">${iconSvg('print')}</button>
        </div>
      </td>
    </tr>
  `;
}

function openOrderModal(order, parentContainer) {
  const isEdit = !!order;
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');
  const tables = store.getTables(activeZone).filter(t => t.status === 'available' || t.status === 'occupied' || (isEdit && t.id === order.table_id));
  const menuItems = store.getMenuItems(activeZone);
  const submitLabel = isEdit ? 'Atualizar Pedido' : 'Registar Pedido';

  content.innerHTML = `
    <div class="modal-header" style="max-width:800px;">
      <h2>${isEdit ? 'Editar Pedido' : 'Novo Pedido'} — ${activeZone === 'restaurant' ? 'Restaurante' : 'Bar'}</h2>
      <button class="modal-close" id="closeTableModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
    </div>
    <div class="modal-body" style="display:flex; gap:20px;">
      
      <!-- Lado Esquerdo: Dados e Itens do Cardápio -->
      <div style="flex:1;">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Nome do Cliente *</label>
            <input type="text" class="form-input" id="orderGuestName" placeholder="Nome do cliente" value="${order ? order.guest_name : ''}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Mesa *</label>
            <select class="form-select" id="orderTableId" required>
              <option value="">Selecione uma mesa</option>
              ${tables.map(t => `<option value="${t.id}" ${isEdit && order.table_id === t.id ? 'selected' : ''}>${t.number} (${TABLE_STATUS_LABELS[t.status]})</option>`).join('')}
            </select>
          </div>
        </div>

        <h3 style="font-size:14px; margin-top:16px; margin-bottom:8px;">Cardápio</h3>
        <div style="max-height:250px; overflow-y:auto; border:1px solid var(--color-border); border-radius:8px; padding:8px;">
          ${menuItems.map(item => `
            <div style="display:flex; justify-content:space-between; align-items:center; padding:10px; border-bottom:1px solid var(--color-border);">
              <div>
                <strong>${item.name}</strong><br>
                <small style="color:var(--color-text-muted);">${item.category} - ${formatCurrency(item.price)}</small>
              </div>
              <button type="button" class="btn btn-outline btn-sm add-menu-item-btn" data-id="${item.id}" data-name="${item.name}" data-price="${item.price}" ${!item.available ? 'disabled' : ''}>+ Add</button>
            </div>
          `).join('')}
          ${menuItems.length === 0 ? '<div style="padding:10px;text-align:center;font-size:12px;color:var(--color-text-muted);">Nenhum item no cardápio.</div>' : ''}
        </div>
      </div>

      <!-- Lado Direito: Resumo do Pedido -->
      <div style="flex:1; background:var(--color-surface-alt); padding:16px; border-radius:8px; display:flex; flex-direction:column;">
        <h3 style="font-size:14px; margin-bottom:12px;">Itens do Pedido</h3>
        <div id="orderItemsContainer" style="flex:1; overflow-y:auto; margin-bottom:16px; min-height:150px;"></div>
        
        <div style="border-top:2px solid var(--color-border); padding-top:12px; display:flex; justify-content:space-between; font-size:18px; font-weight:700; margin-bottom:16px;">
          <span>Total:</span>
          <span id="orderTotalDisplay">${formatCurrency(0)}</span>
        </div>

        <button type="button" id="submitOrderBtn" class="btn btn-primary" style="width:100%; margin-bottom:8px;">${submitLabel}</button>
      </div>

    </div>
  `;

  modal.style.display = 'flex';
  document.getElementById('closeTableModal').addEventListener('click', closeModal);

  let currentItems = isEdit && order.items ? order.items.map(item => ({ ...item })) : [];

  const updateCart = () => {
    const container = document.getElementById('orderItemsContainer');
    const totalDisplay = document.getElementById('orderTotalDisplay');
    
    let total = 0;
    container.innerHTML = currentItems.map((item, index) => {
      const lineTotal = item.price * (item.qty || 1);
      total += lineTotal;
      return `
        <div style="display:flex; justify-content:space-between; align-items:center; padding:10px 0; border-bottom:1px dashed var(--color-border);">
          <div style="flex:1;">
            <div style="font-size:13px;font-weight:600;">${item.name}</div>
            <div style="font-size:11px;color:var(--color-text-muted);">${formatCurrency(item.price)} × ${item.qty || 1}</div>
          </div>
          <div style="font-weight:600;font-size:13px;margin-right:8px;">${formatCurrency(lineTotal)}</div>
          <button type="button" class="btn btn-ghost btn-sm remove-item-btn" data-index="${index}" style="color:var(--color-error);padding:0;width:24px;height:24px;">×</button>
        </div>
      `;
    }).join('');

    if (currentItems.length === 0) {
      container.innerHTML = '<div style="color:var(--color-text-muted);font-size:13px;text-align:center;padding:20px;">Nenhum item adicionado</div>';
    }

    totalDisplay.textContent = formatCurrency(total);

    // Bind remove buttons
    container.querySelectorAll('.remove-item-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const idx = parseInt(e.currentTarget.dataset.index);
        currentItems.splice(idx, 1);
        updateCart();
      });
    });
  };

  updateCart();

  // Add menu item event
  content.querySelectorAll('.add-menu-item-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const dataset = e.currentTarget.dataset;
      const existing = currentItems.find(i => i.id === dataset.id);
      if (existing) {
        existing.qty = (existing.qty || 1) + 1;
      } else {
        currentItems.push({
          id: dataset.id,
          name: dataset.name,
          price: parseFloat(dataset.price),
          qty: 1
        });
      }
      updateCart();
    });
  });

  // Submit
  document.getElementById('submitOrderBtn').addEventListener('click', () => {
    const guestName = document.getElementById('orderGuestName').value;
    const tableId = document.getElementById('orderTableId').value;
    
    if (!guestName || !tableId) return alert('Indique o nome do cliente e selecione uma mesa.');
    if (currentItems.length === 0) return alert('Adicione, pelo menos, um artigo.');

    const total = currentItems.reduce((sum, item) => sum + (item.price * (item.qty || 1)), 0);
    const previousTableId = isEdit && order ? order.table_id : null;

    if (isEdit) {
      store.updateOrder(order.id, {
        zone: activeZone,
        guest_name: guestName,
        table_id: tableId,
        items: currentItems,
        total,
        status: order.status || 'pending',
        created_at: order.created_at || new Date().toISOString()
      });
      if (previousTableId && previousTableId !== tableId) {
        store.updateTable(previousTableId, { status: 'available' });
      }
      store.updateTable(tableId, { status: 'occupied', current_order: order.id });
    } else {
      const newOrder = store.addOrder({
        zone: activeZone,
        guest_name: guestName,
        table_id: tableId,
        items: currentItems,
        total,
        status: 'pending',
        created_at: new Date().toISOString()
      });
      store.updateTable(tableId, { status: 'occupied', current_order: newOrder.id });
    }

    closeModal();
    renderRestaurant(parentContainer);
  });
}

function closeModal() {
  document.getElementById('tableModal').style.display = 'none';
}

function openPaymentModal(order, parentContainer) {
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');
  const initialMethod = order.payment_method || 'dinheiro';
  const initialDetails = order.payment_details || {};

  content.innerHTML = `
    <div class="modal-header">
      <h2>Faturação e Pagamento</h2>
      <button class="modal-close" id="closeTableModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
    </div>
    <div class="modal-body">
      <div style="text-align:center; margin-bottom:24px;">
        <div style="font-size:14px; color:var(--color-text-muted);">Total a Pagar</div>
        <div style="font-size:32px; font-weight:bold; color:var(--color-navy);">${formatCurrency(order.total)}</div>
        <div style="font-size:12px; margin-top:4px;">Pedido #${order.id.substring(0,8)} - Cliente: ${order.guest_name}</div>
      </div>
      
      <div class="form-group">
        <label class="form-label">Método de Pagamento *</label>
        <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:12px; margin-top:8px;">
          ${renderPaymentMethodOption('dinheiro', 'Dinheiro', initialMethod)}
          ${renderPaymentMethodOption('multibanco', 'TPA / Cartão', initialMethod)}
          ${renderPaymentMethodOption('cartao', 'Cartão (Crédito/Débito)', initialMethod)}
          ${renderPaymentMethodOption('mbway', 'Carteira móvel', initialMethod)}
          ${renderPaymentMethodOption('orange_money', 'Orange Money', initialMethod)}
          ${renderPaymentMethodOption('teletacu', 'Teletacu', initialMethod)}
          ${renderPaymentMethodOption('pix', 'Pagamento por QR', initialMethod)}
          ${renderPaymentMethodOption('internacional', 'Pagamento Internacional', initialMethod)}
        </div>
      </div>

      <div id="paymentExtraContainer" style="margin-top:16px;"></div>
      <div style="font-size:12px; color:var(--color-text-muted); margin-top:12px;">Use o dispositivo de pagamento disponível ou gere um QR para pagamentos digitais. Este sistema grava o método e detalhes para faturação.</div>

      <button type="button" id="confirmPaymentBtn" class="btn btn-primary" style="width:100%; margin-top:24px; padding:14px; font-size:16px;">
        Confirmar Pagamento
      </button>
    </div>
  `;

  modal.style.display = 'flex';
  document.getElementById('closeTableModal').addEventListener('click', closeModal);

  const paymentRadios = content.querySelectorAll('input[name="paymentMethod"]');
  const paymentExtraContainer = document.getElementById('paymentExtraContainer');

  const updateFields = () => {
    const method = content.querySelector('input[name="paymentMethod"]:checked').value;
    paymentExtraContainer.innerHTML = renderPaymentDetailsFields(method, initialDetails);
    bindQRCodeButtons(method);
    setupPaymentMasks();
  };

  // Input masking helpers for payment fields
  function setupPaymentMasks() {
    // Card number: group by 4, max 16 digits (19 with spaces)
    const cardNumber = document.getElementById('paymentCardNumber');
    if (cardNumber) {
      cardNumber.maxLength = 19;
      cardNumber.addEventListener('input', (e) => {
        const v = e.target.value.replace(/\D/g, '').slice(0,16);
        e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
      });
    }

    // Card expiry MM/AA (fixed 5 chars)
    const cardExpiry = document.getElementById('paymentCardExpiry');
    if (cardExpiry) {
      cardExpiry.maxLength = 5;
      cardExpiry.addEventListener('input', (e) => {
        let v = e.target.value.replace(/\D/g, '').slice(0,4);
        if (v.length >= 3) v = v.slice(0,2) + '/' + v.slice(2);
        e.target.value = v;
      });
      cardExpiry.addEventListener('blur', (e) => {
        const parts = e.target.value.split('/');
        if (parts.length === 2) {
          const mm = parseInt(parts[0],10);
          if (mm < 1 || mm > 12) e.target.value = '01/' + parts[1];
        }
      });
    }

    // Auth code / CVV - numeric fixed up to 6
    const authCode = document.getElementById('paymentAuthCode');
    if (authCode) {
      authCode.maxLength = 6;
      authCode.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0,6);
      });
    }

    // IBAN / international fields - uppercase, remove invalid chars, max 34
    const iban = document.getElementById('paymentIban');
    if (iban) {
      iban.maxLength = 34;
      iban.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0,34);
      });
    }

    // Wallet / phone numbers - digits only, limit 15
    const wallet = document.getElementById('paymentWalletNumber');
    if (wallet) {
      wallet.maxLength = 15;
      wallet.addEventListener('input', (e) => {
        e.target.value = e.target.value.replace(/\D/g, '').slice(0,15);
      });
    }
  }

  paymentRadios.forEach(radio => radio.addEventListener('change', updateFields));
  updateFields();

  document.getElementById('confirmPaymentBtn').addEventListener('click', () => {
    const method = content.querySelector('input[name="paymentMethod"]:checked').value;
    const details = collectPaymentDetails(method);
    if (!details) return;

    store.updateOrder(order.id, { status: 'paid', payment_method: method, payment_details: details });
    if (order.table_id) {
      store.updateTable(order.table_id, { status: 'available' });
    }
    closeModal();
    renderRestaurant(parentContainer);
    printOrderReceipt(order.id);
  });
}

function renderPaymentMethodOption(value, label, current) {
  return `
    <label style="border:1px solid var(--color-border); border-radius:8px; padding:12px; text-align:center; cursor:pointer;">
      <input type="radio" name="paymentMethod" value="${value}" ${current === value ? 'checked' : ''} style="margin-bottom:8px;">
      <div style="font-weight:600;">${label}</div>
    </label>
  `;
}

function renderPaymentDetailsFields(method, data = {}) {
  const noteField = `
    <div style="margin-bottom:20px;">
      <label class="form-label">Observações / Referência</label>
      <textarea id="paymentNote" class="form-textarea" style="width:100%;min-height:90px;" placeholder="Notas ou referência...">${data.note || ''}</textarea>
    </div>
  `;

  if (method === 'dinheiro') {
    return noteField;
  }

  if (method === 'cartao') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Número do Cartão</label>
          <input id="paymentCardNumber" class="form-input" type="text" value="${data.cardNumber || ''}" placeholder="0000 0000 0000 0000" />
        </div>
        <div>
          <label class="form-label">Validade</label>
          <input id="paymentCardExpiry" class="form-input" type="text" value="${data.cardExpiry || ''}" placeholder="MM/AA" />
        </div>
        <div>
          <label class="form-label">Nome no Cartão</label>
          <input id="paymentCardHolder" class="form-input" type="text" value="${data.cardHolder || ''}" placeholder="Nome impresso" />
        </div>
        <div>
          <label class="form-label">Código de Autorização</label>
          <input id="paymentAuthCode" class="form-input" type="text" value="${data.authCode || ''}" placeholder="000000" />
        </div>
      </div>
      <div style="margin-bottom:20px; font-size:13px; color:var(--color-text-muted);">Simule a captura via dispositivo de leitura de cartões: deslize, introduza ou aproxime o cartão.</div>
      ${noteField}
    `;
  }

  if (method === 'multibanco') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Banco / Entidade</label>
          <input id="paymentEntity" class="form-input" type="text" value="${data.entity || ''}" placeholder="Banco ou TPA" />
        </div>
        <div>
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência" />
        </div>
      </div>
      <div style="margin-bottom:20px; font-size:13px; color:var(--color-text-muted);">Registe a referência fornecida pelo terminal de pagamento (TPA).</div>
      ${noteField}
    `;
  }

  if (method === 'pix') {
    const qrText = data.pixKey || data.note || 'Dados de pagamento';
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Dados para pagamento</label>
          <input id="paymentPixKey" class="form-input" type="text" value="${data.pixKey || ''}" placeholder="Conta, telefone ou referência" />
        </div>
        <div style="display:flex; flex-direction:column; gap:8px;">
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência do pagamento" />
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:20px;">
        <button type="button" class="btn btn-outline" id="generateQrBtn">Gerar QR Code</button>
        <span style="font-size:13px; color:var(--color-text-muted);">Mostre o QR para o cliente escanear.</span>
      </div>
      <div id="paymentQrWrapper" style="display:flex; justify-content:center; margin-bottom:20px;">
        ${data.pixKey ? `<img id="paymentQrImage" src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrText)}" alt="QR Code com dados de pagamento" />` : '<div id="paymentQrImage" style="width:180px;height:180px;background:var(--color-surface);display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);border:1px dashed var(--color-border);">QR Code</div>'}
      </div>
      ${noteField}
    `;
  }

  if (method === 'mbway' || method === 'orange_money' || method === 'teletacu') {
    const labelByMethod = {
      mbway: 'Número da carteira móvel',
      orange_money: 'Número Orange Money',
      teletacu: 'Número Teletacu'
    };
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">${labelByMethod[method]}</label>
          <input id="paymentWalletNumber" class="form-input" type="text" value="${data.walletNumber || ''}" placeholder="Número de telefone" />
        </div>
        <div>
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência" />
        </div>
      </div>
      <div style="margin-bottom:20px; font-size:13px; color:var(--color-text-muted);">Use a aplicação do cliente para confirmar o pagamento e registre o número/referência.</div>
      ${noteField}
    `;
  }

  if (method === 'internacional') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">IBAN / Conta</label>
          <input id="paymentIban" class="form-input" type="text" value="${data.iban || ''}" placeholder="IBAN / Conta" />
        </div>
        <div>
          <label class="form-label">SWIFT / BIC</label>
          <input id="paymentSwift" class="form-input" type="text" value="${data.swift || ''}" placeholder="SWIFT / BIC" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência internacional" />
        </div>
        <div style="display:flex; align-items:flex-end;">
          <div style="font-size:13px; color:var(--color-text-muted);">Inclua IBAN e SWIFT para transferências internacionais.</div>
        </div>
      </div>
      ${noteField}
    `;
  }

  return noteField;
}

function bindQRCodeButtons(method) {
  if (method !== 'pix') return;
  const generateQrBtn = document.getElementById('generateQrBtn');
  if (!generateQrBtn) return;
  generateQrBtn.addEventListener('click', () => {
    const pixKey = document.getElementById('paymentPixKey')?.value.trim();
    if (!pixKey) {
      alert('Introduza os dados de pagamento antes de gerar o código QR.');
      return;
    }
    const qrImage = document.getElementById('paymentQrImage');
    if (qrImage) {
      qrImage.src = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(pixKey)}`;
    }
  });
}

function collectPaymentDetails(method) {
  const details = { note: document.getElementById('paymentNote')?.value.trim() || '' };

  if (method === 'cartao') {
    const cardNumber = document.getElementById('paymentCardNumber')?.value.trim();
    const cardExpiry = document.getElementById('paymentCardExpiry')?.value.trim();
    const cardHolder = document.getElementById('paymentCardHolder')?.value.trim();
    const authCode = document.getElementById('paymentAuthCode')?.value.trim();
    if (!cardNumber || !cardExpiry || !cardHolder) {
      alert('Preencha todos os dados do cartão.');
      return null;
    }
    return { ...details, cardNumber, cardExpiry, cardHolder, authCode };
  }

  if (method === 'multibanco') {
    const entity = document.getElementById('paymentEntity')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!entity || !reference) {
      alert('Preencha os dados do TPA e a referência.');
      return null;
    }
    return { ...details, entity, reference };
  }

  if (method === 'pix') {
    const pixKey = document.getElementById('paymentPixKey')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!pixKey) {
      alert('Introduza os dados de pagamento.');
      return null;
    }
    return { ...details, pixKey, reference, qrGenerated: true };
  }

  if (method === 'mbway' || method === 'orange_money' || method === 'teletacu') {
    const walletNumber = document.getElementById('paymentWalletNumber')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!walletNumber || !reference) {
      alert('Preencha o número e a referência do pagamento.');
      return null;
    }
    return { ...details, walletNumber, reference }; 
  }

  if (method === 'internacional') {
    const iban = document.getElementById('paymentIban')?.value.trim();
    const swift = document.getElementById('paymentSwift')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!iban || !swift) {
      alert('Preencha o IBAN e o SWIFT/BIC.');
      return null;
    }
    return { ...details, iban, swift, reference };
  }

  return details;
}

function printOrderReceipt(orderId) {
  const order = store.getOrderById(orderId);
  if (!order) return;

  const table = store.getTableById(order.table_id);
  const tableName = table ? table.number : '--';
  const paymentLabel = order.payment_method ? formatOrderPaymentMethod(order.payment_method) : '--';
  const paymentDetails = order.payment_details || {};

  const additionalInfo = [];
  if (paymentDetails.reference) additionalInfo.push(`Referência: ${paymentDetails.reference}`);
  if (paymentDetails.pixKey) additionalInfo.push(`Dados para pagamento: ${paymentDetails.pixKey}`);
  if (paymentDetails.entity) additionalInfo.push(`Entidade: ${paymentDetails.entity}`);
  if (paymentDetails.walletNumber) additionalInfo.push(`${order.payment_method === 'mbway' ? 'Carteira móvel' : order.payment_method === 'orange_money' ? 'Orange Money' : order.payment_method === 'teletacu' ? 'Teletacu' : 'Conta'}: ${paymentDetails.walletNumber}`);

  const detailLines = additionalInfo.length > 0 ? `<p>${additionalInfo.join('<br>')}</p>` : '';

  const printWindow = window.open('', '_blank', 'width=400,height=600');
  printWindow.document.write(`
    <html>
      <head>
        <title>Recibo #${orderId.substring(0,8)}</title>
        <style>
          body { font-family: 'Courier New', Courier, monospace; width: 300px; margin: 0 auto; padding: 10px; font-size: 12px; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .divider { border-top: 1px dashed #000; margin: 10px 0; }
          table { width: 100%; border-collapse: collapse; }
          td { padding: 4px 0; vertical-align: top; }
        </style>
      </head>
      <body>
        <div class="text-center">
          <h2>Gestão Hotelar</h2>
          <p>Restaurante & Bar</p>
        </div>
        <div class="divider"></div>
        <p>Pedido: #${order.id.substring(0,8)}<br>
        Data: ${formatAppDateTime(order.created_at)}<br>
        Mesa: ${tableName}<br>
        Cliente: ${order.guest_name}<br>
        Método: ${paymentLabel}</p>
        ${detailLines}
        <div class="divider"></div>
        <table>
          ${order.items.map(item => `
            <tr>
              <td>${item.qty}x</td>
              <td>${item.name}</td>
              <td class="text-right">${formatCurrency(item.qty * item.price)}</td>
            </tr>
          `).join('')}
        </table>
        <div class="divider"></div>
        <h3 class="text-right">TOTAL: ${formatCurrency(order.total)}</h3>
        <p class="text-center" style="margin-top:20px;">Obrigado pela sua preferência!</p>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}

function formatOrderPaymentMethod(method) {
  const map = {
    dinheiro: 'Dinheiro',
    multibanco: 'TPA / Cartão',
    cartao: 'Cartão',
    mbway: 'Carteira móvel',
    orange_money: 'Orange Money',
    teletacu: 'Teletacu',
    pix: 'Pagamento por QR',
    internacional: 'Pagamento Internacional'
  };
  return map[method] || method.toUpperCase();
}

// ---- REPORTS & PRINTING ----
function openReportsModal(parentContainer) {
  const modal = document.getElementById('tableModal');
  const content = document.getElementById('tableModalContent');

  content.innerHTML = `
    <div class="modal-header">
      <h2>Relatórios de Vendas (Restaurante & Bar)</h2>
      <button class="modal-close" id="closeTableModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
    </div>
    <div class="modal-body">
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Data Início</label>
          <input type="date" class="form-input" id="reportStartDate" value="${new Date().toISOString().split('T')[0]}">
        </div>
        <div class="form-group">
          <label class="form-label">Data Fim</label>
          <input type="date" class="form-input" id="reportEndDate" value="${new Date().toISOString().split('T')[0]}">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label class="form-label">Zona</label>
          <select class="form-select" id="reportZone">
            <option value="all">Todas as Zonas</option>
            <option value="restaurant">Restaurante</option>
            <option value="bar">Bar</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select class="form-select" id="reportStatus">
            <option value="all">Todos os Status</option>
            <option value="paid">Pagos</option>
            <option value="approved">Aprovados</option>
          </select>
        </div>
      </div>
      <button type="button" class="btn btn-primary" id="generateReportBtn" style="width:100%; margin-top:16px;">${iconSvg('print')} Imprimir Relatório Geral</button>
    </div>
  `;

  modal.style.display = 'flex';
  document.getElementById('closeTableModal').addEventListener('click', closeModal);

  document.getElementById('generateReportBtn').addEventListener('click', () => {
    const startDate = document.getElementById('reportStartDate').value;
    const endDate = document.getElementById('reportEndDate').value;
    const zone = document.getElementById('reportZone').value;
    const status = document.getElementById('reportStatus').value;
    
    printGeneralReport(startDate, endDate, zone, status);
  });
}

function printGeneralReport(startDate, endDate, zone, status) {
  let allOrders = store.getOrders();
  
  const filtered = allOrders.filter(o => {
    const d = o.created_at.split('T')[0];
    if (d < startDate || d > endDate) return false;
    if (zone !== 'all' && o.zone !== zone) return false;
    if (status !== 'all' && o.status !== status) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((sum, o) => sum + o.total, 0);

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Relatório de Vendas</title>
        <style>
          body { font-family: 'Courier New', Courier, monospace; padding: 20px; font-size: 14px; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px dashed #ccc; padding: 8px; text-align: left; }
          th { font-weight: bold; }
          .text-right { text-align: right; }
          .header { text-align: center; margin-bottom: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Gestão Hotelar - RELATÓRIO DE VENDAS</h2>
          <p>Período: ${startDate} até ${endDate}<br>Zona: ${zone} | Status: ${status}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID Pedido</th>
              <th>Data/Hora</th>
              <th>Zona</th>
              <th>Cliente</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(o => `
              <tr>
                <td>#${o.id.substring(0,8)}</td>
                <td>${formatAppDateTime(o.created_at)}</td>
                <td>${o.zone}</td>
                <td>${o.guest_name}</td>
                <td class="text-right">${formatCurrency(o.total)}</td>
              </tr>
            `).join('')}
          </tbody>
          <tfoot>
            <tr>
              <th colspan="4" class="text-right">TOTAL GERAL:</th>
              <th class="text-right">${formatCurrency(totalRevenue)}</th>
            </tr>
          </tfoot>
        </table>
        <div style="text-align:center; margin-top:40px; font-size:12px;">
          Impresso em: ${formatAppDateTime(new Date())}
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}


