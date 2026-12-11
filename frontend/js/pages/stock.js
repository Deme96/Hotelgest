// ============================================================
// Gestão Hotelar - Stock Management Page (Restaurant & Bar Inventory)
// ============================================================

import { store , formatCurrency } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';

const STOCK_CATEGORIES_RESTAURANT = [
  { value: 'alimentos', label: 'Alimentos' },
  { value: 'carnes', label: 'Carnes' },
  { value: 'peixes', label: 'Peixes' },
  { value: 'hortifruti', label: 'Hortifruti' },
  { value: 'laticínios', label: 'Laticínios' },
  { value: 'descartáveis', label: 'Descartáveis' },
  { value: 'temperos', label: 'Temperos' },
  { value: 'outros', label: 'Outros' },
];

const STOCK_CATEGORIES_BAR = [
  { value: 'destilados', label: 'Destilados' },
  { value: 'vinhos', label: 'Vinhos' },
  { value: 'cervejas', label: 'Cervejas' },
  { value: 'não alcoólicos', label: 'Não Alcoólicos' },
  { value: 'frutas', label: 'Frutas' },
  { value: 'insumos', label: 'Insumos' },
  { value: 'outros', label: 'Outros' },
];

const UNITS = [
  { value: 'unidade', label: 'Unidade' },
  { value: 'kg', label: 'Kg' },
  { value: 'litro', label: 'Litro' },
  { value: 'garrafa', label: 'Garrafa' },
  { value: 'lata', label: 'Lata' },
  { value: 'pacote', label: 'Pacote' },
  { value: 'caixa', label: 'Caixa' },
];

let activeZone = 'restaurant';



export function renderStock(container) {
  const items = store.getStockItems(activeZone);
  const lowStockItems = store.getLowStockItems(activeZone);
  const totalValue = store.getStockTotalValue(activeZone);
  const categories = activeZone === 'restaurant' ? STOCK_CATEGORIES_RESTAURANT : STOCK_CATEGORIES_BAR;

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Controlo de Estoque</h1>
        <p>Inventário do restaurante e bar</p>
      </div>
      <button class="btn btn-primary" id="addStockItemBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Novo Item
      </button>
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

    <!-- KPI Summary -->
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-navy);">${formatCurrency(totalValue)}</div>
        <div class="summary-label">Valor Total do Estoque</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:${lowStockItems.length > 0 ? 'var(--color-cancelled)' : 'var(--color-confirmed)'};">${lowStockItems.length}</div>
        <div class="summary-label">Itens em Baixo Estoque</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${items.length}</div>
        <div class="summary-label">Total de Itens</div>
      </div>
    </div>

    ${lowStockItems.length > 0 ? `
      <div class="low-stock-alert animate-fade-in" style="animation-delay:0.15s;">
        <div class="low-stock-alert-header">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>
          <strong>Atenção:</strong> ${lowStockItems.length} ${lowStockItems.length === 1 ? 'item abaixo' : 'itens abaixo'} do estoque mínimo
        </div>
        <div class="low-stock-items">
          ${lowStockItems.map(i => `<span class="low-stock-tag">${i.name} (${i.quantity} ${i.unit})</span>`).join('')}
        </div>
      </div>
    ` : ''}

    <!-- Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.2s;">
      <table class="data-table" id="stockTable">
        <thead>
          <tr>
            <th>Item</th>
            <th>Categoria</th>
            <th>Quantidade</th>
            <th>Stock Mín.</th>
            <th>Preço Unit.</th>
            <th>Valor Total</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(i => renderStockRow(i, categories)).join('')}
          ${items.length === 0 ? `<tr><td colspan="7" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhum item no estoque.</td></tr>` : ''}
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="stockModal" style="display:none;">
      <div class="modal-content" id="stockModalContent"></div>
    </div>
  `;

  // Zone tab events
  container.querySelectorAll('.zone-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeZone = btn.dataset.zone;
      renderStock(container);
    });
  });

  // Add item button
  document.getElementById('addStockItemBtn').addEventListener('click', () => {
    openStockItemModal(null, container);
  });

  // Table action events
  container.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-stock-btn');
    const deleteBtn = e.target.closest('.delete-stock-btn');
    const entryBtn = e.target.closest('.entry-stock-btn');
    const exitBtn = e.target.closest('.exit-stock-btn');

    if (editBtn) {
      const item = store.getStockItemById(editBtn.dataset.id);
      if (item) openStockItemModal(item, container);
    }
    if (deleteBtn) {
      if (confirm('Tem a certeza de que pretende eliminar este artigo?')) {
        store.deleteStockItem(deleteBtn.dataset.id);
        renderStock(container);
      }
    }
    if (entryBtn) {
      const item = store.getStockItemById(entryBtn.dataset.id);
      if (item) openMovementModal(item, 'entry', container);
    }
    if (exitBtn) {
      const item = store.getStockItemById(exitBtn.dataset.id);
      if (item) openMovementModal(item, 'exit', container);
    }
  });

  // Modal overlay
  document.getElementById('stockModal').addEventListener('click', (e) => {
    if (e.target.id === 'stockModal') closeStockModal();
  });
}

function renderStockRow(item, categories) {
  const isLow = item.quantity <= item.min_stock;
  const categoryLabel = categories.find(c => c.value === item.category)?.label || item.category;
  const totalVal = item.quantity * item.cost_price;

  return `
    <tr class="${isLow ? 'low-stock-row' : ''}">
      <td>
        <div>
          <strong>${item.name}</strong>
          ${isLow ? '<span class="badge badge-cancelled" style="font-size:10px;margin-left:6px;">BAIXO</span>' : ''}
        </div>
      </td>
      <td><span class="badge badge-navy" style="font-size:11px;">${categoryLabel}</span></td>
      <td>
        <span style="font-weight:600;color:${isLow ? 'var(--color-cancelled)' : 'var(--color-navy)'};">
          ${item.quantity} ${item.unit}
        </span>
      </td>
      <td style="color:var(--color-text-light);">${item.min_stock} ${item.unit}</td>
      <td>${formatCurrency(item.cost_price)}</td>
      <td style="font-weight:600;">${formatCurrency(totalVal)}</td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          <button class="btn btn-ghost btn-sm entry-stock-btn" data-id="${item.id}" title="Entrada" style="color:var(--color-confirmed);font-size:12px;">
            +Entrada
          </button>
          <button class="btn btn-ghost btn-sm exit-stock-btn" data-id="${item.id}" title="Saída" style="color:var(--color-pending);font-size:12px;">
            −Saída
          </button>
          <button class="btn btn-ghost btn-icon edit-stock-btn" data-id="${item.id}" title="Editar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="btn btn-ghost btn-icon delete-stock-btn" data-id="${item.id}" title="Excluir" style="color:var(--color-cancelled);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function openStockItemModal(item, parentContainer) {
  const isEdit = !!item;
  const modal = document.getElementById('stockModal');
  const content = document.getElementById('stockModalContent');
  const categories = activeZone === 'restaurant' ? STOCK_CATEGORIES_RESTAURANT : STOCK_CATEGORIES_BAR;

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Item' : 'Novo Item de Estoque'}</h2>
      <button class="modal-close" id="closeStockModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="stockItemForm">
        <div class="form-group">
          <label class="form-label">Nome do Item *</label>
          <input type="text" class="form-input" id="stockName" value="${isEdit ? item.name : ''}" required placeholder="Ex: Whisky Premium 750ml">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select class="form-select" id="stockCategory" required>
              ${categories.map(c => `<option value="${c.value}" ${isEdit && item.category === c.value ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Unidade *</label>
            <select class="form-select" id="stockUnit" required>
              ${UNITS.map(u => `<option value="${u.value}" ${isEdit && item.unit === u.value ? 'selected' : ''}>${u.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Quantidade Atual *</label>
            <input type="number" class="form-input" id="stockQuantity" min="0" step="1" value="${isEdit ? item.quantity : '0'}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Estoque Mínimo *</label>
            <input type="number" class="form-input" id="stockMinStock" min="0" step="1" value="${isEdit ? item.min_stock : '5'}" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Preço de Custo (XOF) *</label>
          <input type="number" class="form-input" id="stockCostPrice" min="0" step="0.01" value="${isEdit ? item.cost_price : ''}" required placeholder="0.00">
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelStockBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar' : 'Adicionar'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeStockModal').addEventListener('click', closeStockModal);
  document.getElementById('cancelStockBtn').addEventListener('click', closeStockModal);

  document.getElementById('stockItemForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      name: document.getElementById('stockName').value,
      zone: activeZone,
      category: document.getElementById('stockCategory').value,
      unit: document.getElementById('stockUnit').value,
      quantity: parseInt(document.getElementById('stockQuantity').value),
      min_stock: parseInt(document.getElementById('stockMinStock').value),
      cost_price: parseFloat(document.getElementById('stockCostPrice').value),
    };

    if (isEdit) {
      store.updateStockItem(item.id, data);
    } else {
      store.addStockItem(data);
    }

    closeStockModal();
    renderStock(parentContainer);
  });
}

