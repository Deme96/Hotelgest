import { store } from './store.js';
import { iconSvg } from './icons.js';

// Listen for system operations and show toast notifications
document.addEventListener('systemOperation', (event) => {
  const { action, details, user } = event.detail;
  
  // Determine notification type based on action
  let type = 'info';
  if (action.includes('Deletada') || action.includes('Deletado') || action.includes('Logout')) {
    type = 'warning';
  } else if (action.includes('Criada') || action.includes('Criado') || action.includes('Login')) {
    type = 'success';
  } else if (action.includes('Erro') || action.includes('Falha')) {
    type = 'error';
  }
  
  showToast({
    type,
    title: action,
    message: details || 'Operação realizada com sucesso'
  });
});

// Random simulated notification messages
const SIMULATED_ALERTS = [
  { title: 'Nova Reserva', message: 'Carlos Mendes acabou de reservar o Cómodo Standard.', type: 'info' },
  { title: 'Alerta de Estoque', message: 'O item \'Vinho Tinto\' no Bar está abaixo do estoque mínimo.', type: 'warning' },
  { title: 'Bateu Ponto', message: 'Mariana Silva (Recepção) registou entrada às 07:35.', type: 'info' },
  { title: 'Reserva de Mesa', message: 'Mesa R5 reservada para Roberto Santos às 20:30.', type: 'info' },
  { title: 'Fatura Piscina', message: 'Fatura de F CFA 50.000 paga por Miguel Costa.', type: 'success' },
  { title: 'Saída de Estoque', message: 'Consumo registrado: 2 garrafas de Whisky Premium.', type: 'warning' },
  { title: 'Check-out Concluído', message: 'Ana Pereira realizou o check-out do Cómodo Deluxe.', type: 'success' }
];

let renderCallback = null;
let simulationInterval = null;

export function initNotifications(onUpdateCallback) {
  renderCallback = onUpdateCallback;
  
  // Render initial list in dropdown
  updateDropdownUI();

  // Start real-time simulation interval (every 45 seconds)
  if (simulationInterval) clearInterval(simulationInterval);
  simulationInterval = setInterval(() => {
    triggerSimulatedNotification();
  }, 45000);
  
  // Trigger first mock notification 5 seconds after start for interactive feedback
  setTimeout(() => {
    triggerSimulatedNotification();
  }, 5000);
}

function triggerSimulatedNotification() {
  const alert = SIMULATED_ALERTS[Math.floor(Math.random() * SIMULATED_ALERTS.length)];
  const notif = store.addNotification(alert);
  
  // Show toast notification
  showToast(notif);
  
  // Trigger callback to update UI
  if (renderCallback) renderCallback();
  
  updateDropdownUI();
}

export function showToast(notification) {
  // Check if toast container exists, create if not
  let container = document.getElementById('toastContainer');
  if (!container) {
    container = document.createElement('div');
    container.id = 'toastContainer';
    container.className = 'toast-container';
    document.body.appendChild(container);
  }

  // Create toast card
  const toast = document.createElement('div');
  toast.className = `toast-card toast-${notification.type || 'info'} animate-slide-in-right`;
  
  const icon = notification.type === 'success' ? iconSvg('circleCheck', 18) : notification.type === 'warning' ? iconSvg('circleAlert', 18) : iconSvg('info', 18);

  toast.innerHTML = `
    <div class="toast-header">
      <span class="toast-icon">${icon}</span>
      <strong class="toast-title">${notification.title}</strong>
      <span class="toast-time">agora</span>
      <button class="toast-close-btn" aria-label="Fechar">${iconSvg('close', 14)}</button>
    </div>
    <div class="toast-body">
      ${notification.message}
    </div>
  `;

  // Close button
  toast.querySelector('.toast-close-btn').addEventListener('click', () => {
    toast.remove();
  });

  container.appendChild(toast);

  // Auto remove after 5 seconds
  setTimeout(() => {
    toast.classList.add('animate-fade-out');
    toast.addEventListener('animationend', () => {
      toast.remove();
    });
  }, 5000);
}

export function updateDropdownUI() {
  const badge = document.getElementById('notificationBadgeCount');
  const list = document.getElementById('notificationsList');
  
  if (!badge || !list) return;
  
  const count = store.getUnreadNotificationsCount();
  const notifs = store.getNotifications();

  // Update badge
  if (count > 0) {
    badge.textContent = count;
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }

  // Update list
  if (notifs.length === 0) {
    list.innerHTML = `<div class="notifications-empty">Nenhuma notificação encontrada.</div>`;
  } else {
    list.innerHTML = notifs.map(n => {
      const icon = n.type === 'success' ? iconSvg('circleCheck', 18) : n.type === 'warning' ? iconSvg('circleAlert', 18) : iconSvg('info', 18);
      return `
        <div class="notification-item ${n.read ? 'read' : 'unread'}">
          <div class="notification-item-header">
            <span class="notification-item-dot">${icon}</span>
            <span class="notification-item-title"><strong>${n.title}</strong></span>
            <span class="notification-item-time">${n.time || ''}</span>
          </div>
          <div class="notification-item-body">
            ${n.message}
          </div>
        </div>
      `;
    }).join('');
  }
}
