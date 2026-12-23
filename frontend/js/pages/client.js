// ============================================================
// Gestão Hotelar - Client Page (Public Landing)
// ============================================================

import { store, CURRENCY_OPTIONS, LANGUAGE_OPTIONS, formatCurrency, formatAppDate } from '../store.js';
import { getVideoObjectUrl, resolveVideoUrl } from '../video-storage.js';
import { iconSvg } from '../icons.js';

const ACCOMMODATION_LABELS = {
  hotel: 'Hotel',
  pousada: 'Pousada',
  resort: 'Resort',
  hostel: 'Hostel',
  apartamento: 'Apartamento',
  chale: 'Chalé',
  villa: 'Villa',
  reuniao: 'Sala de Reunião',
  conferencia: 'Sala de Conferência',
};

import { t } from '../i18n.js';

const DEFAULT_POOL_HOURLY_PRICE = 5000;
let heroCarouselTimer = null;


export function renderClientPage(container) {
  const roomTypes = store.getActiveRoomTypes();
  const heroImages = [
    ...roomTypes.map(room => room.image_url),
    getPoolImageSource('vip'),
    getPoolImageSource('standard'),
  ].filter((source, index, sources) => {
    const imageSource = String(source || '').trim();
    return imageSource
      && /^(?:https:\/\/|data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml);|(?:\.\/|\/)?(?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|avif|svg)(?:\?.*)?$)/i.test(imageSource)
      && sources.indexOf(source) === index;
  });
  const types = [...new Set(roomTypes.map(r => r.accommodation_type))];
  const systemName = store.getSetting('systemName', 'Gestão Hotelar');
  const lang = store.getLanguage();
  const currency = store.getCurrency();
  const isDark = store.getTheme() === 'dark';

  const logoHtml = `
    <svg class="hotel-header-logo" width="44" height="44" viewBox="0 0 48 48" fill="none" role="img" aria-label="Hotel" style="margin-right:12px;">
      <rect x="10" y="8" width="28" height="32" rx="3" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
      <path d="M14 40V16h20v24M24 40v-8h6v8" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/>
      <path d="M8 16l16-10 16 10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="17" y="19" width="5" height="5" rx="1" fill="currentColor"/>
      <rect x="26" y="19" width="5" height="5" rx="1" fill="currentColor"/>
      <rect x="17" y="28" width="5" height="5" rx="1" fill="currentColor"/>
      <rect x="26" y="28" width="5" height="5" rx="1" fill="currentColor"/>
    </svg>`;

  const newsList = store.getNews().filter(n => n.status === 'published').sort((a, b) => new Date(b.date) - new Date(a.date));
  const videosList = store.getVideos().filter(video => video.status === 'published');
  const faqsList = store.getFaqs().filter(f => f.status === 'published');

  container.innerHTML = `
    <!-- Hero Section -->
    <section class="hero">
      ${heroImages.length ? `
      <div class="hero-carousel" id="clientHeroCarousel" aria-hidden="true">
        ${heroImages.map((source, index) => `
          <div class="hero-carousel-slide${index === 0 ? ' is-active' : ''}">
            <img src="${escapeHtml(String(source).trim())}" alt="">
          </div>
        `).join('')}
      </div>
      ` : ''}
      <div class="hero-nav">
        <div class="hero-logo" style="display:flex; align-items:center;">
          ${logoHtml}
          <span>${systemName}</span>
        </div>
        <div class="hero-nav-actions">
          <a href="javascript:void(0)" onclick="document.getElementById('news').scrollIntoView({behavior:'smooth'})" class="hero-nav-link">${t('client.news')}</a>
          <a href="javascript:void(0)" onclick="document.getElementById('videos').scrollIntoView({behavior:'smooth'})" class="hero-nav-link">${t('client.videos')}</a>
          <a href="javascript:void(0)" onclick="document.getElementById('faq').scrollIntoView({behavior:'smooth'})" class="hero-nav-link">${t('client.faq')}</a>
          <a href="javascript:void(0)" onclick="document.getElementById('contato').scrollIntoView({behavior:'smooth'})" class="hero-nav-link">${t('client.contact')}</a>
          <button class="btn-admin" onclick="window.location.hash='#/login'">
            <svg style="width:14px;height:14px;vertical-align:middle;margin-right:4px;" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect><path d="M7 11V7a5 5 0 0 1 10 0v4"></path></svg>
            ${t('client.admin')}
          </button>
          <div class="client-topbar-controls">
            <select class="client-select" id="clientLangSelect">
              ${LANGUAGE_OPTIONS.map(opt => `<option value="${opt.code}" ${lang === opt.code ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
            <select class="client-select" id="clientCurrSelect">
              ${CURRENCY_OPTIONS.map(opt => `<option value="${opt.code}" ${currency === opt.code ? 'selected' : ''}>${opt.code}</option>`).join('')}
            </select>
            <div style="position: relative; display: flex; align-items: center;">
              <button id="clientNotifBtn" class="client-notif-button" aria-label="Notificações" title="Notificações recentes">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"></path><path d="M13.73 21a2 2 0 0 1-3.46 0"></path></svg>
                <span id="clientNotifBadge" class="client-notif-badge" style="display: none;">0</span>
              </button>
              
              <div id="clientNotifDropdown" class="notif-dropdown animate-scale-in" style="display: none; position: absolute; top: 100%; right: 0; width: 320px; background: var(--color-surface); border: 1px solid var(--color-border); border-radius: 18px; box-shadow: 0 16px 40px rgba(0,0,0,0.16); margin-top: 10px; z-index: 100; max-height: 420px; overflow-y: auto;">
                <div style="padding: 16px; border-bottom: 1px solid var(--color-border); display: flex; justify-content: space-between; align-items: center;">
                  <h3 style="margin: 0; font-size: 14px; font-weight: 600;">Notificações</h3>
                  <button id="clientClearNotifBtn" style="background: none; border: none; cursor: pointer; color: var(--color-text-muted); font-size: 12px;">Limpar tudo</button>
                </div>
                <div id="clientNotifList" style="padding: 8px 0; text-align: left;">
                  <!-- Notifications will be injected here -->
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div class="hero-content animate-fade-in-up">
        <h1>${t('client.heroTitle')}</h1>
        <p class="hero-subtitle">${t('client.heroSub')}</p>
        <div class="hero-badges">
          <div class="hero-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
            ${t('client.rating')}
          </div>
          <div class="hero-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
            ${t('client.premium')}
          </div>
          <div class="hero-badge">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path></svg>
            ${t('client.secure')}
          </div>
        </div>
      </div>
    </section>

    <!-- Filter Bar -->
    <div class="filter-bar" id="filterBar">
      <button class="filter-btn active" data-type="all">${t('client.all')}</button>
      ${types.map(type => `
        <button class="filter-btn" data-type="${type}">${ACCOMMODATION_LABELS[type] || type}</button>
      `).join('')}
      <button class="filter-btn" data-type="pool">${t('client.poolFilter')}</button>
    </div>

    <!-- Rooms Grid -->
    <div class="rooms-grid stagger" id="roomsGrid">
      ${roomTypes.map(room => renderRoomCard(room)).join('')}
    </div>

    <div class="pool-catalog-section" id="poolSection">
      <div class="pool-catalog-inner">
        <div class="pool-catalog-header">
          <h2>${t('client.poolSectionTitle')}</h2>
          <p>${t('client.poolSectionSub')}</p>
        </div>
        <div class="pool-catalog-grid">
          ${renderPoolCard('vip')}
          ${renderPoolCard('standard')}
        </div>
      </div>
    </div>

    <!-- News Section -->
    <section id="news" class="news-section animate-fade-in-up" style="padding: 60px 24px; background: var(--color-white); border-top: 1px solid var(--color-border-light);">
      <div style="max-width: var(--max-width); margin: 0 auto;">
        <h2 style="font-size: 32px; text-align: center; margin-bottom: 40px; color: var(--color-navy);">${t('client.newsSection')}</h2>
        <p style="color:var(--color-text-light);margin-bottom:32px;text-align:center;">${t('client.newsSub')}</p>
        <div class="news-grid">
          ${newsList.length === 0 ? `<p style="text-align:center;width:100%;">${t('client.noNews')}</p>` : newsList.map(n => `
          <div class="news-card" style="border-radius: var(--radius-lg); overflow: hidden; box-shadow: var(--shadow-sm); display: flex; flex-direction: column;">
            <div style="height: 160px; background: url('${n.image_url || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600'}') center/cover;"></div>
            <div style="padding: 20px; flex: 1; display: flex; flex-direction: column;">
              <div style="font-size: 12px; color: var(--color-text-muted); margin-bottom: 8px;">${formatDate(n.date)}</div>
              <h3 style="margin: 0 0 10px; font-size: 18px;">${n.title}</h3>
              <p style="color: var(--color-text-light); font-size: 14px; margin: 0; flex: 1;">${n.summary}</p>
              <button class="btn btn-outline btn-sm read-more-btn" data-news-id="${n.id}" style="margin-top: 16px; align-self: flex-start;">${t('client.readMore')}</button>
            </div>
          </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Videos Section -->
    <section id="videos" class="videos-section">
      <div class="videos-section-inner">
        <h2>${t('client.videos')}</h2>
        <p class="videos-section-description">${t('client.videosSub')}</p>
        <div class="videos-grid">
          ${videosList.length ? videosList.map(renderPublicVideo).join('') : `<p class="videos-empty">${t('client.noVideos')}</p>`}
        </div>
      </div>
    </section>

    <!-- FAQ Section -->
    <section id="faq" class="faq-section animate-fade-in-up" style="padding: 60px 24px; background: var(--color-cream);">
      <div style="max-width: 800px; margin: 0 auto;">
        <h2 style="font-size: 32px; text-align: center; margin-bottom: 40px; color: var(--color-navy);">${t('client.faqSection')}</h2>
        <p style="color:var(--color-text-light);margin-bottom:32px;text-align:center;">${t('client.faqSub')}</p>
        <div class="faq-container" style="display: flex; flex-direction: column; gap: 16px;">
          ${faqsList.length === 0 ? `<p style="text-align:center;">${t('client.noFaq')}</p>` : faqsList.map(f => `
          <div class="faq-card" style="background: var(--color-white); padding: 20px; border-radius: var(--radius-md); box-shadow: var(--shadow-sm);">
            <h4 style="margin: 0 0 8px; font-size: 16px; color: var(--color-navy);">${f.question}</h4>
            <p style="margin: 0; color: var(--color-text-light); font-size: 14px; white-space: pre-wrap;">${f.answer}</p>
          </div>
          `).join('')}
        </div>
      </div>
    </section>

    <!-- Footer -->
    <footer id="contato" class="client-footer">
      <div class="footer-logo" style="display:flex; align-items:center; justify-content:center; gap:8px;">
        ${logoHtml}
        <span>${systemName}</span>
      </div>
      <div class="footer-links">
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
          +245 95 530 30 00
        </span>
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
          gestaohotelgeral@hotel.com
        </span>
        <span>
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
          Av. Pansau Na Isna, Bissau, Guiné-Bissau
        </span>
      </div>
      <div class="footer-copy">
        © 2026 ${systemName} — ${t('client.footer')}
      </div>
    </footer>

    <!-- Reservation Modal -->
    <div class="modal-overlay" id="reservationModal" style="display:none;">
      <div class="modal-content" id="modalContent"></div>
    </div>
  `;

  startHeroCarousel();
  hydrateLocalVideos(container);

  // Notifications UI
  const notifBtn = document.getElementById('clientNotifBtn');
  const notifDropdown = document.getElementById('clientNotifDropdown');
  const clearNotifBtn = document.getElementById('clientClearNotifBtn');
  const notifList = document.getElementById('clientNotifList');
  const notifBadge = document.getElementById('clientNotifBadge');

  function updateClientNotificationsUI() {
    if (!notifBtn) return;
    const notifs = store.getNotifications();
    
    const unreadCount = store.getUnreadNotificationsCount();
    
    if (unreadCount > 0) {
      notifBadge.textContent = unreadCount > 9 ? '9+' : unreadCount;
      notifBadge.style.display = 'flex';
    } else {
      notifBadge.style.display = 'none';
    }

    if (notifs.length === 0) {
      notifList.innerHTML = '<div style="padding: 16px; text-align: center; color: var(--color-text-muted); font-size: 13px;">Nenhuma notificação</div>';
    } else {
      notifList.innerHTML = notifs.map(n => `
        <div style="padding: 12px 16px; border-bottom: 1px solid var(--color-border); display: flex; flex-direction: column; gap: 4px;">
          <div style="display: flex; justify-content: space-between; align-items: baseline;">
            <strong style="font-size: 13px; color: var(--color-${n.type === 'error' ? 'error' : n.type === 'success' ? 'success' : 'text'})">${n.title || n.type}</strong>
            <span style="font-size: 10px; color: var(--color-text-muted)">Agora mesmo</span>
          </div>
          <span style="font-size: 13px; color: var(--color-text-light); line-height: 1.4;">${n.message}</span>
        </div>
      `).join('');
    }
  }

  updateClientNotificationsUI();

  const handleClientStoreChange = () => updateClientNotificationsUI();
  document.addEventListener('storeUpdated', handleClientStoreChange);

  notifBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isVisible = notifDropdown.style.display === 'block';
    notifDropdown.style.display = isVisible ? 'none' : 'block';
    
    if (!isVisible) {
      store.markAllNotificationsAsRead();
      updateClientNotificationsUI();
    }
  });

  clearNotifBtn.addEventListener('click', () => {
    store.clearNotifications();
    notifDropdown.style.display = 'none';
  });

  document.addEventListener('click', (e) => {
    if (notifDropdown && !notifBtn.contains(e.target) && !notifDropdown.contains(e.target)) {
      notifDropdown.style.display = 'none';
    }
  });

  // Selectors event listeners
  document.getElementById('clientLangSelect').addEventListener('change', (e) => {
    store.setLanguage(e.target.value);
    renderClientPage(container);
  });

  document.getElementById('clientCurrSelect').addEventListener('change', (e) => {
    store.setCurrency(e.target.value);
    renderClientPage(container);
  });

  // Filters
  document.getElementById('filterBar').addEventListener('click', (e) => {
    const btn = e.target.closest('.filter-btn');
    if (!btn) return;
    document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    const type = btn.dataset.type;
    renderFilteredRooms(type);
  });

  // Reserve buttons and Read More
  document.getElementById('app').addEventListener('click', (e) => {
    const poolReserveBtn = e.target.closest('.btn-pool-reserve');
    if (poolReserveBtn) {
      openPoolReservationModal(poolReserveBtn.dataset.poolType);
    }
    const reserveBtn = e.target.closest('.btn-reserve');
    if (reserveBtn) {
      openReservationModal(reserveBtn.dataset.roomId);
    }
    const readMoreBtn = e.target.closest('.read-more-btn');
    if (readMoreBtn) {
      openNewsModal(readMoreBtn.dataset.newsId);
    }
  });

  // Close modal on overlay click
  document.getElementById('reservationModal').addEventListener('click', (e) => {
    if (e.target.id === 'reservationModal') {
      closeModal();
    }
  });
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

function startHeroCarousel() {
  if (heroCarouselTimer) {
    clearInterval(heroCarouselTimer);
    heroCarouselTimer = null;
  }

  const carousel = document.getElementById('clientHeroCarousel');
  if (!carousel) return;

  const slides = [...carousel.querySelectorAll('.hero-carousel-slide')];
  if (slides.length < 2 || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  let activeIndex = 0;
  heroCarouselTimer = setInterval(() => {
    if (!carousel.isConnected) {
      clearInterval(heroCarouselTimer);
      heroCarouselTimer = null;
      return;
    }

    slides[activeIndex].classList.remove('is-active');
    activeIndex = (activeIndex + 1) % slides.length;
    slides[activeIndex].classList.add('is-active');
  }, 5000);
}

function renderPublicVideo(video) {
  let player;
  if (video.source_type === 'upload') {
    player = `<video class="video-player" controls preload="metadata" data-video-file="${escapeHtml(video.file_id)}"></video>
      <p class="video-load-error" data-video-error="${escapeHtml(video.file_id)}" hidden></p>`;
  } else {
    try {
      const source = resolveVideoUrl(video.url);
      player = source.type === 'embed'
        ? `<iframe class="video-player" src="${escapeHtml(source.url)}" title="${escapeHtml(video.title)}" loading="lazy" referrerpolicy="strict-origin-when-cross-origin" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" allowfullscreen></iframe>`
        : `<video class="video-player" controls preload="metadata" src="${escapeHtml(source.url)}"></video>`;
    } catch (error) {
      player = `<p class="video-load-error">${escapeHtml(error.message)}</p>`;
    }
  }
  return `<article class="video-card">${player}<div class="video-card-copy"><h3>${escapeHtml(video.title)}</h3>${video.description ? `<p>${escapeHtml(video.description)}</p>` : ''}</div></article>`;
}

async function hydrateLocalVideos(container) {
  const players = container.querySelectorAll('video[data-video-file]');
  for (const player of players) {
    try {
      const source = await getVideoObjectUrl(player.dataset.videoFile);
      if (player.isConnected) player.src = source;
    } catch (error) {
      const message = player.nextElementSibling;
      if (message) {
        message.hidden = false;
        message.textContent = error.message || 'Não foi possível carregar o vídeo neste dispositivo.';
      }
    }
  }
}

function openNewsModal(newsId) {
  const news = store.getNews().find(n => n.id === newsId);
  if (!news) return;

  const modal = document.getElementById('reservationModal');
  const content = document.getElementById('modalContent');

  content.innerHTML = `
    <div style="position:relative;">
      <button class="modal-close" onclick="document.getElementById('reservationModal').style.display='none'" style="position:absolute; top:16px; right:16px; background:rgba(0,0,0,0.5); color:white; border-radius:50%; z-index:10;">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
      <img src="${news.image_url || 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600'}" class="news-modal-img" alt="${news.title}">
    </div>
    <div class="news-modal-content">
      <div class="news-modal-date">${formatDate(news.date)}</div>
      <h2 class="news-modal-title">${news.title}</h2>
      <div class="news-modal-body">${news.content}</div>
    </div>
  `;
  modal.style.display = 'flex';
}

function renderRoomCard(room) {
  return `
    <div class="room-card" data-type="${room.accommodation_type}">
      <div class="room-card-image">
        <img src="${room.image_url}" alt="${room.name}" loading="lazy"
             onerror="this.style.background='linear-gradient(135deg, var(--color-navy), var(--color-navy-light))'; this.style.height='100%'; this.alt='Imagem indisponível';">
        <span class="room-card-type-badge">${ACCOMMODATION_LABELS[room.accommodation_type] || room.accommodation_type}</span>
      </div>
      <div class="room-card-body">
        <h3>${room.name}</h3>
        <div class="room-card-meta">
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
            ${t('client.guests')}: ${room.capacity}
          </span>
          <span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
            ${room.total_rooms} ${t('client.units')}
          </span>
        </div>
        <div class="room-card-amenities">
          ${room.amenities.slice(0, 4).map(a => `<span class="amenity-tag">${a}</span>`).join('')}
          ${room.amenities.length > 4 ? `<span class="amenity-tag">+${room.amenities.length - 4}</span>` : ''}
        </div>
        <div class="room-card-footer">
          <div class="room-card-price">
            ${formatCurrency(room.price_per_night)} <small>${t('client.perNight')}</small>
          </div>
          <button class="btn btn-primary btn-reserve" data-room-id="${room.id}">
            ${t('client.reserve')}
          </button>
        </div>
      </div>
    </div>
  `;
}

function renderFilteredRooms(type) {
  const roomTypes = store.getActiveRoomTypes();
  const filtered = type === 'all' ? roomTypes : roomTypes.filter(r => r.accommodation_type === type);
  const grid = document.getElementById('roomsGrid');
  const poolSection = document.getElementById('poolSection');
  grid.innerHTML = filtered.map(room => renderRoomCard(room)).join('');
  grid.hidden = type === 'pool';
  poolSection.hidden = type !== 'all' && type !== 'pool';
  // Re-add stagger animation
  grid.classList.remove('stagger');
  void grid.offsetWidth; // force reflow
  grid.classList.add('stagger');
}

function getPoolImageSource(type) {
  const isVip = type === 'vip';
  const fallback = isVip ? 'pool-vip.jpg' : 'pool-standard.jpg';
  const legacyImage = isVip ? 'pool-vip.svg' : 'pool-standard.svg';
  const catalog = store.getSetting('poolCatalog', {}) || {};
  const images = store.getSetting('poolImages', {}) || {};
  const savedSource = String(catalog[type]?.image || images[type] || '').trim();
  const source = savedSource.replace(/^\.\//, '') === legacyImage ? fallback : savedSource || fallback;
  if (/^https:\/\//i.test(source) || /^data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml);/i.test(source)) return source;
  if (/^(?:\.\/|\/)?(?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|avif|svg)(?:\?.*)?$/i.test(source)) return source;
  return fallback;
}

function getPoolDetails(type) {
  const isVip = type === 'vip';
  const catalog = store.getSetting('poolCatalog', {}) || {};
  const saved = catalog[type] || {};
  const defaultName = t(isVip ? 'client.poolVip' : 'client.poolStandard');
  const defaultServices = [t('client.poolMassage'), t('client.poolHydration')];
  const savedPrice = saved.hourly_price;
  const hourlyPrice = savedPrice === '' || savedPrice === null || savedPrice === undefined
    ? DEFAULT_POOL_HOURLY_PRICE
    : Number(savedPrice);

  return {
    name: String(saved.name || '').trim() || defaultName,
    services: Array.isArray(saved.services)
      ? saved.services.map(service => String(service).trim()).filter(Boolean)
      : defaultServices,
    hourlyPrice: Number.isFinite(hourlyPrice) && hourlyPrice >= 0
      ? hourlyPrice
      : DEFAULT_POOL_HOURLY_PRICE,
  };
}

function renderPoolCard(type) {
  const isVip = type === 'vip';
  const { name: title, services, hourlyPrice } = getPoolDetails(type);
  const description = t(isVip ? 'client.poolVipDescription' : 'client.poolStandardDescription');
  const image = getPoolImageSource(type);

  return `
    <article class="pool-option-card" data-type="pool">
      <div class="pool-option-image">
        <img src="${escapeHtml(image)}" alt="${escapeHtml(title)}" loading="lazy">
        <span class="pool-option-badge">${escapeHtml(title)}</span>
      </div>
      <div class="pool-option-content">
        <h3>${escapeHtml(title)}</h3>
        <p class="pool-option-description">${escapeHtml(description)}</p>
        <div class="pool-services">
          <h4>${t('client.poolServicesTitle')}</h4>
          <ul>${services.map(service => `<li>${iconSvg('check', 15)} ${escapeHtml(service)}</li>`).join('')}</ul>
        </div>
        <div class="pool-option-footer">
          <div class="pool-option-price">
            <strong>${formatCurrency(hourlyPrice)}</strong>
            <small>${t('client.poolHourlyRate')}</small>
          </div>
          <button class="btn btn-primary btn-pool-reserve" data-pool-type="${type}">${t('client.reserve')}</button>
        </div>
      </div>
    </article>
  `;
}

function getLocalDateInputValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPoolTimeOut(time, durationHours) {
  const [hours, minutes] = time.split(':').map(Number);
  const totalMinutes = (hours * 60 + minutes + durationHours * 60) % (24 * 60);
  return `${String(Math.floor(totalMinutes / 60)).padStart(2, '0')}:${String(totalMinutes % 60).padStart(2, '0')}`;
}

function openPoolReservationModal(poolType) {
  if (!['vip', 'standard'].includes(poolType)) return;

  const { name: poolName, hourlyPrice } = getPoolDetails(poolType);
  const modal = document.getElementById('reservationModal');
  const content = document.getElementById('modalContent');
  const today = getLocalDateInputValue();

  content.innerHTML = `
    <div class="modal-header">
      <h2>${t('client.poolBookingTitle')} — ${poolName}</h2>
      <button class="modal-close" onclick="document.getElementById('reservationModal').style.display='none'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="poolReservationForm">
        <div class="form-group">
          <label class="form-label" for="poolGuestName">${t('client.name')} *</label>
          <input type="text" class="form-input" id="poolGuestName" required autocomplete="name" placeholder="${t('client.namePlaceholder')}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="poolGuestEmail">${t('client.email')} *</label>
            <input type="email" class="form-input" id="poolGuestEmail" required autocomplete="email">
          </div>
          <div class="form-group">
            <label class="form-label" for="poolGuestPhone">${t('client.phone')} *</label>
            <input type="tel" class="form-input" id="poolGuestPhone" required autocomplete="tel" placeholder="+245 9X XXX XX XX">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label" for="poolReservationDate">${t('client.poolDate')} *</label>
            <input type="date" class="form-input" id="poolReservationDate" min="${today}" value="${today}" required>
          </div>
          <div class="form-group">
            <label class="form-label" for="poolReservationTime">${t('client.poolTime')} *</label>
            <input type="time" class="form-input" id="poolReservationTime" value="09:00" required>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label" for="poolReservationDuration">${t('client.poolDuration')} *</label>
          <input type="number" class="form-input" id="poolReservationDuration" min="1" max="24" step="1" value="1" required>
          <p id="poolReservationTotal" style="margin:8px 0 0;color:var(--color-primary);font-weight:700;">${t('client.poolEstimatedTotal')}: ${formatCurrency(hourlyPrice)}</p>
        </div>
        <div class="form-group">
          <label class="form-label" for="poolReservationGuests">${t('client.poolGuestCount')} *</label>
          <input type="number" class="form-input" id="poolReservationGuests" min="1" value="1" required>
        </div>
        <div class="form-group">
          <label class="form-label" for="poolReservationNotes">${t('client.notes')}</label>
          <textarea class="form-textarea" id="poolReservationNotes" placeholder="${t('client.notesPlaceholder')}"></textarea>
        </div>
        <p id="poolReservationError" role="alert" style="display:none;color:var(--color-cancelled);"></p>
        <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">${t('client.confirmReservation')}</button>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  const durationInput = document.getElementById('poolReservationDuration');
  const totalPreview = document.getElementById('poolReservationTotal');
  durationInput.addEventListener('input', () => {
    const duration = Number(durationInput.value);
    if (Number.isInteger(duration) && duration >= 1 && duration <= 24) {
    totalPreview.textContent = `${t('client.poolEstimatedTotal')}: ${formatCurrency(hourlyPrice * duration)}`;
    }
  });

  document.getElementById('poolReservationForm').addEventListener('submit', async event => {
    event.preventDefault();
    const guestCount = Number(document.getElementById('poolReservationGuests').value);
    const durationHours = Number(durationInput.value);
    if (!Number.isInteger(durationHours) || durationHours < 1 || durationHours > 24) {
      durationInput.setCustomValidity(t('client.poolDurationError'));
      durationInput.reportValidity();
      return;
    }
    durationInput.setCustomValidity('');
    const timeIn = document.getElementById('poolReservationTime').value;
    const reservation = {
      guest_name: document.getElementById('poolGuestName').value.trim(),
      guest_email: document.getElementById('poolGuestEmail').value.trim(),
      guest_phone: document.getElementById('poolGuestPhone').value.trim(),
      service_type: poolType === 'vip' ? 'pool_vip_reservation' : 'pool_standard_reservation',
      pool_type: poolType,
      date: document.getElementById('poolReservationDate').value,
      time_in: timeIn,
      time_out: getPoolTimeOut(timeIn, durationHours),
      quantity: durationHours,
      guest_count: guestCount,
      duration_hours: durationHours,
      unit_price: hourlyPrice,
      total: hourlyPrice * durationHours,
      status: 'pending',
      reservation_source: 'website',
      notes: document.getElementById('poolReservationNotes').value.trim(),
    };

    let saved;
    try {
      saved = store.addPoolInvoice(reservation);
    } catch (error) {
      console.error('Não foi possível guardar a reserva da piscina:', error);
      const errorMessage = document.getElementById('poolReservationError');
      errorMessage.textContent = t('client.poolReservationError');
      errorMessage.style.display = 'block';
      return;
    }

    showPoolReservationSuccess(saved, poolName);

    const emailStatus = document.getElementById('poolReservationEmailStatus');
    emailStatus.textContent = 'A enviar os detalhes da reserva para o seu email...';
    try {
      const response = await fetch('/api/pool-reservation-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservation: saved, currency: store.getCurrency() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.sent !== true) {
        throw new Error(result.error || 'O serviço de email não confirmou o envio.');
      }
      emailStatus.textContent = `Enviámos os detalhes da reserva para ${saved.guest_email}.`;
      emailStatus.style.color = 'var(--color-confirmed)';
    } catch (error) {
      console.error('Não foi possível enviar o email da reserva da piscina:', error);
      emailStatus.textContent = `A reserva foi registada, mas o email não foi enviado. ${error.message || 'Contacte a recepção para confirmar.'}`;
      emailStatus.style.color = 'var(--color-cancelled)';
    }
  });
}

function showPoolReservationSuccess(reservation, poolName) {
  const content = document.getElementById('modalContent');
  content.innerHTML = `
    <div class="modal-body">
      <div class="success-screen animate-scale-in">
        <div class="success-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h2 style="margin-bottom:8px;">${t('client.poolSuccessTitle')}</h2>
        <p style="color:var(--color-text-light);margin-bottom:20px;">${t('client.poolSuccessSub')}</p>
        <div class="success-details">
          <div class="detail-row"><span>${t('client.name')}</span><span>${escapeHtml(reservation.guest_name)}</span></div>
          <div class="detail-row"><span>${t('client.poolFilter')}</span><span>${poolName}</span></div>
          <div class="detail-row"><span>${t('client.poolDate')}</span><span>${formatDate(reservation.date)}</span></div>
          <div class="detail-row"><span>${t('client.poolTime')}</span><span>${escapeHtml(reservation.time_in)} — ${escapeHtml(reservation.time_out)}</span></div>
          <div class="detail-row"><span>${t('client.poolDuration')}</span><span>${reservation.duration_hours}</span></div>
          <div class="detail-row"><span>${t('client.poolGuestCount')}</span><span>${reservation.guest_count}</span></div>
          <div class="detail-row"><span>${t('client.poolEstimatedTotal')}</span><span>${formatCurrency(reservation.total)}</span></div>
        </div>
        <p style="margin-top:16px;color:var(--color-text-light);">${t('client.poolPendingInvoiceMessage')}</p>
        <p id="poolReservationEmailStatus" role="status" style="margin-top:12px;color:var(--color-text-light);"></p>
        <button class="btn btn-primary btn-lg" style="width:100%;margin-top:16px;" onclick="document.getElementById('reservationModal').style.display='none'">
          ${t('client.close')}
        </button>
      </div>
    </div>
  `;
}

function openReservationModal(roomId) {
  const room = store.getRoomTypeById(roomId);
  if (!room) return;

  const modal = document.getElementById('reservationModal');
  const content = document.getElementById('modalContent');

  const today = new Date().toISOString().split('T')[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split('T')[0];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${t('client.reserveTitle')} — ${room.name}</h2>
      <button class="modal-close" onclick="document.getElementById('reservationModal').style.display='none'">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="reservationForm">
        <div class="form-group">
          <label class="form-label">${t('client.name')} *</label>
          <input type="text" class="form-input" id="resName" required placeholder="${t('client.namePlaceholder')}">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${t('client.email')} *</label>
            <input type="email" class="form-input" id="resEmail" required placeholder="seu@email.com">
          </div>
          <div class="form-group">
            <label class="form-label">${t('client.phone')} *</label>
            <input type="tel" class="form-input" id="resPhone" required autocomplete="tel" placeholder="+245 9X XXX XX XX">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${t('client.checkIn')} *</label>
            <input type="date" class="form-input" id="resCheckIn" required min="${today}" value="${today}">
          </div>
          <div class="form-group">
            <label class="form-label">${t('client.checkOut')} *</label>
            <input type="date" class="form-input" id="resCheckOut" required min="${tomorrow}" value="${tomorrow}">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${t('client.guestsLabel')} *</label>
            <select class="form-select" id="resGuests" required>
              ${Array.from({ length: room.capacity }, (_, i) => `<option value="${i + 1}">${i + 1} ${t('client.guest')}${i > 0 ? 's' : ''}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">${t('client.pricePerNight')}</label>
            <input type="text" class="form-input" disabled value="${formatCurrency(room.price_per_night)}" style="background:var(--color-cream);">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">${t('client.notes')}</label>
          <textarea class="form-textarea" id="resNotes" placeholder="${t('client.notesPlaceholder')}"></textarea>
        </div>
        <div style="background:var(--color-cream); border-radius:var(--radius-md); padding:16px; margin-bottom:16px;">
          <div style="display:flex; justify-content:space-between; font-size:14px; margin-bottom:8px;">
            <span>${t('client.nights')}:</span>
            <strong id="totalNights">1</strong>
          </div>
          <div style="display:flex; justify-content:space-between; font-size:18px; font-family:var(--font-display); font-weight:700; color:var(--color-navy);">
            <span>${t('client.total')}:</span>
            <span id="totalPrice">${formatCurrency(room.price_per_night)}</span>
          </div>
        </div>
        <button type="submit" class="btn btn-primary btn-lg" style="width:100%;">
          ${t('client.confirmReservation')}
        </button>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Calculate total dynamically
  const checkInEl = document.getElementById('resCheckIn');
  const checkOutEl = document.getElementById('resCheckOut');
  const nightsEl = document.getElementById('totalNights');
  const priceEl = document.getElementById('totalPrice');

  function updateTotal() {
    const ci = new Date(checkInEl.value);
    const co = new Date(checkOutEl.value);
    const nights = Math.max(1, Math.ceil((co - ci) / (1000 * 60 * 60 * 24)));
    nightsEl.textContent = nights;
    priceEl.textContent = formatCurrency(nights * room.price_per_night);
  }

  checkInEl.addEventListener('change', () => {
    const ciDate = new Date(checkInEl.value);
    const nextDay = new Date(ciDate);
    nextDay.setDate(nextDay.getDate() + 1);
    checkOutEl.min = nextDay.toISOString().split('T')[0];
    if (new Date(checkOutEl.value) <= ciDate) {
      checkOutEl.value = nextDay.toISOString().split('T')[0];
    }
    updateTotal();
  });
  checkOutEl.addEventListener('change', updateTotal);

  // Submit
  document.getElementById('reservationForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ci = new Date(checkInEl.value);
    const co = new Date(checkOutEl.value);
    const nights = Math.max(1, Math.ceil((co - ci) / (1000 * 60 * 60 * 24)));

    const reservation = {
      guest_name: document.getElementById('resName').value,
      guest_email: document.getElementById('resEmail').value,
      guest_phone: document.getElementById('resPhone').value,
      room_type_id: room.id,
      room_type_name: room.name,
      check_in: checkInEl.value,
      check_out: checkOutEl.value,
      num_guests: parseInt(document.getElementById('resGuests').value),
      total_nights: nights,
      total_price: nights * room.price_per_night,
      status: 'pending',
      notes: document.getElementById('resNotes').value,
    };

    const saved = store.addReservation(reservation);
    showSuccess(saved, room);

    const emailStatus = document.getElementById('reservationEmailStatus');
    emailStatus.textContent = 'A enviar os detalhes da reserva para o seu email...';
    try {
      const response = await fetch('/api/reservation-confirmation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reservation: saved, currency: store.getCurrency() }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || result.sent !== true) {
        throw new Error(result.error || 'O serviço de email não confirmou o envio.');
      }
      emailStatus.textContent = `Enviámos os detalhes da reserva para ${saved.guest_email}.`;
      emailStatus.style.color = 'var(--color-confirmed)';
    } catch (error) {
      console.error('Não foi possível enviar o email da reserva:', error);
      emailStatus.textContent = `A reserva foi registada, mas o email não foi enviado. ${error.message || 'Contacte a recepção para confirmar.'}`;
      emailStatus.style.color = 'var(--color-cancelled)';
    }
  });
}

function showSuccess(reservation, room) {
  const content = document.getElementById('modalContent');
  content.innerHTML = `
    <div class="modal-body">
      <div class="success-screen animate-scale-in">
        <div class="success-icon">
          <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h2 style="margin-bottom:8px;">${t('client.successTitle')}</h2>
        <p style="color:var(--color-text-light); margin-bottom:8px;">${t('client.successSub')}</p>
        <div class="success-details">
          <div class="detail-row">
            <span>${t('client.name')}</span>
            <span>${reservation.guest_name}</span>
          </div>
          <div class="detail-row">
            <span>Alojamento</span>
            <span>${room.name}</span>
          </div>
          <div class="detail-row">
            <span>Check-in</span>
            <span>${formatDate(reservation.check_in)}</span>
          </div>
          <div class="detail-row">
            <span>Check-out</span>
            <span>${formatDate(reservation.check_out)}</span>
          </div>
          <div class="detail-row">
            <span>Hóspedes</span>
            <span>${reservation.num_guests}</span>
          </div>
          <div class="detail-row">
            <span>Noites</span>
            <span>${reservation.total_nights}</span>
          </div>
          <div class="detail-row">
            <span>Total</span>
            <span>${formatCurrency(reservation.total_price)}</span>
          </div>
        </div>
        <p id="reservationEmailStatus" role="status" aria-live="polite" style="margin-top:16px;"></p>
        <button class="btn btn-primary btn-lg" style="width:100%;margin-top:24px;" onclick="document.getElementById('reservationModal').style.display='none'">
          Fechar
        </button>
      </div>
    </div>
  `;
}

function formatDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: 'short', year: 'numeric' });
}

function closeModal() {
  document.getElementById('reservationModal').style.display = 'none';
}

