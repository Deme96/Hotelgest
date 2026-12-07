const nodemailer = require('nodemailer');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function isReservationEmailConfigured() {
  return Boolean(
    process.env.SMTP_HOST
    && process.env.SMTP_USER
    && process.env.SMTP_PASS
    && (process.env.SMTP_FROM || process.env.SMTP_USER)
  );
}

function validateReservationEmailPayload(payload) {
  const reservation = payload && payload.reservation;
  if (!reservation || typeof reservation !== 'object' || Array.isArray(reservation)) {
    return 'Dados da reserva inválidos.';
  }

  const requiredTextFields = [
    ['guest_name', 120],
    ['guest_email', 254],
    ['guest_phone', 40],
    ['room_type_name', 120],
  ];
  if (typeof reservation.id !== 'string' || !/^[a-z0-9_-]{1,100}$/i.test(reservation.id)) {
    return 'A referência da reserva é inválida.';
  }
  for (const [field, maxLength] of requiredTextFields) {
    if (typeof reservation[field] !== 'string'
      || reservation[field].trim().length === 0
      || reservation[field].length > maxLength) {
      return 'Faltam dados válidos da reserva.';
    }
  }

  if (!EMAIL_PATTERN.test(reservation.guest_email.trim())) {
    return 'O email do cliente é inválido.';
  }
  if (!isValidDate(reservation.check_in) || !isValidDate(reservation.check_out)
    || reservation.check_out <= reservation.check_in) {
    return 'As datas da reserva são inválidas.';
  }
  const expectedNights = (Date.parse(`${reservation.check_out}T00:00:00Z`)
    - Date.parse(`${reservation.check_in}T00:00:00Z`)) / 86400000;
  if (!Number.isInteger(reservation.num_guests) || reservation.num_guests < 1 || reservation.num_guests > 30
    || !Number.isInteger(reservation.total_nights) || reservation.total_nights !== expectedNights
    || reservation.total_nights > 365
    || !Number.isFinite(reservation.total_price) || reservation.total_price < 0
    || reservation.status !== 'pending') {
    return 'Os detalhes da reserva são inválidos.';
  }

  if (payload.currency !== undefined && typeof payload.currency !== 'string') {
    return 'A moeda da reserva é inválida.';
  }
  const currency = typeof payload.currency === 'string' ? payload.currency.toUpperCase() : 'XOF';
  if (!/^[A-Z]{3}$/.test(currency)) return 'A moeda da reserva é inválida.';
  try {
    new Intl.NumberFormat('pt-PT', { style: 'currency', currency });
  } catch {
    return 'A moeda da reserva não é suportada.';
  }
  return null;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function formatDate(value) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

async function sendReservationReceivedEmail(payload) {
  const { reservation } = payload;
  const currency = payload.currency ? payload.currency.toUpperCase() : 'XOF';
  const hotelName = process.env.HOTEL_NAME || 'Gestão Hotelar';
  const checkInTime = process.env.RECEPTION_CHECK_IN_TIME || '14:00';
  const checkOutTime = process.env.RECEPTION_CHECK_OUT_TIME || '12:00';
  const receptionEmail = process.env.RECEPTION_EMAIL || '';
  const receptionPhone = process.env.RECEPTION_PHONE || '';
  const amount = new Intl.NumberFormat('pt-PT', {
    style: 'currency',
    currency,
  }).format(reservation.total_price);
  const reference = escapeHtml(reservation.id.slice(0, 12).toUpperCase());
  const safe = {
    hotelName: escapeHtml(hotelName),
    guestName: escapeHtml(reservation.guest_name),
    roomName: escapeHtml(reservation.room_type_name),
    phone: escapeHtml(reservation.guest_phone),
    email: escapeHtml(reservation.guest_email),
    checkIn: escapeHtml(formatDate(reservation.check_in)),
    checkOut: escapeHtml(formatDate(reservation.check_out)),
    receptionEmail: escapeHtml(receptionEmail),
    receptionPhone: escapeHtml(receptionPhone),
    amount: escapeHtml(amount),
  };
  const receptionContacts = [
    receptionEmail ? `Email da recepção: ${receptionEmail}` : '',
    receptionPhone ? `Telefone da recepção: ${receptionPhone}` : '',
  ].filter(Boolean);
  const contactHtml = [
    receptionEmail ? `<p>Email da recepção: ${safe.receptionEmail}</p>` : '',
    receptionPhone ? `<p>Telefone da recepção: ${safe.receptionPhone}</p>` : '',
  ].filter(Boolean).join('');
  const from = process.env.SMTP_FROM || process.env.SMTP_USER;
  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: process.env.SMTP_SECURE === 'true' || (port === 465 && process.env.SMTP_SECURE !== 'false'),
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });

  await transporter.sendMail({
    from: { name: hotelName, address: from },
    replyTo: receptionEmail || from,
    to: reservation.guest_email.trim(),
    subject: `Recebemos o seu pedido de reserva — ${reference}`,
    text: [
      `Olá ${reservation.guest_name},`,
      '',
      `A recepção de ${hotelName} recebeu o seu pedido de reserva. O pedido está pendente de confirmação.`,
      `Referência: ${reference}`,
      `Alojamento: ${reservation.room_type_name}`,
      `Check-in: ${formatDate(reservation.check_in)} (a partir das ${checkInTime})`,
      `Check-out: ${formatDate(reservation.check_out)} (até às ${checkOutTime})`,
      `Hóspedes: ${reservation.num_guests}`,
      `Noites: ${reservation.total_nights}`,
      `Total estimado: ${amount}`,
      `Telefone informado: ${reservation.guest_phone}`,
      ...receptionContacts,
      '',
      'A equipa da recepção entrará em contacto para confirmar a disponibilidade.',
      `Com os melhores cumprimentos,`,
      `Recepção — ${hotelName}`,
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;color:#243447;max-width:640px;margin:auto;line-height:1.6">
        <h2 style="color:#142b45">Pedido de reserva recebido</h2>
        <p>Olá ${safe.guestName},</p>
        <p>A recepção de <strong>${safe.hotelName}</strong> recebeu o seu pedido. A reserva está <strong>pendente de confirmação</strong>; a equipa entrará em contacto para confirmar a disponibilidade.</p>
        <p><strong>Referência:</strong> ${reference}</p>
        <h3>Detalhes da reserva</h3>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:6px 0">Alojamento</td><td style="padding:6px 0"><strong>${safe.roomName}</strong></td></tr>
          <tr><td style="padding:6px 0">Check-in</td><td style="padding:6px 0">${safe.checkIn}, a partir das ${escapeHtml(checkInTime)}</td></tr>
          <tr><td style="padding:6px 0">Check-out</td><td style="padding:6px 0">${safe.checkOut}, até às ${escapeHtml(checkOutTime)}</td></tr>
          <tr><td style="padding:6px 0">Hóspedes</td><td style="padding:6px 0">${reservation.num_guests}</td></tr>
          <tr><td style="padding:6px 0">Noites</td><td style="padding:6px 0">${reservation.total_nights}</td></tr>
          <tr><td style="padding:6px 0">Total estimado</td><td style="padding:6px 0"><strong>${safe.amount}</strong></td></tr>
          <tr><td style="padding:6px 0">Telefone informado</td><td style="padding:6px 0">${safe.phone}</td></tr>
        </table>
        <h3>Contacto da recepção</h3>
        ${contactHtml || '<p>Se precisar de ajuda, responda a este email.</p>'}
        <p>Com os melhores cumprimentos,<br>Recepção — ${safe.hotelName}</p>
      </div>
    `,
  });
}

module.exports = {
  isReservationEmailConfigured,
  sendReservationReceivedEmail,
  validateReservationEmailPayload,
};
