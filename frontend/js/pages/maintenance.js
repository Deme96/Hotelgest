// ============================================================
// Gestão Hotelar - Manutenção do Sistema (Submenus: Privilégios + Ajustes)
// ============================================================

import { store, CURRENCY_OPTIONS, LANGUAGE_OPTIONS, formatAppDate, formatAppDateTime } from '../store.js';
import { t } from '../i18n.js';
import { biometricService } from '../biometric-service.js';
import { renderVideos } from './videos.js';
import { iconSvg } from '../icons.js';


const RESOURCE_GROUPS = [
  {
    label: 'Administração & Serviços',
    items: [
      { id: 'dashboard', name: 'Dashboard' },
      { id: 'calendar', name: 'Calendário' },
      { id: 'rooms', name: 'Cómodos' },
      { id: 'reservations', name: 'Reservas' },
      { id: 'expenses', name: 'Despesas' }
    ]
  },
  {
    label: 'Serviços',
    items: [
      { id: 'meetings', name: 'Salas de Reunião' },
      { id: 'conferences', name: 'Salas de Conferência' },
      { id: 'restaurant', name: 'Restaurante & Bar' },
      { id: 'stock', name: 'Estoque' },
      { id: 'pool', name: 'Piscina & Lazer' }
    ]
  },
  {
    label: 'Financeiro',
    items: [
      { id: 'accounting', name: 'Contabilidade' }
    ]
  },
  {
    label: 'Recursos Humanos',
    items: [
      { id: 'hr', name: 'Recursos Humanos' }
    ]
  },
  {
    label: 'Sistema',
    items: [
      { id: 'maintenance', name: 'Manutenção' }
    ]
  }
];


const getPermissionNames = (permissions = []) => {
  if (!permissions.length) return '';
  return permissions
    .map(pid => RESOURCE_GROUPS.flatMap(group => group.items).find(item => item.id === pid)?.name || pid)
    .join(', ');
};

const getUserPermissions = (user) => store.getUserPermissions(user);

let activeSubMenu = 'privileges';

