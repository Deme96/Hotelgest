const fs = require('fs');

const originalCode = `let activeTab = 'map';
let activeZone = 'restaurant';

export function renderRestaurant(container) {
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
        <p>Mapa de mesas, reservas, pedidos e faturaA Ao</p>
      </div>
    </div>

    <!-- Zone Tabs -->
    <div class="zone-tabs animate-fade-in" style="animation-delay:0.05s;">
      <button class="zone-tab \${activeZone === 'restaurant' ? 'active' : ''}" data-zone="restaurant">
        dY?,? Restaurante
      </button>
      <button class="zone-tab \${activeZone === 'bar' ? 'active' : ''}" data-zone="bar">
        dY?, Bar
      </button>
    </div>

    <!-- View Tabs -->
    <div class="tabs-container animate-fade-in" style="animation-delay:0.1s;">
      <button class="tab-btn \${activeTab === 'map' ? 'active' : ''}" data-tab="map">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect></svg>
        Mapa de Mesas
      </button>
      <button class="tab-btn \${activeTab === 'reservations' ? 'active' : ''}" data-tab="reservations">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline></svg>
        Reservas (\${reservations.filter(r => r.status !== 'completed' && r.status !== 'cancelled').length})
      </button>
      <button class="tab-btn \${activeTab === 'orders' ? 'active' : ''}" data-tab="orders">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"></path><line x1="3" y1="6" x2="21" y2="6"></line><path d="M16 10a4 4 0 0 1-8 0"></path></svg>
        RefeiA Aes & Pedidos (\${orders.filter(o => o.status === 'pending').length})
      </button>
    </div>

    <!-- Summary -->
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value">\${totalTables}</div>
        <div class="summary-label">Total de Mesas</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-confirmed);">\${availableTables}</div>
        <div class="summary-label">DisponA-veis</div>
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

    <!-- Tab Content -->
    <div id="tabContent" class="animate-fade-in-up" style="animation-delay:0.2s;"></div>

    <!-- Modal -->
    <div class="modal-overlay" id="tableModal" style="display:none;">
      <div class="modal-content" id="tableModalContent"></div>
    </div>
  \`;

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

  // Action buttons
  const reportsBtn = document.getElementById('reportsBtn');
  if (reportsBtn) reportsBtn.addEventListener('click', () => openReportsModal(container));
  
  // Delegate Action buttons since they are now in tabContent
  container.addEventListener('click', (e) => {
    if (e.target.closest('#addTableBtn')) {
      openTableModal(null, container);
    } else if (e.target.closest('#addTableReservationBtn')) {
      openReservationModal(null, container);
    } else if (e.target.closest('#addOrderBtn')) {
      openOrderModal(null, container);
    }
    
    // Order row actions
    const editBtn = e.target.closest('.edit-order-btn');
    if (editBtn) {
      const order = store.getOrderById(editBtn.dataset.id);
      if (order) openOrderModal(order, container);
    }
    
    const payBtn = e.target.closest('.pay-order-btn');
    if (payBtn) {
      const order = store.getOrderById(payBtn.dataset.id);
      if (order) openPaymentModal(order, container);
    }
    
    const printBtn = e.target.closest('.print-receipt-btn');
    if (printBtn) {
      printOrderReceipt(printBtn.dataset.id);
    }
  });

  // Modal overlay click
  document.getElementById('tableModal').addEventListener('click', (e) => {
    if (e.target.id === 'tableModal') closeModal();
  });

  // Render specific tab content
  const tabContent = document.getElementById('tabContent');
  if (activeTab === 'map') {
    renderTableMap(tabContent, container);
  } else if (activeTab === 'reservations') {
    renderReservationsList(tabContent, container);
  } else if (activeTab === 'orders') {
    renderOrdersList(tabContent, container);
  }
}

// ---- TABLE MAP ----
function renderTableMap(tabContent, parentContainer) {
  const tables = store.getTables(activeZone);

  tabContent.innerHTML = \`
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addTableBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Adicionar Mesa
      </button>
    </div>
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

function renderReservationsList(tabContent, parentContainer) {
  const reservations = store.getTableReservations(activeZone);

  tabContent.innerHTML = \`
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
              <th>AA Aes</th>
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
}

function renderOrdersList(tabContent, parentContainer) {
  const orders = store.getOrders(activeZone);

  tabContent.innerHTML = \`
    <div style="display: flex; justify-content: flex-end; margin-bottom: var(--space-md);">
      <button class="btn btn-primary" id="addOrderBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Fazer Pedido
      </button>
    </div>
    <div class="table-container">
      <table class="data-table">
        <thead>
          <tr>
            <th>NA Pedido</th>
            <th>Data/Hora</th>
            <th>Cliente</th>
            <th>Mesa</th>
            <th>Total</th>
            <th>Status</th>
            <th>AA Aes</th>
          </tr>
        </thead>
        <tbody>
          \${orders.map(o => renderOrderRow(o)).join('')}
          \${orders.length === 0 ? '<tr><td colspan="7" style="text-align:center;padding:20px;">Nenhum pedido efetuado.</td></tr>' : ''}
        </tbody>
      </table>
    </div>
  \`;
}
`;

let content = fs.readFileSync('js/pages/restaurant.js', 'utf8');

const startToken = "let activeTab = 'bar';";
const endToken = "function openTableModal(";

const startIndex = content.indexOf(startToken);
const endIndex = content.indexOf(endToken);

if (startIndex !== -1 && endIndex !== -1) {
  // Remove the duplicate renderOrderRow that I added in newRenderCode
  const orderRowStart = content.indexOf("function renderOrderRow(order) {", startIndex);
  let finalReplacement = originalCode;
  
  content = content.slice(0, startIndex) + finalReplacement + "\\n" + content.slice(endIndex);
  
  // Also clean up the double renderOrderRow if it exists outside the replacement block
  const duplicateRegex = /function renderOrderRow\(order\) {[\s\S]*?}\n/g;
  let matches = 0;
  content = content.replace(duplicateRegex, (match) => {
    matches++;
    if (matches === 1) return ""; // remove the first one (the duplicate)
    return match;
  });

  fs.writeFileSync('js/pages/restaurant.js', content);
  console.log('Successfully UNDID refactor!');
} else {
  console.log('Failed to find tokens for UNDO');
}
