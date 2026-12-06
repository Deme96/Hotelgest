const fs = require('fs');

const newRenderCode = `
let activeTab = 'bar'; // 'bar', 'restaurant', 'meals'
let activeZone = 'bar'; // Used as default for modals

export function renderRestaurant(container) {
  if (activeTab === 'bar' || activeTab === 'restaurant') {
    activeZone = activeTab;
  }

  const tables = store.getTables(activeZone);
  const reservations = store.getTableReservations(activeZone);
  const orders = store.getOrders(activeZone);
  
  const todayReservations = reservations.filter(r => r.date === new Date().toISOString().split('T')[0] && r.status !== 'cancelled' && r.status !== 'completed');

  const totalTables = tables.length;
  const availableTables = tables.filter(t => t.status === 'available').length;
  const occupiedTables = tables.filter(t => t.status === 'occupied').length;

  container.innerHTML = \`
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Restaurante & Bar</h1>
        <p>Gestão de Bar, Restaurante e Refeições</p>
      </div>
    </div>

    <!-- View Tabs -->
    <div class="tabs-container animate-fade-in" style="animation-delay:0.1s; margin-bottom: 20px;">
      <button class="tab-btn \${activeTab === 'bar' ? 'active' : ''}" data-tab="bar">
        🍹 Bar
      </button>
      <button class="tab-btn \${activeTab === 'restaurant' ? 'active' : ''}" data-tab="restaurant">
        🍽️ Restaurante
      </button>
      <button class="tab-btn \${activeTab === 'meals' ? 'active' : ''}" data-tab="meals">
        🧾 Refeições
      </button>
    </div>

    <!-- Summary -->
    \${activeTab !== 'meals' ? \`
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value">\${totalTables}</div>
        <div class="summary-label">Total de Mesas (\${activeZone === 'bar' ? 'Bar' : 'Restaurante'})</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-confirmed);">\${availableTables}</div>
        <div class="summary-label">Disponíveis</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-cancelled);">\${occupiedTables}</div>
        <div class="summary-label">Ocupadas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-primary);">\${todayReservations.length}</div>
        <div class="summary-label">Reservas Hoje</div>
      </div>
    </div>
    \` : ''}

    <!-- Tab Content -->
    <div id="tabContent" class="animate-fade-in-up" style="animation-delay:0.2s;"></div>

    <!-- Modal -->
    <div class="modal-overlay" id="tableModal" style="display:none;">
      <div class="modal-content" id="tableModalContent"></div>
    </div>
  \`;

  // Bind View Tabs
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      activeTab = e.currentTarget.dataset.tab;
      renderRestaurant(container);
    });
  });

  // Action buttons delegation
  container.addEventListener('click', (e) => {
    if (e.target.closest('#addTableBtn')) {
      openTableModal(null, container);
    } else if (e.target.closest('#addTableReservationBtn')) {
      openReservationModal(null, container);
    } else if (e.target.closest('#addOrderBtn')) {
      openOrderModal(null, container);
    }
  });

  // Modal overlay click
  document.getElementById('tableModal').addEventListener('click', (e) => {
    if (e.target.id === 'tableModal') closeModal();
  });

  // Render specific tab content
  const tabContent = document.getElementById('tabContent');
  if (activeTab === 'bar' || activeTab === 'restaurant') {
    renderZoneContent(tabContent, container, activeZone);
  } else if (activeTab === 'meals') {
    renderMealsContent(tabContent, container);
  }
}

// ---- ZONE CONTENT (Map & Reservations) ----
function renderZoneContent(tabContent, parentContainer, zone) {
  const tables = store.getTables(zone);
  const reservations = store.getTableReservations(zone);

  tabContent.innerHTML = \`
    <div style="display: flex; gap: 10px; margin-bottom: 20px;">
      <button class="btn btn-primary" id="addTableBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Adicionar Mesa
      </button>
      <button class="btn btn-secondary" id="addTableReservationBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Reservar Mesa
      </button>
    </div>
    
    <h3 style="margin-bottom: 15px;">Mapa de Mesas</h3>
    <div class="room-grid">
      \${tables.map(t => {
        let badgeClass = 'available';
        if (t.status === 'occupied') badgeClass = 'cancelled';
        if (t.status === 'reserved') badgeClass = 'pending';
        if (t.status === 'maintenance') badgeClass = 'maintenance';

        return \`
          <div class="room-card" style="cursor:pointer;" data-id="\${t.id}">
            <div class="room-header">
              <span class="room-number">\${t.number}</span>
              <span class="badge badge-\${badgeClass}">\${TABLE_STATUS_ICONS[t.status]} \${TABLE_STATUS_LABELS[t.status]}</span>
            </div>
            <div class="room-details">
              <span>🪑 \${t.capacity} lugares</span>
              \${t.status === 'occupied' && t.current_order ? \`<br><span style="color:var(--color-primary);font-size:12px;font-weight:600;">Pedido #\${t.current_order.substring(0,6)}</span>\` : ''}
            </div>
          </div>
        \`;
      }).join('')}
      \${tables.length === 0 ? '<div style="grid-column:1/-1;text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma mesa registada nesta zona.</div>' : ''}
    </div>

    <h3 style="margin-top: 40px; margin-bottom: 15px;">Reservas</h3>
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
            \${reservations.map(r => renderReservationRow(r)).join('')}
            \${reservations.length === 0 ? '<tr><td colspan="6" style="text-align:center;padding:20px;">Nenhuma reserva encontrada.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>
  \`;

  // Delegate click for editing tables
  tabContent.addEventListener('click', (e) => {
    const card = e.target.closest('.room-card');
    if (card) {
      const table = store.getTableById(card.dataset.id);
      if (table) openTableModal(table, parentContainer);
    }
  });
}

function renderMealsContent(tabContent, parentContainer) {
  const ordersRestaurant = store.getOrders('restaurant');
  const ordersBar = store.getOrders('bar');
  const allOrders = [...ordersRestaurant, ...ordersBar].sort((a,b) => new Date(b.created_at) - new Date(a.created_at));

  tabContent.innerHTML = \`
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addOrderBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Fazer Pedido
      </button>
    </div>
    <div class="card">
      <div class="table-responsive">
        <table class="data-table">
          <thead>
            <tr>
              <th>Nº Pedido</th>
              <th>Data/Hora</th>
              <th>Cliente</th>
              <th>Zona</th>
              <th>Mesa</th>
              <th>Total</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            \${allOrders.map(o => renderOrderRow(o)).join('')}
            \${allOrders.length === 0 ? '<tr><td colspan="8" style="text-align:center;padding:20px;">Nenhum pedido efetuado.</td></tr>' : ''}
          </tbody>
        </table>
      </div>
    </div>
  \`;
}

function renderOrderRow(order) {
  const table = store.getTableById(order.table_id);
  let statusBadge = 'pending';
  if (order.status === 'approved') statusBadge = 'confirmed';
  if (order.status === 'paid') statusBadge = 'success';
  if (order.status === 'cancelled') statusBadge = 'cancelled';

  return \`
    <tr>
      <td><strong>#\${order.id.substring(0,8)}</strong></td>
      <td>\${new Date(order.created_at).toLocaleString('pt-PT')}</td>
      <td>\${order.guest_name || '--'}</td>
      <td>\${order.zone === 'bar' ? 'Bar' : 'Restaurante'}</td>
      <td>\${table ? table.number : '--'}</td>
      <td style="font-weight:600;">\${formatCurrency(order.total)}</td>
      <td><span class="badge badge-\${statusBadge}">\${ORDER_STATUS_LABELS[order.status]}</span></td>
      <td>
        <div style="display:flex;gap:4px;">
          <button class="btn btn-icon" onclick="window.editOrder('\${order.id}')" title="Ver/Editar" \${order.status === 'paid' || order.status === 'cancelled' ? 'disabled' : ''}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          \${order.status !== 'paid' && order.status !== 'cancelled' ? \`
            <button class="btn btn-icon" onclick="window.payOrder('\${order.id}')" title="Faturar" style="color:var(--color-primary);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
            </button>
          \` : ''}
          \${order.status === 'paid' ? \`
            <button class="btn btn-icon" onclick="window.printReceipt('\${order.id}')" title="Imprimir Recibo" style="color:var(--color-primary);">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
            </button>
          \` : ''}
        </div>
      </td>
    </tr>
  \`;
}
`;

let content = fs.readFileSync('js/pages/restaurant.js', 'utf8');

// Replace everything from `let activeTab = 'map';` up to the `openTableModal` function
const startToken = "let activeTab = 'map';";
const endToken = "function openTableModal(";

const startIndex = content.indexOf(startToken);
const endIndex = content.indexOf(endToken);

if (startIndex !== -1 && endIndex !== -1) {
  content = content.slice(0, startIndex) + newRenderCode + "\\n" + content.slice(endIndex);
  fs.writeFileSync('js/pages/restaurant.js', content);
  console.log('Successfully refactored restaurant.js');
} else {
  console.log('Failed to find tokens in restaurant.js');
}