export function renderMaintenance(container) {
  const currentUser = store.getCurrentUser();

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>${iconSvg('settings', 24)} ${t('maint.title')}</h1>
        <p>${t('maint.desc')}</p>
      </div>
    </div>

    <!-- Sub Menu Tabs -->
    <div class="zone-tabs animate-fade-in" style="animation-delay:0.05s; margin-bottom:24px;">
      <button class="zone-tab ${activeSubMenu === 'privileges' ? 'active' : ''}" data-sub="privileges">
        ${iconSvg('lock')} ${t('maint.tabPriv')}
      </button>
      <button class="zone-tab ${activeSubMenu === 'settings' ? 'active' : ''}" data-sub="settings">
        ${iconSvg('palette')} ${t('maint.tabSet')}
      </button>
      <button class="zone-tab ${activeSubMenu === 'content' ? 'active' : ''}" data-sub="content">
        ${iconSvg('file')} ${t('maint.tabContent')}
      </button>
      <button class="zone-tab ${activeSubMenu === 'logs' ? 'active' : ''}" data-sub="logs">
        ${iconSvg('logs')} Logs do Sistema
      </button>
    </div>

    <!-- Sub Menu Content -->
    <div id="maintenanceContent" class="animate-fade-in-up" style="animation-delay:0.1s;"></div>

    <!-- User Modal -->
    <div class="modal-overlay" id="userModal" style="display:none;">
      <div class="modal-content" id="userModalContent"></div>
    </div>
  `;

  // Render active sub-menu
  const contentEl = document.getElementById('maintenanceContent');
  if (activeSubMenu === 'privileges') {
    renderPrivileges(contentEl, container);
  } else if (activeSubMenu === 'content') {
    renderContentCMS(contentEl, container);
  } else if (activeSubMenu === 'logs') {
    renderLogs(contentEl, container);
  } else {
    renderSettings(contentEl, container);
  }

  // Sub menu tab events
  container.querySelectorAll('.zone-tab').forEach(btn => {
    btn.addEventListener('click', () => {
      activeSubMenu = btn.dataset.sub;
      renderMaintenance(container);
    });
  });

  // Modal overlay click
  document.getElementById('userModal').addEventListener('click', (e) => {
    if (e.target.id === 'userModal') closeModal();
  });
}

// ---- Privileges Sub-Menu ----
function renderPrivileges(contentEl, parentContainer) {
  const users = store.getUsers();
  const currentUser = store.getCurrentUser();

  contentEl.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:20px;">
      <h3 style="margin:0;">${t('maint.usersTitle')}</h3>
      <button class="btn btn-primary" id="addUserBtn">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
        ${t('maint.newUser')}
      </button>
    </div>

    <!-- Role Summary -->
    <div class="summary-cards stagger" style="margin-bottom:24px;">
      <div class="summary-card">
        <div class="summary-value">${users.length}</div>
        <div class="summary-label">${t('maint.totalUsers')}</div>
      </div>
    </div>

    <!-- Users Table -->
    <div class="table-container">
      <table class="data-table" id="usersTable">
        <thead>
          <tr>
            <th>${t('lbl.name')}</th>
            <th>${t('login.user')}</th>
            <th>${t('login.pass')}</th>

            <th>Biometria</th>
            <th>${t('maint.permissions')}</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${users.map(u => `
            <tr>
              <td><strong>${u.name}</strong> ${u.id === currentUser.id ? '<span class="badge badge-confirmed" style="font-size:10px;margin-left:6px;">VOCÊ</span>' : ''}</td>
              <td><code>${u.username}</code></td>
              <td><code>••••</code></td>

              <td>${
                Array.isArray(u.biometric) ? u.biometric.map(b => `<span class="badge badge-confirmed" style="font-size:11px; margin-right:4px;">${iconSvg(b.type === 'fingerprint' ? 'fingerprint' : 'camera', 14)}</span>`).join('') :
                u.biometric?.type ? `<span class="badge badge-confirmed" style="font-size:11px;">${iconSvg(u.biometric.type === 'fingerprint' ? 'fingerprint' : 'camera', 14)} ${u.biometric.type === 'fingerprint' ? 'Impressão Digital' : 'Facial'}</span>` :
                '<span style="color:var(--color-text-muted);font-size:12px;">Nenhum</span>'
              }</td>
              <td style="font-size:12px; color:var(--color-text-light); max-width:200px;">${getPermissionNames(getUserPermissions(u)) || ''}</td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-ghost btn-icon edit-user-btn" data-id="${u.id}" title="Editar">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  ${u.id !== currentUser.id && u.username !== 'admin' ? `
                    <button class="btn btn-ghost btn-icon delete-user-btn" data-id="${u.id}" title="Excluir" style="color:var(--color-cancelled);">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                    </button>
                  ` : ''}
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Bind add user click
  document.getElementById('addUserBtn').addEventListener('click', () => {
    openUserModal(null, parentContainer);
  });

  // Table action clicks
  contentEl.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-user-btn');
    const deleteBtn = e.target.closest('.delete-user-btn');

    if (editBtn) {
      const u = store.getUserById(editBtn.dataset.id);
      if (u) openUserModal(u, parentContainer);
    }
    if (deleteBtn) {
      if (confirm('Tem a certeza de que pretende remover este utilizador?')) {
        store.deleteUser(deleteBtn.dataset.id);
        renderMaintenance(parentContainer);
      }
    }
  });
}

// ---- Settings Sub-Menu ----
function renderSettings(contentEl, parentContainer) {
  const currentTheme = store.getTheme();
  const savedLogo = String(store.getSetting('systemLogo', 'hotel.svg') || 'hotel.svg');
  const currentLogo = savedLogo.startsWith('data:image') || /\.svg(?:\?.*)?$/i.test(savedLogo) ? savedLogo : 'hotel.svg';
  const systemName = store.getSetting('systemName', 'Gestão Hotelar');

  contentEl.innerHTML = `
    <!-- System Identity -->
    <div class="table-container" style="margin-bottom:24px;">
      <h3 style="margin:0 0 20px;">${iconSvg('building')} Identidade do Sistema</h3>
      <p style="color:var(--color-text-light); margin-bottom:20px;">Configure o logotipo e nome do sistema que aparece na sidebar e na página de login.</p>
      
      <form id="identityForm">
        <div class="form-row" style="max-width:600px;">
          <div class="form-group" style="flex:0 0 200px;">
            <label class="form-label">Logo (Imagem)</label>
            <input type="file" accept="image/*" class="form-input" id="settingsLogoFile" style="padding:6px;">
            <input type="hidden" id="settingsLogoValue" value="${escapeHtml(currentLogo)}">
          </div>
          <div class="form-group" style="flex:1;">
            <label class="form-label">Nome do Sistema</label>
            <input type="text" class="form-input" id="settingsName" value="${systemName}" placeholder="Nome do sistema">
          </div>
        </div>
        
        <div class="form-row" style="max-width:600px; margin-top:16px;">
          <div class="form-group">
            <label class="form-label">Idioma Padrão</label>
            <select class="form-select" id="settingsLang">
              ${LANGUAGE_OPTIONS.map(opt => `<option value="${opt.code}" ${store.getLanguage() === opt.code ? 'selected' : ''}>${opt.label}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Moeda Padrão</label>
            <select class="form-select" id="settingsCurr">
              ${CURRENCY_OPTIONS.map(opt => `<option value="${opt.code}" ${store.getCurrency() === opt.code ? 'selected' : ''}>${opt.code} - ${opt.label.split(' - ')[1]}</option>`).join('')}
            </select>
          </div>
        </div>
        
        <div style="margin-top:16px; display:flex; align-items:center; gap:16px;">
          <button type="submit" class="btn btn-primary">${t('btn.save')}</button>
          <div id="settingsSaved" style="display:none; color:var(--color-confirmed); font-size:13px; font-weight:600;">
            ${iconSvg('check')} Alterações guardadas com sucesso!
          </div>
        </div>
      </form>

      <div style="margin-top:24px; padding:16px; background:var(--color-cream); border-radius:var(--radius-md);">
        <strong style="font-size:13px; color:var(--color-text-light);">Pré-visualização:</strong>
        <div style="display:flex; align-items:center; gap:10px; margin-top:8px;">
          <span id="previewLogoContainer" style="display:flex; align-items:center; justify-content:center; width:40px; height:40px;">
            <img src="${escapeHtml(currentLogo)}" style="max-width:100%; max-height:100%; border-radius:4px;" id="previewLogoImg">
          </span>
          <span style="font-family:var(--font-display); font-size:20px; font-weight:700; color:var(--color-navy);" id="previewName">${systemName}</span>
        </div>
      </div>
    </div>

    <!-- System Info -->
    <div class="table-container">
      <h3 style="margin:0 0 20px;">${iconSvg('info')} Informações do Sistema</h3>
      <div style="display:grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap:16px;">
        <div style="background:var(--color-cream); padding:16px; border-radius:var(--radius-md);">
          <div style="font-size:12px; color:var(--color-text-muted); margin-bottom:4px;">Versão</div>
          <div style="font-weight:600;">Gestão Hotelar v2.0.0</div>
        </div>
        <div style="background:var(--color-cream); padding:16px; border-radius:var(--radius-md);">
          <div style="font-size:12px; color:var(--color-text-muted); margin-bottom:4px;">Armazenamento</div>
          <div style="font-weight:600;">localStorage (Browser)</div>
        </div>
        <div style="background:var(--color-cream); padding:16px; border-radius:var(--radius-md);">
          <div style="font-size:12px; color:var(--color-text-muted); margin-bottom:4px;">Última Atualização</div>
          <div style="font-weight:600;">${formatAppDate(new Date())}</div>
        </div>
      </div>

      <div style="margin-top:24px;">
        <button class="btn btn-outline" id="resetDataBtn" style="color:var(--color-cancelled); border-color:var(--color-cancelled);">
          ${iconSvg('trash')} Resetar Todos os Dados
        </button>
        <span style="font-size:12px; color:var(--color-text-muted); margin-left:12px;">Isso restaurará todos os dados para o estado inicial.</span>
      </div>
    </div>
  `;

  // Identity form
  const logoFile = document.getElementById('settingsLogoFile');
  const logoValue = document.getElementById('settingsLogoValue');
  const nameInput = document.getElementById('settingsName');
  const previewContainer = document.getElementById('previewLogoContainer');

  logoFile.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const base64 = evt.target.result;
        logoValue.value = base64;
        previewContainer.innerHTML = `<img src="${base64}" style="max-width:100%; max-height:100%; border-radius:4px;" id="previewLogoImg">`;
      };
      reader.readAsDataURL(file);
    }
  });

  nameInput.addEventListener('input', () => {
    document.getElementById('previewName').textContent = nameInput.value;
  });

  document.getElementById('identityForm').addEventListener('submit', (e) => {
    e.preventDefault();
    store.saveSetting('systemLogo', logoValue.value);
    store.saveSetting('systemName', nameInput.value);
    store.setLanguage(document.getElementById('settingsLang').value);
    store.setCurrency(document.getElementById('settingsCurr').value);
    
    const savedMsg = document.getElementById('settingsSaved');
    savedMsg.style.display = 'inline';
    document.dispatchEvent(new CustomEvent('storeUpdated'));
    setTimeout(() => { savedMsg.style.display = 'none'; }, 3000);
  });

  // Reset data
  document.getElementById('resetDataBtn').addEventListener('click', () => {
    if (confirm('Tem a certeza? Todos os dados serão perdidos e repostos ao estado inicial.')) {
      localStorage.clear();
      window.location.reload();
    }
  });
}

