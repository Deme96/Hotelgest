// ============================================================
// Gestão Hotelar - Dashboard Page
// ============================================================

import { store , formatCurrency } from '../store.js';
import { t } from '../i18n.js';



const STATUS_LABELS = {
  pending: 'Pendente',
  confirmed: 'Confirmada',
  checked_in: 'Check-in',
  checked_out: 'Check-out',
  cancelled: 'Cancelada',
};

export function renderDashboard(container) {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const monthName = now.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

  const revenue = store.getMonthlyRevenue(year, month);
  const expenses = store.getMonthlyExpenses(year, month);
  const balance = revenue - expenses;
  const occupancy = store.getOccupancyRate(year, month);
  const recentReservations = store.getRecentReservations(5);
  const financialSummary = store.getFinancialSummary();

  const todayKey = new Date().toISOString().slice(0, 10);
  const employees = store.getEmployees();
  const attendanceToday = store.getAttendanceByDate(todayKey);
  const activeEmployees = employees.filter(e => e.status === 'active');
  const inactiveEmployees = employees.filter(e => e.status === 'inactive');
  const vacationEmployees = attendanceToday
    .filter(a => a.status === 'vacation')
    .map(a => store.getEmployeeById(a.employee_id))
    .filter(Boolean);
  const dayOffEmployees = attendanceToday
    .filter(a => a.status === 'day_off')
    .map(a => store.getEmployeeById(a.employee_id))
    .filter(Boolean);

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>${t('menu.dashboard')}</h1>
        <p>${t('dash.overview')} — ${monthName.charAt(0).toUpperCase() + monthName.slice(1)}</p>
      </div>
    </div>

    <!-- KPI Cards -->
    <div class="kpi-grid stagger">
      <div class="kpi-card kpi-revenue">
        <div class="kpi-header">
          <span class="kpi-label">${t('dash.revenue')}</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"></polyline><polyline points="17 6 23 6 23 12"></polyline></svg>
          </div>
        </div>
        <div class="kpi-value">${formatCurrency(revenue)}</div>
      </div>
      <div class="kpi-card kpi-expenses">
        <div class="kpi-header">
          <span class="kpi-label">${t('dash.expenses')}</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 18 13.5 8.5 8.5 13.5 1 6"></polyline><polyline points="17 18 23 18 23 12"></polyline></svg>
          </div>
        </div>
        <div class="kpi-value">${formatCurrency(expenses)}</div>
      </div>
      <div class="kpi-card kpi-balance">
        <div class="kpi-header">
          <span class="kpi-label">${t('dash.balance')}</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"></line><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
          </div>
        </div>
        <div class="kpi-value" style="color: ${balance >= 0 ? 'var(--color-confirmed)' : 'var(--color-cancelled)'}">${formatCurrency(balance)}</div>
      </div>
      <div class="kpi-card kpi-occupancy">
        <div class="kpi-header">
          <span class="kpi-label">${t('dash.occupancy')}</span>
          <div class="kpi-icon">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
          </div>
        </div>
        <div class="kpi-value">${occupancy}%</div>
      </div>
    </div>

    <!-- Charts Row -->
    <div class="dashboard-chart-grid">
      <div class="chart-container chart-main animate-fade-in-up" style="animation-delay:0.2s;">
        <div class="chart-header">
          <h3>${t('dash.chartTitle')}</h3>
          <div class="chart-legend">
            <span><span class="dot dot-revenue"></span> Receita</span>
            <span><span class="dot dot-expense"></span> Despesas</span>
          </div>
        </div>
        <div id="chartArea" style="width:100%;overflow-x:auto;"></div>
      </div>
      <div class="chart-container chart-small animate-fade-in-up" style="animation-delay:0.25s;">
        <div class="chart-header">
          <h3>Fluxo de Reservas</h3>
        </div>
        <div id="reservationsChart" style="width:100%;overflow-x:auto;"></div>
      </div>
      <div class="chart-container chart-small animate-fade-in-up" style="animation-delay:0.3s;">
        <div class="chart-header">
          <h3>Resumo Financeiro</h3>
        </div>
        <div id="financialSummaryChart" style="width:100%;overflow-x:auto;"></div>
      </div>
    </div>

    <!-- Dashboard Grid -->
    <div class="dashboard-grid dashboard-grid--with-sidebar">
      <div class="dashboard-grid__main">
        <!-- Recent Reservations -->
        <div class="animate-fade-in-up" style="animation-delay:0.3s;">
          <h3 style="margin-bottom:16px; font-size:18px;">${t('dash.recentRes')}</h3>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${t('dash.guest')}</th>
                  <th>${t('dash.room')}</th>
                  <th>${t('dash.checkin')}</th>
                  <th>${t('lbl.status')}</th>
                </tr>
              </thead>
              <tbody>
                ${recentReservations.map(r => `
                  <tr>
                    <td><strong>${r.guest_name}</strong></td>
                    <td>${r.room_type_name}</td>
                    <td>${formatDateShort(r.check_in)}</td>
                    <td><span class="badge badge-${r.status}">${STATUS_LABELS[r.status] || r.status}</span></td>
                  </tr>
                `).join('')}
                ${recentReservations.length === 0 ? `<tr><td colspan="4" style="text-align:center;color:var(--color-text-muted);padding:24px;">${t('dash.noRes')}</td></tr>` : ''}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Financial Summary -->
        <div class="animate-fade-in-up" style="animation-delay:0.4s;">
          <h3 style="margin-bottom:16px; font-size:18px;">${t('dash.finSummary')}</h3>
          <div class="table-container">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${t('dash.month')}</th>
                  <th>Receita</th>
                  <th>Despesas</th>
                  <th>${t('dash.result')}</th>
                  <th>${t('dash.accBalance')}</th>
                </tr>
              </thead>
              <tbody>
                ${financialSummary.map(row => `
                  <tr>
                    <td><strong>${row.month}</strong></td>
                    <td style="color:var(--color-confirmed);">${formatCurrency(row.revenue)}</td>
                    <td style="color:var(--color-cancelled);">${formatCurrency(row.expenses)}</td>
                    <td style="color:${row.result >= 0 ? 'var(--color-confirmed)' : 'var(--color-cancelled)'}; font-weight:600;">${formatCurrency(row.result)}</td>
                    <td style="font-weight:700; color:${row.accBalance >= 0 ? 'var(--color-navy)' : 'var(--color-cancelled)'};">${formatCurrency(row.accBalance)}</td>
                  </tr>
                `).join('')}
                ${financialSummary.length === 0 ? `<tr><td colspan="5" style="text-align:center;color:var(--color-text-muted);padding:24px;">${t('dash.noData')}</td></tr>` : ''}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <aside class="employee-panel animate-fade-in-up" style="animation-delay:0.35s;">
        <div class="panel-header">
          <h3>Equipe Hoje</h3>
          <p>Visão rápida do time em serviço</p>
        </div>
        <div class="panel-summary">
          <div>
            <span class="panel-label">Ativos</span>
            <strong>${activeEmployees.length}</strong>
          </div>
          <div>
            <span class="panel-label">Inativos</span>
            <strong>${inactiveEmployees.length}</strong>
          </div>
        </div>
        <div class="employee-section">
          <h4>Férias</h4>
          <div class="employee-list">
            ${vacationEmployees.length ? vacationEmployees.map(emp => `
              <div class="employee-item">
                <span>${emp.name}</span>
                <span class="status-chip status-chip-vacation">Férias</span>
              </div>
            `).join('') : '<div class="empty-state">Nenhum funcionário em férias</div>'}
          </div>
        </div>
        <div class="employee-section">
          <h4>Folga</h4>
          <div class="employee-list">
            ${dayOffEmployees.length ? dayOffEmployees.map(emp => `
              <div class="employee-item">
                <span>${emp.name}</span>
                <span class="status-chip status-chip-dayoff">Folga</span>
              </div>
            `).join('') : '<div class="empty-state">Nenhum funcionário de folga</div>'}
          </div>
        </div>
      </aside>
    </div>
  `;

  // Render SVG charts
  renderChart(financialSummary);
  renderReservationsChart(financialSummary);
  renderFinanceSummaryChart(financialSummary);
}

function buildSmoothPath(points) {
  if (!points || points.length === 0) return '';
  if (points.length === 1) return `M ${points[0].x},${points[0].y}`;
  let path = `M ${points[0].x},${points[0].y}`;
  for (let i = 1; i < points.length; i++) {
    const prev = points[i - 1];
    const cur = points[i];
    const midX = (prev.x + cur.x) / 2;
    const midY = (prev.y + cur.y) / 2;
    path += ` Q ${prev.x},${prev.y} ${midX},${midY}`;
  }
  // final segment to last point
  const last = points[points.length - 1];
  path += ` T ${last.x},${last.y}`;
  return path;
}

function renderChart(data) {
  const chartArea = document.getElementById('chartArea');
  if (!data || data.length === 0) {
    chartArea.innerHTML = `<p style="text-align:center;color:var(--color-text-muted);padding:40px;">${t('dash.noData')}</p>`;
    return;
  }

  const maxVal = Math.max(...data.flatMap(d => [d.revenue, d.expenses]), 1);
  const chartWidth = Math.max(data.length * 140, 580);
  const chartHeight = 340;
  const barWidth = 24;
  const gap = 14;
  const padding = { top: 24, right: 50, bottom: 64, left: 72 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;

  // Y-axis labels
  const yTicks = 5;
  let yLabels = '';
  let yGridLines = '';
  for (let i = 0; i <= yTicks; i++) {
    const val = (maxVal / yTicks) * i;
    const y = padding.top + innerHeight - (i / yTicks) * innerHeight;
    yLabels += `<text x="${padding.left - 12}" y="${y + 5}" text-anchor="end" fill="#7A8694" font-size="11" font-family="Inter, sans-serif">${formatK(val)}</text>`;
    yGridLines += `<line x1="${padding.left}" y1="${y}" x2="${chartWidth - padding.right}" y2="${y}" stroke="#F2F3F5" stroke-width="1" stroke-dasharray="4 2"/>`;
  }

  // Bars
  const groupWidth = innerWidth / data.length;
  let bars = '';
  let labels = '';
  const reservationPoints = [];

  data.forEach((d, i) => {
    const x = padding.left + i * groupWidth + groupWidth / 2;
    const revenueH = (d.revenue / maxVal) * innerHeight;
    const expenseH = (d.expenses / maxVal) * innerHeight;
    const baseY = padding.top + innerHeight;

    // Revenue bar
    bars += `<rect x="${x - barWidth - gap/2}" y="${baseY - revenueH}" width="${barWidth}" height="${revenueH}" rx="6" fill="#E7D8B3" opacity="0.95"/>`;

    // Expense bar
    bars += `<rect x="${x + gap/2}" y="${baseY - expenseH}" width="${barWidth}" height="${expenseH}" rx="6" fill="#BEC8DF" opacity="0.9"/>`;

    // Month label
    labels += `<text x="${x}" y="${baseY + 30}" text-anchor="middle" fill="#7A8694" font-size="12" font-family="Inter, sans-serif">${d.month}</text>`;
  });

  // Build smooth trend for revenue (ondulado) and shadow area
  const revenuePoints = data.map((d, i) => {
    const x = padding.left + i * groupWidth + groupWidth / 2;
    const y = padding.top + innerHeight - (d.revenue / maxVal) * innerHeight;
    return { x, y };
  });
  const revenuePath = buildSmoothPath(revenuePoints);
  const revenueArea = revenuePoints.length ? `${revenuePath} L ${padding.left + (data.length - 1) * groupWidth + groupWidth / 2},${padding.top + innerHeight} L ${padding.left},${padding.top + innerHeight} Z` : '';

  chartArea.innerHTML = `
    <svg width="100%" viewBox="0 0 ${chartWidth} ${chartHeight}" preserveAspectRatio="xMinYMid meet" style="overflow:visible;">
      <defs>
        <linearGradient id="trendGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#0D1B2A" stop-opacity="0.14" />
          <stop offset="100%" stop-color="#0D1B2A" stop-opacity="0.02" />
        </linearGradient>
        <filter id="blurFilter" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="10" result="blur" />
        </filter>
      </defs>
      ${yGridLines}
      ${yLabels}
      ${bars}
      ${revenueArea ? `<path class="trend-area" d="${revenueArea}" fill="url(#trendGrad)" opacity="0.95" />` : ''}
      ${revenuePath ? `<path d="${revenuePath}" fill="none" stroke="rgba(45,108,166,0.16)" stroke-width="14" stroke-linejoin="round" stroke-linecap="round" filter="url(#blurFilter)" opacity="0.35"/>` : ''}
      ${revenuePath ? `<path d="${revenuePath}" fill="none" stroke="#2D6CA6" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round" opacity="0.98"/>` : ''}
      ${labels}
      <line x1="${padding.left}" y1="${padding.top + innerHeight}" x2="${chartWidth - padding.right}" y2="${padding.top + innerHeight}" stroke="#E0D8CE" stroke-width="1.5"/>
    </svg>
  `;
}

function renderReservationsChart(data) {
  const chartArea = document.getElementById('reservationsChart');
  if (!data || data.length === 0) {
    chartArea.innerHTML = `<p style="text-align:center;color:var(--color-text-muted);padding:24px;">Sem dados de reservas</p>`;
    return;
  }

  const chartWidth = Math.max(data.length * 110, 420);
  const chartHeight = 260;
  const padding = { top: 24, right: 28, bottom: 44, left: 42 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const maxReservations = Math.max(...data.map(d => d.reservations), 1);
  let yGrid = '';

  for (let i = 0; i <= 4; i++) {
    const y = padding.top + innerHeight - (i / 4) * innerHeight;
    const value = Math.round((maxReservations / 4) * i);
    yGrid += `<line x1="${padding.left}" y1="${y}" x2="${chartWidth - padding.right}" y2="${y}" stroke="#F2F3F5" stroke-width="1"/>`;
  }

  const dots = data.map((d, i) => {
    const x = padding.left + (innerWidth / (data.length - 1 || 1)) * i;
    const y = padding.top + innerHeight - (d.reservations / maxReservations) * innerHeight;
    return { x, y, count: d.reservations, month: d.month };
  });

  const points = dots.map(d => ({ x: d.x, y: d.y }));
  const smooth = buildSmoothPath(points);
  const area = points.length ? `${smooth} L ${padding.left + innerWidth},${padding.top + innerHeight} L ${padding.left},${padding.top + innerHeight} Z` : '';
  const labels = dots.map(dot => `<text x="${dot.x}" y="${chartHeight - 12}" text-anchor="middle" fill="#7A8694" font-size="11">${dot.month}</text>`).join('');
  const circles = dots.map(dot => `<circle cx="${dot.x}" cy="${dot.y}" r="4" fill="#4E89B9"/>`).join('');
  const tooltips = dots.map(dot => `<text x="${dot.x}" y="${dot.y - 10}" text-anchor="middle" fill="#324A6E" font-size="10">${dot.count}</text>`).join('');

  chartArea.innerHTML = `
    <svg width="100%" viewBox="0 0 ${chartWidth} ${chartHeight}" preserveAspectRatio="xMinYMid meet">
      <defs>
        <linearGradient id="resGrad" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stop-color="#0D1B2A" stop-opacity="0.18" />
          <stop offset="100%" stop-color="#0D1B2A" stop-opacity="0.03" />
        </linearGradient>
        <filter id="chartBlur" x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="8" result="blur" />
        </filter>
      </defs>
      ${yGrid}
      ${area ? `<path d="${area}" fill="url(#resGrad)" opacity="0.95"/>` : ''}
      ${smooth ? `<path d="${smooth}" fill="none" stroke="rgba(13,27,42,0.15)" stroke-width="14" stroke-linecap="round" stroke-linejoin="round" filter="url(#chartBlur)" opacity="0.38"/>` : ''}
      ${smooth ? `<path d="${smooth}" fill="none" stroke="#4E89B9" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>` : ''}
      ${circles}
      ${tooltips}
      ${labels}
    </svg>
  `;
}

function renderFinanceSummaryChart(data) {
  const chartArea = document.getElementById('financialSummaryChart');
  if (!data || data.length === 0) {
    chartArea.innerHTML = `<p style="text-align:center;color:var(--color-text-muted);padding:24px;">Sem dados financeiros</p>`;
    return;
  }

  const totalRevenue = data.reduce((sum, item) => sum + item.revenue, 0);
  const totalExpenses = data.reduce((sum, item) => sum + item.expenses, 0);
  const averageResult = data.reduce((sum, item) => sum + (item.revenue - item.expenses), 0) / data.length;
  const chartWidth = Math.max(data.length * 110, 420);
  const chartHeight = 240;
  const padding = { top: 34, right: 28, bottom: 46, left: 42 };
  const innerWidth = chartWidth - padding.left - padding.right;
  const innerHeight = chartHeight - padding.top - padding.bottom;
  const maxResult = Math.max(...data.map(item => Math.abs(item.revenue - item.expenses)), 1);

  const bars = data.map((item, i) => {
    const x = padding.left + i * (innerWidth / data.length) + 8;
    const result = item.revenue - item.expenses;
    const height = (Math.abs(result) / maxResult) * innerHeight;
    const y = result >= 0 ? padding.top + innerHeight - height : padding.top + innerHeight;
    const fill = result >= 0 ? '#7BB57B' : '#E09191';
    return `<rect x="${x}" y="${y}" width="20" height="${height}" rx="4" fill="${fill}"/>`;
  }).join('');

  const labels = data.map((item, i) => {
    const x = padding.left + i * (innerWidth / data.length) + 18;
    return `<text x="${x}" y="${chartHeight - 14}" text-anchor="middle" fill="#7A8694" font-size="11">${item.month}</text>`;
  }).join('');

  chartArea.innerHTML = `
    <div class="summary-chart-stats">
      <div>
        <span>Total Receita</span>
        <strong>${formatCurrency(totalRevenue)}</strong>
      </div>
      <div>
        <span>Total Despesas</span>
        <strong>${formatCurrency(totalExpenses)}</strong>
      </div>
      <div>
        <span>Média Mensal</span>
        <strong>${formatCurrency(averageResult)}</strong>
      </div>
    </div>
    <div class="summary-chart-svg">
      <svg width="100%" viewBox="0 0 ${chartWidth} ${chartHeight}" preserveAspectRatio="xMinYMid meet">
        <defs>
          <linearGradient id="finGrad" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stop-color="#2D6CA6" stop-opacity="0.14" />
            <stop offset="100%" stop-color="#2D6CA6" stop-opacity="0.02" />
          </linearGradient>
        </defs>
        ${bars}
        ${labels}
        ${(() => {
          // add smooth trend for monthly result
          const pts = data.map((item, i) => {
            const x = padding.left + i * (innerWidth / data.length) + 18;
            const result = item.revenue - item.expenses;
            const y = padding.top + innerHeight - ( (result + maxResult) / (2*maxResult) ) * innerHeight; // normalize
            return { x, y };
          });
          const p = buildSmoothPath(pts);
          const areaP = pts.length ? `${p} L ${padding.left + innerWidth},${padding.top + innerHeight} L ${padding.left},${padding.top + innerHeight} Z` : '';
          return `${areaP ? `<path d="${areaP}" fill="url(#finGrad)" opacity="0.9"/>` : ''}${p ? `<path d="${p}" fill="none" stroke="#2D6CA6" stroke-width="2"/>` : ''}`;
        })()}
      </svg>
    </div>
  `;
}

function formatK(val) {
  if (val >= 1000) return `${(val / 1000).toFixed(val >= 10000 ? 0 : 1)}k`;
  return val.toFixed(0);
}

function formatDateShort(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
}

