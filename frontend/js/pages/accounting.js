import { store, formatCurrency, formatPaymentMethod, formatAppDate, formatAppDateTime } from '../store.js';
import { t } from '../i18n.js';
import { iconSvg } from '../icons.js';
import { renderExpenses } from './expenses.js';

let currentFilter = 'month'; // 'day', 'week', 'month', 'year'
let activeAccountingTab = 'receitas';

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
}

export function renderAccounting(container, initialTab = null) {
  if (initialTab) activeAccountingTab = initialTab;
  const hashParams = new URLSearchParams(window.location.hash.includes('?') ? window.location.hash.split('?')[1] : '');
  const tabFromHash = hashParams.get('tab');
  if (tabFromHash && ['receitas', 'despesas', 'graficos'].includes(tabFromHash)) {
    activeAccountingTab = tabFromHash;
  }

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Contabilidade</h1>
        <p>Acompanhe e filtre o fluxo financeiro do hotel</p>
      </div>
      <div style="display: flex; gap: var(--space-md);">
        <button class="btn btn-outline" id="reportsFnBBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
          Relatório F&B (Restaurante/Bar)
        </button>
        <button class="btn btn-outline" id="reportsRoomBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2z"></path><div style="display:inline"><line x1="9" y1="5" x2="9" y2="19"></line><line x1="15" y1="5" x2="15" y2="19"></line></div></svg>
          Faturação de Quartos
        </button>
      </div>
    </div>

    <div class="zone-tabs animate-fade-in" style="animation-delay:0.03s;margin-bottom:20px;">
      <button class="zone-tab accounting-tab ${activeAccountingTab === 'receitas' ? 'active' : ''}" data-accounting-tab="receitas">${iconSvg('cash')} Receitas</button>
      <button class="zone-tab accounting-tab ${activeAccountingTab === 'despesas' ? 'active' : ''}" data-accounting-tab="despesas">${iconSvg('arrowDown')} Despesas</button>
      <button class="zone-tab accounting-tab ${activeAccountingTab === 'graficos' ? 'active' : ''}" data-accounting-tab="graficos">${iconSvg('chart')} Gráficos</button>
    </div>

    <div id="accountingReceitasPane" ${activeAccountingTab === 'receitas' ? '' : 'style="display:none;"'}></div>
    <div id="accountingDespesasPane" ${activeAccountingTab === 'despesas' ? '' : 'style="display:none;"'}></div>
    <div id="accountingGraficosPane" ${activeAccountingTab === 'graficos' ? '' : 'style="display:none;"'}>

    <!-- Filter Buttons -->
    <div class="zone-tabs animate-fade-in" style="animation-delay:0.05s;">
      <button class="zone-tab ${currentFilter === 'day' ? 'active' : ''}" data-filter="day">${iconSvg('calendar')} Hoje</button>
      <button class="zone-tab ${currentFilter === 'week' ? 'active' : ''}" data-filter="week">${iconSvg('calendarWeek')} Esta Semana</button>
      <button class="zone-tab ${currentFilter === 'month' ? 'active' : ''}" data-filter="month">${iconSvg('calendar')} Este Mês</button>
      <button class="zone-tab ${currentFilter === 'year' ? 'active' : ''}" data-filter="year">${iconSvg('chart')} Este Ano</button>
    </div>

    <!-- Financial KPIs -->
    <div class="kpi-grid stagger" id="accountingKpis" style="margin-bottom:var(--space-xl);">
      <!-- Dynamically filled -->
    </div>

    <!-- Layout Columns -->
    <div class="dashboard-grid stagger" style="margin-bottom:var(--space-xl);">
      <!-- Breakdown -->
      <div class="chart-container" style="margin-bottom:0;">
        <div class="chart-header">
          <h3>Detalhamento por Categoria</h3>
        </div>
        <div id="breakdownContent">
          <!-- Dynamically filled -->
        </div>
      </div>
      
      <!-- Summary Bar -->
      <div class="chart-container" style="margin-bottom:0;">
        <div class="chart-header">
          <h3>Distribuição Receitas vs Despesas</h3>
        </div>
        <div id="distributionContent" style="display:flex; flex-direction:column; justify-content:center; height:100%; min-height:200px;">
          <!-- Dynamically filled -->
        </div>
      </div>
    </div>

    <!-- Financial Transactions Table -->
    <div class="table-container animate-fade-in-up" style="animation-delay:0.2s;">
      <h3 style="padding:16px 20px 0; font-family:var(--font-display);">Livro de Registro Financeiro</h3>
      <table class="data-table" id="financialTable">
        <thead>
          <tr>
            <th>${t('lbl.date')}</th>
            <th>Tipo</th>
            <th>Categoria</th>
            <th>Descrição</th>
            <th style="text-align:right;">Valor</th>
          </tr>
        </thead>
        <tbody id="financialTableBody">
          <!-- Dynamically filled -->
        </tbody>
      </table>
    </div>
    </div>
  
    <!-- FnB Reports Modal -->
    <div class="modal-overlay" id="fnbReportModal" style="display:none;">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Relatório de Vendas (Restaurante & Bar)</h2>
          <button class="modal-close" id="closeFnbModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Data Início</label>
              <input type="date" class="form-input" id="fnbStartDate" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
              <label class="form-label">Data Fim</label>
              <input type="date" class="form-input" id="fnbEndDate" value="${new Date().toISOString().split('T')[0]}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Zona</label>
              <select class="form-select" id="fnbZone">
                <option value="all">Todas as Zonas</option>
                <option value="restaurant">Restaurante</option>
                <option value="bar">Bar</option>
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select class="form-select" id="fnbStatus">
                <option value="all">Todos os Status</option>
                <option value="paid">Pagos</option>
                <option value="approved">Aprovados</option>
              </select>
            </div>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="generateFnbReportBtn" style="flex:1; min-width:180px;">${iconSvg('print')} Imprimir Relatório</button>
            <button type="button" class="btn btn-outline" id="viewFnbReportBtn" style="flex:1; min-width:180px;">${iconSvg('eye')} Visualizar Relatório</button>
          </div>
        </div>
      </div>
    </div>

    <!-- Room Invoice Reports Modal -->
    <div class="modal-overlay" id="roomReportModal" style="display:none;">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Faturação de Quartos</h2>
          <button class="modal-close" id="closeRoomModal" aria-label="Fechar">${iconSvg('close', 18)}</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Data Início</label>
              <input type="date" class="form-input" id="roomStartDate" value="${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
              <label class="form-label">Data Fim</label>
              <input type="date" class="form-input" id="roomEndDate" value="${new Date().toISOString().split('T')[0]}">
            </div>
          </div>
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Tipo de Quarto</label>
              <select class="form-select" id="roomType">
                <option value="all">Todos os Tipos</option>
                ${store.getRoomTypes().map(rt => `<option value="${rt.name}">${rt.name}</option>`).join('')}
              </select>
            </div>
            <div class="form-group">
              <label class="form-label">Status</label>
              <select class="form-select" id="roomStatus">
                <option value="all">Todos os Status</option>
                <option value="completed">Concluída</option>
                <option value="confirmed">Confirmada</option>
                <option value="checked_in">Check-in Realizado</option>
              </select>
            </div>
          </div>
          <div style="display:flex; gap:12px; flex-wrap:wrap;">
            <button type="button" class="btn btn-primary" id="generateRoomReportBtn" style="flex:1; min-width:180px;">${iconSvg('print')} Imprimir Relatório</button>
            <button type="button" class="btn btn-outline" id="viewRoomReportBtn" style="flex:1; min-width:180px;">${iconSvg('eye')} Visualizar Relatório</button>
          </div>
        </div>
      </div>
    </div>
  `;


  // Bind financial period tab events
  container.querySelectorAll('.zone-tab[data-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      currentFilter = btn.dataset.filter;
      container.querySelectorAll('.zone-tab[data-filter]').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      calculateAndRenderData();
    });
  });

  const accountingPanes = {
    receitas: document.getElementById('accountingReceitasPane'),
    despesas: document.getElementById('accountingDespesasPane'),
    graficos: document.getElementById('accountingGraficosPane'),
  };

  const activateAccountingTab = (tab) => {
    activeAccountingTab = tab;
    container.querySelectorAll('.accounting-tab').forEach(button => {
      button.classList.toggle('active', button.dataset.accountingTab === tab);
    });
    Object.entries(accountingPanes).forEach(([name, pane]) => {
      if (pane) pane.style.display = name === tab ? '' : 'none';
    });
    if (tab === 'receitas') renderRevenueTab(accountingPanes.receitas);
    if (tab === 'despesas') renderExpenses(accountingPanes.despesas, true);
  };

  container.querySelectorAll('.accounting-tab').forEach(button => {
    button.addEventListener('click', () => {
      activateAccountingTab(button.dataset.accountingTab);
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}#/admin/accounting?tab=${button.dataset.accountingTab}`);
    });
  });

  activateAccountingTab(activeAccountingTab);

  calculateAndRenderData();

  const reportBtn = document.getElementById('reportsFnBBtn');
  const closeModal = document.getElementById('closeFnbModal');
  const fnbModal = document.getElementById('fnbReportModal');
  const generateBtn = document.getElementById('generateFnbReportBtn');

  if (reportBtn && fnbModal) {
    reportBtn.addEventListener('click', () => {
      fnbModal.style.display = 'flex';
    });
  }
  if (closeModal) {
    closeModal.addEventListener('click', () => {
      fnbModal.style.display = 'none';
    });
  }
  if (fnbModal) {
    fnbModal.addEventListener('click', (e) => {
      if (e.target.id === 'fnbReportModal') {
        fnbModal.style.display = 'none';
      }
    });
  }
  const viewBtn = document.getElementById('viewFnbReportBtn');

  if (generateBtn) {
    generateBtn.addEventListener('click', () => {
      const startDate = document.getElementById('fnbStartDate').value;
      const endDate = document.getElementById('fnbEndDate').value;
      const zone = document.getElementById('fnbZone').value;
      const status = document.getElementById('fnbStatus').value;
      printFnBReport(startDate, endDate, zone, status);
    });
  }
  if (viewBtn) {
    viewBtn.addEventListener('click', () => {
      const startDate = document.getElementById('fnbStartDate').value;
      const endDate = document.getElementById('fnbEndDate').value;
      const zone = document.getElementById('fnbZone').value;
      const status = document.getElementById('fnbStatus').value;
      viewFnBReport(startDate, endDate, zone, status);
    });
  }

  // Room Invoice Reports
  const roomReportBtn = document.getElementById('reportsRoomBtn');
  const closeRoomModal = document.getElementById('closeRoomModal');
  const roomModal = document.getElementById('roomReportModal');
  const generateRoomBtn = document.getElementById('generateRoomReportBtn');
  const viewRoomBtn = document.getElementById('viewRoomReportBtn');

  if (roomReportBtn && roomModal) {
    roomReportBtn.addEventListener('click', () => {
      roomModal.style.display = 'flex';
      document.getElementById('roomType').value = 'all';
      document.getElementById('roomStatus').value = 'all';
    });
  }
  if (closeRoomModal) {
    closeRoomModal.addEventListener('click', () => {
      roomModal.style.display = 'none';
    });
  }
  if (roomModal) {
    roomModal.addEventListener('click', (e) => {
      if (e.target.id === 'roomReportModal') {
        roomModal.style.display = 'none';
      }
    });
  }

  if (generateRoomBtn) {
    generateRoomBtn.addEventListener('click', () => {
      const startDate = document.getElementById('roomStartDate').value;
      const endDate = document.getElementById('roomEndDate').value;
      const roomType = document.getElementById('roomType').value;
      const status = document.getElementById('roomStatus').value;
      printRoomReport(startDate, endDate, roomType, status);
    });
  }
  if (viewRoomBtn) {
    viewRoomBtn.addEventListener('click', () => {
      const startDate = document.getElementById('roomStartDate').value;
      const endDate = document.getElementById('roomEndDate').value;
      const roomType = document.getElementById('roomType').value;
      const status = document.getElementById('roomStatus').value;
      viewRoomReport(startDate, endDate, roomType, status);
    });
  }
}