// ---- Biometric Helper Functions ----
function userHasBiometric(user, type) {
  if (!user) return false;
  // Check if user has single biometric object
  if (user.biometric && user.biometric.type === type) return true;
  // Check if user has array of biometrics
  if (Array.isArray(user.biometric)) {
    return user.biometric.some(b => b.type === type);
  }
  return false;
}

function requestCameraStream(videoElement) {
  return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false })
    .then(stream => {
      videoElement.srcObject = stream;
      return stream;
    })
    .catch(err => {
      console.error('Erro ao acessar câmera:', err);
      throw err;
    });
}

function stopMediaStream(videoElement) {
  if (videoElement && videoElement.srcObject) {
    videoElement.srcObject.getTracks().forEach(track => track.stop());
    videoElement.srcObject = null;
  }
}

function waitForVideoReady(videoElement, timeout = 2500) {
  return new Promise((resolve) => {
    if (videoElement.videoWidth > 0 && videoElement.videoHeight > 0) {
      resolve();
      return;
    }
    const onLoadedData = () => {
      videoElement.removeEventListener('loadeddata', onLoadedData);
      resolve();
    };
    videoElement.addEventListener('loadeddata', onLoadedData);
    setTimeout(resolve, timeout);
  });
}

function getUserCredentialId(user) {
  const biometrics = Array.isArray(user?.biometric)
    ? user.biometric
    : user?.biometric ? [user.biometric] : [];
  const credential = biometrics.find(item => item.type === 'fingerprint');
  const credentialId = credential?.credentialId || credential?.template || credential?.id;
  if (!credentialId) {
    throw new Error('Este utilizador não tem um autenticador do dispositivo registado.');
  }
  return credentialId;
}

async function performBiometricScan(method, user) {
  if (method === 'fingerprint') {
    const result = await biometricService.verifyCredential({
      credentialId: getUserCredentialId(user)
    });
    if (!result) throw new Error('Falha na verificação do autenticador do dispositivo.');
    return result.credentialId;
  }
  throw new Error('Método de autenticação inválido.');
}

