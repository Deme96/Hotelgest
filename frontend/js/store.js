// ============================================================
// Gestão Hotelar - Store (Gerenciamento de Estado com localStorage)
// ============================================================

const STORAGE_KEYS = {
  roomTypes: 'Dunia Hotel_room_types',
  reservations: 'Dunia Hotel_reservations',
  expenses: 'Dunia Hotel_expenses',
  auth: 'Dunia Hotel_auth',
  initialized: 'Dunia Hotel_initialized',
  // New modules
  
  
  stockItems: 'Dunia Hotel_stock_items',
  stockMovements: 'Dunia Hotel_stock_movements',
  poolInvoices: 'Dunia Hotel_pool_invoices',
  // HR module
  employees: 'Dunia Hotel_employees',
  departments: 'Dunia Hotel_departments',
  attendanceRecords: 'Dunia Hotel_attendance_records',
// Users & Notifications
  users: 'Dunia Hotel_users',
  notifications: 'Dunia Hotel_notifications',
  // Content
  news: 'Dunia Hotel_news',
  faqs: 'Dunia Hotel_faqs',
  systemLogs: 'Dunia Hotel_system_logs',
  // POS
  tables: 'Dunia Hotel_tables',
  tableReservations: 'Dunia Hotel_table_reservations',
  orders: 'Dunia Hotel_orders',
  menuItems: 'Dunia Hotel_menu_items',
};

// All supported currencies with labels and locale mapping
export const CURRENCY_OPTIONS = [
  { code: 'XOF', label: 'XOF - Franco CFA', locale: 'fr-FR' },
  { code: 'EUR', label: 'EUR - Euro', locale: 'de-DE' },
  { code: 'USD', label: 'USD - Dólar US', locale: 'en-US' },
  { code: 'GBP', label: 'GBP - Libra', locale: 'en-GB' },
  { code: 'BRL', label: 'BRL - Real', locale: 'pt-BR' },
  { code: 'CHF', label: 'CHF - Franco Suíço', locale: 'de-CH' },
  { code: 'JPY', label: 'JPY - Iene', locale: 'ja-JP' },
  { code: 'CNY', label: 'CNY - Yuan', locale: 'zh-CN' },
  { code: 'INR', label: 'INR - Rupia', locale: 'hi-IN' },
  { code: 'RUB', label: 'RUB - Rublo', locale: 'ru-RU' },
  { code: 'KRW', label: 'KRW - Won', locale: 'ko-KR' },
  { code: 'AED', label: 'AED - Dirham', locale: 'ar-AE' },
  { code: 'SAR', label: 'SAR - Rial', locale: 'ar-SA' },
  { code: 'ZAR', label: 'ZAR - Rand', locale: 'en-ZA' },
  { code: 'NGN', label: 'NGN - Naira', locale: 'en-NG' },
  { code: 'GHS', label: 'GHS - Cedi', locale: 'en-GH' },
  { code: 'KES', label: 'KES - Xelim KE', locale: 'en-KE' },
  { code: 'MAD', label: 'MAD - Dirham MA', locale: 'ar-MA' },
  { code: 'EGP', label: 'EGP - Libra EG', locale: 'ar-EG' },
  { code: 'AOA', label: 'AOA - Kwanza', locale: 'pt-AO' },
  { code: 'MZN', label: 'MZN - Metical', locale: 'pt-MZ' },
  { code: 'CVE', label: 'CVE - Escudo CV', locale: 'pt-CV' },
  { code: 'STN', label: 'STN - Dobra', locale: 'pt-ST' },
  { code: 'GMD', label: 'GMD - Dalasi', locale: 'en-GM' },
  { code: 'GNF', label: 'GNF - Franco GN', locale: 'fr-GN' },
  { code: 'MRU', label: 'MRU - Ouguiya', locale: 'ar-MR' },
  { code: 'CAD', label: 'CAD - Dólar CA', locale: 'en-CA' },
  { code: 'AUD', label: 'AUD - Dólar AU', locale: 'en-AU' },
  { code: 'MXN', label: 'MXN - Peso MX', locale: 'es-MX' },
  { code: 'TRY', label: 'TRY - Lira TR', locale: 'tr-TR' },
  { code: 'ARS', label: 'ARS - Peso AR', locale: 'es-AR' },
  { code: 'COP', label: 'COP - Peso CO', locale: 'es-CO' },
  { code: 'SEK', label: 'SEK - Coroa SE', locale: 'sv-SE' },
  { code: 'NOK', label: 'NOK - Coroa NO', locale: 'nb-NO' },
  { code: 'DKK', label: 'DKK - Coroa DK', locale: 'da-DK' },
  { code: 'PLN', label: 'PLN - Zloty', locale: 'pl-PL' },
  { code: 'THB', label: 'THB - Baht', locale: 'th-TH' },
  { code: 'IDR', label: 'IDR - Rupia ID', locale: 'id-ID' },
  { code: 'MYR', label: 'MYR - Ringgit', locale: 'ms-MY' },
  { code: 'SGD', label: 'SGD - Dólar SG', locale: 'en-SG' },
  { code: 'PHP', label: 'PHP - Peso PH', locale: 'en-PH' },
  { code: 'ILS', label: 'ILS - Shekel', locale: 'he-IL' },
];

// All supported language options
export const LANGUAGE_OPTIONS = [
  { code: 'pt-BR', label: '🇧🇷 Português' },
  { code: 'en-US', label: '🇺🇸 English' },
  { code: 'fr-FR', label: '🇫🇷 Français' },
  { code: 'es-ES', label: '🇪🇸 Español' },
  { code: 'ar-SA', label: '🇸🇦 العربية' },
];

export const PAYMENT_METHOD_LABELS = {
  dinheiro: 'Dinheiro',
  multibanco: 'Multibanco',
  cartao: 'Cartão',
  mbway: 'MBWay',
  orange_money: 'Orange Money',
  teletacu: 'Teletacu',
  pix: 'PIX',
  internacional: 'Pagamento Internacional',
  'transferência': 'Transferência Bancária',
  transferencia: 'Transferência Bancária',
  'cartão_crédito': 'Cartão de Crédito',
  'cartão_débito': 'Cartão de Débito',
  cheque: 'Cheque',
  voucher: 'Voucher',
  outro: 'Outro'
};

export function formatPaymentMethod(method) {
  if (!method) return '--';
  if (PAYMENT_METHOD_LABELS[method]) return PAYMENT_METHOD_LABELS[method];
  return method
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (c) => c.toUpperCase());
}