function getAllRevenueTransactions() {
  const revenues = [];

  store.getReservations().forEach(reservation => {
    if (reservation.status !== 'cancelled') {
      revenues.push({
        date: reservation.check_in,
        category: 'Alojamento',
        description: `Hospedagem - ${reservation.guest_name}`,
        amount: reservation.total_price || 0,
        status: reservation.status,
      });
    }
  });

  store.getPoolInvoices().forEach(invoice => {
    if (invoice.status === 'paid') {
      revenues.push({
        date: invoice.date,
        category: 'Piscina',
        description: `Serviço Piscina - ${invoice.guest_name}`,
        amount: invoice.total || 0,
        status: invoice.status,
      });
    }
  });

  store.getOrders().forEach(order => {
    if (order.status === 'paid') {
      revenues.push({
        date: order.created_at ? order.created_at.split('T')[0] : '',
        category: 'Restaurante & Bar',
        description: `Pedido Mesa ${store.getTableById(order.table_id)?.number || '--'} - ${order.guest_name}`,
        amount: order.total || 0,
        status: order.status,
      });
    }
  });

  store.getTableReservations().forEach(reservation => {
    if (reservation.status === 'completed' && reservation.total_price) {
      revenues.push({
        date: reservation.date,
        category: 'Restaurante & Bar',
        description: `Consumo Mesa ${reservation.table_code} - ${reservation.client_name || reservation.guest_name || ''}`,
        amount: reservation.total_price,
        status: reservation.status,
      });
    }
  });

  return revenues.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
}