function openMovementModal(item, type, parentContainer) {
  const modal = document.getElementById('stockModal');
  const content = document.getElementById('stockModalContent');
  const today = new Date().toISOString().split('T')[0];
  const isEntry = type === 'entry';

  content.innerHTML = `
    <div class="modal-header">
      <h2>${iconSvg(isEntry ? 'stockIn' : 'stockOut', 20)} ${isEntry ? 'Entrada de Estoque' : 'Saída de Estoque'}</h2>
      <button class="modal-close" id="closeMovModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <div style="background:var(--color-cream);padding:var(--space-md);border-radius:var(--radius-md);margin-bottom:var(--space-lg);">
        <strong>${item.name}</strong><br>
        <span style="font-size:13px;color:var(--color-text-light);">Estoque atual: <strong>${item.quantity} ${item.unit}</strong></span>
      </div>
      <form id="movementForm">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Quantidade *</label>
            <input type="number" class="form-input" id="movQuantity" min="1" ${!isEntry ? `max="${item.quantity}"` : ''} value="1" required>
          </div>
          <div class="form-group">
            <label class="form-label">Data *</label>
            <input type="date" class="form-input" id="movDate" value="${today}" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea class="form-textarea" id="movNotes" placeholder="Motivo da ${isEntry ? 'entrada' : 'saída'}...">${isEntry ? 'Reposição de estoque' : 'Consumo operacional'}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelMovBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn ${isEntry ? 'btn-primary' : 'btn-danger'}">${isEntry ? 'Registrar Entrada' : 'Registrar Saída'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeMovModal').addEventListener('click', closeStockModal);
  document.getElementById('cancelMovBtn').addEventListener('click', closeStockModal);

  document.getElementById('movementForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      item_id: item.id,
      item_name: item.name,
      zone: item.zone,
      type: type,
      quantity: parseInt(document.getElementById('movQuantity').value),
      date: document.getElementById('movDate').value,
      notes: document.getElementById('movNotes').value,
    };

    store.addStockMovement(data);
    closeStockModal();
    renderStock(parentContainer);
  });
}

function closeStockModal() {
  document.getElementById('stockModal').style.display = 'none';
}

