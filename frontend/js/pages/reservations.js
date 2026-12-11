// ============================================================
// Gestão Hotelar - Reservations Management Page
// ============================================================

import { store, formatCurrency, formatAppDate, formatAppDateTime } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';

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
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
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
            <th>Pagamento</th>
            <th>Ações</th>
          </tr>
        </thead>
        <tbody>
          ${reservations.map(r => renderReservationRow(r)).join('')}
          ${reservations.length === 0 ? `
            <tr>
              <td colspan="9" style="text-align:center;padding:40px;color:var(--color-text-muted);">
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
  bindBillingButtons(container);
}

function renderReservationRow(r) {
  const invoice = getInvoiceByReservationId(r.id);
  const paid = r.paid || !!invoice;
  const paymentMethod = invoice?.paymentMethod || r.payment_method || '';
  const isConfirmed = r.status === 'confirmed';
  const paymentLabel = paid
    ? `<span style="color:var(--color-confirmed);font-weight:600;">Pago${paymentMethod ? ` • ${paymentMethod.replace(/_/g, ' ')}` : ''}</span>`
    : `<span style="color:var(--color-text-muted);font-size:12px;">Não pago</span>`;
  const actionLabel = invoice ? 'Editar Fatura' : 'Faturar';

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
      <td style="text-align:center;">${paymentLabel}</td>
      <td style="text-align:center;">
        ${(isConfirmed || invoice) ? `
          <button class="btn-billing" data-id="${r.id}" data-invoice-id="${invoice?.id || ''}" data-guest="${r.guest_name}" data-amount="${r.total_price}" title="${invoice ? 'Editar fatura' : 'Faturar reserva'}" style="background:none;border:none;cursor:pointer;color:var(--color-confirmed);font-weight:600;padding:4px 8px;border-radius:4px;transition:all 0.2s;font-size:13px;">
            ${invoice ? `${iconSvg('edit', 14)} Editar Fatura` : `${iconSvg('cash', 14)} Faturar`}
          </button>
        ` : `<span style="color:var(--color-text-muted);font-size:12px;">-</span>`}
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
    : `<tr><td colspan="9" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma reserva encontrada.</td></tr>`;

  bindStatusChanges(container);
  bindBillingButtons(container);
}

function bindStatusChanges(container) {
  document.querySelectorAll('.status-change').forEach(sel => {
    sel.addEventListener('change', (e) => {
      const id = e.target.dataset.id;
      const newStatus = e.target.value;
      store.updateReservationStatus(id, newStatus);
      updateTable(container);
    });
  });
}

function bindBillingButtons(container) {
  document.querySelectorAll('.btn-billing').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const reservationId = btn.dataset.id;
      const invoiceId = btn.dataset.invoiceId || null;
      const guestName = btn.dataset.guest;
      const amount = parseFloat(btn.dataset.amount);
      openBillingModal(reservationId, guestName, amount, invoiceId, container);
    });
  });
}

function getInvoices() {
  return JSON.parse(localStorage.getItem('Dunia Hotel_invoices') || '[]');
}

function getInvoiceByReservationId(reservationId) {
  return getInvoices().find(i => i.reservationId === reservationId);
}

function getInvoiceById(invoiceId) {
  return getInvoices().find(i => i.id === invoiceId);
}

function saveInvoice(invoice) {
  const invoices = getInvoices();
  const existingIndex = invoices.findIndex(i => i.id === invoice.id);
  if (existingIndex !== -1) {
    invoices[existingIndex] = invoice;
  } else {
    invoices.push(invoice);
  }
  localStorage.setItem('Dunia Hotel_invoices', JSON.stringify(invoices));
}

function openBillingModal(reservationId, guestName, amount, invoiceId = null, container = null) {
  const reservation = store.getReservationById(reservationId);
  const existingInvoice = invoiceId ? getInvoiceById(invoiceId) : getInvoiceByReservationId(reservationId);
  const isEdit = !!existingInvoice;
  const title = isEdit ? 'Editar Fatura' : 'Gerar Fatura';
  const submitLabel = isEdit ? 'Salvar Alterações' : 'Salvar Fatura';
  const initialPaymentMethod = existingInvoice?.paymentMethod || reservation?.payment_method || '';
  const initialDetails = existingInvoice?.paymentDetails || reservation?.payment_details || {};

  // Create modal backdrop
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.style.cssText = `
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    z-index: 1000;
    display: flex;
    align-items: center;
    justify-content: center;
  `;

  // Create modal content
  const modal = document.createElement('div');
  modal.className = 'modal-content';
  modal.style.cssText = `
    background: var(--color-surface);
    border-radius: 12px;
    padding: 32px;
    max-width: 520px;
    width: 95%;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
    color: var(--color-text);
  `;

  modal.innerHTML = `
    <div>
      <h2 style="margin-top:0;margin-bottom:24px;color:var(--color-text);font-family:var(--font-display);">${title}</h2>
      
      <div style="margin-bottom:20px;">
        <p style="color:var(--color-text-muted);margin:0;font-size:14px;">Hóspede</p>
        <p style="color:var(--color-text);font-weight:600;margin:4px 0 0 0;">${guestName}</p>
      </div>

      <div style="margin-bottom:20px;">
        <p style="color:var(--color-text-muted);margin:0;font-size:14px;">Valor Total</p>
        <p style="color:var(--color-confirmed);font-weight:600;margin:4px 0 0 0;font-size:18px;">${formatCurrency(amount)}</p>
      </div>

      <div style="margin-bottom:24px;">
        <label class="form-label">Forma de Pagamento</label>
        <select id="paymentMethod" class="form-select" style="width:100%;">
          <option value="">Selecione a forma de pagamento...</option>
          <option value="cartão_crédito" ${initialPaymentMethod === 'cartão_crédito' ? 'selected' : ''}>Cartão de Crédito</option>
          <option value="cartão_débito" ${initialPaymentMethod === 'cartão_débito' ? 'selected' : ''}>Cartão de Débito</option>
          <option value="dinheiro" ${initialPaymentMethod === 'dinheiro' ? 'selected' : ''}>Dinheiro</option>
          <option value="transferência" ${initialPaymentMethod === 'transferência' ? 'selected' : ''}>Transferência Bancária</option>
          <option value="multibanco" ${initialPaymentMethod === 'multibanco' ? 'selected' : ''}>TPA / Cartão</option>
          <option value="mbway" ${initialPaymentMethod === 'mbway' ? 'selected' : ''}>Carteira móvel</option>
          <option value="orange_money" ${initialPaymentMethod === 'orange_money' ? 'selected' : ''}>Orange Money</option>
          <option value="teletacu" ${initialPaymentMethod === 'teletacu' ? 'selected' : ''}>Teletacu</option>
          <option value="pix" ${initialPaymentMethod === 'pix' ? 'selected' : ''}>Pagamento por QR</option>
          <option value="internacional" ${initialPaymentMethod === 'internacional' ? 'selected' : ''}>Pagamento Internacional</option>
          <option value="cheque" ${initialPaymentMethod === 'cheque' ? 'selected' : ''}>Cheque</option>
          <option value="voucher" ${initialPaymentMethod === 'voucher' ? 'selected' : ''}>Voucher</option>
          <option value="outro" ${initialPaymentMethod === 'outro' ? 'selected' : ''}>Outro</option>
        </select>
      </div>

      <div id="paymentDetailsContainer"></div>

      <div style="display:flex;gap:12px;justify-content:flex-end;flex-wrap:wrap;">
        <button class="btn btn-outline" id="cancelBilling" style="flex:1;min-width:140px;">Cancelar</button>
        <button class="btn btn-primary" id="generateBilling" style="flex:1;min-width:140px;">${submitLabel}</button>
      </div>
    </div>
  `;

  backdrop.appendChild(modal);
  document.body.appendChild(backdrop);

  const paymentMethodSelect = document.getElementById('paymentMethod');
  const paymentDetailsContainer = document.getElementById('paymentDetailsContainer');

  const updateFields = () => {
    paymentDetailsContainer.innerHTML = renderPaymentDetailsFields(paymentMethodSelect.value, initialDetails);
  };

  paymentMethodSelect.addEventListener('change', updateFields);
  updateFields();

  document.getElementById('cancelBilling').addEventListener('click', () => {
    backdrop.remove();
  });

  document.getElementById('generateBilling').addEventListener('click', () => {
    const paymentMethod = paymentMethodSelect.value;
    if (!paymentMethod) {
      alert('Selecione um método de pagamento.');
      return;
    }

    const paymentDetails = collectPaymentDetails(paymentMethod);
    if (!paymentDetails) return;

    generateInvoice(reservationId, guestName, amount, paymentMethod, paymentDetails, existingInvoice?.id);
    backdrop.remove();
    if (container) updateTable(container);
  });

  backdrop.addEventListener('click', (e) => {
    if (e.target === backdrop) {
      backdrop.remove();
    }
  });
}

function renderPaymentDetailsFields(method, data = {}) {
  const noteField = `
    <div style="margin-bottom:20px;"> 
      <label class="form-label">Observações</label>
      <textarea id="paymentNote" class="form-textarea" style="width:100%;min-height:90px;" placeholder="Notas ou referência...">${data.note || ''}</textarea>
    </div>
  `;

  if (!method || method === 'dinheiro' || method === 'outro') {
    return noteField;
  }

  if (method === 'cartão_crédito' || method === 'cartão_débito') {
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
      <div style="margin-bottom:20px; font-size:13px; color:var(--color-text-muted);">Simule a captura via dispositivo de leitura de cartões.</div>
      ${noteField}
    `;
  }

  if (method === 'transferência' || method === 'multibanco') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Banco / Entidade</label>
          <input id="paymentBankName" class="form-input" type="text" value="${data.bankName || data.entity || ''}" placeholder="Banco ou Entidade" />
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
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Dados para pagamento</label>
          <input id="paymentPixKey" class="form-input" type="text" value="${data.pixKey || ''}" placeholder="Conta, telefone ou referência" />
        </div>
        <div>
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência do pagamento" />
        </div>
      </div>
      <div style="display:flex; align-items:center; gap:12px; margin-bottom:20px;">
        <button type="button" class="btn btn-outline" id="generateInvoiceQrBtn">Gerar QR Code</button>
        <span style="font-size:13px; color:var(--color-text-muted);">O código QR contém os dados de pagamento indicados.</span>
      </div>
      <div id="paymentQrWrapper" style="display:flex; justify-content:center; margin-bottom:20px;">
        ${data.pixKey ? `<img id="paymentQrImage" src="https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(data.pixKey)}" alt="QR Code com dados de pagamento" />` : '<div id="paymentQrImage" style="width:180px;height:180px;background:var(--color-surface);display:flex;align-items:center;justify-content:center;color:var(--color-text-muted);border:1px dashed var(--color-border);">QR Code</div>'}
      </div>
      ${noteField}
    `;
  }

  if (method === 'mbway' || method === 'orange_money' || method === 'teletacu') {
    const methodLabel = method === 'mbway' ? 'Carteira móvel' : method === 'orange_money' ? 'Orange Money' : 'Teletacu';
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">${methodLabel} / Número</label>
          <input id="paymentWalletNumber" class="form-input" type="text" value="${data.walletNumber || ''}" placeholder="Número de telefone" />
        </div>
        <div>
          <label class="form-label">Referência</label>
          <input id="paymentReference" class="form-input" type="text" value="${data.reference || ''}" placeholder="Referência" />
        </div>
      </div>
      <div style="margin-bottom:20px; font-size:13px; color:var(--color-text-muted);">Solicite ao cliente que confirme o pagamento no aplicativo e insira a referência.</div>
      ${noteField}
    `;
  }

  if (method === 'internacional') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">IBAN / Conta</label>
          <input id="paymentIban" class="form-input" type="text" value="${data.iban || ''}" placeholder="IBAN ou conta" />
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
          <div style="font-size:13px; color:var(--color-text-muted);">Inclua dados detalhados para transferências internacionais.</div>
        </div>
      </div>
      ${noteField}
    `;
  }

  if (method === 'cheque') {
    return `
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Banco</label>
          <input id="paymentBankName" class="form-input" type="text" value="${data.bankName || ''}" placeholder="Banco" />
        </div>
        <div>
          <label class="form-label">Número do Cheque</label>
          <input id="paymentChequeNumber" class="form-input" type="text" value="${data.chequeNumber || ''}" placeholder="Número" />
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:20px;">
        <div>
          <label class="form-label">Data do Cheque</label>
          <input id="paymentChequeDate" class="form-input" type="date" value="${data.chequeDate || ''}" />
        </div>
        <div>
          <label class="form-label">Observações</label>
          <textarea id="paymentNote" class="form-textarea" style="width:100%;min-height:90px;" placeholder="Notas ou referência...">${data.note || ''}</textarea>
        </div>
      </div>
    `;
  }

  if (method === 'voucher') {
    return `
      <div style="margin-bottom:20px;">
        <label class="form-label">Código do Voucher</label>
        <input id="paymentVoucherCode" class="form-input" type="text" value="${data.voucherCode || ''}" placeholder="Código do voucher" />
      </div>
      <div style="margin-bottom:20px;">
        <label class="form-label">Observações</label>
        <textarea id="paymentNote" class="form-textarea" style="width:100%;min-height:90px;" placeholder="Notas ou referência...">${data.note || ''}</textarea>
      </div>
    `;
  }

  return noteField;
}

function collectPaymentDetails(method) {
  const details = { note: document.getElementById('paymentNote')?.value.trim() || '' };

  if (method === 'cartão_crédito' || method === 'cartão_débito') {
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

  if (method === 'transferência' || method === 'multibanco') {
    const bankName = document.getElementById('paymentBankName')?.value.trim();
    const entity = document.getElementById('paymentBankName')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!bankName || !reference) {
      alert('Preencha o banco ou entidade e a referência.');
      return null;
    }
    return { ...details, bankName, entity, reference };
  }

  if (method === 'pix') {
    const pixKey = document.getElementById('paymentPixKey')?.value.trim();
    const reference = document.getElementById('paymentReference')?.value.trim();
    if (!pixKey) {
      alert('Introduza os dados para pagamento.');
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

  if (method === 'cheque') {
    const bankName = document.getElementById('paymentBankName')?.value.trim();
    const chequeNumber = document.getElementById('paymentChequeNumber')?.value.trim();
    const chequeDate = document.getElementById('paymentChequeDate')?.value;
    if (!bankName || !chequeNumber || !chequeDate) {
      alert('Preencha os dados do cheque.');
      return null;
    }
    return { ...details, bankName, chequeNumber, chequeDate };
  }

  if (method === 'voucher') {
    const voucherCode = document.getElementById('paymentVoucherCode')?.value.trim();
    if (!voucherCode) {
      alert('Preencha o código do vale.');
      return null;
    }
    return { ...details, voucherCode };
  }

  return details;
}

// Payment masks (same behavior as in restaurant page)
function setupPaymentMasks() {
  const cardNumber = document.getElementById('paymentCardNumber');
  if (cardNumber) {
    cardNumber.maxLength = 19;
    cardNumber.addEventListener('input', (e) => {
      const v = e.target.value.replace(/\D/g, '').slice(0,16);
      e.target.value = v.replace(/(.{4})/g, '$1 ').trim();
    });
  }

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

  const authCode = document.getElementById('paymentAuthCode');
  if (authCode) {
    authCode.maxLength = 6;
    authCode.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0,6);
    });
  }

  const iban = document.getElementById('paymentIban');
  if (iban) {
    iban.maxLength = 34;
    iban.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/[^A-Za-z0-9]/g, '').toUpperCase().slice(0,34);
    });
  }

  const wallet = document.getElementById('paymentWalletNumber');
  if (wallet) {
    wallet.maxLength = 15;
    wallet.addEventListener('input', (e) => {
      e.target.value = e.target.value.replace(/\D/g, '').slice(0,15);
    });
  }
}



function generateInvoice(reservationId, guestName, amount, paymentMethod, paymentDetails = {}, invoiceId = null) {
  const reservation = store.getReservations().find(r => r.id === reservationId);
  if (!reservation) return;

  const invoiceDate = new Date();
  const invoiceNumber = invoiceId || `FT-${invoiceDate.getFullYear()}-${String(invoiceDate.getMonth() + 1).padStart(2, '0')}-${String(invoiceDate.getDate()).padStart(2, '0')}-${String(Math.floor(Math.random() * 9999)).padStart(4, '0')}`;

  const invoice = {
    id: invoiceNumber,
    reservationId,
    guestName,
    amount,
    paymentMethod,
    paymentDetails,
    date: invoiceDate.toISOString(),
    status: 'issued'
  };

  saveInvoice(invoice);

  store.updateReservation(reservationId, {
    paid: true,
    payment_method: paymentMethod,
    payment_details: paymentDetails,
    invoice_id: invoiceNumber
  });

  printInvoice(invoice, reservation);

  const message = invoiceId ? `Fatura ${invoiceNumber} atualizada com sucesso!` : `Fatura ${invoiceNumber} gerada com sucesso!`;
  alert(`${message}\nMétodo de pagamento: ${paymentMethod.replace(/_/g, ' ')}`);
}

function printInvoice(invoice, reservation) {
  const printWindow = window.open('', '_blank');
  const companyName = store.getSetting('systemName', 'Gestão Hotelar');
  const systemLogo = String(store.getSetting('systemLogo', 'hotel.svg') || 'hotel.svg');
  const logoSource = systemLogo.startsWith('data:image') || /\.svg(?:\?.*)?$/i.test(systemLogo) ? systemLogo : 'hotel.svg';
  const safeLogoSource = logoSource.replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);

  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="UTF-8">
        <title>Fatura ${invoice.id}</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 40px; color: #2D3436; line-height: 1.6; }
          .invoice-header { text-align: center; margin-bottom: 40px; border-bottom: 2px solid #0D1B2A; padding-bottom: 20px; }
          .company-info { display: flex; align-items: center; justify-content: center; gap: 12px; margin-bottom: 10px; }
          .company-logo img { width: 48px; height: 48px; object-fit: contain; }
          .company-name { font-size: 24px; font-weight: bold; color: #0D1B2A; }
          .invoice-title { font-size: 18px; color: #636E72; margin-top: 10px; }
          .invoice-details { display: flex; justify-content: space-between; margin-bottom: 40px; padding: 20px; background: #FAF8F5; border-radius: 8px; }
          .detail-group { flex: 1; }
          .detail-label { font-size: 12px; color: #9BA3A9; text-transform: uppercase; letter-spacing: 0.05em; }
          .detail-value { font-size: 14px; font-weight: 600; color: #2D3436; margin-top: 4px; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 40px; }
          th { background: #0D1B2A; color: white; padding: 12px; text-align: left; font-size: 12px; text-transform: uppercase; }
          td { padding: 12px; border-bottom: 1px solid #E0D8CE; }
          .total-section { display: flex; justify-content: flex-end; }
          .total-box { background: #0D1B2A; color: white; padding: 20px 40px; border-radius: 8px; text-align: right; min-width: 300px; }
          .total-label { font-size: 14px; color: #B0B0C0; margin-bottom: 8px; }
          .total-value { font-size: 28px; font-weight: bold; color: #D4BC9A; }
          .payment-info { margin-top: 40px; padding: 20px; background: #F0ECE6; border-radius: 8px; }
          .payment-label { font-size: 12px; color: #636E72; text-transform: uppercase; }
          .payment-method { font-size: 16px; font-weight: 600; color: #0D1B2A; margin-top: 4px; }
          .footer { text-align: center; margin-top: 40px; font-size: 12px; color: #9BA3A9; border-top: 1px solid #E0D8CE; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="invoice-header">
          <div class="company-info">
            <div class="company-logo"><img src="${safeLogoSource}" alt="Logo"></div>
            <div class="company-name">${companyName}</div>
          </div>
          <div class="invoice-title">FATURA</div>
        </div>

        <div class="invoice-details">
          <div class="detail-group">
            <div class="detail-label">Número da Fatura</div>
            <div class="detail-value">${invoice.id}</div>
          </div>
          <div class="detail-group">
            <div class="detail-label">Data de Emissão</div>
            <div class="detail-value">${formatAppDate(invoice.date)}</div>
          </div>
          <div class="detail-group">
            <div class="detail-label">Período de Estadia</div>
            <div class="detail-value">${formatDate(reservation.check_in)} até ${formatDate(reservation.check_out)}</div>
          </div>
        </div>

        <div style="margin-bottom: 40px;">
          <h3 style="color: #0D1B2A; margin-bottom: 12px;">Dados do Hóspede</h3>
          <p style="margin: 4px 0;"><strong>${invoice.guestName}</strong></p>
          <p style="margin: 4px 0; color: #636E72;">${reservation.guest_email}</p>
          <p style="margin: 4px 0; color: #636E72;">Cómodo: ${reservation.room_type_name}</p>
        </div>

        <table>
          <thead>
            <tr>
              <th>Descrição</th>
              <th style="text-align: right;">Quantidade</th>
              <th style="text-align: right;">Preço Unitário</th>
              <th style="text-align: right;">Total</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>Hospedagem - ${reservation.room_type_name}</td>
              <td style="text-align: right;">${reservation.total_nights} noite${reservation.total_nights > 1 ? 's' : ''}</td>
              <td style="text-align: right;">${formatCurrency(invoice.amount / reservation.total_nights)}</td>
              <td style="text-align: right; font-weight: 600;">${formatCurrency(invoice.amount)}</td>
            </tr>
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-box">
            <div class="total-label">TOTAL A PAGAR</div>
            <div class="total-value">${formatCurrency(invoice.amount)}</div>
          </div>
        </div>

        <div class="payment-info">
          <div class="payment-label">Forma de Pagamento</div>
          <div class="payment-method">${invoice.paymentMethod.replace(/_/g, ' ').toUpperCase()}</div>
        </div>

        <div class="footer">
          <p>Obrigado pela sua estadia! Esta fatura foi emitida digitalmente e tem validade legal.</p>
          <p>Emitida em: ${formatAppDateTime(new Date())}</p>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
  }, 250);
}