// ---- User Modal ----
function openUserModal(user, parentContainer) {
  const isEdit = !!user;
  const modal = document.getElementById('userModal');
  const content = document.getElementById('userModalContent');

  const initialPermissions = isEdit ? getUserPermissions(user) : [];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Utilizador' : 'Novo Utilizador'}</h2>
      <button class="modal-close" id="closeUserModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="userForm">
        <div class="form-group">
          <label class="form-label">Nome Completo *</label>
          <input type="text" class="form-input" id="usrName" value="${isEdit ? user.name : ''}" required placeholder="Ex: Francisco Mendes">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Nome de Utilizador *</label>
            <input type="text" class="form-input" id="usrUsername" value="${isEdit ? user.username : ''}" required placeholder="Ex: fmendes" ${isEdit && user.username === 'admin' ? 'readonly style="background:var(--color-cream);"' : ''}>
          </div>
          <div class="form-group">
            <label class="form-label">Senha *</label>
            <input type="text" class="form-input" id="usrPassword" value="${isEdit ? user.password : ''}" required placeholder="Min 4 caracteres">
          </div>
        </div>


        <!-- Biometric Authentication Section -->
        <div style="background:var(--color-cream); padding:16px; border-radius:var(--radius-md); margin-top:16px; border-left:4px solid var(--color-primary);">
          <h4 style="margin:0 0 12px; font-size:14px; color:var(--color-navy);">${iconSvg('lock')} Autenticação Biométrica</h4>
          
          <div id="usrBiometricInfo" style="background:#fff; padding:12px; border-radius:var(--radius-sm); margin-bottom:12px; font-size:12px; color:var(--color-text-light);">
            ${iconSvg('info')} Detectando autenticadores disponíveis...
          </div>

          <div style="display:grid; grid-template-columns: 1fr 1fr; gap:12px; margin-bottom:12px;">
            <label style="display:flex; align-items:center; gap:10px; padding:10px; background:#fff; border-radius:var(--radius-sm); border:1px solid var(--color-border); cursor:pointer;">
              <input type="checkbox" id="usrFingerprintCheck" ${isEdit && userHasBiometric(user, 'fingerprint') ? 'checked' : ''}>
              <span style="flex:1;">
                <div style="font-weight:600; font-size:13px;">${iconSvg('fingerprint')} Impressão Digital</div>
                <div style="font-size:11px; color:var(--color-text-muted);">Adicionar método</div>
              </span>
            </label>

            <label style="display:flex; align-items:center; gap:10px; padding:10px; background:#fff; border-radius:var(--radius-sm); border:1px solid var(--color-border); cursor:pointer;">
              <input type="checkbox" id="usrFacialCheck" ${isEdit && userHasBiometric(user, 'facial') ? 'checked' : ''}>
              <span style="flex:1;">
                <div style="font-weight:600; font-size:13px;">${iconSvg('camera')} Reconhecimento Facial</div>
                <div style="font-size:11px; color:var(--color-text-muted);">Adicionar método</div>
              </span>
            </label>
          </div>

          <!-- Fingerprint Fields -->
          <div class="biometric-method" style="margin-bottom:12px; padding:12px; background:#fff; border-radius:var(--radius-sm); display:${isEdit && userHasBiometric(user, 'fingerprint') ? 'block' : 'none'};">
            <label class="form-label" style="font-size:12px; margin-bottom:6px;">ID do autenticador do dispositivo</label>
            <input type="text" class="form-input" id="usrFingerprintId" placeholder="Registado pelo dispositivo" value="${isEdit && user.biometric && !Array.isArray(user.biometric) && user.biometric.type === 'fingerprint' ? user.biometric.id || '' : ''}" readonly />
            
            <label class="form-label" style="font-size:12px; margin-bottom:6px; margin-top:8px;">Credencial do autenticador</label>
            <textarea class="form-textarea" id="usrFingerprintTemplate" placeholder="Registada pelo autenticador do dispositivo" readonly style="min-height:60px;">${isEdit && user.biometric && !Array.isArray(user.biometric) && user.biometric.type === 'fingerprint' ? user.biometric.template || user.biometric.data || '' : ''}</textarea>
            
            <button type="button" class="btn btn-outline" id="usrFingerprintBtn" style="margin-top:8px; font-size:12px; width:100%;">
              ${iconSvg('fingerprint')} Procurar Leitor Biométrico
            </button>
          </div>

          <!-- Facial Fields -->
          <div class="biometric-method" style="padding:12px; background:#fff; border-radius:var(--radius-sm); display:${isEdit && userHasBiometric(user, 'facial') ? 'block' : 'none'};">
            <label class="form-label" style="font-size:12px; margin-bottom:6px;">ID do Reconhecimento Facial</label>
            <input type="text" class="form-input" id="usrFacialId" placeholder="ID ou referência" value="${isEdit && user.biometric && !Array.isArray(user.biometric) && user.biometric.type === 'facial' ? user.biometric.id || '' : ''}" />
            
            <label class="form-label" style="font-size:12px; margin-bottom:6px; margin-top:8px;">Foto Capturada</label>
            <div id="usrBiometricPreview" style="display:none; background:var(--color-border); border-radius:var(--radius-sm); margin-bottom:8px; overflow:hidden;">
              <video id="usrBiometricVideo" style="width:100%; height:240px; display:none; object-fit:cover;"></video>
              <img id="usrBiometricPreviewImg" style="width:100%; display:none;" />
            </div>
            
            <textarea class="form-textarea" id="usrFacialTemplate" placeholder="Imagem capturada (preenchida automaticamente)" style="min-height:80px; font-size:11px; word-break:break-all;">${isEdit && user.biometric && !Array.isArray(user.biometric) && user.biometric.type === 'facial' ? (user.biometric.template || user.biometric.data || '').substring(0, 100) + '...' : ''}</textarea>
            
            <button type="button" class="btn btn-outline" id="usrCameraBtn" style="margin-top:8px; font-size:12px; width:100%;">
              ${iconSvg('camera')} Capturar Reconhecimento Facial
            </button>
            <button type="button" class="btn btn-success" id="usrCapturePhotoBtn" style="margin-top:8px; font-size:12px; width:100%; display:none;">
              ${iconSvg('check')} Capturar Foto
            </button>
          </div>

          <div id="usrBiometricStatus" style="margin-top:12px; padding:10px; border-radius:var(--radius-sm); font-size:12px; font-weight:600; display:none;"></div>
        </div>
        <div class="form-group" style="margin-top:8px;">
          <label class="form-label">Recursos do Sistema</label>
          <div style="display:grid; gap:16px; margin-top:8px;">
            ${RESOURCE_GROUPS.map(group => `
              <div style="background:var(--color-cream); padding:12px; border-radius:var(--radius-sm);">
                <strong style="display:block; margin-bottom:8px;">${group.label}</strong>
                <div style="display:flex; flex-wrap:wrap; gap:10px;">
                  ${group.items.map(item => `
                    <label style="display:flex; align-items:center; gap:8px; font-size:13px; min-width:180px;">
                      <input type="checkbox" name="usrPermissions" value="${item.id}" ${initialPermissions.includes(item.id) ? 'checked' : ''}>
                      ${item.name}
                    </label>
                  `).join('')}
                </div>
              </div>
            `).join('')}
          </div>
        </div>


        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelUserBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar Alterações' : 'Criar Utilizador'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Detect and display available biometric authenticators
  (async () => {
    try {
      const infoEl = document.getElementById('usrBiometricInfo');
      const detected = await biometricService.detectAuthenticators();
      if (detected.platformAuthenticator) {
        const platform = await biometricService.detectPlatform();
        infoEl.innerHTML = `${iconSvg('circleCheck')} Autenticadores disponíveis: ${escapeHtml(platform.biometricCapabilities.join(', ') || 'Autenticador de Plataforma')}`;
      } else {
        infoEl.innerHTML = `${iconSvg('circleAlert')} Nenhum autenticador biométrico detectado no dispositivo`;
      }
    } catch (err) {
      console.error('Error detecting biometric authenticators:', err);
    }
  })();

  const permissionInputs = Array.from(content.querySelectorAll('input[name="usrPermissions"]'));

  // Biometric method toggles
  const fingerprintCheck = document.getElementById('usrFingerprintCheck');
  const facialCheck = document.getElementById('usrFacialCheck');
  const fingerprintFieldset = document.getElementById('usrFingerprintId').parentElement.parentElement;
  const facialFieldset = document.getElementById('usrFacialId').parentElement.parentElement;

  function toggleBiometricMethods() {
    fingerprintFieldset.style.display = fingerprintCheck.checked ? 'block' : 'none';
    facialFieldset.style.display = facialCheck.checked ? 'block' : 'none';
  }

  fingerprintCheck.addEventListener('change', toggleBiometricMethods);
  facialCheck.addEventListener('change', toggleBiometricMethods);

  // Biometric capture buttons
  const cameraBtn = document.getElementById('usrCameraBtn');
  const capturePhotoBtn = document.getElementById('usrCapturePhotoBtn');
  const biometricPreview = document.getElementById('usrBiometricPreview');
  const biometricVideo = document.getElementById('usrBiometricVideo');
  const biometricPreviewImg = document.getElementById('usrBiometricPreviewImg');
  const biometricStatus = document.getElementById('usrBiometricStatus');
  const facialTemplate = document.getElementById('usrFacialTemplate');
  const fingerprintBtn = document.getElementById('usrFingerprintBtn');
  const fingerprintTemplate = document.getElementById('usrFingerprintTemplate');

  cameraBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      biometricStatus.innerHTML = `${iconSvg('camera')} Acessando câmera...`;
      biometricStatus.style.display = 'block';
      biometricStatus.style.color = 'var(--color-text-light)';

      await requestCameraStream(biometricVideo);
      biometricPreview.style.display = 'flex';
      biometricVideo.style.display = 'block';
      biometricPreviewImg.style.display = 'none';
      await waitForVideoReady(biometricVideo);

      biometricStatus.innerHTML = `${iconSvg('check')} Câmera ativa. Posicione o rosto e clique em "Capturar Foto"`;
      biometricStatus.style.color = 'var(--color-confirmed)';

      capturePhotoBtn.style.display = 'block';
      cameraBtn.innerHTML = `${iconSvg('camera')} Fechar Câmera`;
      cameraBtn.onclick = (e2) => {
        e2.preventDefault();
        stopMediaStream(biometricVideo);
        biometricPreview.style.display = 'none';
        capturePhotoBtn.style.display = 'none';
        cameraBtn.innerHTML = `${iconSvg('camera')} Capturar Reconhecimento Facial`;
        cameraBtn.onclick = null;
      };
    } catch (err) {
      console.error(err);
      biometricStatus.textContent = `Erro ao acessar câmera: ${err.message}`;
      biometricStatus.style.color = 'var(--color-cancelled)';
    }
  });

  capturePhotoBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      const canvas = document.createElement('canvas');
      canvas.width = biometricVideo.videoWidth || 320;
      canvas.height = biometricVideo.videoHeight || 240;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(biometricVideo, 0, 0, canvas.width, canvas.height);
      const imageData = canvas.toDataURL('image/png');

      stopMediaStream(biometricVideo);
      biometricVideo.style.display = 'none';
      biometricPreviewImg.src = imageData;
      biometricPreviewImg.style.display = 'block';
      capturePhotoBtn.style.display = 'none';

      facialTemplate.value = imageData;
      biometricStatus.innerHTML = `${iconSvg('check')} Foto capturada com sucesso!`;
      biometricStatus.style.color = 'var(--color-confirmed)';
      cameraBtn.innerHTML = `${iconSvg('camera')} Capturar Reconhecimento Facial`;
      cameraBtn.onclick = null;
    } catch (err) {
      console.error(err);
      biometricStatus.textContent = `Erro ao capturar foto: ${err.message}`;
      biometricStatus.style.color = 'var(--color-cancelled)';
    }
  });

  fingerprintBtn.addEventListener('click', async (e) => {
    e.preventDefault();
    try {
      biometricStatus.textContent = 'A preparar o autenticador do dispositivo...';
      biometricStatus.style.display = 'block';
      biometricStatus.style.color = 'var(--color-text-light)';

      const result = await biometricService.registerCredential({
        username: document.getElementById('usrUsername').value || 'user',
        displayName: document.getElementById('usrName').value || 'Utilizador',
      });

      if (!result) throw new Error('O registo do autenticador foi cancelado.');
      document.getElementById('usrFingerprintId').value = result.credentialId;
      fingerprintTemplate.value = result.credentialId;
      biometricStatus.innerHTML = `${iconSvg('circleCheck')} Autenticador do dispositivo registado com sucesso!`;
      biometricStatus.style.color = 'var(--color-confirmed)';
      fingerprintBtn.innerHTML = `${iconSvg('check')} Autenticador registado`;
      fingerprintBtn.disabled = true;
    } catch (err) {
      console.error(err);
      const errorMsg = biometricService.parseWebAuthnError(err) || err.message;
      biometricStatus.textContent = errorMsg;
      biometricStatus.style.color = 'var(--color-cancelled)';
    }
  });



  document.getElementById('closeUserModal').addEventListener('click', closeModal);
  document.getElementById('cancelUserBtn').addEventListener('click', closeModal);

  document.getElementById('userForm').addEventListener('submit', (e) => {
    e.preventDefault();
    
    const selectedPermissions = permissionInputs
      .filter(input => input.checked)
      .map(input => input.value);

    // Build biometric array from checkboxes
    const biometricArray = [];
    
    if (fingerprintCheck.checked) {
      const fpId = document.getElementById('usrFingerprintId').value.trim();
      const fpTemplate = document.getElementById('usrFingerprintTemplate').value.trim();
      biometricArray.push({
        type: 'fingerprint',
        id: fpId || 'fingerprint_' + Date.now(),
        template: fpTemplate || null
      });
    }

    if (facialCheck.checked) {
      const fcId = document.getElementById('usrFacialId').value.trim();
      const fcTemplate = document.getElementById('usrFacialTemplate').value.trim();
      biometricArray.push({
        type: 'facial',
        id: fcId || 'facial_' + Date.now(),
        template: fcTemplate || null
      });
    }

    const data = {
      name: document.getElementById('usrName').value,
      username: document.getElementById('usrUsername').value.trim().toLowerCase(),
      password: document.getElementById('usrPassword').value,

      permissions: selectedPermissions,
      biometric: biometricArray.length > 0 ? biometricArray : null
    };

    // Check duplicate username (except when editing self)
    const existing = store.getUsers().find(u => u.username === data.username && (!isEdit || u.id !== user.id));
    if (existing) {
      alert('Este nome de utilizador já está a ser utilizado.');
      return;
    }

    if (isEdit) {
      store.updateUser(user.id, data);
    } else {
      store.addUser(data);
    }

    closeModal();
    renderMaintenance(parentContainer);

  });
}

