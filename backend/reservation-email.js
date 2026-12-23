const nodemailer = require('nodemailer');

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const SMTP_PROVIDERS = {
  gmail: { host: 'smtp.gmail.com', port: 465, secure: true, authType: 'password', oauth: true },
  outlook: { host: 'smtp-mail.outlook.com', port: 587, secure: false, authType: 'oauth2', oauth: true, microsoftOAuth: true, tenant: 'consumers' },
  microsoft365: { host: 'smtp.office365.com', port: 587, secure: false, authType: 'oauth2', oauth: true, microsoftOAuth: true, tenant: 'common' },
  yahoo: { host: 'smtp.mail.yahoo.com', port: 465, secure: true, authType: 'password' },
  icloud: { host: 'smtp.mail.me.com', port: 587, secure: false, authType: 'password' },
  custom: { host: '', port: 587, secure: false, authType: 'password' },
};

const SMTP_PROVIDER_ALIASES = {
  'hotmail': 'outlook',
  'hotmail.com': 'outlook',
  'outlook.com': 'outlook',
  'live.com': 'outlook',
  'office365': 'microsoft365',
  'microsoft-365': 'microsoft365',
  'yahoo.com': 'yahoo',
  'icloud.com': 'icloud',
};

function isValidDate(value) {
  if (typeof value !== 'string' || !DATE_PATTERN.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function getSmtpConfiguration() {
  const requestedProvider = (process.env.SMTP_PROVIDER || 'custom').trim().toLowerCase();
  const providerName = SMTP_PROVIDER_ALIASES[requestedProvider] || requestedProvider;
  const provider = SMTP_PROVIDERS[providerName];
  if (!provider) return null;

  const authType = (process.env.SMTP_AUTH_TYPE || provider.authType).trim().toLowerCase();
  const port = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : provider.port;
  const secure = process.env.SMTP_SECURE
    ? process.env.SMTP_SECURE.trim().toLowerCase() === 'true'
    : provider.secure;
  const tenant = process.env.SMTP_OAUTH_TENANT || provider.tenant;

  return {
    providerName,
    provider,
    authType,
    host: process.env.SMTP_HOST || provider.host,
    port,
    secure,
    user: process.env.SMTP_USER || '',
    password: process.env.SMTP_PASS || '',
    from: process.env.SMTP_FROM || process.env.SMTP_USER || '',
    clientId: process.env.SMTP_OAUTH_CLIENT_ID || '',
    clientSecret: process.env.SMTP_OAUTH_CLIENT_SECRET || '',
    refreshToken: process.env.SMTP_OAUTH_REFRESH_TOKEN || '',
    oauthTokenUrl: process.env.SMTP_OAUTH_TOKEN_URL
      || (provider.microsoftOAuth
        ? `https://login.microsoftonline.com/${encodeURIComponent(tenant)}/oauth2/v2.0/token`
        : ''),
    oauthScope: process.env.SMTP_OAUTH_SCOPE || 'https://outlook.office.com/SMTP.Send offline_access',
  };
}

function isReservationEmailConfigured() {
  const config = getSmtpConfiguration();
  if (!config || !config.host || !config.user || !config.from
    || !Number.isInteger(config.port) || config.port < 1 || config.port > 65535) {
    return false;
  }

  if (config.authType === 'password') {
    return Boolean(config.password)
      && !['outlook', 'microsoft365'].includes(config.providerName);
  }
  if (config.authType === 'oauth2') {
    return Boolean(config.provider.oauth
      && config.clientId
      && config.clientSecret
      && config.refreshToken);
  }
  return false;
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

function validatePoolReservationEmailPayload(payload) {
  const reservation = payload && payload.reservation;
  if (!reservation || typeof reservation !== 'object' || Array.isArray(reservation)) {
    return 'Dados da reserva de piscina inválidos.';
  }
  if (typeof reservation.id !== 'string' || !/^[a-z0-9_-]{1,100}$/i.test(reservation.id)) {
    return 'A referência da reserva é inválida.';
  }
  for (const [field, maxLength] of [
    ['guest_name', 120],
    ['guest_email', 254],
    ['guest_phone', 40],
  ]) {
    if (typeof reservation[field] !== 'string'
      || reservation[field].trim().length === 0
      || reservation[field].length > maxLength) {
      return 'Faltam dados válidos da reserva.';
    }
  }
  if (!EMAIL_PATTERN.test(reservation.guest_email.trim())) return 'O email do cliente é inválido.';
  if (!isValidDate(reservation.date)
    || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation.time_in || '')
    || !/^([01]\d|2[0-3]):[0-5]\d$/.test(reservation.time_out || '')
    || !['vip', 'standard'].includes(reservation.pool_type)
    || !Number.isInteger(reservation.duration_hours) || reservation.duration_hours < 1 || reservation.duration_hours > 24
    || !Number.isInteger(reservation.guest_count) || reservation.guest_count < 1
    || !Number.isFinite(reservation.total) || reservation.total < 0
    || reservation.status !== 'pending') {
    return 'Os detalhes da reserva de piscina são inválidos.';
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
  const config = getSmtpConfiguration();
  const auth = config.authType === 'oauth2'
    ? {
      type: 'OAuth2',
      user: config.user,
      ...(config.provider.microsoftOAuth ? {} : {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        refreshToken: config.refreshToken,
      }),
    }
    : { user: config.user, pass: config.password };
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    auth,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  if (config.provider.microsoftOAuth) {
    transporter.set('oauth2_provision_cb', async (_user, _renew, callback) => {
      try {
        const response = await fetch(config.oauthTokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: config.clientId,
            client_secret: config.clientSecret,
            refresh_token: config.refreshToken,
            grant_type: 'refresh_token',
            scope: config.oauthScope,
          }),
        });
        if (!response.ok) {
          const error = new Error(`OAuth token endpoint returned ${response.status}`);
          error.code = 'EOAUTH';
          callback(error);
          return;
        }
        const token = await response.json();
        if (typeof token.access_token !== 'string' || !Number.isFinite(Number(token.expires_in))) {
          const error = new Error('OAuth token endpoint returned an invalid response');
          error.code = 'EOAUTH';
          callback(error);
          return;
        }
        callback(null, token.access_token, Date.now() + Number(token.expires_in) * 1000);
      } catch (error) {
        callback(error);
      }
    });
  }

  await transporter.sendMail({
    from: { name: hotelName, address: config.from },
    replyTo: receptionEmail || config.from,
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

async function sendPoolReservationReceivedEmail(payload) {
  const { reservation } = payload;
  const currency = payload.currency ? payload.currency.toUpperCase() : 'XOF';
  const hotelName = process.env.HOTEL_NAME || 'Gestão Hotelar';
  const receptionEmail = process.env.RECEPTION_EMAIL || '';
  const receptionPhone = process.env.RECEPTION_PHONE || '';
  const amount = new Intl.NumberFormat('pt-PT', { style: 'currency', currency }).format(reservation.total);
  const reference = escapeHtml(reservation.id.slice(0, 12).toUpperCase());
  const poolName = reservation.pool_type === 'vip' ? 'Piscina VIP' : 'Piscina Standard';
  const safe = {
    hotelName: escapeHtml(hotelName),
    guestName: escapeHtml(reservation.guest_name),
    phone: escapeHtml(reservation.guest_phone),
    poolName: escapeHtml(poolName),
    date: escapeHtml(formatDate(reservation.date)),
    receptionEmail: escapeHtml(receptionEmail),
    receptionPhone: escapeHtml(receptionPhone),
    amount: escapeHtml(amount),
  };
  const config = getSmtpConfiguration();
  const auth = config.authType === 'oauth2'
    ? {
      type: 'OAuth2',
      user: config.user,
      ...(config.provider.microsoftOAuth ? {} : {
        clientId: config.clientId,
        clientSecret: config.clientSecret,
        refreshToken: config.refreshToken,
      }),
    }
    : { user: config.user, pass: config.password };
  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    requireTLS: !config.secure,
    auth,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 20000,
  });
  if (config.provider.microsoftOAuth) {
    transporter.set('oauth2_provision_cb', async (_user, _renew, callback) => {
      try {
        const response = await fetch(config.oauthTokenUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
          body: new URLSearchParams({
            client_id: config.clientId,
            client_secret: config.clientSecret,
            refresh_token: config.refreshToken,
            grant_type: 'refresh_token',
            scope: config.oauthScope,
          }),
        });
        if (!response.ok) {
          const error = new Error(`OAuth token endpoint returned ${response.status}`);
          error.code = 'EOAUTH';
          callback(error);
          return;
        }
        const token = await response.json();
        if (typeof token.access_token !== 'string' || !Number.isFinite(Number(token.expires_in))) {
          const error = new Error('OAuth token endpoint returned an invalid response');
          error.code = 'EOAUTH';
          callback(error);
          return;
        }
        callback(null, token.access_token, Date.now() + Number(token.expires_in) * 1000);
      } catch (error) {
        callback(error);
      }
    });
  }
  const receptionContacts = [
    receptionEmail ? `Email da recepção: ${receptionEmail}` : '',
    receptionPhone ? `Telefone da recepção: ${receptionPhone}` : '',
  ].filter(Boolean);
  const contactHtml = [
    receptionEmail ? `<p>Email da recepção: ${safe.receptionEmail}</p>` : '',
    receptionPhone ? `<p>Telefone da recepção: ${safe.receptionPhone}</p>` : '',
  ].filter(Boolean).join('');

  await transporter.sendMail({
    from: { name: hotelName, address: config.from },
    replyTo: receptionEmail || config.from,
    to: reservation.guest_email.trim(),
    subject: `Recebemos o seu pedido de reserva de piscina — ${reference}`,
    text: [
      `Olá ${reservation.guest_name},`,
      '',
      `A recepção de ${hotelName} recebeu o seu pedido de reserva de piscina. O pedido está pendente de confirmação.`,
      `Referência: ${reference}`,
      `Piscina: ${poolName}`,
      `Data: ${formatDate(reservation.date)}`,
      `Horário: ${reservation.time_in} — ${reservation.time_out}`,
      `Duração: ${reservation.duration_hours} hora(s)`,
      `Hóspedes: ${reservation.guest_count}`,
      `Total estimado: ${amount}`,
      `Telefone informado: ${reservation.guest_phone}`,
      ...receptionContacts,
      '',
      'A equipa da recepção entrará em contacto para confirmar a disponibilidade.',
      'Com os melhores cumprimentos,',
      `Recepção — ${hotelName}`,
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;color:#243447;max-width:640px;margin:auto;line-height:1.6">
        <h2 style="color:#142b45">Pedido de reserva de piscina recebido</h2>
        <p>Olá ${safe.guestName},</p>
        <p>A recepção de <strong>${safe.hotelName}</strong> recebeu o seu pedido. A reserva está <strong>pendente de confirmação</strong>; a equipa entrará em contacto para confirmar a disponibilidade.</p>
        <p><strong>Referência:</strong> ${reference}</p>
        <h3>Detalhes da reserva</h3>
        <table style="border-collapse:collapse;width:100%">
          <tr><td style="padding:6px 0">Piscina</td><td style="padding:6px 0"><strong>${safe.poolName}</strong></td></tr>
          <tr><td style="padding:6px 0">Data</td><td style="padding:6px 0">${safe.date}</td></tr>
          <tr><td style="padding:6px 0">Horário</td><td style="padding:6px 0">${escapeHtml(reservation.time_in)} — ${escapeHtml(reservation.time_out)}</td></tr>
          <tr><td style="padding:6px 0">Duração</td><td style="padding:6px 0">${reservation.duration_hours} hora(s)</td></tr>
          <tr><td style="padding:6px 0">Hóspedes</td><td style="padding:6px 0">${reservation.guest_count}</td></tr>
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
  sendPoolReservationReceivedEmail,
  validateReservationEmailPayload,
  validatePoolReservationEmailPayload,
};
