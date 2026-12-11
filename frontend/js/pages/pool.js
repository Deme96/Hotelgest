// ============================================================
// Gestão Hotelar - Pool Billing Page (Faturação da Piscina)
// ============================================================

import { store, formatCurrency, formatAppDate } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';

const SERVICE_TYPES = [
  { value: 'daily_access', label: 'Acesso Diário', defaultPrice: 50.00 },
  { value: 'weekly_package', label: 'Pacote Semanal', defaultPrice: 250.00 },
  { value: 'towel_rental', label: 'Aluguel de Toalha', defaultPrice: 15.00 },
  { value: 'swimming_lesson', label: 'Aula de Natação', defaultPrice: 80.00 },
  { value: 'pool_party', label: 'Festa na Piscina', defaultPrice: 500.00 },
  { value: 'pool_vip_reservation', label: 'Reserva Piscina VIP', defaultPrice: 5000.00 },
  { value: 'pool_standard_reservation', label: 'Reserva Piscina Standard', defaultPrice: 5000.00 },
  { value: 'locker_rental', label: 'Aluguel de Armário', defaultPrice: 10.00 },
  { value: 'other', label: 'Outro', defaultPrice: 0.00 },
];

const INVOICE_STATUS_LABELS = {
  paid: 'Pago',
  pending: 'Pendente',
  cancelled: 'Cancelado',
};



function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
}

function getPoolTimeOut(time, durationHours) {
  const [hours, minutes] = time.split(':').map(Number);
  const totalMinutes = (hours * 60 + minutes + durationHours * 60) % (24 * 60);
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
}

function getServiceLabel(value) {
  return SERVICE_TYPES.find(s => s.value === value)?.label || value;
}

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