function closeModal() {
  document.getElementById('userModal').style.display = 'none';
}

// ---- Logs do Sistema ----
function renderLogs(contentEl, parentContainer) {
  const logs = store.getSystemLogs().slice().sort((a, b) => new Date(b.date) - new Date(a.date));

  contentEl.innerHTML = `
    <div class="table-container">
      <div style="padding:16px; display:flex; flex-wrap:wrap; gap:16px; align-items:center; justify-content:space-between; border-bottom:1px solid var(--color-border-light);">
        <div>
          <h3 style="margin:0;">${iconSvg('logs')} Logs do Sistema</h3>
          <p style="margin:6px 0 0; color:var(--color-text-light);">Exibindo todas as operações registradas no sistema.</p>
        </div>
        <button class="btn btn-outline" id="clearLogsBtn" style="color:var(--color-cancelled); border-color:var(--color-cancelled);">
          Limpar Logs
        </button>
      </div>
      <div id="logsTableContainer"></div>
    </div>
  `;

  const tableContainer = document.getElementById('logsTableContainer');

  function formatLogRow(log) {
    return `
      <tr>
        <td style="white-space:nowrap; font-size:12px;">${formatAppDateTime(log.date)}</td>
        <td><span class="badge badge-navy">${log.user}</span></td>
        <td><strong>${log.action}</strong></td>
        <td style="font-size:13px; color:var(--color-text-light);">${log.details}</td>
      </tr>
    `;
  }

  function renderLogTable() {
    tableContainer.innerHTML = `
      <table class="data-table" id="logsTable">
        <thead>
          <tr>
            <th>Data/Hora</th>
            <th>Utilizador</th>
            <th>Ação</th>
            <th>Detalhes</th>
          </tr>
        </thead>
        <tbody>
          ${logs.length === 0 ? '<tr><td colspan="4" style="text-align:center;">Nenhum log disponível.</td></tr>' : logs.map(formatLogRow).join('')}
        </tbody>
      </table>
    `;
  }

  renderLogTable();

  document.getElementById('clearLogsBtn').addEventListener('click', () => {
    if (confirm('Tem a certeza de que pretende limpar todos os registos do sistema?')) {
      store.clearSystemLogs();
      renderMaintenance(parentContainer);
    }
  });
}

