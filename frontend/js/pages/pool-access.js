import { store, formatCurrency, formatAppDate } from '../store.js';

function formatDate(dateStr) {
  if (!dateStr) return 'Nao informado';
  const date = new Date(dateStr + 'T12:00:00');
  return formatAppDate(date, { day: '2-digit', month: 'long', year: 'numeric' });
}

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export async function renderPoolAccess(container) {
  const hash = window.location.hash;
  const queryIndex = hash.indexOf('?');
  const params = new URLSearchParams(queryIndex >= 0 ? hash.slice(queryIndex + 1) : '');
  const invoiceId = params.get('id');
  const fallbackInvoice = invoiceId ? {
    id: invoiceId,
    guest_name: params.get('guest') || '',
    service_type: params.get('service') || '',
    date: params.get('date') || '',
    time_in: params.get('in') || '',
    time_out: params.get('out') || '',
    status: params.get('status') || 'pending',
    total: parseFloat(params.get('total') || '0'),
    quantity: parseInt(params.get('quantity') || '1', 10),
    guest_count: parseInt(params.get('guests') || '0', 10),
    duration_hours: parseInt(params.get('duration') || '0', 10),
    notes: params.get('notes') || '',
  } : null;
  let invoice = invoiceId ? (store.getPoolInvoiceById(invoiceId) || fallbackInvoice) : null;
  const systemName = store.getSetting('systemName', 'Gestao Hotelar');
  const systemLogo = String(store.getSetting('systemLogo', 'hotel.svg') || 'hotel.svg');
  const logoSource = systemLogo.startsWith('data:image') || /\.svg(?:\?.*)?$/i.test(systemLogo) ? systemLogo : 'hotel.svg';
  const logoHtml = `<img src="${escapeHtml(logoSource)}" alt="Logo" style="width:72px;height:72px;object-fit:contain;border-radius:12px;">`;

  if (invoiceId) {
    try {
      const response = await fetch(`/api/pool-invoices/${encodeURIComponent(invoiceId)}`);
      if (response.ok) {
        invoice = await response.json();
      }
    } catch {}
  }

  if (!invoice) {
    container.innerHTML = `
      <main style="min-height:100vh;display:grid;place-items:center;padding:24px;background:#F4F7FA;">
        <section style="width:min(520px,100%);background:#fff;border-radius:18px;padding:32px;text-align:center;box-shadow:0 16px 40px rgba(15,76,129,.12);">
          ${logoHtml}
          <h1 style="margin:16px 0 8px;color:#102A43;">Pulseira nao encontrada</h1>
          <p style="margin:0;color:#667788;">O QR Code pode estar invalido ou a fatura foi removida.</p>
        </section>
      </main>
    `;
    return;
  }

  const reservation = store.getReservations().find(r =>
    r.guest_name?.trim().toLowerCase() === invoice.guest_name?.trim().toLowerCase()
  );
  const serviceLabels = {
    daily_access: 'Acesso Diario',
    weekly_package: 'Pacote Semanal',
    towel_rental: 'Aluguel de Toalha',
    swimming_lesson: 'Aula de Natacao',
    pool_party: 'Festa na Piscina',
    pool_vip_reservation: 'Reserva Piscina VIP',
    pool_standard_reservation: 'Reserva Piscina Standard',
    locker_rental: 'Aluguel de Armario',
    other: 'Outro',
  };
  const statusLabels = { paid: 'Pago', pending: 'Pendente', cancelled: 'Cancelado' };

  const now = new Date();
  const today = [
    now.getFullYear(),
    String(now.getMonth() + 1).padStart(2, '0'),
    String(now.getDate()).padStart(2, '0'),
  ].join('-');
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  const nextDate = new Date(`${invoice.date}T12:00:00`);
  nextDate.setDate(nextDate.getDate() + 1);
  const nextDateIso = [
    nextDate.getFullYear(),
    String(nextDate.getMonth() + 1).padStart(2, '0'),
    String(nextDate.getDate()).padStart(2, '0'),
  ].join('-');
  const isOvernight = Boolean(invoice.time_in && invoice.time_out &&
    (invoice.time_out < invoice.time_in || Number(invoice.duration_hours) >= 24));
  const validDate = invoice.date === today || (isOvernight && nextDateIso === today);
  const validTime = !invoice.time_in || !invoice.time_out
    ? true
    : isOvernight
      ? invoice.date === today
        ? currentTime >= invoice.time_in
        : currentTime <= invoice.time_out
      : currentTime >= invoice.time_in && currentTime <= invoice.time_out;
  const accessQuantity = invoice.guest_count && invoice.duration_hours
    ? `${invoice.guest_count} pessoas · ${invoice.duration_hours} h`
    : invoice.quantity;
  const accessStatus = invoice.status === 'cancelled'
    ? { label: 'Acesso cancelado', color: '#C0392B', background: '#FDECEC' }
    : !validDate
      ? { label: 'Fora da data de acesso', color: '#B7791F', background: '#FFF7DF' }
      : !validTime
        ? { label: 'Fora do horario autorizado', color: '#B7791F', background: '#FFF7DF' }
        : invoice.status === 'paid'
          ? { label: 'Acesso autorizado', color: '#16833D', background: '#ECF8F0' }
          : { label: 'Pagamento pendente', color: '#B7791F', background: '#FFF7DF' };

  container.innerHTML = `
    <main style="min-height:100vh;padding:24px;background:linear-gradient(135deg,#EAF3F9,#F8FAFC);font-family:Arial,sans-serif;">
      <section style="width:min(760px,100%);margin:0 auto;">
        <header style="display:flex;align-items:center;gap:14px;margin-bottom:18px;">
          ${logoHtml}
          <div>
            <div style="font-size:13px;color:#667788;">${escapeHtml(systemName)}</div>
            <h1 style="margin:2px 0 0;font-size:26px;color:#102A43;">Informacoes da Pulseira</h1>
          </div>
        </header>

        <div style="padding:16px 18px;border-radius:12px;background:${accessStatus.background};border-left:5px solid ${accessStatus.color};margin-bottom:14px;">
          <strong style="color:${accessStatus.color};font-size:17px;">${accessStatus.label}</strong>
        </div>

        <div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;">
          <article style="background:#fff;border-radius:14px;padding:20px;box-shadow:0 8px 24px rgba(15,76,129,.08);">
            <h2 style="margin:0 0 14px;font-size:15px;color:#0F4C81;">Dados do Cliente</h2>
            <dl style="margin:0;display:grid;gap:10px;">
              <div><dt style="font-size:12px;color:#778899;">Nome</dt><dd style="margin:2px 0 0;font-weight:700;color:#102A43;">${escapeHtml(invoice.guest_name)}</dd></div>
              ${reservation?.guest_email ? `<div><dt style=\"font-size:12px;color:#778899;\">Email</dt><dd style=\"margin:2px 0 0;color:#102A43;\">${escapeHtml(reservation.guest_email)}</dd></div>` : ''}
              ${reservation?.guest_phone ? `<div><dt style=\"font-size:12px;color:#778899;\">Telefone</dt><dd style=\"margin:2px 0 0;color:#102A43;\">${escapeHtml(reservation.guest_phone)}</dd></div>` : ''}
              ${reservation?.room_type_name ? `<div><dt style=\"font-size:12px;color:#778899;\">Acomodacao</dt><dd style=\"margin:2px 0 0;color:#102A43;\">${escapeHtml(reservation.room_type_name)}</dd></div>` : ''}
            </dl>
          </article>

          <article style="background:#fff;border-radius:14px;padding:20px;box-shadow:0 8px 24px rgba(15,76,129,.08);">
            <h2 style="margin:0 0 14px;font-size:15px;color:#0F4C81;">Acesso a Piscina</h2>
            <dl style="margin:0;display:grid;gap:10px;">
              <div><dt style="font-size:12px;color:#778899;">Servico</dt><dd style="margin:2px 0 0;font-weight:700;color:#102A43;">${escapeHtml(serviceLabels[invoice.service_type] || invoice.service_type)}</dd></div>
              <div><dt style="font-size:12px;color:#778899;">Data</dt><dd style="margin:2px 0 0;color:#102A43;">${escapeHtml(formatDate(invoice.date))}</dd></div>
              <div><dt style="font-size:12px;color:#778899;">Horario</dt><dd style="margin:2px 0 0;color:#102A43;">${escapeHtml(invoice.time_in || '--')} - ${escapeHtml(invoice.time_out || 'Sem limite')}</dd></div>
              <div><dt style="font-size:12px;color:#778899;">Quantidade</dt><dd style="margin:2px 0 0;color:#102A43;">${escapeHtml(accessQuantity)}</dd></div>
              <div><dt style="font-size:12px;color:#778899;">Pagamento</dt><dd style="margin:2px 0 0;font-weight:700;color:#102A43;">${escapeHtml(statusLabels[invoice.status] || invoice.status)} · ${escapeHtml(formatCurrency(invoice.total))}</dd></div>
            </dl>
          </article>

          ${invoice.notes ? `
            <article style="grid-column:1/-1;background:#fff;border-radius:14px;padding:20px;box-shadow:0 8px 24px rgba(15,76,129,.08);">
              <h2 style="margin:0 0 8px;font-size:15px;color:#0F4C81;">Informacoes adicionais</h2>
              <p style="margin:0;color:#3D4B57;white-space:pre-wrap;">${escapeHtml(invoice.notes)}</p>
            </article>
          ` : ''}
        </div>

        <footer style="text-align:center;margin-top:18px;font-size:12px;color:#778899;">
          Codigo da pulseira: ${escapeHtml(invoice.id)}
        </footer>
      </section>
    </main>
  `;
}
