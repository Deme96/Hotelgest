// ============================================================
// Gestão Hotelar - Expenses Management Page
// ============================================================

import { store, formatCurrency, formatAppDate } from '../store.js';
import { t } from '../i18n.js';

const CATEGORIES = [
  { value: 'salarios', label: 'Salários' },
  { value: 'manutencao', label: 'Manutenção' },
  { value: 'limpeza', label: 'Limpeza' },
  { value: 'alimentacao', label: 'Alimentação' },
  { value: 'energia', label: 'Energia' },
  { value: 'agua', label: 'Água' },
  { value: 'internet', label: 'Internet' },
  { value: 'marketing', label: 'Marketing' },
  { value: 'impostos', label: 'Impostos' },
  { value: 'fornecedores', label: 'Fornecedores' },
  { value: 'equipamentos', label: 'Equipamentos' },
  { value: 'outros', label: 'Outros' },
];

const PAYMENT_METHODS = [
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'cartao', label: 'Cartão' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'cheque', label: 'Cheque' },
  { value: 'orange_money', label: 'Orange Money' },
  { value: 'teletacu', label: 'Teletacu' },
  { value: 'mbway', label: 'Carteira móvel' },
  { value: 'pix', label: 'Pagamento por QR' },
  { value: 'internacional', label: 'Pagamento Internacional' },
];



function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
}

function getCategoryLabel(value) {
  return CATEGORIES.find(c => c.value === value)?.label || value;
}

function getPaymentLabel(value) {
  return PAYMENT_METHODS.find(p => p.value === value)?.label || value;
}

export function renderExpenses(container, compact = false) {
  const expenses = store.getExpenses();
  const now = new Date();
  const currentMonth = now.getMonth();
  const currentYear = now.getFullYear();

  const monthTotal = expenses
    .filter(e => { const d = new Date(e.date); return d.getMonth() === currentMonth && d.getFullYear() === currentYear; })
    .reduce((s, e) => s + e.amount, 0);

  const yearTotal = expenses
    .filter(e => new Date(e.date).getFullYear() === currentYear)
    .reduce((s, e) => s + e.amount, 0);

  const sorted = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

  container.innerHTML = `
    ${compact ? '' : `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Despesas</h1>
        <p>Controle financeiro de despesas operacionais</p>
      </div>
      <button class="btn btn-primary" id="addExpenseBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nova Despesa
      </button>
    </div>`}
    ${compact ? `
    <div style="display:flex;justify-content:flex-end;margin-bottom:16px;">
      <button class="btn btn-primary" id="addExpenseBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nova Despesa
      </button>
    </div>` : ''}

    <!-- Summary Cards -->
    <div class="summary-cards stagger">
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-cancelled);">${formatCurrency(monthTotal)}</div>
        <div class="summary-label">Total do Mês</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-navy);">${formatCurrency(yearTotal)}</div>
        <div class="summary-label">Total do Ano</div>
      </div>
      <div class="summary-card">
        <div class="summary-value">${expenses.length}</div>
        <div class="summary-label">Registos</div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.15s;">
      <table class="data-table" id="expensesTable">
        <thead>
          <tr>
            <th>Descrição</th>
            <th>Categoria</th>
            <th>Valor</th>
            <th>${t('lbl.date')}</th>
            <th>Pagamento</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${sorted.map(e => renderExpenseRow(e)).join('')}
          ${sorted.length === 0 ? `
            <tr><td colspan="6" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma despesa registada.</td></tr>
          ` : ''}
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="expenseModal" style="display:none;">
      <div class="modal-content" id="expenseModalContent"></div>
    </div>
  `;

  document.getElementById('addExpenseBtn').addEventListener('click', () => openExpenseModal(null, container, compact));

  container.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-expense-btn');
    const deleteBtn = e.target.closest('.delete-expense-btn');

    if (editBtn) {
      const expense = store.getExpenseById(editBtn.dataset.id);
      if (expense) openExpenseModal(expense, container, compact);
    }

    if (deleteBtn) {
      if (confirm('Tem a certeza de que pretende eliminar esta despesa?')) {
        store.deleteExpense(deleteBtn.dataset.id);
        renderExpenses(container, compact);
      }
    }
  });

  document.getElementById('expenseModal').addEventListener('click', (e) => {
    if (e.target.id === 'expenseModal') closeExpenseModal();
  });
}

function renderExpenseRow(e) {
  return `
    <tr>
      <td>
        <div>
          <strong>${e.description}</strong>
          ${e.notes ? `<div style="font-size:12px;color:var(--color-text-muted);">${e.notes}</div>` : ''}
        </div>
      </td>
      <td><span class="badge badge-navy" style="font-size:11px;">${getCategoryLabel(e.category)}</span></td>
      <td style="font-weight:600;color:var(--color-cancelled);">${formatCurrency(e.amount)}</td>
      <td>${formatDate(e.date)}</td>
      <td>${getPaymentLabel(e.payment_method)}</td>
      <td>
        <div style="display:flex;gap:4px;">
          <button class="btn btn-ghost btn-icon edit-expense-btn" data-id="${e.id}" title="Editar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="btn btn-ghost btn-icon delete-expense-btn" data-id="${e.id}" title="Excluir" style="color:var(--color-cancelled);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function openExpenseModal(expense, parentContainer, compact = false) {
  const isEdit = !!expense;
  const modal = document.getElementById('expenseModal');
  const content = document.getElementById('expenseModalContent');
  const today = new Date().toISOString().split('T')[0];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Despesa' : 'Nova Despesa'}</h2>
      <button class="modal-close" id="closeExpenseModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="expenseForm">
        <div class="form-group">
          <label class="form-label">Descrição *</label>
          <input type="text" class="form-input" id="expDesc" value="${isEdit ? expense.description : ''}" required placeholder="Ex: Conta de energia elétrica">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Categoria *</label>
            <select class="form-select" id="expCategory" required>
              ${CATEGORIES.map(c => `<option value="${c.value}" ${isEdit && expense.category === c.value ? 'selected' : ''}>${c.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Valor (XOF) *</label>
            <input type="number" class="form-input" id="expAmount" min="0" step="0.01" value="${isEdit ? expense.amount : ''}" required placeholder="0.00">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data *</label>
            <input type="date" class="form-input" id="expDate" value="${isEdit ? expense.date : today}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Método de Pagamento *</label>
            <select class="form-select" id="expPayment" required>
              ${PAYMENT_METHODS.map(p => `<option value="${p.value}" ${isEdit && expense.payment_method === p.value ? 'selected' : ''}>${p.label}</option>`).join('')}
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea class="form-textarea" id="expNotes" placeholder="Notas adicionais...">${isEdit ? expense.notes || '' : ''}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelExpenseBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar' : 'Adicionar'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  document.getElementById('closeExpenseModal').addEventListener('click', closeExpenseModal);
  document.getElementById('cancelExpenseBtn').addEventListener('click', closeExpenseModal);

  document.getElementById('expenseForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const data = {
      description: document.getElementById('expDesc').value,
      category: document.getElementById('expCategory').value,
      amount: parseFloat(document.getElementById('expAmount').value),
      date: document.getElementById('expDate').value,
      payment_method: document.getElementById('expPayment').value,
      notes: document.getElementById('expNotes').value,
    };

    if (isEdit) {
      store.updateExpense(expense.id, data);
    } else {
      store.addExpense(data);
    }

    closeExpenseModal();
    renderExpenses(parentContainer, compact);
  });
}

function closeExpenseModal() {
  document.getElementById('expenseModal').style.display = 'none';
}