export function renderPool(container) {
  const invoices = store.getPoolInvoices();
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();

  const monthRevenue = store.getPoolRevenue(year, month);
  const totalAccess = invoices.filter(i => i.status !== 'cancelled' && new Date(i.date).getMonth() === month && new Date(i.date).getFullYear() === year).length;
  const pendingInvoices = invoices.filter(i => i.status === 'pending');
  const pendingTotal = pendingInvoices.reduce((s, i) => s + i.total, 0);
  const totalRevenue = invoices.filter(i => i.status === 'paid').reduce((s, i) => s + i.total, 0);

  const sorted = [...invoices].sort((a, b) => {
    const dateCompare = b.date.localeCompare(a.date);
    if (dateCompare !== 0) return dateCompare;
    return (b.time_in || '').localeCompare(a.time_in || '');
  });

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Piscina</h1>
        <p>Faturação e gestão de acessos à piscina</p>
      </div>
      <button class="btn btn-primary" id="addPoolInvoiceBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        Nova Fatura
      </button>
    </div>

    <!-- KPIs -->
    <div class="kpi-grid stagger">
      <div class="kpi-card kpi-revenue">
        <div class="kpi-header">
          <span class="kpi-label">Receita Mensal Piscina</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
          </div>
        </div>
        <div class="kpi-value">${formatCurrency(monthRevenue)}</div>
      </div>
      <div class="kpi-card kpi-occupancy">
        <div class="kpi-header">
          <span class="kpi-label">Acessos no Mês</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle></svg>
          </div>
        </div>
        <div class="kpi-value">${totalAccess}</div>
      </div>
      <div class="kpi-card kpi-expenses">
        <div class="kpi-header">
          <span class="kpi-label">Faturas Pendentes</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><line x1="12" y1="8" x2="12" y2="12"></line><line x1="12" y1="16" x2="12.01" y2="16"></line></svg>
          </div>
        </div>
        <div class="kpi-value">${pendingInvoices.length} <small style="font-size:14px;font-family:var(--font-body);">(${formatCurrency(pendingTotal)})</small></div>
      </div>
      <div class="kpi-card kpi-balance">
        <div class="kpi-header">
          <span class="kpi-label">Receita Total</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
        </div>
        <div class="kpi-value" style="color:var(--color-confirmed);">${formatCurrency(totalRevenue)}</div>
      </div>
    </div>

    <!-- Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.2s;">
      <table class="data-table" id="poolTable">
        <thead>
          <tr>
            <th>Hóspede</th>
            <th>Serviço</th>
            <th>${t('lbl.date')}</th>
            <th>Horário</th>
            <th>Qtd.</th>
            <th>Total</th>
            <th>${t('lbl.status')}</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${sorted.map(i => renderPoolRow(i)).join('')}
          ${sorted.length === 0 ? `<tr><td colspan="8" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma fatura registada.</td></tr>` : ''}
        </tbody>
      </table>
    </div>

    <!-- Modal -->
    <div class="modal-overlay" id="poolModal" style="display:none;">
      <div class="modal-content" id="poolModalContent"></div>
    </div>
  `;

  // Add invoice
  document.getElementById('addPoolInvoiceBtn').addEventListener('click', () => {
    openPoolInvoiceModal(null, container);
  });

  // Table action events
  container.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-pool-btn');
    const deleteBtn = e.target.closest('.delete-pool-btn');
    const payBtn = e.target.closest('.pay-pool-btn');
    const cancelBtn = e.target.closest('.cancel-pool-btn');

    if (editBtn) {
      const invoice = store.getPoolInvoiceById(editBtn.dataset.id);
      if (invoice) openPoolInvoiceModal(invoice, container);
    }
    if (deleteBtn) {
      if (confirm('Tem a certeza de que pretende eliminar esta fatura?')) {
        store.deletePoolInvoice(deleteBtn.dataset.id);
        renderPool(container);
      }
    }
    if (payBtn) {
      store.updatePoolInvoice(payBtn.dataset.id, { status: 'paid' });
      renderPool(container);
    }
    if (cancelBtn) {
      store.updatePoolInvoice(cancelBtn.dataset.id, { status: 'cancelled' });
      renderPool(container);
    }
    const printTicketBtn = e.target.closest('.print-pool-ticket-btn');
    if (printTicketBtn) {
      printPoolTicket(printTicketBtn.dataset.id);
    }
  });

  // Modal overlay
  document.getElementById('poolModal').addEventListener('click', (e) => {
    if (e.target.id === 'poolModal') closePoolModal();
  });
}

async function printPoolTicket(invoiceId) {
  const invoice = store.getPoolInvoiceById(invoiceId);
  if (!invoice) return;

  let appOrigin = window.location.origin;
  const hostname = window.location.hostname;
  if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '::1') {
    try {
      const networkResponse = await fetch('/api/network-address');
      if (networkResponse.ok) {
        const network = await networkResponse.json();
        if (network.address) appOrigin = `http://${network.address}:${network.port}`;
      }
    } catch {}
  }

  const fallbackParams = new URLSearchParams({
    id: invoice.id,
    guest: invoice.guest_name || '',
    service: invoice.service_type || '',
    date: invoice.date || '',
    in: invoice.time_in || '',
    out: invoice.time_out || '',
    status: invoice.status || '',
    total: String(invoice.total || 0),
    quantity: String(invoice.quantity || 1),
    guests: String(invoice.guest_count || ''),
    duration: String(invoice.duration_hours || ''),
  });
  if (invoice.notes) fallbackParams.set('notes', invoice.notes);
  const appUrl = `${appOrigin}${window.location.pathname}#/pool/access?${fallbackParams.toString()}`;
  const qrData = appUrl;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=140x140&data=${encodeURIComponent(qrData)}`;
  const systemLogo = String(store.getSetting('systemLogo', 'hotel.svg') || 'hotel.svg');
  const logoSource = systemLogo.startsWith('data:image') || /\.svg(?:\?.*)?$/i.test(systemLogo) ? systemLogo : 'hotel.svg';
  const logoHtml = `<img src="${escapeHtml(logoSource)}" alt="Logo" style="width:70px; height:70px; border-radius:12px; object-fit:contain;" />`;

  const printWindow = window.open('', '_blank', 'width=900,height=260');
  printWindow.document.write(`
    <html>
      <head>
        <title>Pulseira Piscina</title>
        <style>
          * { margin: 0; padding: 0; box-sizing: border-box; }
          body { font-family: Arial, sans-serif; background: #fff; }
          .print-actions { position: fixed; top: 10px; right: 10px; z-index: 10; display: flex; gap: 8px; }
          .print-actions button { border: 0; border-radius: 6px; padding: 10px 14px; cursor: pointer; font-weight: 700; }
          .print-btn { background: #0f4c81; color: #fff; }
          .close-btn { background: #e8edf2; color: #263746; }
          @page { size: 240mm 40mm; margin: 3mm; }
          .page { width: 234mm; height: 34mm; display: flex; align-items: center; justify-content: center; }
          .wristband {
            width: 234mm;
            height: 34mm;
            background: #fff;
            border: 1.5mm solid #0f4c81;
            border-radius: 17mm;
            display: flex;
            align-items: center;
            padding: 3mm 8mm;
            position: relative;
            overflow: hidden;
          }
          .wristband::before { content: ''; position: absolute; left: 0; top: 0; width: 28mm; height: 100%; background: #0f4c81; }
          .wristband::after { content: ''; position: absolute; right: 0; top: 0; width: 28mm; height: 100%; background: #0f4c81; }
          .content { position: relative; z-index: 1; display: grid; grid-template-columns: 24mm 1fr 30mm; gap: 5mm; align-items: center; width: 100%; }
          .logo-section { display: flex; align-items: center; justify-content: center; color: #fff; }
          .logo-section img { width: 18mm !important; height: 18mm !important; border-radius: 5mm !important; background: #fff; }
          .qr-section { display: flex; align-items: center; justify-content: center; }
          .qr-section img { width: 28mm; height: 28mm; border: 1mm solid #0f4c81; border-radius: 2mm; background: #fff; }
          .info-section { display: grid; grid-template-columns: 1fr 1fr; column-gap: 4mm; align-items: center; min-width: 0; }
          .main-info { min-width: 0; }
          .company { font-size: 9pt; font-weight: 700; color: #0f4c81; letter-spacing: 0.5pt; text-transform: uppercase; }
          .guest { margin-top: 1mm; font-size: 16pt; font-weight: 800; color: #102a43; line-height: 1.05; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
          .ticket-meta { border-left: 0.4mm solid #b8c9d8; padding-left: 4mm; font-size: 8pt; color: #3d4b57; line-height: 1.35; }
          .ticket-meta strong { display: block; color: #0f4c81; font-size: 10pt; }
          @media print {
            body { margin: 0; padding: 0; }
            .page { width: 234mm; height: 34mm; page-break-after: always; }
            .print-actions { display: none !important; }
          }
        </style>
      </head>
      <body>
        <div class="print-actions">
          <button type="button" class="print-btn" onclick="window.print()">Imprimir</button>
          <button type="button" class="close-btn" onclick="window.close()">Fechar</button>
        </div>
        <div class="page">
          <div class="wristband">
            <div class="content">
              <div class="logo-section">${logoHtml}</div>
              <div class="info-section">
                <div class="main-info">
                  <div class="company">Gestão Hotelar · Piscina</div>
                  <div class="guest">${escapeHtml(invoice.guest_name)}</div>
                </div>
                <div class="ticket-meta">
                  <strong>${getServiceLabel(invoice.service_type)}</strong>
                  ${invoice.guest_count ? `${escapeHtml(invoice.guest_count)} pessoas · ${escapeHtml(invoice.duration_hours)} h<br>` : ''}
                  ${formatDate(invoice.date)}<br>
                  ${invoice.time_in || '--'}${invoice.time_out ? ` — ${invoice.time_out}` : ''}
                </div>
              </div>
              <div class="qr-section">
                <img src="${qrUrl}" alt="QR Code" />
              </div>
            </div>
          </div>
        </div>
      </body>
    </html>
  `);
  printWindow.document.close();
  printWindow.focus();
}

function renderPoolRow(invoice) {
  const statusBadgeClass = invoice.status === 'paid' ? 'confirmed' : invoice.status === 'pending' ? 'pending' : 'cancelled';
  const timeRange = invoice.time_out
    ? `${invoice.time_in} — ${invoice.time_out}`
    : invoice.reservation_source === 'website'
      ? invoice.time_in || '--'
      : `${invoice.time_in} — ...`;
  const contactDetails = [invoice.guest_email, invoice.guest_phone].filter(Boolean).map(escapeHtml).join(' · ');

  return `
    <tr>
      <td><strong>${escapeHtml(invoice.guest_name)}</strong>
        ${contactDetails ? `<div style="font-size:12px;color:var(--color-text-muted);">${contactDetails}</div>` : ''}
        ${invoice.reservation_source === 'website' ? '<div style="font-size:12px;color:var(--color-primary);">Pedido pelo site</div>' : ''}
        ${invoice.notes ? `<div style="font-size:12px;color:var(--color-text-muted);">${escapeHtml(invoice.notes)}</div>` : ''}
      </td>
      <td>
        <span class="badge badge-pool-service">${getServiceLabel(invoice.service_type)}</span>
      </td>
      <td>${formatDate(invoice.date)}</td>
      <td>${timeRange}</td>
      <td style="text-align:center;">${invoice.guest_count && invoice.duration_hours
        ? `${escapeHtml(invoice.guest_count)} pessoas · ${escapeHtml(invoice.duration_hours)} h`
        : escapeHtml(invoice.quantity)}</td>
      <td style="font-weight:600;color:var(--color-navy);">${formatCurrency(invoice.total)}</td>
      <td><span class="badge badge-${statusBadgeClass}">${INVOICE_STATUS_LABELS[invoice.status]}</span></td>
      <td>
        <div style="display:flex;gap:4px;flex-wrap:wrap;">
          ${invoice.status === 'pending' ? `
            <button class="btn btn-ghost btn-sm pay-pool-btn" data-id="${invoice.id}" title="Marcar como Pago" style="color:var(--color-confirmed);font-size:12px;">
              ${iconSvg('cash', 14)} Pagar
            </button>
            <button class="btn btn-ghost btn-sm cancel-pool-btn" data-id="${invoice.id}" title="Cancelar" style="color:var(--color-cancelled);font-size:12px;">
              ${iconSvg('close', 14)}
            </button>
          ` : ''}
          <button class="btn btn-ghost btn-sm print-pool-ticket-btn" data-id="${invoice.id}" title="Imprimir Ticket" style="color:var(--color-navy);font-size:12px;">
            ${iconSvg('ticket', 14)} Ticket
          </button>
          <button class="btn btn-ghost btn-icon edit-pool-btn" data-id="${invoice.id}" title="Editar">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
          </button>
          <button class="btn btn-ghost btn-icon delete-pool-btn" data-id="${invoice.id}" title="Excluir" style="color:var(--color-cancelled);">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
          </button>
        </div>
      </td>
    </tr>
  `;
}

function openPoolInvoiceModal(invoice, parentContainer) {
  const isEdit = !!invoice;
  const isWebsiteReservation = isEdit && invoice.reservation_source === 'website' && Number(invoice.duration_hours) > 0;
  const modal = document.getElementById('poolModal');
  const content = document.getElementById('poolModalContent');
  const today = new Date().toISOString().split('T')[0];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Fatura' : 'Nova Fatura — Piscina'}</h2>
      <button class="modal-close" id="closePoolModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="poolInvoiceForm">
        <div class="form-group">
          <label class="form-label">Nome do Hóspede *</label>
          <input type="text" class="form-input" id="poolGuestName" value="${isEdit ? escapeHtml(invoice.guest_name) : ''}" required placeholder="Nome completo">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Tipo de Serviço *</label>
            <select class="form-select" id="poolServiceType" required>
              ${SERVICE_TYPES.map(s => `<option value="${s.value}" data-price="${s.defaultPrice}" ${isEdit && invoice.service_type === s.value ? 'selected' : ''}>${s.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Data *</label>
            <input type="date" class="form-input" id="poolDate" value="${isEdit ? invoice.date : today}" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Hora de Entrada</label>
            <input type="time" class="form-input" id="poolTimeIn" value="${isEdit ? invoice.time_in : '09:00'}">
          </div>
          <div class="form-group">
            <label class="form-label">Hora de Saída</label>
            <input type="time" class="form-input" id="poolTimeOut" value="${isEdit && invoice.time_out ? invoice.time_out : ''}" ${isWebsiteReservation ? 'readonly' : ''}>
          </div>
        </div>
        ${isWebsiteReservation ? `
          <div class="form-group">
            <label class="form-label">Duração (horas) *</label>
            <input type="number" class="form-input" id="poolDurationHours" min="1" max="24" step="1" value="${invoice.duration_hours}" required>
          </div>
        ` : ''}
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${isWebsiteReservation ? 'Número de Pessoas' : 'Quantidade'} *</label>
            <input type="number" class="form-input" id="poolQuantity" min="1" value="${isWebsiteReservation ? invoice.guest_count : isEdit ? invoice.quantity : '1'}" required>
          </div>
          <div class="form-group">
            <label class="form-label">${isWebsiteReservation ? 'Preço por Hora (XOF)' : 'Preço Unitário (XOF)'} *</label>
            <input type="number" class="form-input" id="poolUnitPrice" min="0" step="0.01" value="${isEdit ? invoice.unit_price : SERVICE_TYPES[0].defaultPrice}" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Total (XOF)</label>
            <input type="text" class="form-input" id="poolTotal" value="${isEdit ? formatCurrency(invoice.total) : formatCurrency(SERVICE_TYPES[0].defaultPrice)}" readonly style="background:var(--color-cream);font-weight:700;color:var(--color-navy);">
          </div>
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select class="form-select" id="poolStatus" required>
              <option value="pending" ${isEdit && invoice.status === 'pending' ? 'selected' : ''}>Pendente</option>
              <option value="paid" ${isEdit && invoice.status === 'paid' ? 'selected' : ''}>Pago</option>
              <option value="cancelled" ${isEdit && invoice.status === 'cancelled' ? 'selected' : ''}>Cancelado</option>
            </select>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea class="form-textarea" id="poolNotes" placeholder="Notas adicionais...">${isEdit ? escapeHtml(invoice.notes || '') : ''}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelPoolBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar' : 'Criar Fatura'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Auto-update price when service type changes
  const serviceSelect = document.getElementById('poolServiceType');
  const unitPriceInput = document.getElementById('poolUnitPrice');
  const quantityInput = document.getElementById('poolQuantity');
  const durationInput = document.getElementById('poolDurationHours');
  const timeInInput = document.getElementById('poolTimeIn');
  const timeOutInput = document.getElementById('poolTimeOut');
  const totalInput = document.getElementById('poolTotal');

  function updateTotal() {
    const qty = parseInt(quantityInput.value) || 1;
    const price = parseFloat(unitPriceInput.value) || 0;
    const duration = durationInput ? parseInt(durationInput.value) || 1 : qty;
    totalInput.value = formatCurrency((isWebsiteReservation ? duration : qty) * price);
    if (isWebsiteReservation && timeInInput.value && durationInput.value) {
      timeOutInput.value = getPoolTimeOut(timeInInput.value, duration);
    }
  }

  serviceSelect.addEventListener('change', () => {
    const selected = serviceSelect.options[serviceSelect.selectedIndex];
    unitPriceInput.value = selected.dataset.price;
    updateTotal();
  });

  quantityInput.addEventListener('input', updateTotal);
  unitPriceInput.addEventListener('input', updateTotal);
  if (durationInput) durationInput.addEventListener('input', updateTotal);
  if (isWebsiteReservation) timeInInput.addEventListener('input', updateTotal);

  document.getElementById('closePoolModal').addEventListener('click', closePoolModal);
  document.getElementById('cancelPoolBtn').addEventListener('click', closePoolModal);

  document.getElementById('poolInvoiceForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const qty = parseInt(document.getElementById('poolQuantity').value);
    const duration = durationInput ? parseInt(durationInput.value) : null;
    const unitPrice = parseFloat(document.getElementById('poolUnitPrice').value);

    const data = {
      guest_name: document.getElementById('poolGuestName').value,
      service_type: document.getElementById('poolServiceType').value,
      date: document.getElementById('poolDate').value,
      time_in: document.getElementById('poolTimeIn').value,
      time_out: document.getElementById('poolTimeOut').value,
      quantity: isWebsiteReservation ? duration : qty,
      ...(isWebsiteReservation ? { guest_count: qty, duration_hours: duration } : {}),
      unit_price: unitPrice,
      total: (isWebsiteReservation ? duration : qty) * unitPrice,
      status: document.getElementById('poolStatus').value,
      notes: document.getElementById('poolNotes').value,
    };

    if (isEdit) {
      store.updatePoolInvoice(invoice.id, data);
    } else {
      store.addPoolInvoice(data);
    }

    closePoolModal();
    renderPool(parentContainer);
  });
}

function closePoolModal() {
  document.getElementById('poolModal').style.display = 'none';
}