// ---- Utility ----
function generateId() {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

// ---- Seed Data ----
function getSeedRoomTypes() {
  return [
    {
      id: generateId(),
      name: 'Standard',
      description: 'Quarto confortável com tudo o que você precisa para uma estadia tranquila. Decoração moderna e acolhedora com vista para o jardim interno.',
      capacity: 2,
      price_per_night: 150,
      accommodation_type: 'hotel',
      amenities: ['Wi-Fi', 'Ar Condicionado', 'TV', 'Frigobar', 'Cofre'],
      image_url: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=600&h=400&fit=crop',
      total_rooms: 10,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Suíte Deluxe',
      description: 'Suíte espaçosa com sala de estar separada, banheira de hidromassagem e varanda privativa com vista panorâmica para o mar.',
      capacity: 3,
      price_per_night: 350,
      accommodation_type: 'resort',
      amenities: ['Wi-Fi', 'Ar Condicionado', 'TV 55"', 'Frigobar', 'Cofre', 'Banheira', 'Varanda', 'Room Service'],
      image_url: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=600&h=400&fit=crop',
      total_rooms: 5,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Chalé Romântico',
      description: 'Chalé aconchegante em meio à natureza, perfeito para casais. Lareira, deck privativo e café da manhã incluso.',
      capacity: 2,
      price_per_night: 280,
      accommodation_type: 'chale',
      amenities: ['Wi-Fi', 'Lareira', 'Deck Privativo', 'Café da Manhã', 'Banheira', 'Vista Montanha'],
      image_url: 'https://images.unsplash.com/photo-1587061949409-02df41d5e562?w=600&h=400&fit=crop',
      total_rooms: 4,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Apartamento Familiar',
      description: 'Apartamento completo com dois quartos, cozinha equipada e área de lazer. Ideal para famílias com crianças.',
      capacity: 5,
      price_per_night: 420,
      accommodation_type: 'apartamento',
      amenities: ['Wi-Fi', 'Ar Condicionado', 'TV', 'Cozinha', 'Máquina de Lavar', 'Estacionamento', 'Berço', 'Playground'],
      image_url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?w=600&h=400&fit=crop',
      total_rooms: 3,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Villa Premium',
      description: 'Villa exclusiva com piscina privativa, jardim, churrasqueira e mordomo. A experiência definitiva em luxo e privacidade.',
      capacity: 8,
      price_per_night: 1200,
      accommodation_type: 'villa',
      amenities: ['Wi-Fi', 'Piscina Privativa', 'Jardim', 'Churrasqueira', 'Mordomo', 'Spa', 'Garagem', 'Home Theater'],
      image_url: 'https://images.unsplash.com/photo-1613490493576-7fde63acd811?w=600&h=400&fit=crop',
      total_rooms: 2,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Dormitório Compartilhado',
      description: 'Cama em dormitório compartilhado moderno com armário individual e áreas comuns animadas. Perfeito para mochileiros.',
      capacity: 1,
      price_per_night: 60,
      accommodation_type: 'hostel',
      amenities: ['Wi-Fi', 'Armário Individual', 'Cozinha Compartilhada', 'Lavanderia', 'Lounge'],
      image_url: 'https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&h=400&fit=crop',
      total_rooms: 20,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Sala de Reunião Alpha',
      description: 'Sala de reunião equipada com projetor, quadro branco e mesa para 10 pessoas. Ideal para reuniões de negócios.',
      capacity: 10,
      price_per_night: 500,
      accommodation_type: 'reuniao',
      amenities: ['Wi-Fi', 'Projetor', 'Quadro Branco', 'Ar Condicionado', 'Café e Água'],
      image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop',
      total_rooms: 1,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Sala de Reunião Beta',
      description: 'Sala de reunião compacta para equipes pequenas. Equipada com TV para apresentações.',
      capacity: 6,
      price_per_night: 300,
      accommodation_type: 'reuniao',
      amenities: ['Wi-Fi', 'TV 55"', 'Ar Condicionado', 'Café e Água'],
      image_url: 'https://images.unsplash.com/photo-1573164713988-8665fc963095?w=600&h=400&fit=crop',
      total_rooms: 1,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Sala de Conferência Magna',
      description: 'Amplo espaço para conferências e workshops. Comporta até 50 pessoas com sistema de som e múltiplos projetores.',
      capacity: 50,
      price_per_night: 1500,
      accommodation_type: 'conferencia',
      amenities: ['Wi-Fi', 'Múltiplos Projetores', 'Sistema de Som', 'Ar Condicionado', 'Púlpito'],
      image_url: 'https://images.unsplash.com/photo-1505373877841-8d25f7d46678?w=600&h=400&fit=crop',
      total_rooms: 1,
      status: 'active',
    },
    {
      id: generateId(),
      name: 'Sala de Conferência Executiva',
      description: 'Espaço premium para eventos corporativos executivos, com cadeiras ergonômicas e serviço de catering disponível.',
      capacity: 30,
      price_per_night: 1200,
      accommodation_type: 'conferencia',
      amenities: ['Wi-Fi', 'Projetor 4K', 'Sistema de Som', 'Catering Opcional'],
      image_url: 'https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&h=400&fit=crop',
      total_rooms: 1,
      status: 'active',
    }
  ];
}

function getSeedReservations(roomTypes) {
  const rt = roomTypes;
  return [
    {
      id: generateId(),
      guest_name: 'Carlos Silva',
      guest_email: 'carlos.silva@email.com',
      guest_phone: '+55 11 99876-5432',
      room_type_id: rt[0].id,
      room_type_name: rt[0].name,
      check_in: '2026-06-10',
      check_out: '2026-06-14',
      num_guests: 2,
      total_nights: 4,
      total_price: 600,
      status: 'confirmed',
      notes: 'Lua de mel - preparar decoração especial.',
    },
    {
      id: generateId(),
      guest_name: 'Ana Pereira',
      guest_email: 'ana.pereira@email.com',
      guest_phone: '+55 21 98765-4321',
      room_type_id: rt[1].id,
      room_type_name: rt[1].name,
      check_in: '2026-06-05',
      check_out: '2026-06-09',
      num_guests: 2,
      total_nights: 4,
      total_price: 1400,
      status: 'checked_in',
      notes: '',
    },
    {
      id: generateId(),
      guest_name: 'Família Santos',
      guest_email: 'santos.familia@email.com',
      guest_phone: '+55 31 97654-3210',
      room_type_id: rt[3].id,
      room_type_name: rt[3].name,
      check_in: '2026-06-15',
      check_out: '2026-06-22',
      num_guests: 4,
      total_nights: 7,
      total_price: 2940,
      status: 'pending',
      notes: 'Precisam de berço extra.',
    },
    {
      id: generateId(),
      guest_name: 'Miguel Costa',
      guest_email: 'miguel.costa@email.com',
      guest_phone: '+55 41 96543-2109',
      room_type_id: rt[2].id,
      room_type_name: rt[2].name,
      check_in: '2026-05-20',
      check_out: '2026-05-23',
      num_guests: 2,
      total_nights: 3,
      total_price: 840,
      status: 'checked_out',
      notes: '',
    },
    {
      id: generateId(),
      guest_name: 'Juliana Almeida',
      guest_email: 'juliana@email.com',
      guest_phone: '+55 51 95432-1098',
      room_type_id: rt[4].id,
      room_type_name: rt[4].name,
      check_in: '2026-07-01',
      check_out: '2026-07-05',
      num_guests: 6,
      total_nights: 4,
      total_price: 4800,
      status: 'confirmed',
      notes: 'Festa de aniversário no dia 3.',
    },
    {
      id: generateId(),
      guest_name: 'Pedro Ferreira',
      guest_email: 'pedro.f@email.com',
      guest_phone: '+55 61 94321-0987',
      room_type_id: rt[5].id,
      room_type_name: rt[5].name,
      check_in: '2026-06-12',
      check_out: '2026-06-20',
      num_guests: 1,
      total_nights: 8,
      total_price: 480,
      status: 'cancelled',
      notes: 'Cancelamento por motivos pessoais.',
    },
  ];
}

function getSeedExpenses() {
  return [
    { id: generateId(), description: 'Salários equipe de Junho', category: 'salarios', amount: 12000, date: '2026-06-01', payment_method: 'transferencia', notes: 'Folha de pagamento mensal' },
    { id: generateId(), description: 'Manutenção ar condicionado', category: 'manutencao', amount: 850, date: '2026-06-05', payment_method: 'cartao', notes: 'Manutenção preventiva - 15 unidades' },
    { id: generateId(), description: 'Produtos de limpeza', category: 'limpeza', amount: 620, date: '2026-06-08', payment_method: 'cartao', notes: 'Fornecedor CleanPro' },
    { id: generateId(), description: 'Conta de energia elétrica', category: 'energia', amount: 3200, date: '2026-06-10', payment_method: 'transferencia', notes: 'Referente a maio' },
    { id: generateId(), description: 'Conta de água', category: 'agua', amount: 1100, date: '2026-06-10', payment_method: 'transferencia', notes: 'Referente a maio' },
    { id: generateId(), description: 'Campanha Google Ads', category: 'marketing', amount: 1500, date: '2026-06-15', payment_method: 'cartao', notes: 'Campanha temporada de inverno' },
    { id: generateId(), description: 'Salários equipe de Julho', category: 'salarios', amount: 12000, date: '2026-07-01', payment_method: 'transferencia', notes: 'Folha de pagamento mensal' },
    { id: generateId(), description: 'Fornecedor de alimentos', category: 'alimentacao', amount: 4500, date: '2026-07-03', payment_method: 'cheque', notes: 'Compras semanais restaurante' },
    { id: generateId(), description: 'Internet fibra óptica', category: 'internet', amount: 450, date: '2026-07-05', payment_method: 'transferencia', notes: 'Plano empresarial 500Mbps' },
  ];
}

// ---- New Seed Data ----

function getSeedTables() {
  const vipTables = [];
  for (let i = 1; i <= 12; i++) {
    vipTables.push({
      id: generateId(),
      code: `V${i}`,
      zone: 'restaurant_vip',
      label: `Mesa_${i}`,
      capacity: 6,
      status: 'available',
      position: { row: Math.ceil(i / 4), col: ((i - 1) % 4) + 1 },
    });
  }

  const standardTables = [];
  for (let i = 1; i <= 12; i++) {
    standardTables.push({
      id: generateId(),
      code: `S${i}`,
      zone: 'restaurant_standard',
      label: `Mesa_${i}`,
      capacity: 4,
      status: i === 3 ? 'occupied' : 'available',
      position: { row: Math.ceil(i / 4), col: ((i - 1) % 4) + 1 },
    });
  }

  const barVipTables = [];
  for (let i = 1; i <= 8; i++) {
    barVipTables.push({
      id: generateId(),
      code: `BV${i}`,
      zone: 'bar_vip',
      label: `Mesa_${i}`,
      capacity: 4,
      status: i === 2 ? 'occupied' : 'available',
      position: { row: Math.ceil(i / 4), col: ((i - 1) % 4) + 1 },
    });
  }

  const barStandardTables = [];
  for (let i = 1; i <= 8; i++) {
    barStandardTables.push({
      id: generateId(),
      code: `BS${i}`,
      zone: 'bar_standard',
      label: `Mesa_${i}`,
      capacity: 2,
      status: 'available',
      position: { row: Math.ceil(i / 4), col: ((i - 1) % 4) + 1 },
    });
  }

  return [...vipTables, ...standardTables, ...barVipTables, ...barStandardTables];
}

function getSeedTableReservations(tables) {
  const vipTables = tables.filter(t => t.zone === 'restaurant_vip');
  const stdTables = tables.filter(t => t.zone === 'restaurant_standard');
  const barTables = tables.filter(t => t.zone === 'bar_vip');
  return [
    {
      id: generateId(),
      table_id: vipTables[6]?.id,
      table_code: 'V7',
      zone: 'restaurant_vip',
      client_name: 'João Mendes',
      client_phone: '+55 11 91234-5678',
      date: '2026-06-09',
      time: '19:30',
      num_guests: 4,
      status: 'confirmed',
      notes: 'Aniversário — bolo surpresa',
    },
    {
      id: generateId(),
      table_id: stdTables[2]?.id,
      table_code: 'S3',
      zone: 'restaurant_standard',
      client_name: 'Maria Oliveira',
      client_phone: '+55 21 99876-1234',
      date: '2026-06-09',
      time: '20:00',
      num_guests: 2,
      status: 'active',
      notes: '',
    },
    {
      id: generateId(),
      table_id: barTables[1]?.id,
      table_code: 'BV2',
      zone: 'bar_vip',
      client_name: 'Ricardo Lopes',
      client_phone: '+55 31 98765-4321',
      date: '2026-06-09',
      time: '21:00',
      num_guests: 3,
      status: 'active',
      notes: 'Preferência por mesa junto à janela',
    },
    {
      id: generateId(),
      table_id: barTables[4]?.id,
      table_code: 'BV5',
      zone: 'bar_vip',
      client_name: 'Fernanda Souza',
      client_phone: '+55 41 97654-3210',
      date: '2026-06-10',
      time: '18:00',
      num_guests: 2,
      status: 'confirmed',
      notes: '',
    },
    {
      id: generateId(),
      table_id: vipTables[0]?.id,
      table_code: 'V1',
      zone: 'restaurant_vip',
      client_name: 'André Lima',
      client_phone: '+55 51 96543-2109',
      date: '2026-06-08',
      time: '12:30',
      num_guests: 5,
      status: 'completed',
      notes: 'Almoço de negócios',
    },
  ];
}

function getSeedStockItems() {
  return [
    // Restaurant items
    { id: generateId(), name: 'Arroz Integral (5kg)', zone: 'restaurant', category: 'alimentos', quantity: 25, unit: 'pacote', cost_price: 18.50, min_stock: 10 },
    { id: generateId(), name: 'Azeite Extra Virgem (500ml)', zone: 'restaurant', category: 'alimentos', quantity: 15, unit: 'garrafa', cost_price: 28.00, min_stock: 5 },
    { id: generateId(), name: 'Filé Mignon (kg)', zone: 'restaurant', category: 'carnes', quantity: 8, unit: 'kg', cost_price: 89.90, min_stock: 5 },
    { id: generateId(), name: 'Salmão Fresco (kg)', zone: 'restaurant', category: 'peixes', quantity: 4, unit: 'kg', cost_price: 120.00, min_stock: 3 },
    { id: generateId(), name: 'Tomate Italiano (caixa)', zone: 'restaurant', category: 'hortifruti', quantity: 12, unit: 'caixa', cost_price: 35.00, min_stock: 5 },
    { id: generateId(), name: 'Queijo Parmesão (kg)', zone: 'restaurant', category: 'laticínios', quantity: 3, unit: 'kg', cost_price: 95.00, min_stock: 2 },
    { id: generateId(), name: 'Guardanapos de Pano', zone: 'restaurant', category: 'descartáveis', quantity: 200, unit: 'unidade', cost_price: 4.50, min_stock: 50 },
    { id: generateId(), name: 'Massa Fresca Artesanal', zone: 'restaurant', category: 'alimentos', quantity: 2, unit: 'kg', cost_price: 42.00, min_stock: 5 },
    // Bar items
    { id: generateId(), name: 'Whisky Premium (750ml)', zone: 'bar', category: 'destilados', quantity: 8, unit: 'garrafa', cost_price: 180.00, min_stock: 3 },
    { id: generateId(), name: 'Gin London Dry (750ml)', zone: 'bar', category: 'destilados', quantity: 6, unit: 'garrafa', cost_price: 95.00, min_stock: 3 },
    { id: generateId(), name: 'Vinho Tinto Reserva', zone: 'bar', category: 'vinhos', quantity: 24, unit: 'garrafa', cost_price: 65.00, min_stock: 10 },
    { id: generateId(), name: 'Cerveja Artesanal IPA', zone: 'bar', category: 'cervejas', quantity: 48, unit: 'lata', cost_price: 12.00, min_stock: 20 },
    { id: generateId(), name: 'Água Tônica (350ml)', zone: 'bar', category: 'não alcoólicos', quantity: 36, unit: 'garrafa', cost_price: 5.50, min_stock: 15 },
    { id: generateId(), name: 'Limão Siciliano (kg)', zone: 'bar', category: 'frutas', quantity: 3, unit: 'kg', cost_price: 18.00, min_stock: 2 },
    { id: generateId(), name: 'Gelo em Cubos (5kg)', zone: 'bar', category: 'insumos', quantity: 10, unit: 'pacote', cost_price: 8.00, min_stock: 5 },
    { id: generateId(), name: 'Espumante Brut (750ml)', zone: 'bar', category: 'vinhos', quantity: 1, unit: 'garrafa', cost_price: 55.00, min_stock: 4 },
  ];
}

function getSeedStockMovements(stockItems) {
  const movements = [];
  const items = stockItems.slice(0, 6);
  items.forEach((item, idx) => {
    movements.push({
      id: generateId(),
      item_id: item.id,
      item_name: item.name,
      zone: item.zone,
      type: 'entry',
      quantity: 10 + idx * 2,
      date: '2026-06-01',
      notes: 'Reposição mensal',
    });
    if (idx < 3) {
      movements.push({
        id: generateId(),
        item_id: item.id,
        item_name: item.name,
        zone: item.zone,
        type: 'exit',
        quantity: 3 + idx,
        date: '2026-06-05',
        notes: 'Consumo semanal',
      });
    }
  });
  return movements;
}

function getSeedPoolInvoices() {
  return [
    {
      id: generateId(),
      guest_name: 'Carlos Silva',
      service_type: 'daily_access',
      date: '2026-06-08',
      time_in: '09:00',
      time_out: '17:00',
      quantity: 2,
      unit_price: 50.00,
      total: 100.00,
      status: 'paid',
      notes: 'Acesso para casal',
    },
    {
      id: generateId(),
      guest_name: 'Ana Pereira',
      service_type: 'weekly_package',
      date: '2026-06-05',
      time_in: '08:00',
      time_out: '',
      quantity: 1,
      unit_price: 250.00,
      total: 250.00,
      status: 'paid',
      notes: 'Pacote semanal com toalha inclusa',
    },
    {
      id: generateId(),
      guest_name: 'Família Santos',
      service_type: 'daily_access',
      date: '2026-06-09',
      time_in: '10:00',
      time_out: '',
      quantity: 4,
      unit_price: 50.00,
      total: 200.00,
      status: 'pending',
      notes: 'Família com 2 crianças',
    },
    {
      id: generateId(),
      guest_name: 'Miguel Costa',
      service_type: 'towel_rental',
      date: '2026-06-09',
      time_in: '11:00',
      time_out: '15:00',
      quantity: 3,
      unit_price: 15.00,
      total: 45.00,
      status: 'paid',
      notes: '',
    },
    {
      id: generateId(),
      guest_name: 'Juliana Almeida',
      service_type: 'swimming_lesson',
      date: '2026-06-10',
      time_in: '07:00',
      time_out: '08:00',
      quantity: 1,
      unit_price: 80.00,
      total: 80.00,
      status: 'pending',
      notes: 'Aula particular com instrutor',
    },
    {
      id: generateId(),
      guest_name: 'Pedro Ferreira',
      service_type: 'daily_access',
      date: '2026-06-07',
      time_in: '14:00',
      time_out: '18:00',
      quantity: 1,
      unit_price: 50.00,
      total: 50.00,
      status: 'cancelled',
      notes: 'Cancelado por mau tempo',
    },
  ];
}

// ---- HR Seed Data ----

function getSeedDepartments() {
  return [
    { id: 'dept_reception', name: 'Recepção' },
    { id: 'dept_housekeeping', name: 'Governança (Limpeza)' },
    { id: 'dept_fb', name: 'Alimentos & Bebidas' },
    { id: 'dept_maintenance', name: 'Manutenção' },
    { id: 'dept_admin', name: 'Administração/Financeiro' },
    { id: 'dept_leisure', name: 'Lazer (Piscina/Spa)' },
  ];
}

function getSeedEmployees() {
  return [
    { id: generateId(), name: 'Mariana Silva', email: 'mariana.silva@gestaohotelar.example', phone: '+55 11 91111-1111', role: 'Recepcionista', department_id: 'dept_reception', admission_date: '2025-01-15', status: 'active' },
    { id: generateId(), name: 'João Santos', email: 'joao.santos@gestaohotelar.example', phone: '+55 11 92222-2222', role: 'Recepcionista Noturno', department_id: 'dept_reception', admission_date: '2025-03-01', status: 'active' },
    { id: generateId(), name: 'Ana Costa', email: 'ana.costa@gestaohotelar.example', phone: '+55 11 93333-3333', role: 'Camareira', department_id: 'dept_housekeeping', admission_date: '2024-11-10', status: 'active' },
    { id: generateId(), name: 'Lúcia Ferreira', email: 'lucia.ferreira@gestaohotelar.example', phone: '+55 11 94444-4444', role: 'Chefe de Governança', department_id: 'dept_housekeeping', admission_date: '2023-08-05', status: 'active' },
    { id: generateId(), name: 'Carlos Mendes', email: 'carlos.mendes@gestaohotelar.example', phone: '+55 11 95555-5555', role: 'Garçom', department_id: 'dept_fb', admission_date: '2025-05-20', status: 'active' },
    { id: generateId(), name: 'Roberto Almeida', email: 'roberto.almeida@gestaohotelar.example', phone: '+55 11 96666-6666', role: 'Chef de Cozinha', department_id: 'dept_fb', admission_date: '2024-02-12', status: 'active' },
    { id: generateId(), name: 'Fernando Gomes', email: 'fernando.gomes@gestaohotelar.example', phone: '+55 11 97777-7777', role: 'Técnico de Manutenção', department_id: 'dept_maintenance', admission_date: '2024-06-18', status: 'active' },
    { id: generateId(), name: 'Patrícia Lima', email: 'patricia.lima@gestaohotelar.example', phone: '+55 11 98888-8888', role: 'Assistente Financeiro', department_id: 'dept_admin', admission_date: '2023-10-01', status: 'active' },
    { id: generateId(), name: 'Bruno Alves', email: 'bruno.alves@gestaohotelar.example', phone: '+55 11 99999-9999', role: 'Instrutor de Natação', department_id: 'dept_leisure', admission_date: '2025-10-05', status: 'inactive' },
  ];
}

function getSeedAttendanceRecords(employees) {
  const today = new Date().toISOString().split('T')[0];
  const records = [];
  
  // Create some attendance records for today
  employees.forEach((emp, index) => {
    if (emp.status === 'inactive') return;
    
    // Skip some employees to simulate they haven't arrived yet
    if (index % 5 === 0) return;
    
    let status = 'working';
    let timeOut = '';
    
    // Make someone on day off
    if (index === 2) {
      status = 'day_off';
    } 
    // Make someone on vacation
    else if (index === 3) {
      status = 'vacation';
    }
    // Make someone finished their shift
    else if (index === 1) {
      status = 'completed';
      timeOut = '08:00';
    }

    records.push({
      id: generateId(),
      employee_id: emp.id,
      date: today,
      time_in: status === 'day_off' || status === 'vacation' ? '' : '07:30',
      time_out: timeOut,
      status: status,
      notes: status === 'vacation' ? 'Férias anuais' : ''
    });
  });
  
  return records;
}

function getSeedUsers() {
  return [
    { id: 'usr_admin', username: 'admin', name: 'Administrador Principal', password: 'admin', permissions: ['dashboard', 'calendar', 'rooms', 'reservations', 'expenses', 'meetings', 'conferences', 'restaurant', 'stock', 'pool', 'accounting', 'hr', 'maintenance'] },
    { id: 'usr_contabilista', username: 'contabilista', name: 'Contabilista Principal', password: 'contabilista', permissions: ['dashboard', 'expenses', 'accounting'] },
    { id: 'usr_recepcionista', username: 'recepcionista', name: 'Recepcionista Turno', password: 'recepcionista', permissions: ['dashboard', 'calendar', 'rooms', 'reservations', 'restaurant', 'stock', 'pool', 'meetings', 'conferences'] }
  ];
}

function getSeedNotifications() {
  return [
    {
      id: generateId(),
      title: 'Bem-vindo ao Sistema de Gestão Hoteleira',
      message: 'O sistema de gestão hoteleira foi inicializado com sucesso.',
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'info'
    }
  ];
}

// ---- Content Seed Data ----
function getSeedNews() {
  return [
    {
      id: generateId(),
      title: 'Novo Dashboard Analítico',
      summary: 'Lançamos uma nova versão do dashboard com gráficos de ocupação, receitas e despesas em tempo real para facilitar a sua gestão.',
      content: `A partir de hoje, todos os usuários têm acesso ao novo dashboard de análise. Este dashboard traz métricas detalhadas sobre o faturamento do mês atual comparado com o mês anterior.

Você também pode visualizar quais categorias de quartos têm sido mais procuradas, otimizando suas campanhas de marketing. O painel inclui:

• Gráfico de ocupação mensal com comparação ao período anterior
• Resumo financeiro com receitas brutas, despesas e lucro líquido
• Top 5 tipos de alojamento mais reservados no mês
• Taxa de cancelamento e média de diárias por reserva
• Análise de tendências de sazonalidade para melhor preço dinâmico
• Indicadores KPI com cores de alerta automático

Além disso, o novo dashboard permite exportar relatórios em formato visível diretamente do painel, facilitando a comunicação com investidores e parceiros.

Para aproveitar ao máximo, recomendamos manter os dados de reservas e despesas sempre atualizados. O sistema calcula automaticamente todas as métricas com base nas informações registadas.

Este é mais um passo na nossa missão de tornar a gestão hoteleira mais inteligente, eficiente e orientada por dados. Agradecemos o vosso feedback contínuo — é ele que nos ajuda a melhorar!`,
      date: '2026-05-15',
      image_url: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&h=400&fit=crop',
      status: 'published'
    },
    {
      id: generateId(),
      title: 'Gestão de Salas de Conferência',
      summary: 'Agora é possível gerenciar reservas para as suas salas de reuniões e conferências de forma integrada, com tabelas exclusivas.',
      content: `Atendendo aos pedidos de nossos clientes empresariais, adicionamos a funcionalidade completa de salas de reunião.

Configure o layout das salas, a capacidade máxima e controle o faturamento extra (como coffee breaks e equipamentos). O módulo permite:

• Cadastrar salas de reunião com capacidades diferenciadas
• Reservar salas para eventos corporativos
• Controlar equipamentos audiovisuais disponíveis
• Gerar facturas automáticas para cada reserva de sala`,
      date: '2026-05-02',
      image_url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?w=600&h=400&fit=crop',
      status: 'published'
    },
    {
      id: generateId(),
      title: 'Suporte ao Tema Escuro (Dark Mode)',
      summary: 'Trabalhe durante a noite com mais conforto visual. O tema escuro já está disponível em todo o painel administrativo e na página inicial.',
      content: `Pode agora alternar facilmente entre o modo claro e o modo escuro usando o botão no topo do site ou no painel de manutenção do sistema.

O tema escuro foi cuidadosamente projetado para:

• Reduzir a fadiga visual durante turnos noturnos
• Manter toda a legibilidade de textos, tabelas e gráficos
• Adaptar automaticamente todas as seções do site público e admin

Aproveite o conforto visual melhorado!`,
      date: '2026-04-20',
      image_url: 'https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=600&h=400&fit=crop',
      status: 'published'
    }
  ];
}

function getSeedFaqs() {
  return [
    {
      id: generateId(),
      question: 'Como aceder ao painel administrativo?',
      answer: 'Clique no botão "Acessar o Sistema" localizado no topo desta página. Terá de inserir as suas credenciais de utilizador. O utilizador padrão é admin.',
      status: 'published'
    },
    {
      id: generateId(),
      question: 'Posso alterar o logótipo da minha empresa?',
      answer: 'Sim. Uma vez autenticado no sistema, navegue até à secção "Manutenção do Sistema" no menu esquerdo e aceda a "Ajustes do Sistema". Pode carregar a imagem do seu logótipo, que será imediatamente aplicada.',
      status: 'published'
    },
    {
      id: generateId(),
      question: 'Como funcionam as permissões de utilizadores?',
      answer: 'O sistema possui três níveis de acesso principais: Administrador (acesso total), Contabilista (acesso financeiro e relatórios) e Recepcionista (acesso às reservas e check-in). Cada um vê apenas as ferramentas que necessita para operar.',
      status: 'published'
    },
    {
      id: generateId(),
      question: 'Onde encontro o relatório financeiro?',
      answer: 'A secção "Contabilidade" apresenta um balanço mensal completo entre as receitas geradas (reservas) e as despesas efetuadas, com um painel visual para análise de performance.',
      status: 'published'
    }
  ];
}

function getSeedMenuItems() {
  return [
    {
      id: generateId(),
      zone: 'restaurant',
      name: 'Frango Assado',
      category: 'Prato Principal',
      description: 'Peito de frango grelhado com legumes',
      price: 8.50,
      available: true
    },
    {
      id: generateId(),
      zone: 'restaurant',
      name: 'Peixe do Dia',
      category: 'Prato Principal',
      description: 'Peixe fresco com arroz e salada',
      price: 12.00,
      available: true
    },
    {
      id: generateId(),
      zone: 'restaurant',
      name: 'Salada Mista',
      category: 'Entrada',
      description: 'Alface, tomate, cenoura e cebola',
      price: 4.50,
      available: true
    },
    {
      id: generateId(),
      zone: 'bar',
      name: 'Cerveja Média',
      category: 'Bebida',
      description: 'Cerveja artesanal 500ml',
      price: 3.00,
      available: true
    },
    {
      id: generateId(),
      zone: 'bar',
      name: 'Suco Natural',
      category: 'Bebida',
      description: 'Suco fresco de fruta natural',
      price: 2.50,
      available: true
    }
  ];
}

// ---- Store Class ----
class Store {
  constructor() {
    this._cache = null;
    this._settingsCache = null;
    this._initializeIfNeeded();
    if (this.getTheme() === 'dark') {
      document.documentElement.classList.add('dark-theme');
    }
  }

  async initBackend() {
    this._cache = {};
    this._settingsCache = JSON.parse(localStorage.getItem('Dunia Hotel_settings')) || {};

    for (const key of Object.values(STORAGE_KEYS)) {
      if (key === STORAGE_KEYS.initialized || key === STORAGE_KEYS.auth) continue;
      try {
        const value = JSON.parse(localStorage.getItem(key));
        if (value !== null) {
          this._cache[key] = value;
        }
      } catch {
        // ignore invalid localStorage entries
      }
    }

  }

  _initializeIfNeeded() {
    if (!localStorage.getItem(STORAGE_KEYS.initialized)) {
      const roomTypes = getSeedRoomTypes();
      const reservations = getSeedReservations(roomTypes);
      const expenses = getSeedExpenses();
      const tables = getSeedTables();
      const tableReservations = getSeedTableReservations(tables);
      const stockItems = getSeedStockItems();
      const stockMovements = getSeedStockMovements(stockItems);
      const poolInvoices = getSeedPoolInvoices();
      const departments = getSeedDepartments();
      const employees = getSeedEmployees();
      const attendanceRecords = getSeedAttendanceRecords(employees);

      localStorage.setItem(STORAGE_KEYS.roomTypes, JSON.stringify(roomTypes));
      localStorage.setItem(STORAGE_KEYS.reservations, JSON.stringify(reservations));
      localStorage.setItem(STORAGE_KEYS.expenses, JSON.stringify(expenses));
      localStorage.setItem(STORAGE_KEYS.tables, JSON.stringify(tables));
      localStorage.setItem(STORAGE_KEYS.tableReservations, JSON.stringify(tableReservations));
      localStorage.setItem(STORAGE_KEYS.stockItems, JSON.stringify(stockItems));
      localStorage.setItem(STORAGE_KEYS.stockMovements, JSON.stringify(stockMovements));
      localStorage.setItem(STORAGE_KEYS.poolInvoices, JSON.stringify(poolInvoices));
      localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(departments));
      localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employees));
      localStorage.setItem(STORAGE_KEYS.attendanceRecords, JSON.stringify(attendanceRecords));
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(getSeedUsers()));
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(getSeedNotifications()));
      localStorage.setItem(STORAGE_KEYS.news, JSON.stringify(getSeedNews()));
      localStorage.setItem(STORAGE_KEYS.faqs, JSON.stringify(getSeedFaqs()));
      localStorage.setItem(STORAGE_KEYS.initialized, 'true');
    }
    // Ensure new keys exist for users who already had the old data
    if (!localStorage.getItem(STORAGE_KEYS.tables)) {
      const tables = getSeedTables();
      localStorage.setItem(STORAGE_KEYS.tables, JSON.stringify(tables));
      localStorage.setItem(STORAGE_KEYS.tableReservations, JSON.stringify(getSeedTableReservations(tables)));
    }
    if (!localStorage.getItem(STORAGE_KEYS.stockItems)) {
      const stockItems = getSeedStockItems();
      localStorage.setItem(STORAGE_KEYS.stockItems, JSON.stringify(stockItems));
      localStorage.setItem(STORAGE_KEYS.stockMovements, JSON.stringify(getSeedStockMovements(stockItems)));
    }
    if (!localStorage.getItem(STORAGE_KEYS.poolInvoices)) {
      localStorage.setItem(STORAGE_KEYS.poolInvoices, JSON.stringify(getSeedPoolInvoices()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.employees)) {
      const departments = getSeedDepartments();
      const employees = getSeedEmployees();
      localStorage.setItem(STORAGE_KEYS.departments, JSON.stringify(departments));
      localStorage.setItem(STORAGE_KEYS.employees, JSON.stringify(employees));
      localStorage.setItem(STORAGE_KEYS.attendanceRecords, JSON.stringify(getSeedAttendanceRecords(employees)));
    }
    if (!localStorage.getItem(STORAGE_KEYS.users)) {
      localStorage.setItem(STORAGE_KEYS.users, JSON.stringify(getSeedUsers()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.notifications)) {
      localStorage.setItem(STORAGE_KEYS.notifications, JSON.stringify(getSeedNotifications()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.news)) {
      localStorage.setItem(STORAGE_KEYS.news, JSON.stringify(getSeedNews()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.faqs)) {
      localStorage.setItem(STORAGE_KEYS.faqs, JSON.stringify(getSeedFaqs()));
    }
    if (!localStorage.getItem(STORAGE_KEYS.orders)) {
      localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify([]));
    }

    if (!localStorage.getItem(STORAGE_KEYS.menuItems)) {
      localStorage.setItem(STORAGE_KEYS.menuItems, JSON.stringify(getSeedMenuItems()));
    }

    // Migration: convert old role-based users to permission-based users
    this._migrateUsersPermissions();
  }

  _migrateUsersPermissions() {
    const ROLE_TO_PERMISSIONS = {
      admin: ['dashboard', 'calendar', 'rooms', 'reservations', 'expenses', 'meetings', 'conferences', 'restaurant', 'stock', 'pool', 'accounting', 'hr', 'maintenance'],
      contabilista: ['dashboard', 'expenses', 'accounting'],
      recepcionista: ['dashboard', 'calendar', 'rooms', 'reservations', 'restaurant', 'stock', 'pool', 'meetings', 'conferences']
    };
    const users = this.getUsers();
    let changed = false;
    users.forEach(u => {
      if (!Array.isArray(u.permissions) && u.role) {
        u.permissions = ROLE_TO_PERMISSIONS[u.role] || [];
        changed = true;
      }
    });
    if (changed) {
      this._saveCollection(STORAGE_KEYS.users, users);
    }
  }

  // User CRUD
  getUsers() {
    return this._getCollection(STORAGE_KEYS.users);
  }

  addUser(data) {
    const users = this.getUsers();
    const newUser = { id: generateId(), ...data };
    users.push(newUser);
    this._saveCollection(STORAGE_KEYS.users, users);
    this.addSystemLog('Utilizador Criado', `Utilizador ${newUser.username} criado`);
    return newUser;
  }

  updateUser(id, data) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...data };
      this._saveCollection(STORAGE_KEYS.users, users);
      this.addSystemLog('Utilizador Atualizado', `Utilizador ${users[idx].username} foi atualizado`);
      return users[idx];
    }
    return null;
  }

  deleteUser(id) {
    const user = this.getUserById(id);
    const users = this.getUsers().filter(u => u.id !== id);
    this._saveCollection(STORAGE_KEYS.users, users);
    if (user) this.addSystemLog('Utilizador Deletado', `Utilizador ${user.username} foi removido`);
  }

  // Notification Management
  getNotifications() {
    return this._getCollection(STORAGE_KEYS.notifications);
  }

  addNotification(data) {
    const notifs = this.getNotifications();
    const newNotif = { id: generateId(), read: false, ...data };
    notifs.push(newNotif);
    this._saveCollection(STORAGE_KEYS.notifications, notifs);
    return newNotif;
  }

  markAllNotificationsAsRead() {
    const notifs = this.getNotifications().map(n => ({ ...n, read: true }));
    this._saveCollection(STORAGE_KEYS.notifications, notifs);
  }

  clearNotifications() {
    this._saveCollection(STORAGE_KEYS.notifications, []);
    document.dispatchEvent(new CustomEvent('storeUpdated'));
  }

  // System Logs
  getSystemLogs() {
    return this._getCollection(STORAGE_KEYS.systemLogs);
  }

  addSystemLog(action, details = '') {
    const logs = this.getSystemLogs();
    const currentUser = this.getCurrentUser();
    const newLog = {
      id: generateId(),
      date: new Date().toISOString(),
      user: currentUser ? currentUser.username : 'Sistema',
      action,
      details
    };
    logs.unshift(newLog);
    if (logs.length > 500) logs.pop();
    this._saveCollection(STORAGE_KEYS.systemLogs, logs);
    
    // Dispatch event to notify UI of system operation
    const event = new CustomEvent('systemOperation', {
      detail: { action, details, user: newLog.user, timestamp: newLog.date }
    });
    document.dispatchEvent(event);
    
    return newLog;
  }

  clearSystemLogs() {
    this._saveCollection(STORAGE_KEYS.systemLogs, []);
  }

  // Theme handling
  getTheme() {
    return localStorage.getItem('Dunia Hotel_theme') || 'light';
  }

  setTheme(theme) {
    localStorage.setItem('Dunia Hotel_theme', theme);
    if (theme === 'dark') {
      document.documentElement.classList.add('dark-theme');
    } else {
      document.documentElement.classList.remove('dark-theme');
    }
    this.addSystemLog('Tema Alterado', `Tema alterado para ${theme}`);
  }

  toggleTheme() {
    const current = this.getTheme();
    this.setTheme(current === 'light' ? 'dark' : 'light');
  }

  // ---- Settings ----
  getSettings() {
    if (this._settingsCache) return this._settingsCache;
    try {
      return JSON.parse(localStorage.getItem('Dunia Hotel_settings')) || {};
    } catch { return {}; }
  }

  saveSetting(key, value) {
    const settings = this.getSettings();
    settings[key] = value;
    if (this._settingsCache) this._settingsCache[key] = value;
    localStorage.setItem('Dunia Hotel_settings', JSON.stringify(settings));

    if (!['language', 'currency'].includes(key)) {
      let details = `Configuração "${key}" atualizada`;
      if (key === 'systemLogo') {
        details = 'Logótipo do sistema alterado';
      } else if (key === 'systemName') {
        details = `Nome do sistema alterado para "${value}"`;
      }
      this.addSystemLog('Configuração Atualizada', details);
    }
  }

  // --- Localization & Currency ---
  getLanguage() {
    return this.getSetting('language', 'pt-BR');
  }

  setLanguage(lang) {
    this.saveSetting('language', lang);
    this.addSystemLog('Configuração Atualizada', `Idioma alterado para ${lang}`);
    document.dispatchEvent(new CustomEvent('languageUpdated'));
  }

  getCurrency() {
    return this.getSetting('currency', 'XOF');
  }

  setCurrency(curr) {
    this.saveSetting('currency', curr);
    this.addSystemLog('Configuração Atualizada', `Moeda alterada para ${curr}`);
    document.dispatchEvent(new CustomEvent('currencyUpdated'));
  }

  // Exchange rates relative to XOF (1 XOF = X units of target)
  // These are approximate fixed rates for offline use
  getExchangeRates() {
    return {
      XOF: 1,
      BRL: 0.00878,    // 1 XOF ≈ 0.00878 BRL
      USD: 0.00162,    // 1 XOF ≈ 0.00162 USD
      EUR: 0.001524,   // 1 XOF ≈ 0.001524 EUR (fixed peg)
      GBP: 0.001286,   // 1 XOF ≈ 0.001286 GBP
      CHF: 0.001437,   // 1 XOF ≈ 0.001437 CHF
      JPY: 0.2326,     // 1 XOF ≈ 0.2326 JPY
      CNY: 0.01175,    // 1 XOF ≈ 0.01175 CNY
      INR: 0.1363,     // 1 XOF ≈ 0.1363 INR
      RUB: 0.1454,     // 1 XOF ≈ 0.1454 RUB
      KRW: 2.214,      // 1 XOF ≈ 2.214 KRW
      AED: 0.005953,   // 1 XOF ≈ 0.005953 AED
      SAR: 0.006075,   // 1 XOF ≈ 0.006075 SAR
      ZAR: 0.02952,    // 1 XOF ≈ 0.02952 ZAR
      NGN: 2.486,      // 1 XOF ≈ 2.486 NGN
      GHS: 0.02398,    // 1 XOF ≈ 0.02398 GHS
      KES: 0.2092,     // 1 XOF ≈ 0.2092 KES
      MAD: 0.01592,    // 1 XOF ≈ 0.01592 MAD
      TND: 0.005027,   // 1 XOF ≈ 0.005027 TND
      EGP: 0.07977,    // 1 XOF ≈ 0.07977 EGP
      AOA: 1.467,      // 1 XOF ≈ 1.467 AOA
      MZN: 0.1034,     // 1 XOF ≈ 0.1034 MZN
      CVE: 0.1678,     // 1 XOF ≈ 0.1678 CVE
      STN: 0.03728,    // 1 XOF ≈ 0.03728 STN
      GMD: 0.1158,     // 1 XOF ≈ 0.1158 GMD
      GNF: 13.94,      // 1 XOF ≈ 13.94 GNF
      MRU: 0.06384,    // 1 XOF ≈ 0.06384 MRU
      SLL: 34.26,      // 1 XOF ≈ 34.26 SLL
      LRD: 0.3098,     // 1 XOF ≈ 0.3098 LRD
      CAD: 0.002214,   // 1 XOF ≈ 0.002214 CAD
      AUD: 0.00247,    // 1 XOF ≈ 0.00247 AUD
      MXN: 0.02775,    // 1 XOF ≈ 0.02775 MXN
      TRY: 0.05536,    // 1 XOF ≈ 0.05536 TRY
      ARS: 1.753,      // 1 XOF ≈ 1.753 ARS
      COP: 6.667,      // 1 XOF ≈ 6.667 COP
      CLP: 1.490,      // 1 XOF ≈ 1.490 CLP
      SEK: 0.01595,    // 1 XOF ≈ 0.01595 SEK
      NOK: 0.01706,    // 1 XOF ≈ 0.01706 NOK
      DKK: 0.01136,    // 1 XOF ≈ 0.01136 DKK
      PLN: 0.006339,   // 1 XOF ≈ 0.006339 PLN
      THB: 0.05402,    // 1 XOF ≈ 0.05402 THB
      IDR: 25.67,      // 1 XOF ≈ 25.67 IDR
      MYR: 0.007068,   // 1 XOF ≈ 0.007068 MYR
      SGD: 0.002146,   // 1 XOF ≈ 0.002146 SGD
      PHP: 0.09144,    // 1 XOF ≈ 0.09144 PHP
      VND: 41.30,      // 1 XOF ≈ 41.30 VND
      BDT: 0.1937,     // 1 XOF ≈ 0.1937 BDT
      PKR: 0.4507,     // 1 XOF ≈ 0.4507 PKR
      ILS: 0.005803,   // 1 XOF ≈ 0.005803 ILS
    };
  }

  // Convert a price from base currency (XOF) to target currency
  convertPrice(amountInXOF, targetCurrency = null) {
    const curr = targetCurrency || this.getCurrency();
    if (curr === 'XOF') return amountInXOF;
    const rates = this.getExchangeRates();
    const rate = rates[curr];
    if (!rate) return amountInXOF;
    return amountInXOF * rate;
  }

  // --- Content Management (News & FAQs) ---
  getNews() {
    return this._getCollection(STORAGE_KEYS.news);
  }

  addNews(data) {
    const newsList = this.getNews();
    const newItem = { id: generateId(), ...data };
    newsList.push(newItem);
    this._saveCollection(STORAGE_KEYS.news, newsList);
    this.addSystemLog('Notícia Criada', `Notícia "${newItem.title}" adicionada`);
    return newItem;
  }

  updateNews(id, data) {
    const newsList = this.getNews();
    const idx = newsList.findIndex(n => n.id === id);
    if (idx !== -1) {
      const before = newsList[idx];
      newsList[idx] = { ...newsList[idx], ...data };
      this._saveCollection(STORAGE_KEYS.news, newsList);
      this.addSystemLog('Notícia Atualizada', `Notícia "${before.title}" atualizada`);
      return newsList[idx];
    }
    return null;
  }

  deleteNews(id) {
    const item = this.getNews().find(n => n.id === id);
    const newsList = this.getNews().filter(n => n.id !== id);
    this._saveCollection(STORAGE_KEYS.news, newsList);
    if (item) this.addSystemLog('Notícia Deletada', `Notícia "${item.title}" removida`);
  }

  getFaqs() {
    return this._getCollection(STORAGE_KEYS.faqs);
  }

  addFaq(data) {
    const faqList = this.getFaqs();
    const newItem = { id: generateId(), ...data };
    faqList.push(newItem);
    this._saveCollection(STORAGE_KEYS.faqs, faqList);
    this.addSystemLog('FAQ Criado', `FAQ "${newItem.question}" adicionada`);
    return newItem;
  }

  updateFaq(id, data) {
    const faqList = this.getFaqs();
    const idx = faqList.findIndex(f => f.id === id);
    if (idx !== -1) {
      const before = faqList[idx];
      faqList[idx] = { ...faqList[idx], ...data };
      this._saveCollection(STORAGE_KEYS.faqs, faqList);
      this.addSystemLog('FAQ Atualizado', `FAQ "${before.question}" atualizado`);
      return faqList[idx];
    }
    return null;
  }

  deleteFaq(id) {
    const faqList = this.getFaqs().filter(f => f.id !== id);
    this._saveCollection(STORAGE_KEYS.faqs, faqList);
  }

  getSetting(key, defaultValue = null) {
    const settings = this.getSettings();
    if (key === 'systemName' && settings[key] === 'Dunia Hotel') {
      return 'Gestão Hotelar';
    }
    return settings[key] !== undefined ? settings[key] : defaultValue;
  }

  getUserById(id) {
    return this.getUsers().find(u => u.id === id);
  }

  _getCollection(key) {
    if (this._cache && this._cache[key]) return this._cache[key];
    try {
      return JSON.parse(localStorage.getItem(key)) || [];
    } catch {
      return [];
    }
  }

  _saveCollection(key, data) {
    if (this._cache) this._cache[key] = data;
    localStorage.setItem(key, JSON.stringify(data));
  }

  // ---- Room Types ----
  getRoomTypes() {
    return this._getCollection(STORAGE_KEYS.roomTypes);
  }

  getActiveRoomTypes() {
    return this.getRoomTypes().filter(r => r.status === 'active');
  }

  getRoomTypeById(id) {
    return this.getRoomTypes().find(r => r.id === id);
  }

  addRoomType(data) {
    const rooms = this.getRoomTypes();
    const newRoom = { id: generateId(), ...data };
    rooms.push(newRoom);
    this._saveCollection(STORAGE_KEYS.roomTypes, rooms);
    this.addSystemLog('Tipo de Quarto Criado', `Tipo de quarto "${newRoom.name}" adicionado`);
    return newRoom;
  }

  updateRoomType(id, data) {
    const rooms = this.getRoomTypes();
    const idx = rooms.findIndex(r => r.id === id);
    if (idx !== -1) {
      const before = rooms[idx];
      rooms[idx] = { ...rooms[idx], ...data };
      this._saveCollection(STORAGE_KEYS.roomTypes, rooms);
      this.addSystemLog('Tipo de Quarto Atualizado', `Tipo de quarto "${before.name}" atualizado`);
      return rooms[idx];
    }
    return null;
  }

  deleteRoomType(id) {
    const room = this.getRoomTypeById(id);
    const rooms = this.getRoomTypes().filter(r => r.id !== id);
    this._saveCollection(STORAGE_KEYS.roomTypes, rooms);
    if (room) this.addSystemLog('Tipo de Quarto Deletado', `Tipo de quarto "${room.name}" removido`);
  }

  // ---- Reservations ----
  getReservations() {
    return this._getCollection(STORAGE_KEYS.reservations);
  }

  getReservationById(id) {
    return this.getReservations().find(r => r.id === id);
  }

  addReservation(data) {
    const reservations = this.getReservations();
    const newRes = { id: generateId(), ...data };
    reservations.push(newRes);
    this._saveCollection(STORAGE_KEYS.reservations, reservations);
    this.addSystemLog('Nova Reserva', `Reserva criada para ${data.guest_name} no quarto/alojamento: ${data.room_type_name}`);
    return newRes;
  }

  updateReservation(id, data) {
    const reservations = this.getReservations();
    const idx = reservations.findIndex(r => r.id === id);
    if (idx !== -1) {
      const before = reservations[idx];
      reservations[idx] = { ...reservations[idx], ...data };
      this._saveCollection(STORAGE_KEYS.reservations, reservations);
      this.addSystemLog('Reserva Atualizada', `Reserva de ${before.guest_name} atualizada: status ${before.status} → ${reservations[idx].status}`);
      return reservations[idx];
    }
    return null;
  }

  deleteReservation(id) {
    const reservation = this.getReservationById(id);
    const reservations = this.getReservations().filter(r => r.id !== id);
    this._saveCollection(STORAGE_KEYS.reservations, reservations);
    if (reservation) this.addSystemLog('Reserva Deletada', `Reserva de ${reservation.guest_name} foi removida`);
  }

  updateReservationStatus(id, status) {
    const updated = this.updateReservation(id, { status });
    if (updated) this.addSystemLog('Status de Reserva Alterado', `Reserva #${id.substring(0,8)} alterada para status ${status}`);
    return updated;
  }

  // ---- Expenses ----
  getExpenses() {
    return this._getCollection(STORAGE_KEYS.expenses);
  }

  getExpenseById(id) {
    return this.getExpenses().find(e => e.id === id);
  }

  addExpense(data) {
    const expenses = this.getExpenses();
    const newExp = { id: generateId(), ...data };
    expenses.push(newExp);
    this._saveCollection(STORAGE_KEYS.expenses, expenses);
    this.addSystemLog('Despesa Registrada', `Despesa ${newExp.category} de ${formatCurrency(newExp.amount)} registrada`);
    return newExp;
  }

  updateExpense(id, data) {
    const expenses = this.getExpenses();
    const idx = expenses.findIndex(e => e.id === id);
    if (idx !== -1) {
      const before = expenses[idx];
      expenses[idx] = { ...expenses[idx], ...data };
      this._saveCollection(STORAGE_KEYS.expenses, expenses);
      this.addSystemLog('Despesa Atualizada', `Despesa ${before.category} de ${formatCurrency(before.amount)} atualizada`);
      return expenses[idx];
    }
    return null;
  }

  deleteExpense(id) {
    const expense = this.getExpenseById(id);
    const expenses = this.getExpenses().filter(e => e.id !== id);
    this._saveCollection(STORAGE_KEYS.expenses, expenses);
    if (expense) this.addSystemLog('Despesa Excluída', `Despesa ${expense.category} de ${formatCurrency(expense.amount)} removida`);
  }

  // ---- Tables (Restaurant & Bar) ----
  matchesZone(zone, filter) {
    if (!filter) return true;
    if (zone === filter) return true;
    if (filter === 'restaurant' && zone?.startsWith('restaurant')) return true;
    if (filter === 'bar' && zone?.startsWith('bar')) return true;
    return false;
  }

  getTables(zone = null) {
    const tables = this._getCollection(STORAGE_KEYS.tables);
    return zone ? tables.filter(t => this.matchesZone(t.zone, zone)) : tables;
  }

  getTableById(id) {
    return this.getTables().find(t => t.id === id);
  }

  getTableByCode(code) {
    return this.getTables().find(t => t.code === code);
  }

  updateTableStatus(id, status) {
    const tables = this.getTables();
    const idx = tables.findIndex(t => t.id === id);
    if (idx !== -1) {
      tables[idx].status = status;
      this._saveCollection(STORAGE_KEYS.tables, tables);
      this.addSystemLog('Mesa Atualizada', `Mesa ${tables[idx].number} alterada para status ${status}`);
      return tables[idx];
    }
    return null;
  }

  addTable(data) {
    const tables = this.getTables();
    const newTable = { id: generateId(), ...data };
    tables.push(newTable);
    this._saveCollection(STORAGE_KEYS.tables, tables);
    this.addSystemLog('Mesa Criada', `Mesa ${newTable.number} (${newTable.zone}) adicionada`);
    return newTable;
  }

  updateTable(id, data) {
    const tables = this.getTables();
    const idx = tables.findIndex(t => t.id === id);
    if (idx !== -1) {
      const before = tables[idx];
      tables[idx] = { ...tables[idx], ...data };
      this._saveCollection(STORAGE_KEYS.tables, tables);
      this.addSystemLog('Mesa Atualizada', `Mesa ${before.number} atualizada`);
      return tables[idx];
    }
    return null;
  }

  deleteTable(id) {
    const table = this.getTableById(id);
    const tables = this.getTables().filter(t => t.id !== id);
    this._saveCollection(STORAGE_KEYS.tables, tables);
    if (table) this.addSystemLog('Mesa Deletada', `Mesa ${table.number} removida`);
  }

  // ---- Table Reservations ----
  getTableReservations(zone = null) {
    const res = this._getCollection(STORAGE_KEYS.tableReservations) || [];
    return zone ? res.filter(r => this.matchesZone(r.zone, zone)) : res;
  }

  getTableReservationById(id) {
    return this.getTableReservations().find(r => r.id === id);
  }

  addTableReservation(data) {
    const reservations = this.getTableReservations();
    const newRes = { id: generateId(), ...data };
    reservations.push(newRes);
    this._saveCollection(STORAGE_KEYS.tableReservations, reservations);
    this.addSystemLog('Reserva de Mesa Criada', `Reserva para mesa ${newRes.table_number} criada para ${newRes.guest_name}`);
    return newRes;
  }

  updateTableReservation(id, data) {
    const reservations = this.getTableReservations();
    const idx = reservations.findIndex(r => r.id === id);
    if (idx !== -1) {
      const before = reservations[idx];
      reservations[idx] = { ...reservations[idx], ...data };
      this._saveCollection(STORAGE_KEYS.tableReservations, reservations);
      this.addSystemLog('Reserva de Mesa Atualizada', `Reserva para mesa ${before.table_number} atualizada`);
      return reservations[idx];
    }
    return null;
  }

  deleteTableReservation(id) {
    const reservation = this.getTableReservationById(id);
    const reservations = this.getTableReservations().filter(r => r.id !== id);
    this._saveCollection(STORAGE_KEYS.tableReservations, reservations);
    if (reservation) this.addSystemLog('Reserva de Mesa Deletada', `Reserva para mesa ${reservation.table_number} removida`);
  }

  // ---- POS Orders ----
  getOrders(zone = null) {
    const orders = this._getCollection(STORAGE_KEYS.orders) || [];
    return zone ? orders.filter(o => this.matchesZone(o.zone, zone)) : orders;
  }

  getOrderById(id) {
    return this.getOrders().find(o => o.id === id);
  }

  addOrder(data) {
    const orders = this.getOrders();
    const newOrder = { id: generateId(), ...data };
    orders.push(newOrder);
    this._saveCollection(STORAGE_KEYS.orders, orders);
    this.addSystemLog('Novo Pedido', `Pedido para ${newOrder.guest_name} na mesa ${newOrder.table_id} - Total: ${newOrder.total}`);
    return newOrder;
  }

  updateOrder(id, data) {
    const orders = this.getOrders();
    const idx = orders.findIndex(o => o.id === id);
    if (idx !== -1) {
      orders[idx] = { ...orders[idx], ...data };
      this._saveCollection(STORAGE_KEYS.orders, orders);
      this.addSystemLog('Pedido Atualizado', `Pedido #${id.substring(0,8)} status alterado para ${data.status || orders[idx].status}`);
      return orders[idx];
    }
    return null;
  }

  deleteOrder(id) {
    const order = this.getOrderById(id);
    const orders = this.getOrders().filter(o => o.id !== id);
    this._saveCollection(STORAGE_KEYS.orders, orders);
    if (order) this.addSystemLog('Pedido Deletado', `Pedido #${id.substring(0,8)} para ${order.guest_name} foi removido`);
  }

  // ---- Menu Items ----
  getMenuItems(zone = null) {
    const items = this._getCollection(STORAGE_KEYS.menuItems) || [];
    return zone ? items.filter(i => i.zone === zone) : items;
  }

  getMenuItemById(id) {
    return this.getMenuItems().find(i => i.id === id);
  }

  addMenuItem(data) {
    const items = this.getMenuItems();
    const newItem = { id: generateId(), ...data };
    items.push(newItem);
    this._saveCollection(STORAGE_KEYS.menuItems, items);
    this.addSystemLog('Item de Menu Criado', `Item "${newItem.name}" (${newItem.category}) adicionado ao cardápio`);
    return newItem;
  }

  updateMenuItem(id, data) {
    const items = this.getMenuItems();
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) {
      const before = items[idx];
      items[idx] = { ...items[idx], ...data };
      this._saveCollection(STORAGE_KEYS.menuItems, items);
      this.addSystemLog('Item de Menu Atualizado', `Item "${before.name}" foi atualizado para "${items[idx].name}"`);
      return items[idx];
    }
    return null;
  }

  deleteMenuItem(id) {
    const item = this.getMenuItemById(id);
    const items = this.getMenuItems().filter(i => i.id !== id);
    this._saveCollection(STORAGE_KEYS.menuItems, items);
    if (item) this.addSystemLog('Item de Menu Deletado', `Item "${item.name}" foi removido do cardápio`);
  }

  // ---- Stock Items ----
  getStockItems(zone = null) {
    const items = this._getCollection(STORAGE_KEYS.stockItems);
    return zone ? items.filter(i => i.zone === zone) : items;
  }

  getStockItemById(id) {
    return this.getStockItems().find(i => i.id === id);
  }

  addStockItem(data) {
    const items = this.getStockItems();
    const newItem = { id: generateId(), ...data };
    items.push(newItem);
    this._saveCollection(STORAGE_KEYS.stockItems, items);
    this.addSystemLog('Stock Item Criado', `Item de stock "${newItem.name}" adicionado (${newItem.quantity} ${newItem.unit})`);
    return newItem;
  }

  updateStockItem(id, data) {
    const items = this.getStockItems();
    const idx = items.findIndex(i => i.id === id);
    if (idx !== -1) {
      const before = items[idx];
      items[idx] = { ...items[idx], ...data };
      this._saveCollection(STORAGE_KEYS.stockItems, items);
      this.addSystemLog('Stock Item Atualizado', `Item de stock "${before.name}" atualizado`);
      return items[idx];
    }
    return null;
  }

  deleteStockItem(id) {
    const item = this.getStockItemById(id);
    const items = this.getStockItems().filter(i => i.id !== id);
    this._saveCollection(STORAGE_KEYS.stockItems, items);
    if (item) this.addSystemLog('Stock Item Deletado', `Item de stock "${item.name}" removido`);
  }

  getLowStockItems(zone = null) {
    return this.getStockItems(zone).filter(i => i.quantity <= i.min_stock);
  }

  getStockTotalValue(zone = null) {
    return this.getStockItems(zone).reduce((sum, i) => sum + (i.quantity * i.cost_price), 0);
  }

  // ---- Stock Movements ----
  getStockMovements(zone = null) {
    const movements = this._getCollection(STORAGE_KEYS.stockMovements);
    return zone ? movements.filter(m => m.zone === zone) : movements;
  }

  addStockMovement(data) {
    const movements = this.getStockMovements();
    const newMov = { id: generateId(), ...data };
    movements.push(newMov);
    this._saveCollection(STORAGE_KEYS.stockMovements, movements);

    // Update stock quantity
    const item = this.getStockItemById(data.item_id);
    if (item) {
      const newQty = data.type === 'entry'
        ? item.quantity + data.quantity
        : Math.max(0, item.quantity - data.quantity);
      this.updateStockItem(data.item_id, { quantity: newQty });
    }

    this.addSystemLog('Movimento de Stock', `${data.type === 'entry' ? 'Entrada' : 'Saída'} de ${data.quantity} ${data.unit} para "${item ? item.name : data.item_id}"`);
    return newMov;
  }

  // ---- Pool Invoices ----
  getPoolInvoices() {
    return this._getCollection(STORAGE_KEYS.poolInvoices);
  }

  getPoolInvoiceById(id) {
    return this.getPoolInvoices().find(i => i.id === id);
  }

  addPoolInvoice(data) {
    const invoices = this.getPoolInvoices();
    const newInv = { id: generateId(), ...data };
    invoices.push(newInv);
    this._saveCollection(STORAGE_KEYS.poolInvoices, invoices);
    this.addSystemLog('Fatura de Piscina Criada', `Fatura para ${newInv.guest_name} no valor de ${formatCurrency(newInv.total)} criada`);
    return newInv;
  }

  updatePoolInvoice(id, data) {
    const invoices = this.getPoolInvoices();
    const idx = invoices.findIndex(i => i.id === id);
    if (idx !== -1) {
      const before = invoices[idx];
      invoices[idx] = { ...invoices[idx], ...data };
      this._saveCollection(STORAGE_KEYS.poolInvoices, invoices);
      this.addSystemLog('Fatura de Piscina Atualizada', `Fatura ${before.id} atualizada para estado ${invoices[idx].status}`);
      return invoices[idx];
    }
    return null;
  }

  deletePoolInvoice(id) {
    const invoice = this.getPoolInvoiceById(id);
    const invoices = this.getPoolInvoices().filter(i => i.id !== id);
    this._saveCollection(STORAGE_KEYS.poolInvoices, invoices);
    if (invoice) this.addSystemLog('Fatura de Piscina Deletada', `Fatura para ${invoice.guest_name} removida`);
  }

  getPoolRevenue(year, month) {
    return this.getPoolInvoices()
      .filter(i => {
        const d = new Date(i.date);
        return d.getFullYear() === year && d.getMonth() === month && i.status === 'paid';
      })
      .reduce((sum, i) => sum + i.total, 0);
  }

  // ---- HR: Departments ----
  getDepartments() {
    return this._getCollection(STORAGE_KEYS.departments);
  }

  // ---- HR: Employees ----
  getEmployees() {
    const employees = this._getCollection(STORAGE_KEYS.employees);
    let changed = false;
    employees.forEach(employee => {
      if (typeof employee.email === 'string' && /@Dunia Hotel\.com$/i.test(employee.email)) {
        employee.email = employee.email.replace(/@Dunia Hotel\.com$/i, '@gestaohotelar.example');
        changed = true;
      }
    });
    if (changed) this._saveCollection(STORAGE_KEYS.employees, employees);
    return employees;
  }

  getEmployeeById(id) {
    return this.getEmployees().find(e => e.id === id);
  }

  addEmployee(data) {
    const employees = this.getEmployees();
    const newEmp = { id: generateId(), ...data };
    employees.push(newEmp);
    this._saveCollection(STORAGE_KEYS.employees, employees);
    this.addSystemLog('Funcionário Adicionado', `Funcionário ${newEmp.name} (${newEmp.position}) cadastrado`);
    return newEmp;
  }

  updateEmployee(id, data) {
    const employees = this.getEmployees();
    const idx = employees.findIndex(e => e.id === id);
    if (idx !== -1) {
      const before = employees[idx];
      employees[idx] = { ...employees[idx], ...data };
      this._saveCollection(STORAGE_KEYS.employees, employees);
      this.addSystemLog('Funcionário Atualizado', `Funcionário ${before.name} atualizado`);
      return employees[idx];
    }
    return null;
  }

  deleteEmployee(id) {
    const employee = this.getEmployeeById(id);
    const employees = this.getEmployees().filter(e => e.id !== id);
    this._saveCollection(STORAGE_KEYS.employees, employees);
    if (employee) this.addSystemLog('Funcionário Removido', `Funcionário ${employee.name} removido`);
  }

  // ---- HR: Attendance Records ----
  getAttendanceRecords() {
    return this._getCollection(STORAGE_KEYS.attendanceRecords);
  }

  getAttendanceByDate(dateStr) {
    return this.getAttendanceRecords().filter(a => a.date === dateStr);
  }

  addAttendanceRecord(data) {
    const records = this.getAttendanceRecords();
    const newRecord = { id: generateId(), ...data };
    records.push(newRecord);
    this._saveCollection(STORAGE_KEYS.attendanceRecords, records);
    this.addSystemLog('Presença Registrada', `Presença de ${newRecord.employee_name} em ${newRecord.date} registrada`);
    return newRecord;
  }

  updateAttendanceRecord(id, data) {
    const records = this.getAttendanceRecords();
    const idx = records.findIndex(a => a.id === id);
    if (idx !== -1) {
      const before = records[idx];
      records[idx] = { ...records[idx], ...data };
      this._saveCollection(STORAGE_KEYS.attendanceRecords, records);
      this.addSystemLog('Presença Atualizada', `Registro de presença de ${before.employee_name} em ${before.date} atualizado`);
      return records[idx];
    }
    return null;
  }

  // ---- Auth ----
  isAuthenticated() {
    return !!localStorage.getItem('Dunia Hotel_current_user');
  }

  getCurrentUser() {
    const userStr = localStorage.getItem('Dunia Hotel_current_user');
    if (!userStr) return null;
    try {
      const sessionData = JSON.parse(userStr);
      const userId = sessionData.id || sessionData;
      // Always fetch the latest data from the users list
      const users = this.getUsers();
      const freshUser = users.find(u => u.id === userId);
      if (freshUser) return freshUser;
      // Fallback to session data if user not found in list (shouldn't happen)
      return typeof sessionData === 'object' ? sessionData : null;
    } catch {
      return null;
    }
  }

  get currentUser() {
    return this.getCurrentUser();
  }

  login(username, password) {
    const users = this.getUsers();
    const user = users.find(u => u.username === username && u.password === password);
    if (user) {
      // Store the full user object so id is always available
      localStorage.setItem('Dunia Hotel_current_user', JSON.stringify({ id: user.id }));
      this.addSystemLog('Login', `Utilizador ${username} iniciou sessão.`);
      return true;
    }
    return false;
  }

  logout() {
    const u = this.getCurrentUser();
    if (u) this.addSystemLog('Logout', `Utilizador ${u.username} encerrou sessão.`);
    localStorage.removeItem('Dunia Hotel_current_user');
  }

  // ---- Users Management ----
  getUsers() {
    return this._getCollection(STORAGE_KEYS.users);
  }

  getUserById(id) {
    return this.getUsers().find(u => u.id === id);
  }

  getUserPermissions(user) {
    if (!user) return [];
    if (user.username === 'admin') {
      return ['dashboard', 'calendar', 'rooms', 'reservations', 'expenses', 'meetings', 'conferences', 'restaurant', 'stock', 'pool', 'accounting', 'hr', 'maintenance'];
    }
    if (Array.isArray(user.permissions)) {
      return Array.from(new Set([...user.permissions]));
    }
    // Backward compatibility: derive from old role field if permissions array doesn't exist
    const ROLE_TO_PERMISSIONS = {
      admin: ['dashboard', 'calendar', 'rooms', 'reservations', 'expenses', 'meetings', 'conferences', 'restaurant', 'stock', 'pool', 'accounting', 'hr', 'maintenance'],
      contabilista: ['dashboard', 'expenses', 'accounting'],
      recepcionista: ['dashboard', 'calendar', 'rooms', 'reservations', 'restaurant', 'stock', 'pool', 'meetings', 'conferences']
    };
    if (user.role && ROLE_TO_PERMISSIONS[user.role]) {
      return ROLE_TO_PERMISSIONS[user.role];
    }
    return [];
  }

  addUser(data) {
    const users = this.getUsers();
    const newUser = { id: generateId(), ...data };
    users.push(newUser);
    this._saveCollection(STORAGE_KEYS.users, users);
    this.addSystemLog('Utilizador Criado', `Utilizador ${newUser.username} criado`);
    return newUser;
  }

  updateUser(id, data) {
    const users = this.getUsers();
    const idx = users.findIndex(u => u.id === id);
    if (idx !== -1) {
      const before = users[idx];
      users[idx] = { ...users[idx], ...data };
      this._saveCollection(STORAGE_KEYS.users, users);
      this.addSystemLog('Utilizador Atualizado', `Utilizador ${before.username} atualizado`);
      return users[idx];
    }
    return null;
  }

  deleteUser(id) {
    const user = this.getUserById(id);
    const users = this.getUsers().filter(u => u.id !== id);
    this._saveCollection(STORAGE_KEYS.users, users);
    if (user) this.addSystemLog('Remover Utilizador', `Utilizador removido: ${user.username}`);
  }

  // ---- Notifications ----
  getNotifications() {
    const notifications = this._getCollection(STORAGE_KEYS.notifications);
    let changed = false;
    notifications.forEach(notification => {
      if (notification.title === 'Bem-vindo ao Dunia Hotel') {
        notification.title = 'Bem-vindo ao Sistema de Gestão Hoteleira';
        changed = true;
      }
    });
    if (changed) this._saveCollection(STORAGE_KEYS.notifications, notifications);
    return notifications;
  }

  addNotification(data) {
    const notifications = this.getNotifications();
    const newNotif = {
      id: generateId(),
      date: new Date().toISOString().split('T')[0],
      time: new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }),
      read: false,
      type: 'info',
      ...data
    };
    notifications.unshift(newNotif); // Add to beginning
    // Keep max 50 notifications
    if (notifications.length > 50) notifications.pop();
    this._saveCollection(STORAGE_KEYS.notifications, notifications);
    return newNotif;
  }

  markAllNotificationsAsRead() {
    const notifications = this.getNotifications().map(n => ({ ...n, read: true }));
    this._saveCollection(STORAGE_KEYS.notifications, notifications);
  }

  getUnreadNotificationsCount() {
    return this.getNotifications().filter(n => !n.read).length;
  }

  // ---- Dashboard Calculations ----
  getMonthlyRevenue(year, month) {
    return this.getReservations()
      .filter(r => {
        const ci = new Date(r.check_in);
        return ci.getFullYear() === year && ci.getMonth() === month && r.status !== 'cancelled';
      })
      .reduce((sum, r) => sum + r.total_price, 0);
  }

  getMonthlyExpenses(year, month) {
    return this.getExpenses()
      .filter(e => {
        const d = new Date(e.date);
        return d.getFullYear() === year && d.getMonth() === month;
      })
      .reduce((sum, e) => sum + e.amount, 0);
  }

  getOccupancyRate(year, month) {
    const totalRooms = this.getRoomTypes().reduce((sum, r) => sum + r.total_rooms, 0);
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const totalRoomNights = totalRooms * daysInMonth;
    if (totalRoomNights === 0) return 0;

    const bookedNights = this.getReservations()
      .filter(r => r.status !== 'cancelled')
      .reduce((sum, r) => {
        const ci = new Date(r.check_in);
        const co = new Date(r.check_out);
        const monthStart = new Date(year, month, 1);
        const monthEnd = new Date(year, month + 1, 0);
        const start = ci > monthStart ? ci : monthStart;
        const end = co < monthEnd ? co : monthEnd;
        const nights = Math.max(0, Math.ceil((end - start) / (1000 * 60 * 60 * 24)));
        return sum + nights;
      }, 0);

    return Math.min(100, Math.round((bookedNights / totalRoomNights) * 100));
  }

  getRecentReservations(limit = 5) {
    return this.getReservations()
      .sort((a, b) => new Date(b.check_in) - new Date(a.check_in))
      .slice(0, limit);
  }

  getFinancialSummary() {
    const reservations = this.getReservations().filter(r => r.status !== 'cancelled');
    const expenses = this.getExpenses();

    const months = new Map();

    reservations.forEach(r => {
      const d = new Date(r.check_in);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!months.has(key)) months.set(key, { revenue: 0, expenses: 0, reservations: 0 });
      const row = months.get(key);
      row.revenue += r.total_price;
      row.reservations += 1;
    });

    expenses.forEach(e => {
      const d = new Date(e.date);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      if (!months.has(key)) months.set(key, { revenue: 0, expenses: 0, reservations: 0 });
      months.get(key).expenses += e.amount;
    });

    const sorted = [...months.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    let accBalance = 0;
    return sorted.map(([key, val]) => {
      const result = val.revenue - val.expenses;
      accBalance += result;
      const [y, m] = key.split('-');
      const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
      return {
        month: `${monthNames[parseInt(m) - 1]}/${y}`,
        revenue: val.revenue,
        expenses: val.expenses,
        reservations: val.reservations,
        result,
        accBalance,
      };
    });
  }

  getReservationsForDate(dateStr) {
    return this.getReservations().filter(r => {
      return dateStr >= r.check_in && dateStr <= r.check_out;
    });
  }

  // ---- Reset ----
  resetData() {
    Object.values(STORAGE_KEYS).forEach(key => {
      if (key !== STORAGE_KEYS.auth) localStorage.removeItem(key);
    });
    this._initializeIfNeeded();
  }
}

// Export singleton
export const store = new Store();

export function formatCurrency(value) {
  const currency = store.getCurrency();
  const converted = store.convertPrice(value, currency);
  const currInfo = CURRENCY_OPTIONS.find(c => c.code === currency);
  const locale = currInfo ? currInfo.locale : 'pt-BR';
  try {
    return new Intl.NumberFormat(locale, { style: 'currency', currency: currency }).format(converted);
  } catch {
    return `${currency} ${converted.toFixed(2)}`;
  }
}

export default store;

