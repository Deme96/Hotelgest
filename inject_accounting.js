const fs = require('fs');
let c = fs.readFileSync('js/pages/accounting.js', 'utf8');

const modalHtml = `
    <!-- FnB Reports Modal -->
    <div class="modal-overlay" id="fnbReportModal" style="display:none;">
      <div class="modal-content">
        <div class="modal-header">
          <h2>Relatório de Vendas (Restaurante & Bar)</h2>
          <button class="modal-close" id="closeFnbModal">✕</button>
        </div>
        <div class="modal-body">
          <div class="form-row">
            <div class="form-group">
              <label class="form-label">Data Início</label>
              <input type="date" class="form-input" id="fnbStartDate" value="\${new Date().toISOString().split('T')[0]}">
            </div>
            <div class="form-group">
              <label class="form-label">Data Fim</label>
              <input type="date" class="form-input" id="fnbEndDate" value="\${new Date().toISOString().split('T')[0]}">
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
          <button type="button" class="btn btn-primary" id="generateFnbReportBtn" style="width:100%; margin-top:16px;">🖨️ Imprimir Relatório</button>
        </div>
      </div>
    </div>
  \`;
`;

// Inject modal HTML before closing backtick of renderAccounting innerHTML
let renderIdx = c.indexOf('  container.querySelectorAll(');
if (renderIdx > -1) {
  // Find the end of container.innerHTML assignment before renderIdx
  let innerHtmlEndIdx = c.lastIndexOf('`;', renderIdx);
  if (innerHtmlEndIdx > -1) {
    c = c.substring(0, innerHtmlEndIdx) + modalHtml + c.substring(innerHtmlEndIdx + 2);
  }
}

const printFn = `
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
  printWindow.document.write(\`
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
          <p>Período: \${startDate} até \${endDate}<br>Zona: \${zone} | Status: \${status}</p>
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
            \${filtered.map(o => \\\`
              <tr>
                <td>#\${o.id.substring(0,8)}</td>
                <td>\${new Date(o.created_at).toLocaleString('pt-PT')}</td>
                <td>\${o.guest_name}</td>
                <td>\${(o.payment_method || '--').toUpperCase()}</td>
                <td class="text-right">\${formatCurrency(o.total)}</td>
              </tr>
            \\\`).join('')}
          </tbody>
          <tfoot>
            <tr>
              <th colspan="4" class="text-right">TOTAL GERAL:</th>
              <th class="text-right">\${formatCurrency(totalRevenue)}</th>
            </tr>
          </tfoot>
        </table>
        
        <div style="margin-top:40px;">
          <h3>Resumo por Método de Pagamento</h3>
          <ul>
            \${Object.entries(byMethod).map(([m, val]) => \\\`<li>\${m.toUpperCase()}: \${formatCurrency(val)}</li>\\\`).join('')}
          </ul>
        </div>
        
        <div style="text-align:center; margin-top:40px; font-size:12px;">
          Impresso em: \${new Date().toLocaleString('pt-PT')}
        </div>
      </body>
    </html>
  \`);
  printWindow.document.close();
  printWindow.focus();
  setTimeout(() => {
    printWindow.print();
    printWindow.close();
  }, 250);
}
`;

c = c + printFn;

// Add event listeners for the button and modal
let bindEvents = `
  const fnbBtn = document.getElementById('reportsFnBBtn');
  const fnbModal = document.getElementById('fnbReportModal');
  if (fnbBtn) fnbBtn.addEventListener('click', () => { fnbModal.style.display = 'flex'; });
  
  const closeFnbModal = document.getElementById('closeFnbModal');
  if (closeFnbModal) closeFnbModal.addEventListener('click', () => { fnbModal.style.display = 'none'; });
  
  const genBtn = document.getElementById('generateFnbReportBtn');
  if (genBtn) genBtn.addEventListener('click', () => {
    const sDate = document.getElementById('fnbStartDate').value;
    const eDate = document.getElementById('fnbEndDate').value;
    const z = document.getElementById('fnbZone').value;
    const s = document.getElementById('fnbStatus').value;
    printFnBReport(sDate, eDate, z, s);
  });
`;

let finalCloseBracket = c.lastIndexOf('}');
// Find the end of renderAccounting
let renderAccountingEnd = c.lastIndexOf('}', c.indexOf('function generateCategoryHTML'));
if (renderAccountingEnd === -1) renderAccountingEnd = c.lastIndexOf('}', c.indexOf('function getExpenseCategoryLabel'));
if (renderAccountingEnd === -1) renderAccountingEnd = c.indexOf('\n\n', c.indexOf('// Cleanup')); // approximate

// just insert before `function generateCategoryHTML`
let insertPos = c.indexOf('function getExpenseCategoryLabel');
if (insertPos === -1) insertPos = c.length;

// Actually wait, let's just use a simple regex to insert at the end of renderAccounting
c = c.replace(/(\/\/ Listen for settings change)/, bindEvents + '\n\n  $1');

fs.writeFileSync('js/pages/accounting.js', c);
console.log('Success');