function renderRevenueTab(container) {
  if (!container) return;
  const revenues = getAllRevenueTransactions();
  const totalsByCategory = revenues.reduce((totals, revenue) => {
    totals[revenue.category] = (totals[revenue.category] || 0) + revenue.amount;
    return totals;
  }, {});
  const total = revenues.reduce((sum, revenue) => sum + revenue.amount, 0);

  container.innerHTML = `
    <div class="kpi-grid stagger" style="margin-bottom:20px;">
      <div class="kpi-card kpi-revenue">
        <div class="kpi-header"><span class="kpi-label">Receita Total</span><div class="kpi-icon">${iconSvg('cash', 20)}</div></div>
        <div class="kpi-value" style="color:var(--color-confirmed);">${formatCurrency(total)}</div>
      </div>
      ${Object.entries(totalsByCategory).map(([category, amount]) => `
        <div class="kpi-card">
          <div class="kpi-header"><span class="kpi-label">${category}</span><div class="kpi-icon">${iconSvg('trendUp', 20)}</div></div>
          <div class="kpi-value" style="font-size:22px;">${formatCurrency(amount)}</div>
        </div>
      `).join('')}
    </div>
    <div class="table-container animate-fade-in-up">
      <h3 style="padding:16px 20px 0;font-family:var(--font-display);">Todas as Receitas por Rubrica</h3>
      <table class="data-table">
        <thead>
          <tr>
            <th>Data</th>
            <th>Rubrica</th>
            <th>Descrição</th>
            <th>Estado</th>
            <th style="text-align:right;">Valor</th>
          </tr>
        </thead>
        <tbody>
          ${revenues.length ? revenues.map(revenue => `
            <tr>
              <td>${revenue.date ? formatDate(revenue.date) : '--'}</td>
              <td><span class="badge badge-navy">${revenue.category}</span></td>
              <td><strong>${revenue.description}</strong></td>
              <td><span class="badge badge-confirmed">${revenue.status === 'checked_in' ? 'Check-in' : revenue.status === 'completed' || revenue.status === 'paid' ? 'Concluído' : revenue.status}</span></td>
              <td style="text-align:right;font-weight:700;color:var(--color-confirmed);">+ ${formatCurrency(revenue.amount)}</td>
            </tr>
          `).join('') : `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma receita registada.</td></tr>`}
        </tbody>
      </table>
    </div>
  `;
}