// ---- Content CMS Sub-Menu ----
function renderContentCMS(contentEl, parentContainer) {
  const newsList = store.getNews();
  const faqsList = store.getFaqs();
  const poolCatalog = store.getSetting('poolCatalog', {}) || {};
  const poolImages = store.getSetting('poolImages', {}) || {};
  const getPoolContent = type => {
    const saved = poolCatalog[type] || {};
    const isVip = type === 'vip';
    const savedImage = String(saved.image || poolImages[type] || '').trim();
    return {
      name: String(saved.name || '').trim() || t(isVip ? 'client.poolVip' : 'client.poolStandard'),
      services: Array.isArray(saved.services)
        ? saved.services.map(service => String(service).trim()).filter(Boolean)
        : [t('client.poolMassage'), t('client.poolHydration')],
      hourlyPrice: saved.hourly_price ?? 5000,
      image: !savedImage || new RegExp(`^(?:\\.\\/)?pool-${type}\\.svg$`, 'i').test(savedImage)
        ? `pool-${type}.jpg`
        : savedImage,
    };
  };
  const vipContent = getPoolContent('vip');
  const standardContent = getPoolContent('standard');

  contentEl.innerHTML = `
    <!-- News CMS -->
    <div class="table-container" style="margin-bottom:24px;">
      <div style="padding:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--color-border-light);">
        <h3 style="margin:0;">${iconSvg('newspaper')} Gestão de Notícias</h3>
        <button class="btn btn-primary" id="addNewsBtn">Adicionar Notícia</button>
      </div>
      <table class="data-table" id="newsTable">
        <thead>
          <tr>
            <th>${t('lbl.date')}</th>
            <th>Título</th>
            <th>Resumo</th>
            <th>${t('lbl.status')}</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${newsList.length === 0 ? '<tr><td colspan="5" style="text-align:center;">Nenhuma notícia cadastrada.</td></tr>' : newsList.map(n => `
            <tr>
              <td style="white-space:nowrap;">${n.date}</td>
              <td style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"><strong>${n.title}</strong></td>
              <td style="max-width:300px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:13px; color:var(--color-text-light);">${n.summary}</td>
              <td><span class="badge ${n.status === 'published' ? 'badge-confirmed' : 'badge-checked-out'}">${n.status === 'published' ? 'Publicado' : 'Rascunho'}</span></td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-ghost btn-sm edit-news-btn" data-id="${n.id}" title="Editar" style="color:var(--color-primary);">Editar</button>
                  <button class="btn btn-ghost btn-icon delete-news-btn" data-id="${n.id}" title="Excluir" style="color:var(--color-cancelled);">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    <div class="table-container" style="margin-bottom:24px;">
      <div style="padding:16px;border-bottom:1px solid var(--color-border-light);">
        <h3 style="margin:0;">${iconSvg('pool', 18)} Conteúdo das Piscinas</h3>
        <p style="margin:8px 0 0;color:var(--color-text-light);font-size:13px;">Edite o nome, os serviços, o preço por hora e a imagem apresentados no site.</p>
      </div>
      <form id="poolCatalogForm" style="padding:16px;">
        <div class="pool-cms-grid">
          ${[
            { type: 'vip', label: 'Piscina VIP', content: vipContent },
            { type: 'standard', label: 'Piscina Standard', content: standardContent },
          ].map(({ type, label, content }) => `
            <section class="pool-cms-card">
              <h4>${label}</h4>
              <div class="form-group">
                <label class="form-label" for="pool${type}Name">Nome da piscina</label>
                <input type="text" class="form-input" id="pool${type}Name" value="${escapeHtml(content.name)}" maxlength="80" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="pool${type}Services">Serviços disponíveis (um por linha)</label>
                <textarea class="form-textarea" id="pool${type}Services" rows="3">${escapeHtml(content.services.join('\n'))}</textarea>
              </div>
              <div class="form-group">
                <label class="form-label" for="pool${type}Price">Preço por piscina / hora</label>
                <input type="number" class="form-input" id="pool${type}Price" min="0" step="1" value="${escapeHtml(content.hourlyPrice)}" required>
              </div>
              <div class="form-group">
                <label class="form-label" for="pool${type}File">Carregar imagem</label>
                <input type="file" class="form-input" id="pool${type}File" accept="image/*" style="padding:6px;">
              </div>
              <div class="form-group">
                <label class="form-label" for="pool${type}Image">URL ou caminho da imagem</label>
                <input type="text" class="form-input pool-image-source" id="pool${type}Image" value="${escapeHtml(content.image)}" required>
              </div>
              <img id="pool${type}Preview" src="${escapeHtml(content.image)}" alt="Pré-visualização ${escapeHtml(content.name)}" class="pool-cms-preview">
            </section>
          `).join('')}
        </div>
        <p id="poolCatalogError" role="alert" aria-live="polite" style="display:none;color:var(--color-cancelled);"></p>
        <button type="submit" class="btn btn-primary">${t('btn.save')}</button>
      </form>
    </div>

    <!-- FAQ CMS -->
    <div class="table-container">
      <div style="padding:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--color-border-light);">
        <h3 style="margin:0;">${iconSvg('help')} Gestão de FAQs</h3>
        <button class="btn btn-primary" id="addFaqBtn">Adicionar FAQ</button>
      </div>
      <table class="data-table" id="faqsTable">
        <thead>
          <tr>
            <th>Pergunta</th>
            <th>Resposta</th>
            <th>${t('lbl.status')}</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${faqsList.length === 0 ? '<tr><td colspan="4" style="text-align:center;">Nenhuma FAQ cadastrada.</td></tr>' : faqsList.map(f => `
            <tr>
              <td style="max-width:200px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;"><strong>${f.question}</strong></td>
              <td style="max-width:300px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; font-size:13px; color:var(--color-text-light);">${f.answer}</td>
              <td><span class="badge ${f.status === 'published' ? 'badge-confirmed' : 'badge-checked-out'}">${f.status === 'published' ? 'Publicado' : 'Rascunho'}</span></td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-ghost btn-sm edit-faq-btn" data-id="${f.id}" title="Editar" style="color:var(--color-primary);">Editar</button>
                  <button class="btn btn-ghost btn-icon delete-faq-btn" data-id="${f.id}" title="Excluir" style="color:var(--color-cancelled);">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
  `;

  // Bind add events
  document.getElementById('addNewsBtn').addEventListener('click', () => {
    openNewsModal(parentContainer);
  });
  document.getElementById('addFaqBtn').addEventListener('click', () => {
    openFaqModal(parentContainer);
  });

  const poolCatalogError = document.getElementById('poolCatalogError');
  const pendingUploads = new Set();
  let uploadToken = 0;
  const showPoolCatalogError = message => {
    poolCatalogError.textContent = message;
    poolCatalogError.style.display = 'block';
  };
  const clearPoolCatalogError = () => {
    poolCatalogError.textContent = '';
    poolCatalogError.style.display = 'none';
  };
  const isSafeImageSource = value =>
    /^https:\/\//i.test(value) ||
    /^data:image\/(?:png|jpe?g|webp|gif|avif|svg\+xml);/i.test(value) ||
    /^(?:\.\/|\/)?(?:[\w.-]+\/)*[\w.-]+\.(?:png|jpe?g|webp|gif|avif|svg)(?:\?.*)?$/i.test(value);

  function bindPoolImageFields(type) {
    const fileInput = document.getElementById(`pool${type}File`);
    const sourceInput = document.getElementById(`pool${type}Image`);
    const preview = document.getElementById(`pool${type}Preview`);

    sourceInput.addEventListener('input', () => {
      if (isSafeImageSource(sourceInput.value.trim())) preview.src = sourceInput.value.trim();
    });

    fileInput.addEventListener('change', () => {
      const file = fileInput.files[0];
      const token = String(++uploadToken);
      fileInput.dataset.uploadToken = token;
      pendingUploads.delete(type);
      if (!file) return;
      if (!file.type.startsWith('image/')) {
        showPoolCatalogError('Selecione um ficheiro de imagem válido.');
        return;
      }
      if (file.size > 10 * 1024 * 1024) {
        showPoolCatalogError('A imagem deve ter no máximo 10 MB.');
        return;
      }

      pendingUploads.add(type);
      clearPoolCatalogError();
      const reader = new FileReader();
      const finishUpload = () => {
        if (fileInput.dataset.uploadToken === token) pendingUploads.delete(type);
      };
      const failUpload = message => {
        if (fileInput.dataset.uploadToken !== token) return;
        finishUpload();
        showPoolCatalogError(message);
      };
      reader.onerror = () => {
        failUpload('Não foi possível ler a imagem selecionada.');
      };
      reader.onload = () => {
        if (fileInput.dataset.uploadToken !== token) return;
        if (typeof reader.result !== 'string') {
          failUpload('Não foi possível ler a imagem selecionada.');
          return;
        }
        const image = new Image();
        image.onerror = () => {
          failUpload('Não foi possível processar a imagem selecionada.');
        };
        image.onload = () => {
          if (fileInput.dataset.uploadToken !== token) return;
          const maxDimension = 1400;
          const scale = Math.min(1, maxDimension / Math.max(image.naturalWidth, image.naturalHeight));
          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
          canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = canvas.getContext('2d');
          if (!context) {
            failUpload('Não foi possível preparar a imagem para guardar.');
            return;
          }
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          try {
            const compressedImage = canvas.toDataURL('image/webp', 0.82);
            sourceInput.value = compressedImage;
            preview.src = compressedImage;
            finishUpload();
            clearPoolCatalogError();
          } catch (error) {
            console.error('Não foi possível preparar a imagem selecionada:', error);
            failUpload('Não foi possível preparar a imagem selecionada.');
          }
        };
        image.src = reader.result;
      };
      try {
        reader.readAsDataURL(file);
      } catch (error) {
        console.error('Não foi possível ler a imagem selecionada:', error);
        failUpload('Não foi possível ler a imagem selecionada.');
      }
    });
  }

  bindPoolImageFields('vip');
  bindPoolImageFields('standard');

  document.getElementById('poolCatalogForm').addEventListener('submit', event => {
    event.preventDefault();
    if (pendingUploads.size) {
      showPoolCatalogError('Aguarde o carregamento das imagens terminar antes de guardar.');
      return;
    }
    const vip = {
      name: document.getElementById('poolvipName').value.trim(),
      services: document.getElementById('poolvipServices').value.split(/\r?\n/).map(service => service.trim()).filter(Boolean),
      hourly_price: Number(document.getElementById('poolvipPrice').value),
      image: document.getElementById('poolvipImage').value.trim(),
    };
    const standard = {
      name: document.getElementById('poolstandardName').value.trim(),
      services: document.getElementById('poolstandardServices').value.split(/\r?\n/).map(service => service.trim()).filter(Boolean),
      hourly_price: Number(document.getElementById('poolstandardPrice').value),
      image: document.getElementById('poolstandardImage').value.trim(),
    };
    if ([vip, standard].some(pool =>
      !pool.name ||
      !Number.isFinite(pool.hourly_price) ||
      pool.hourly_price < 0 ||
      !isSafeImageSource(pool.image)
    )) {
      showPoolCatalogError('Verifique os nomes, preços e imagens das duas piscinas. Use URLs HTTPS, caminhos locais ou carregue um ficheiro de imagem.');
      return;
    }

    clearPoolCatalogError();
    try {
      store.saveSetting('poolCatalog', { vip, standard });
    } catch (error) {
      console.error('Não foi possível guardar o conteúdo das piscinas:', error);
      showPoolCatalogError('Não foi possível guardar as alterações. Verifique o espaço de armazenamento disponível.');
      return;
    }
    renderMaintenance(parentContainer);
  });

  // Bind edit and delete events
  contentEl.addEventListener('click', (e) => {
    const editNews = e.target.closest('.edit-news-btn');
    if (editNews) {
      const newsItem = store.getNews().find(n => n.id === editNews.dataset.id);
      if (newsItem) openNewsModal(parentContainer, newsItem);
      return;
    }

    const delNews = e.target.closest('.delete-news-btn');
    if (delNews && confirm('Eliminar esta notícia?')) {
      store.deleteNews(delNews.dataset.id);
      renderMaintenance(parentContainer);
    }

    const editFaq = e.target.closest('.edit-faq-btn');
    if (editFaq) {
      const faqItem = store.getFaqs().find(f => f.id === editFaq.dataset.id);
      if (faqItem) openFaqModal(parentContainer, faqItem);
      return;
    }

    const delFaq = e.target.closest('.delete-faq-btn');
    if (delFaq && confirm('Eliminar esta pergunta frequente?')) {
      store.deleteFaq(delFaq.dataset.id);
      renderMaintenance(parentContainer);
    }
  });

  renderVideos(contentEl, {
    embedded: true,
    onChange: () => renderMaintenance(parentContainer),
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

function openNewsModal(parentContainer, news = null) {
  const isEdit = !!news;
  const modal = document.getElementById('userModal');
  const content = document.getElementById('userModalContent');
  
  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Notícia' : 'Nova Notícia'}</h2>
      <button class="modal-close" id="closeUserModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="newsForm">
        <div class="form-group">
          <label class="form-label">Título *</label>
          <input type="text" class="form-input" id="newsTitle" required value="${news?.title || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Data *</label>
          <input type="date" class="form-input" id="newsDate" required value="${news?.date || new Date().toISOString().split('T')[0]}">
        </div>
        <div class="form-group">
          <label class="form-label">Resumo (Visível no Card) *</label>
          <textarea class="form-textarea" id="newsSummary" required style="min-height:60px;">${news?.summary || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">Conteúdo Completo *</label>
          <textarea class="form-textarea" id="newsContent" required style="min-height:300px;">${news?.content || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">URL da Imagem</label>
          <input type="url" class="form-input" id="newsImg" placeholder="https://..." value="${news?.image_url || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">${t('lbl.status')}</label>
          <select class="form-select" id="newsStatus">
            <option value="published" ${news?.status === 'published' ? 'selected' : ''}>Publicado</option>
            <option value="draft" ${news?.status === 'draft' ? 'selected' : ''}>Rascunho</option>
          </select>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="submit" class="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  `;
  modal.style.display = 'flex';

  document.getElementById('closeUserModal').addEventListener('click', closeModal);
  document.getElementById('newsForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const newsData = {
      title: document.getElementById('newsTitle').value,
      date: document.getElementById('newsDate').value,
      summary: document.getElementById('newsSummary').value,
      content: document.getElementById('newsContent').value,
      image_url: document.getElementById('newsImg').value,
      status: document.getElementById('newsStatus').value
    };

    if (isEdit) {
      store.updateNews(news.id, newsData);
    } else {
      store.addNews(newsData);
    }

    modal.style.display = 'none';
    renderMaintenance(parentContainer);
  });
}

function openFaqModal(parentContainer, faq = null) {
  const isEdit = !!faq;
  const modal = document.getElementById('userModal');
  const content = document.getElementById('userModalContent');
  
  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar FAQ' : 'Nova FAQ'}</h2>
      <button class="modal-close" id="closeUserModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <form id="faqForm">
        <div class="form-group">
          <label class="form-label">Pergunta *</label>
          <input type="text" class="form-input" id="faqQuestion" required value="${faq?.question || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Resposta *</label>
          <textarea class="form-textarea" id="faqAnswer" required style="min-height:100px;">${faq?.answer || ''}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label">${t('lbl.status')}</label>
          <select class="form-select" id="faqStatus">
            <option value="published" ${faq?.status === 'published' ? 'selected' : ''}>Publicado</option>
            <option value="draft" ${faq?.status === 'draft' ? 'selected' : ''}>Rascunho</option>
          </select>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="submit" class="btn btn-primary">Guardar</button>
        </div>
      </form>
    </div>
  `;
  modal.style.display = 'flex';

  document.getElementById('closeUserModal').addEventListener('click', closeModal);
  document.getElementById('faqForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const faqData = {
      question: document.getElementById('faqQuestion').value,
      answer: document.getElementById('faqAnswer').value,
      status: document.getElementById('faqStatus').value
    };

    if (isEdit) {
      store.updateFaq(faq.id, faqData);
    } else {
      store.addFaq(faqData);
    }
    modal.style.display = 'none';
    renderMaintenance(parentContainer);
  });
}