function calculateAndRenderData() {
  const { revenues, expenses } = getFilteredTransactions();

  const totalRevenues = revenues.reduce((sum, r) => sum + r.amount, 0);
  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0);
  const netBalance = totalRevenues - totalExpenses;

  // Render KPIs
  const kpisContainer = document.getElementById('accountingKpis');
  if (kpisContainer) {
    kpisContainer.innerHTML = `
      <div class="kpi-card kpi-revenue">
        <div class="kpi-header">
          <span class="kpi-label">Receitas Totais</span>
          <div class="kpi-icon">${iconSvg('cash', 20)}</div>
        </div>
        <div class="kpi-value" style="color:var(--color-confirmed);">${formatCurrency(totalRevenues)}</div>
      </div>
      <div class="kpi-card kpi-expenses">
        <div class="kpi-header">
          <span class="kpi-label">Despesas Totais</span>
          <div class="kpi-icon">${iconSvg('arrowDown', 20)}</div>
        </div>
        <div class="kpi-value" style="color:var(--color-cancelled);">${formatCurrency(totalExpenses)}</div>
      </div>
      <div class="kpi-card ${netBalance >= 0 ? 'kpi-revenue' : 'kpi-expenses'}">
        <div class="kpi-header">
          <span class="kpi-label">Saldo Líquido</span>
          <div class="kpi-icon">${iconSvg(netBalance >= 0 ? 'trendUp' : 'trendDown', 20)}</div>
        </div>
        <div class="kpi-value" style="color:${netBalance >= 0 ? 'var(--color-confirmed)' : 'var(--color-cancelled)'};">${formatCurrency(netBalance)}</div>
      </div>
    `;
  }

  // Render Category Breakdown
  const breakdownContainer = document.getElementById('breakdownContent');
  if (breakdownContainer) {
    // Categorize revenues
    const revByCat = {
      'Alojamento': revenues.filter(r => r.category === 'Alojamento').reduce((sum, r) => sum + r.amount, 0),
      'Piscina': revenues.filter(r => r.category === 'Piscina').reduce((sum, r) => sum + r.amount, 0),
      'Restaurante & Bar': revenues.filter(r => r.category === 'Restaurante & Bar').reduce((sum, r) => sum + r.amount, 0),
    };

    // Categorize expenses
    const expByCat = {};
    expenses.forEach(e => {
      const catLabel = getExpenseCategoryLabel(e.category);
      expByCat[catLabel] = (expByCat[catLabel] || 0) + e.amount;
    });

    let breakdownHtml = `
      <div style="margin-bottom:var(--space-md);">
        <h4 style="font-size:13px;color:var(--color-text-light);margin-bottom:var(--space-sm);text-transform:uppercase;letter-spacing:0.05em;">Origem das Receitas</h4>
        ${Object.entries(revByCat).map(([cat, val]) => {
          const pct = totalRevenues > 0 ? Math.round((val / totalRevenues) * 100) : 0;
          return `
            <div style="margin-bottom:8px;">
              <div style="display:flex; justify-content:space-between; font-size:13px;">
                <span>${cat}</span>
                <strong>${formatCurrency(val)} (${pct}%)</strong>
              </div>
              <div style="height:6px; background:var(--color-cream-dark); border-radius:3px; overflow:hidden; margin-top:4px;">
                <div style="width:${pct}%; height:100%; background:var(--color-gold); border-radius:3px;"></div>
              </div>
            </div>
          `;
        }).join('')}
      </div>
      
      <div>
        <h4 style="font-size:13px;color:var(--color-text-light);margin-bottom:var(--space-sm);text-transform:uppercase;letter-spacing:0.05em;">Destino das Despesas</h4>
        ${Object.keys(expByCat).length === 0 ? '<div style="font-size:13px;color:var(--color-text-muted);">Nenhuma despesa no período.</div>' : 
          Object.entries(expByCat).map(([cat, val]) => {
            const pct = totalExpenses > 0 ? Math.round((val / totalExpenses) * 100) : 0;
            return `
              <div style="margin-bottom:8px;">
                <div style="display:flex; justify-content:space-between; font-size:13px;">
                  <span>${cat}</span>
                  <strong>${formatCurrency(val)} (${pct}%)</strong>
                </div>
                <div style="height:6px; background:var(--color-cream-dark); border-radius:3px; overflow:hidden; margin-top:4px;">
                  <div style="width:${pct}%; height:100%; background:var(--color-cancelled); border-radius:3px;"></div>
                </div>
              </div>
            `;
          }).join('')}
      </div>
    `;
    breakdownContainer.innerHTML = breakdownHtml;
  }

  // Render Distribution Bar Chart (HTML/CSS progress bar)
  const distContainer = document.getElementById('distributionContent');
  if (distContainer) {
    const totalFlow = totalRevenues + totalExpenses;
    const revPct = totalFlow > 0 ? Math.round((totalRevenues / totalFlow) * 100) : 50;
    const expPct = totalFlow > 0 ? Math.round((totalExpenses / totalFlow) * 100) : 50;

    distContainer.innerHTML = `
      <div style="text-align:center; margin-bottom:var(--space-md);">
        <span style="font-family:var(--font-display); font-size:32px; font-weight:700; color:var(--color-navy);">${totalFlow > 0 ? Math.round((totalRevenues / (totalRevenues + totalExpenses || 1)) * 100) : 0}%</span><br>
        <span style="font-size:13px; color:var(--color-text-light);">Taxa de Retorno (Receitas / Total Transacionado)</span>
      </div>
      
      <div style="height:24px; background:var(--color-cream-dark); border-radius:12px; overflow:hidden; display:flex; margin-bottom:var(--space-lg);">
        <div style="width:${revPct}%; background:linear-gradient(135deg, var(--color-confirmed), #2ecc71); display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:700;">
          ${totalRevenues > 0 ? `${revPct}%` : ''}
        </div>
        <div style="width:${expPct}%; background:linear-gradient(135deg, var(--color-cancelled), #e74c3c); display:flex; align-items:center; justify-content:center; color:white; font-size:11px; font-weight:700;">
          ${totalExpenses > 0 ? `${expPct}%` : ''}
        </div>
      </div>

      <div style="display:flex; justify-content:space-around; font-size:13px; flex-wrap:wrap; gap:8px;">
        <span style="display:flex; align-items:center; gap:6px;">
          <span style="width:12px; height:12px; border-radius:50%; background:var(--color-confirmed); display:inline-block;"></span>
          Receitas (${formatCurrency(totalRevenues)})
        </span>
        <span style="display:flex; align-items:center; gap:6px;">
          <span style="width:12px; height:12px; border-radius:50%; background:var(--color-cancelled); display:inline-block;"></span>
          Despesas (${formatCurrency(totalExpenses)})
        </span>
      </div>
    `;
  }

  // Render Transactions Table
  const tableBody = document.getElementById('financialTableBody');
  if (tableBody) {
    const allTx = [
      ...revenues.map(r => ({ ...r, type: 'revenue' })),
      ...expenses.map(e => ({ ...e, type: 'expense' }))
    ].sort((a, b) => b.date.localeCompare(a.date));

    if (allTx.length === 0) {
      tableBody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhuma transação registrada no período selecionado.</td></tr>`;
    } else {
      tableBody.innerHTML = allTx.map(t => {
        const typeLabel = t.type === 'revenue' 
          ? `<span class="badge badge-confirmed">Receita</span>`
          : `<span class="badge badge-cancelled">Despesa</span>`;
        
        const valueStyle = t.type === 'revenue' 
          ? `font-weight:600;color:var(--color-confirmed);text-align:right;` 
          : `font-weight:600;color:var(--color-cancelled);text-align:right;`;

        const prefix = t.type === 'revenue' ? '+' : '-';

        return `
          <tr>
            <td>${formatDate(t.date)}</td>
            <td>${typeLabel}</td>
            <td><span class="badge badge-navy" style="font-size:11px;">${t.category}</span></td>
            <td><strong>${t.description}</strong></td>
            <td style="${valueStyle}">${prefix} ${formatCurrency(t.amount)}</td>
          </tr>
        `;
      }).join('');
    }
  }
}

function getFilteredTransactions() {
  const reservations = store.getReservations();
  const poolInvoices = store.getPoolInvoices();
  const tableReservations = store.getTableReservations();
  const expenses = store.getExpenses();

  const today = new Date().toISOString().split('T')[0];
  const now = new Date();

  // Helper to check if date falls in filter range
  const matchesFilter = (dateStr) => {
    if (!dateStr) return false;
    
    if (currentFilter === 'day') {
      return dateStr === today;
    } 
    
    if (currentFilter === 'week') {
      const txDate = new Date(dateStr + 'T12:00:00');
      // Calculate start of current week (Sunday)
      const startOfWeek = new Date(now);
      startOfWeek.setDate(now.getDate() - now.getDay());
      startOfWeek.setHours(0, 0, 0, 0);

      const endOfWeek = new Date(startOfWeek);
      endOfWeek.setDate(startOfWeek.getDate() + 6);
      endOfWeek.setHours(23, 59, 59, 999);

      return txDate >= startOfWeek && txDate <= endOfWeek;
    }
    
    if (currentFilter === 'month') {
      const [txYear, txMonth] = dateStr.split('-');
      return parseInt(txYear) === now.getFullYear() && parseInt(txMonth) === (now.getMonth() + 1);
    }
    
    if (currentFilter === 'year') {
      const [txYear] = dateStr.split('-');
      return parseInt(txYear) === now.getFullYear();
    }

    return false;
  };

  const filteredRevenues = [];

  // 1. Room Reservations revenue
  reservations.forEach(r => {
    if (matchesFilter(r.check_in) && r.status !== 'cancelled') {
      filteredRevenues.push({
        date: r.check_in,
        category: 'Alojamento',
        description: `Hospedagem - ${r.guest_name}`,
        amount: r.total_price
      });
    }
  });

  // 2. Pool Invoices revenue
  poolInvoices.forEach(i => {
    if (matchesFilter(i.date) && i.status === 'paid') {
      filteredRevenues.push({
        date: i.date,
        category: 'Piscina',
        description: `Serviço Piscina - ${i.guest_name}`,
        amount: i.total
      });
    }
  });

  // 3. Restaurant & Bar paid orders revenue
  const orders = store.getOrders();
  orders.forEach(o => {
    const dateStr = o.created_at ? o.created_at.split('T')[0] : '';
    if (matchesFilter(dateStr) && o.status === 'paid') {
      filteredRevenues.push({
        date: dateStr,
        category: 'Restaurante & Bar',
        description: `Pedido Mesa ${store.getTableById(o.table_id)?.number || '--'} - ${o.guest_name}`,
        amount: o.total
      });
    }
  });

  // 4. Restaurant & Bar Table reservations revenue
  tableReservations.forEach(tr => {
    if (matchesFilter(tr.date) && tr.status === 'completed' && tr.total_price) {
      const zoneName = tr.zone === 'restaurant' ? 'Restaurante' : 'Bar';
      filteredRevenues.push({
        date: tr.date,
        category: 'Restaurante & Bar',
        description: `Consumo Mesa ${tr.table_code} (${zoneName}) - ${tr.client_name || tr.guest_name}`,
        amount: tr.total_price
      });
    }
  });

  // 4. Expenses
  const filteredExpenses = [];
  expenses.forEach(e => {
    if (matchesFilter(e.date)) {
      filteredExpenses.push({
        date: e.date,
        category: e.category,
        description: e.description,
        amount: e.amount
      });
    }
  });

  return {
    revenues: filteredRevenues,
    expenses: filteredExpenses
  };
}

function getExpenseCategoryLabel(value) {
  const CATEGORIES = {
    'salarios': 'Salários',
    'manutencao': 'Manutenção',
    'limpeza': 'Limpeza',
    'alimentacao': 'Alimentação',
    'energia': 'Energia',
    'agua': 'Água',
    'internet': 'Internet',
    'marketing': 'Marketing',
    'impostos': 'Impostos',
    'fornecedores': 'Fornecedores',
    'equipamentos': 'Equipamentos',
    'outros': 'Outros'
  };
  return CATEGORIES[value] || value;
}

function printFnBReport(startDate, endDate, zone, status) {
  let allOrders = store.getOrders();
  
  const filtered = allOrders.filter(o => {
    const d = o.created_at.split('T')[0];
    if (d < startDate || d > endDate) return false;
    if (zone !== 'all' && o.zone !== zone) return false;
    if (status !== 'all' && o.status !== status) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((sum, o) => sum + o.total, 0);

  // Group by payment method
  const byMethod = filtered.reduce((acc, o) => {
    const m = o.payment_method || 'nao_definido';
    acc[m] = (acc[m] || 0) + o.total;
    return acc;
  }, {});

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Relatório de Vendas (F&B)</title>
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
          <h2>Gestão Hotelar - RELATÓRIO DE VENDAS F&B</h2>
          <p>Período: ${startDate} até ${endDate}<br>Zona: ${zone} | Status: ${status}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID Pedido</th>
              <th>Data/Hora</th>
              <th>Mesa/Cliente</th>
              <th>Método</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(o => `
              <tr>
                <td>#${o.id.substring(0,8)}</td>
                <td>${formatAppDateTime(o.created_at)}</td>
                <td>${o.guest_name}</td>
                <td>${formatPaymentMethod(o.payment_method || '--')}</td>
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
        
        <div style="margin-top:40px;">
          <h3>Resumo por Método de Pagamento</h3>
          <ul>
            ${Object.entries(byMethod).map(([m, val]) => `<li>${formatPaymentMethod(m)}: ${formatCurrency(val)}</li>`).join('')}
          </ul>
        </div>
        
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

function viewFnBReport(startDate, endDate, zone, status) {
  let allOrders = store.getOrders();
  const filtered = allOrders.filter(o => {
    const d = o.created_at.split('T')[0];
    if (d < startDate || d > endDate) return false;
    if (zone !== 'all' && o.zone !== zone) return false;
    if (status !== 'all' && o.status !== status) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((sum, o) => sum + o.total, 0);
  const byMethod = filtered.reduce((acc, o) => {
    const m = o.payment_method || 'não definido';
    acc[m] = (acc[m] || 0) + o.total;
    return acc;
  }, {});

  const previewWindow = window.open('', '_blank');
  previewWindow.document.write(`
    <html>
      <head>
        <title>Visualizar Relatório de Vendas (F&B)</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 10px; text-align: left; }
          th { background: #f8fafc; text-transform: uppercase; font-size: 12px; letter-spacing: .05em; }
          .header { text-align: center; margin-bottom: 20px; }
          .summary { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 20px; }
          .summary-card { flex: 1; min-width: 180px; background: #f8fafc; border-radius: 12px; padding: 16px; }
          .summary-card h3 { margin: 0 0 8px; font-size: 14px; }
          .summary-card strong { font-size: 20px; }
          .footer { margin-top: 40px; font-size: 12px; color: #64748b; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Gestão Hotelar - RELATÓRIO DE VENDAS F&B</h2>
          <p>Período: ${startDate} até ${endDate} | Zona: ${zone} | Status: ${status}</p>
        </div>
        <div class="summary">
          <div class="summary-card"><h3>Total de Pedidos</h3><strong>${filtered.length}</strong></div>
          <div class="summary-card"><h3>Receita Total</h3><strong>${formatCurrency(totalRevenue)}</strong></div>
          <div class="summary-card"><h3>Métodos de Pagamento</h3><strong>${Object.keys(byMethod).length}</strong></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID Pedido</th>
              <th>Data/Hora</th>
              <th>Mesa/Cliente</th>
              <th>Método</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.map(o => `
              <tr>
                <td>#${o.id.substring(0,8)}</td>
                <td>${formatAppDateTime(o.created_at)}</td>
                <td>${o.guest_name}</td>
                <td>${formatPaymentMethod(o.payment_method || '--')}</td>
                <td class="text-right">${formatCurrency(o.total)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        <div style="margin-top:30px;">
          <h3>Resumo por Método</h3>
          <ul>
            ${Object.entries(byMethod).map(([m, val]) => `<li>${formatPaymentMethod(m)}: ${formatCurrency(val)}</li>`).join('')}
          </ul>
        </div>
        <div class="footer">Visualizado em: ${formatAppDateTime(new Date())}</div>
      </body>
    </html>
  `);
  previewWindow.document.close();
  previewWindow.focus();
}

function printRoomReport(startDate, endDate, roomType, status) {
  let allReservations = store.getReservations();
  
  const filtered = allReservations.filter(r => {
    const d = r.check_in ? r.check_in.split('T')[0] : '';
    if (d < startDate || d > endDate) return false;
    if (roomType !== 'all' && r.room_type_name !== roomType) return false;
    if (status !== 'all' && r.status !== status) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((sum, r) => sum + (r.total_price || 0), 0);

  // Group by payment method
  const byMethod = filtered.reduce((acc, r) => {
    const m = r.payment_method || 'não_definido';
    acc[m] = (acc[m] || 0) + (r.total_price || 0);
    return acc;
  }, {});

  // Group by room type
  const byRoom = filtered.reduce((acc, r) => {
    const rt = r.room_type_name || 'indefinido';
    acc[rt] = (acc[rt] || 0) + (r.total_price || 0);
    return acc;
  }, {});

  const printWindow = window.open('', '_blank');
  printWindow.document.write(`
    <html>
      <head>
        <title>Relatório de Faturação de Quartos</title>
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
          <h2>Gestão Hotelar - RELATÓRIO DE FATURAÇÃO DE QUARTOS</h2>
          <p>Período: ${startDate} até ${endDate}<br>Tipo: ${roomType} | Status: ${status}</p>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID Reserva</th>
              <th>Data Check-in</th>
              <th>Hóspede</th>
              <th>Tipo de Quarto</th>
              <th>Método</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length > 0 ? filtered.map(r => `
              <tr>
                <td>#${r.id.substring(0,8)}</td>
                <td>${formatAppDate(r.check_in)}</td>
                <td>${r.guest_name}</td>
                <td>${r.room_type_name || '--'}</td>
                <td>${formatPaymentMethod(r.payment_method)}</td>
                <td class="text-right">${formatCurrency(r.total_price || 0)}</td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="6" style="text-align:center;padding:20px;color:#64748b;">Nenhuma reserva encontrada para o período selecionado.</td>
              </tr>
            `}
          </tbody>
          <tfoot>
            <tr>
              <th colspan="5" class="text-right">TOTAL GERAL:</th>
              <th class="text-right">${formatCurrency(totalRevenue)}</th>
            </tr>
          </tfoot>
        </table>
        
        <div style="margin-top:40px; display:flex; gap:40px; flex-wrap:wrap;">
          <div>
            <h3>Resumo por Método de Pagamento</h3>
            <ul>
              ${Object.entries(byMethod).map(([m, val]) => `<li>${m.toUpperCase()}: ${formatCurrency(val)}</li>`).join('')}
            </ul>
          </div>
          <div>
            <h3>Resumo por Tipo de Quarto</h3>
            <ul>
              ${Object.entries(byRoom).map(([rt, val]) => `<li>${rt.toUpperCase()}: ${formatCurrency(val)}</li>`).join('')}
            </ul>
          </div>
        </div>
        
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

function viewRoomReport(startDate, endDate, roomType, status) {
  let allReservations = store.getReservations();
  const filtered = allReservations.filter(r => {
    const d = r.check_in ? r.check_in.split('T')[0] : '';
    if (d < startDate || d > endDate) return false;
    if (roomType !== 'all' && r.room_type_name !== roomType) return false;
    if (status !== 'all' && r.status !== status) return false;
    return true;
  });

  const totalRevenue = filtered.reduce((sum, r) => sum + (r.total_price || 0), 0);
  const byMethod = filtered.reduce((acc, r) => {
    const m = r.payment_method || 'não definido';
    acc[m] = (acc[m] || 0) + (r.total_price || 0);
    return acc;
  }, {});

  const byRoom = filtered.reduce((acc, r) => {
    const rt = r.room_type_name || 'indefinido';
    acc[rt] = (acc[rt] || 0) + (r.total_price || 0);
    return acc;
  }, {});

  const previewWindow = window.open('', '_blank');
  previewWindow.document.write(`
    <html>
      <head>
        <title>Visualizar Relatório de Faturação de Quartos</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; padding: 20px; color: #1e293b; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border-bottom: 1px solid #e2e8f0; padding: 10px; text-align: left; }
          th { background: #f8fafc; text-transform: uppercase; font-size: 12px; letter-spacing: .05em; }
          .header { text-align: center; margin-bottom: 20px; }
          .summary { display: flex; gap: 14px; flex-wrap: wrap; margin-top: 20px; }
          .summary-card { flex: 1; min-width: 180px; background: #f8fafc; border-radius: 12px; padding: 16px; }
          .summary-card h3 { margin: 0 0 8px; font-size: 14px; }
          .summary-card strong { font-size: 20px; }
          .footer { margin-top: 40px; font-size: 12px; color: #64748b; }
          .two-columns { display: flex; gap: 30px; margin-top: 30px; }
          .column { flex: 1; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Gestão Hotelar - RELATÓRIO DE FATURAÇÃO DE QUARTOS</h2>
          <p>Período: ${startDate} até ${endDate} | Tipo: ${roomType} | Status: ${status}</p>
        </div>
        <div class="summary">
          <div class="summary-card"><h3>Total de Reservas</h3><strong>${filtered.length}</strong></div>
          <div class="summary-card"><h3>Receita Total</h3><strong>${formatCurrency(totalRevenue)}</strong></div>
          <div class="summary-card"><h3>Métodos de Pagamento</h3><strong>${Object.keys(byMethod).length}</strong></div>
        </div>
        <table>
          <thead>
            <tr>
              <th>ID Reserva</th>
              <th>Data Check-in</th>
              <th>Hóspede</th>
              <th>Tipo de Quarto</th>
              <th>Método</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${filtered.length > 0 ? filtered.map(r => `
              <tr>
                <td>#${r.id.substring(0,8)}</td>
                <td>${formatAppDate(r.check_in)}</td>
                <td>${r.guest_name}</td>
                <td>${r.room_type_name || '--'}</td>
                <td>${formatPaymentMethod(r.payment_method)}</td>
                <td class="text-right">${formatCurrency(r.total_price || 0)}</td>
              </tr>
            `).join('') : `
              <tr>
                <td colspan="6" style="text-align:center;padding:20px;color:#64748b;">Nenhuma reserva encontrada para o período selecionado.</td>
              </tr>
            `}
          </tbody>
        </table>
        <div class="two-columns">
          <div class="column">
            <h3>Resumo por Método de Pagamento</h3>
            <ul>
              ${Object.entries(byMethod).map(([m, val]) => `<li>${m.toUpperCase()}: ${formatCurrency(val)}</li>`).join('')}
            </ul>
          </div>
          <div class="column">
            <h3>Resumo por Tipo de Quarto</h3>
            <ul>
              ${Object.entries(byRoom).map(([rt, val]) => `<li>${rt.toUpperCase()}: ${formatCurrency(val)}</li>`).join('')}
            </ul>
          </div>
        </div>
        <div class="footer">Visualizado em: ${formatAppDateTime(new Date())}</div>
      </body>
    </html>
  `);
  previewWindow.document.close();
  previewWindow.focus();
}
