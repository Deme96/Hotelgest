// ============================================================
// Gestão Hotelar - Human Resources Page (Employees & Attendance)
// ============================================================

import { store, formatAppDate, formatAppTime } from '../store.js';
import { t } from '../i18n.js';
import { biometricService } from '../biometric-service.js';
import { iconSvg } from '../icons.js';

let activeTab = 'employees';

const STATUS_LABELS = {
  active: 'Ativo',
  inactive: 'Inativo',
};

const ATTENDANCE_STATUS_LABELS = {
  working: 'Trabalhando',
  completed: 'Concluído',
  day_off: 'Folga',
  vacation: 'Férias',
  absent: 'Falta',
};

function setStatusIcon(element, iconName, message) {
  element.innerHTML = iconSvg(iconName, 14);
  element.appendChild(document.createTextNode(` ${message}`));
}

function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T12:00:00');
  return formatAppDate(d, { day: '2-digit', month: '2-digit', year: 'numeric' });
}

// WebAuthn helpers
function bufferToBase64(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  const chunkSize = 0x8000;
  for (let i = 0; i < bytes.length; i += chunkSize) {
    binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
  }
  return btoa(binary);
}

function base64ToBuffer(base64) {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function renderHR(container) {
  const employees = store.getEmployees();
  const departments = store.getDepartments();
  const today = new Date().toISOString().split('T')[0];
  const attendanceToday = store.getAttendanceByDate(today);

  const totalEmployees = employees.length;
  const activeEmployees = employees.filter(e => e.status === 'active').length;
  const onVacation = attendanceToday.filter(a => a.status === 'vacation').length;
  const workingNow = attendanceToday.filter(a => a.status === 'working').length;

  container.innerHTML = `
    <div class="admin-page-header animate-fade-in">
      <div>
        <h1>Recursos Humanos</h1>
        <p>Gestão de funcionários e controlo de presença</p>
      </div>
      ${activeTab === 'employees' ? `
        <button class="btn btn-primary" id="addEmployeeBtn">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"></line><line x1="5" y1="12" x2="19" y2="12"></line></svg>
          Novo Funcionário
        </button>
      ` : ''}
    </div>

    <!-- View Tabs -->
    <div class="tabs-container animate-fade-in" style="animation-delay:0.05s;">
      <button class="tab-btn ${activeTab === 'employees' ? 'active' : ''}" data-tab="employees">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path><circle cx="9" cy="7" r="4"></circle><path d="M23 21v-2a4 4 0 0 0-3-3.87"></path><path d="M16 3.13a4 4 0 0 1 0 7.75"></path></svg>
        Funcionários
      </button>
      <button class="tab-btn ${activeTab === 'attendance' ? 'active' : ''}" data-tab="attendance">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"></circle><polyline points="12 6 12 12 16 14"></polyline></svg>
        Controlo de Ponto
      </button>
    </div>

    <!-- Summary -->
    <div class="summary-cards stagger" style="margin-bottom:var(--space-xl);">
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-navy);">${totalEmployees}</div>
        <div class="summary-label">Total de Funcionários</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-confirmed);">${activeEmployees}</div>
        <div class="summary-label">Ativos</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-pending);">${workingNow}</div>
        <div class="summary-label">Trabalhando Agora</div>
      </div>
      <div class="summary-card">
        <div class="summary-value" style="color:var(--color-checked-in);">${onVacation}</div>
        <div class="summary-label">Em Férias</div>
      </div>
    </div>

    <!-- Tab Content -->
    <div id="hrTabContent" class="animate-fade-in-up" style="animation-delay:0.2s;"></div>

    <!-- Modal -->
    <div class="modal-overlay" id="hrModal" style="display:none;">
      <div class="modal-content" id="hrModalContent"></div>
    </div>
  `;

  // Render the active tab
  renderActiveTab(container, employees, departments, attendanceToday, today);

  // View tab events
  container.querySelectorAll('.tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.tab;
      renderHR(container);
    });
  });

  // Add employee button
  const addBtn = document.getElementById('addEmployeeBtn');
  if (addBtn) {
    addBtn.addEventListener('click', () => {
      openEmployeeModal(null, container, departments);
    });
  }

  // Modal close on overlay click
  document.getElementById('hrModal').addEventListener('click', (e) => {
    if (e.target.id === 'hrModal') closeHRModal();
  });
}

function renderActiveTab(container, employees, departments, attendanceToday, today) {
  const tabContent = document.getElementById('hrTabContent');
  if (activeTab === 'employees') {
    renderEmployeesList(tabContent, container, employees, departments);
  } else {
    renderAttendanceList(tabContent, container, employees, departments, attendanceToday, today);
  }
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

function requestCameraStream() {
  return navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
}

function stopMediaStream(video) {
  if (video && video.srcObject) {
    const stream = video.srcObject;
    stream.getTracks().forEach(track => track.stop());
    video.srcObject = null;
  }
}

function waitForVideoReady(video) {
  return new Promise(resolve => {
    if (video.readyState >= 3) {
      return resolve();
    }
    const listener = () => resolve();
    video.addEventListener('loadeddata', listener, { once: true });
    setTimeout(resolve, 2500);
  });
}

async function getFingerprintCredentialId(employee) {
  const b = employee?.biometric;
  let fpCred = null;

  if (Array.isArray(b)) {
    fpCred = b.find(x => x.type === 'fingerprint');
  } else if (b && b.type === 'fingerprint') {
    fpCred = b;
  }

  if (!fpCred) {
    throw new Error('Nenhuma impressão digital cadastrada para este funcionário.');
  }

  const credentialId = fpCred.credentialId || fpCred.id || fpCred.template;
  if (!credentialId) {
    throw new Error('Autenticador do dispositivo não encontrado para este funcionário.');
  }

  return credentialId;
}

function getFacialTemplate(employee) {
  const biometrics = Array.isArray(employee?.biometric)
    ? employee.biometric
    : employee?.biometric ? [employee.biometric] : [];
  const facialCredential = biometrics.find(item => item.type === 'facial');
  if (!facialCredential?.template) {
    throw new Error('Este funcionário não tem um rosto registado.');
  }
  return facialCredential.template;
}

async function performBiometricScan(method, employee, onStatus = () => {}) {
  if (method === 'facial') {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error('Câmera não suportada neste navegador.');
    }

    const stream = await requestCameraStream();
    const video = document.createElement('video');
    video.autoplay = true;
    video.playsInline = true;
    video.srcObject = stream;

    try {
      await waitForVideoReady(video);
      if (!video.videoWidth || !video.videoHeight) {
        throw new Error('A câmera não disponibilizou uma imagem válida.');
      }

      onStatus('A validar o rosto no dispositivo...');
      await sleep(500);
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) throw new Error('Não foi possível preparar a imagem da câmera.');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      const result = await biometricService.verifyFace(canvas, getFacialTemplate(employee));
      if (!result.verified) {
        throw new Error('O rosto capturado não corresponde ao rosto registado.');
      }
      return { method: 'facial', similarity: result.similarity };
    } finally {
      stopMediaStream(video);
    }
  }

  if (method === 'fingerprint') {
    const credentialId = await getFingerprintCredentialId(employee);
    onStatus('A aguardar confirmação no autenticador do dispositivo...');
    const assertionData = await biometricService.verifyCredential({
      credentialId,
      onStatus,
    });

    if (!assertionData) {
      throw new Error('Falha na verificação do autenticador do dispositivo.');
    }

    return { method: 'fingerprint' };
  }

  throw new Error('Método de autenticação inválido.');
}

function employeeHasBiometric(employee, type) {
  if (!employee) return false;
  const b = employee.biometric;
  if (!b) return false;
  if (Array.isArray(b)) return b.some(x => x.type === type);
  if (typeof b === 'object') return b.type === type;
  return false;
}

function renderEmployeesList(container, parentContainer, employees, departments) {
  container.innerHTML = `
    <div class="table-container">
      <table class="data-table" id="employeesTable">
        <thead>
          <tr>
            <th>${t('lbl.name')}</th>
            <th>Departamento</th>
            <th>Cargo</th>
            <th>Admissão</th>
            <th>${t('lbl.status')}</th>
            <th>${t('lbl.actions')}</th>
          </tr>
        </thead>
        <tbody>
          ${employees.map(e => {
            const dept = departments.find(d => d.id === e.department_id);
            return `
            <tr class="${e.status === 'inactive' ? 'inactive-row' : ''}">
              <td>
                <div>
                  <strong>${e.name}</strong>
                  <div style="font-size:12px;color:var(--color-text-muted);">${e.email}</div>
                </div>
              </td>
              <td><span class="badge badge-navy">${dept ? dept.name : 'N/A'}</span></td>
              <td>${e.role}</td>
              <td>${formatDate(e.admission_date)}</td>
              <td><span class="badge badge-${e.status === 'active' ? 'confirmed' : 'checked-out'}">${STATUS_LABELS[e.status]}</span></td>
              <td>
                <div style="display:flex;gap:4px;">
                  <button class="btn btn-ghost btn-icon edit-emp-btn" data-id="${e.id}" title="Editar">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                  </button>
                  <button class="btn btn-ghost btn-icon delete-emp-btn" data-id="${e.id}" title="Excluir" style="color:var(--color-cancelled);">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path></svg>
                  </button>
                </div>
              </td>
            </tr>
          `}).join('')}
          ${employees.length === 0 ? `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhum funcionário registado.</td></tr>` : ''}
        </tbody>
      </table>
    </div>
  `;

  // Employee action events
  container.addEventListener('click', (e) => {
    const editBtn = e.target.closest('.edit-emp-btn');
    const deleteBtn = e.target.closest('.delete-emp-btn');

    if (editBtn) {
      const emp = store.getEmployeeById(editBtn.dataset.id);
      if (emp) openEmployeeModal(emp, parentContainer, departments);
    }
    if (deleteBtn) {
      if (confirm('Tem a certeza de que pretende eliminar este funcionário?')) {
        store.deleteEmployee(deleteBtn.dataset.id);
        renderHR(parentContainer);
      }
    }
  });
}

function renderAttendanceList(container, parentContainer, employees, departments, attendanceToday, today) {
  // Only show active employees in the attendance list
  const activeEmployees = employees.filter(e => e.status === 'active');
  
  // Sort by department, then name
  activeEmployees.sort((a, b) => {
    if (a.department_id !== b.department_id) {
      return a.department_id.localeCompare(b.department_id);
    }
    return a.name.localeCompare(b.name);
  });

  const nowTime = formatAppTime(new Date());

  container.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:var(--space-md);">
      <h3>Ponto — Hoje (${formatDate(today)})</h3>
      <div style="font-size:14px; color:var(--color-text-light);">Hora Atual: <strong>${nowTime}</strong></div>
    </div>
    <div class="table-container">
      <table class="data-table" id="attendanceTable">
        <thead>
          <tr>
            <th>Funcionário</th>
            <th>Departamento</th>
            <th>Status (Hoje)</th>
            <th>Entrada</th>
            <th>Saída</th>
            <th>Ponto / Ações</th>
          </tr>
        </thead>
        <tbody>
          ${activeEmployees.map(e => {
            const dept = departments.find(d => d.id === e.department_id);
            const record = attendanceToday.find(a => a.employee_id === e.id);
            const status = record ? record.status : null;
            
            let statusBadge = '<span class="badge badge-checked-out">Não Registrado</span>';
            if (status) {
              const bgClass = status === 'working' ? 'pending' : status === 'completed' ? 'confirmed' : 'checked-in';
              statusBadge = `<span class="badge badge-${bgClass}">${ATTENDANCE_STATUS_LABELS[status]}</span>`;
            }

            return `
            <tr>
              <td>
                <div>
                  <strong>${e.name}</strong>
                  <div style="font-size:12px;color:var(--color-text-muted);">${e.role}</div>
                </div>
              </td>
              <td>${dept ? dept.name : 'N/A'}</td>
              <td>${statusBadge}</td>
              <td><strong>${record && record.time_in ? record.time_in : '--:--'}</strong></td>
              <td><strong>${record && record.time_out ? record.time_out : '--:--'}</strong></td>
              <td>
                <div style="display:flex;gap:8px;">
                  ${!record ? `
                    <button class="btn btn-sm btn-primary punch-in-btn" data-id="${e.id}">Registrar Entrada</button>
                    <button class="btn btn-sm btn-ghost special-status-btn" data-id="${e.id}" title="Folga/Férias/Falta">Opções</button>
                  ` : ''}
                  ${status === 'working' ? `
                    <button class="btn btn-sm btn-secondary punch-out-btn" data-id="${record.id}">Registrar Saída</button>
                  ` : ''}
                  ${(status && status !== 'working') ? `
                    <button class="btn btn-ghost btn-sm edit-att-btn" data-id="${record.id}" title="Editar Registo">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path></svg>
                    </button>
                  ` : ''}
                </div>
              </td>
            </tr>
          `}).join('')}
          ${activeEmployees.length === 0 ? `<tr><td colspan="6" style="text-align:center;padding:40px;color:var(--color-text-muted);">Nenhum funcionário ativo.</td></tr>` : ''}
        </tbody>
      </table>
    </div>
  `;

  // Attendance action events
  container.addEventListener('click', (e) => {
    const punchInBtn = e.target.closest('.punch-in-btn');
    const punchOutBtn = e.target.closest('.punch-out-btn');
    const specialStatusBtn = e.target.closest('.special-status-btn');
    const editAttBtn = e.target.closest('.edit-att-btn');

    if (punchInBtn) {
      const emp = store.getEmployeeById(punchInBtn.dataset.id);
      if (emp) {
        if (employeeHasBiometric(emp, 'fingerprint')) {
          punchInBtn.textContent = '⏳ Lendo...';
          punchInBtn.disabled = true;
          performBiometricScan('fingerprint', emp, (msg) => {}).then(() => {
            const time = formatAppTime(new Date());
            store.addAttendanceRecord({
              employee_id: emp.id,
              employee_name: emp.name,
              date: today,
              time_in: time,
              time_out: '',
              status: 'working',
              notes: 'Entrada registada pelo autenticador do dispositivo (WebAuthn)',
              biometric_method: 'fingerprint',
              biometric_device: 'autenticador do dispositivo',
            });
            renderHR(parentContainer);
          }).catch(err => {
            alert('Falha na verificação biométrica: ' + err.message);
            punchInBtn.textContent = 'Registrar Entrada';
            punchInBtn.disabled = false;
          });
        } else if (employeeHasBiometric(emp, 'facial')) {
          openAttendanceModal(null, emp, today, parentContainer);
        } else {
          alert('Este funcionário não tem um método biométrico registado. Configure o autenticador do dispositivo ou o rosto no perfil do funcionário.');
          openAttendanceModal(null, emp, today, parentContainer);
        }
      }
    }
    
    if (punchOutBtn) {
      const record = store.getAttendanceRecords().find(r => r.id === punchOutBtn.dataset.id);
      if (record) {
        const emp = store.getEmployeeById(record.employee_id);
        if (emp) {
          openAttendanceModal(record, emp, today, parentContainer, 'punchOut');
        }
      }
    }

    if (specialStatusBtn) {
      const emp = store.getEmployeeById(specialStatusBtn.dataset.id);
      if (emp) openAttendanceModal(null, emp, today, parentContainer);
    }

    if (editAttBtn) {
      const record = store.getAttendanceRecords().find(r => r.id === editAttBtn.dataset.id);
      if (record) {
        const emp = store.getEmployeeById(record.employee_id);
        openAttendanceModal(record, emp, today, parentContainer);
      }
    }
  });
}

function openEmployeeModal(employee, parentContainer, departments) {
  const isEdit = !!employee;
  const modal = document.getElementById('hrModal');
  const content = document.getElementById('hrModalContent');
  const today = new Date().toISOString().split('T')[0];
  const biometricType = isEdit ? employee.biometric?.type || '' : '';
  const biometricId = isEdit ? employee.biometric?.id || '' : '';
  const biometricNote = isEdit ? employee.biometric?.note || '' : '';
  const biometricTemplate = isEdit ? employee.biometric?.template || '' : '';

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isEdit ? 'Editar Funcionário' : 'Novo Funcionário'}</h2>
      <button class="modal-close" id="closeEmpModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <div id="empBiometricInfo" style="background:var(--color-cream);padding:12px;border-radius:var(--radius-md);margin-bottom:16px;font-size:13px;color:var(--color-text-muted);">
        <strong>${iconSvg('lock')} Autenticadores Biométricos:</strong>
        <div id="empBiometricStatus">Detectando...</div>
      </div>
      <form id="empForm">
        <div class="form-group">
          <label class="form-label">Nome Completo *</label>
          <input type="text" class="form-input" id="empName" value="${isEdit ? employee.name : ''}" required placeholder="Nome completo">
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Email *</label>
            <input type="email" class="form-input" id="empEmail" value="${isEdit ? employee.email : ''}" required placeholder="email@exemplo.com">
          </div>
          <div class="form-group">
            <label class="form-label">Telefone</label>
            <input type="tel" class="form-input" id="empPhone" value="${isEdit ? employee.phone : ''}" autocomplete="tel" placeholder="+245 9X XXX XX XX">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Departamento *</label>
            <select class="form-select" id="empDept" required>
              ${departments.map(d => `<option value="${d.id}" ${isEdit && employee.department_id === d.id ? 'selected' : ''}>${d.name}</option>`).join('')}
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Cargo *</label>
            <input type="text" class="form-input" id="empRole" value="${isEdit ? employee.role : ''}" required placeholder="Ex: Recepcionista">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Data de Admissão *</label>
            <input type="date" class="form-input" id="empAdmission" value="${isEdit ? employee.admission_date : today}" required>
          </div>
          <div class="form-group">
            <label class="form-label">Status *</label>
            <select class="form-select" id="empStatus" required>
              <option value="active" ${isEdit && employee.status === 'active' ? 'selected' : ''}>Ativo</option>
              <option value="inactive" ${isEdit && employee.status === 'inactive' ? 'selected' : ''}>Inativo</option>
            </select>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Métodos de Autenticação</label>
            <div style="display:flex;gap:12px;align-items:center;">
              <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" id="empBiometricFingerprint" ${employeeHasBiometric(employee,'fingerprint') ? 'checked' : ''} /> Autenticador do dispositivo</label>
              <label style="display:flex;gap:6px;align-items:center;"><input type="checkbox" id="empBiometricFacial" ${employeeHasBiometric(employee,'facial') ? 'checked' : ''} /> Reconhecimento Facial</label>
            </div>
          </div>
          <div class="form-group">
            <label class="form-label">IDs / Perfis Biométricos</label>
            <input type="text" class="form-input" id="empBiometricIdFingerprint" value="${isEdit && Array.isArray(employee.biometric) ? (employee.biometric.find(b=>b.type==='fingerprint')?.id||'') : (isEdit && employee.biometric?.type==='fingerprint' ? employee.biometric.id||'' : '')}" placeholder="ID do autenticador local" />
            <input type="text" class="form-input" id="empBiometricIdFacial" value="${isEdit && Array.isArray(employee.biometric) ? (employee.biometric.find(b=>b.type==='facial')?.id||'') : (isEdit && employee.biometric?.type==='facial' ? employee.biometric.id||'' : '')}" placeholder="ID / referência facial" style="margin-top:8px;" />
          </div>
        </div>
        <div class="form-group biometric-controls" id="empBiometricControls" style="margin-bottom:16px;">
          <label class="form-label">Capturas Biométricas</label>
          <div id="biometricStatus" style="font-size:13px;color:var(--color-text-light);margin-bottom:8px;">Use os botões abaixo para capturar os métodos selecionados.</div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px;">
            <button type="button" class="btn btn-secondary btn-sm" id="captureFingerprintBtn">Registar autenticador do dispositivo</button>
            <button type="button" class="btn btn-secondary btn-sm" id="captureFacialBtn">Capturar Reconhecimento Facial</button>
          </div>
          <div id="biometricPreview" style="display:none;flex-direction:column;gap:10px;">
            <video id="biometricVideo" autoplay playsinline style="width:100%;max-width:320px;border-radius:12px;border:1px solid var(--color-border-light);"></video>
            <button type="button" class="btn btn-sm btn-outline" id="capturePhotoBtn" style="display:none;">Capturar Foto</button>
          </div>
        </div>
        <input type="hidden" id="empBiometricTemplateFingerprint" value="${isEdit && Array.isArray(employee.biometric) ? (employee.biometric.find(b=>b.type==='fingerprint')?.template||'') : (isEdit && employee.biometric?.type==='fingerprint' ? employee.biometric.template||'' : '')}">
        <input type="hidden" id="empBiometricTemplateFacial" value="${isEdit && Array.isArray(employee.biometric) ? (employee.biometric.find(b=>b.type==='facial')?.template||'') : (isEdit && employee.biometric?.type==='facial' ? employee.biometric.template||'' : '')}">
        <div class="form-group" style="margin-bottom:0;">
          <label class="form-label">Notas Biométricas</label>
          <textarea class="form-textarea" id="empBiometricNote" placeholder="Ex: cadastrado em 2 de Junho...">${biometricNote}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelEmpBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">${isEdit ? 'Guardar' : 'Adicionar'}</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Detect and display available biometric authenticators
  (async () => {
    try {
      const statusEl = document.getElementById('empBiometricStatus');
      const sysInfo = await biometricService.getSystemInfo();
      const methods = await biometricService.getAvailableBiometricMethods();
      if (statusEl) {
        statusEl.textContent = methods;
      }
      // Also log for debugging
      await biometricService.logBiometricState();
    } catch (err) {
      console.error('Error detecting biometric authenticators:', err);
    }
  })();

  const biometricFingerprintCheckbox = document.getElementById('empBiometricFingerprint');
  const biometricFacialCheckbox = document.getElementById('empBiometricFacial');
  const biometricControls = document.getElementById('empBiometricControls');
  const biometricStatus = document.getElementById('biometricStatus');
  const biometricIdFingerprintInput = document.getElementById('empBiometricIdFingerprint');
  const biometricIdFacialInput = document.getElementById('empBiometricIdFacial');
  const biometricTemplateFingerprintInput = document.getElementById('empBiometricTemplateFingerprint');
  const biometricTemplateFacialInput = document.getElementById('empBiometricTemplateFacial');
  const biometricNoteInput = document.getElementById('empBiometricNote');
  const captureFingerprintBtn = document.getElementById('captureFingerprintBtn');
  const captureFacialBtn = document.getElementById('captureFacialBtn');
  const biometricPreview = document.getElementById('biometricPreview');
  const biometricVideo = document.getElementById('biometricVideo');
  const capturePhotoBtn = document.getElementById('capturePhotoBtn');

  function updateBiometricSection() {
    const fp = biometricFingerprintCheckbox.checked;
    const fc = biometricFacialCheckbox.checked;
    biometricControls.style.display = (fp || fc) ? 'block' : 'none';
    if (fp && fc) {
      biometricStatus.textContent = 'Métodos selecionados: autenticador do dispositivo e reconhecimento facial.';
    } else if (fp) {
      biometricStatus.textContent = 'Método selecionado: autenticador do dispositivo.';
    } else if (fc) {
      biometricStatus.textContent = 'Método selecionado: Reconhecimento Facial.';
    } else {
      biometricStatus.textContent = 'Nenhum método biométrico selecionado.';
    }
    captureFingerprintBtn.disabled = !fp;
    captureFacialBtn.disabled = !fc;
    if (!fc) {
      stopMediaStream(biometricVideo);
      biometricPreview.style.display = 'none';
      capturePhotoBtn.style.display = 'none';
    }
  }

  biometricFingerprintCheckbox.addEventListener('change', updateBiometricSection);
  biometricFacialCheckbox.addEventListener('change', updateBiometricSection);
  updateBiometricSection();

  captureFingerprintBtn.addEventListener('click', async () => {
    biometricStatus.textContent = 'A preparar o autenticador do dispositivo...';
    captureFingerprintBtn.disabled = true;

    try {
      const empNameInput = document.getElementById('empName').value || 'Funcionário';
      const empEmailInput = document.getElementById('empEmail').value || 'user@dunia.com';

      const credentialData = await biometricService.registerCredential({
        username: empEmailInput,
        displayName: empNameInput,
        onStatus: (msg) => {
          biometricStatus.textContent = msg;
        }
      });

      if (!credentialData) {
        throw new Error('Registro cancelado ou falhou.');
      }

      const fingerprintId = credentialData.credentialId;

      biometricIdFingerprintInput.value = fingerprintId;
      biometricTemplateFingerprintInput.value = fingerprintId;
      biometricNoteInput.value = 'Autenticador local registado através de WebAuthn.';
      setStatusIcon(biometricStatus, 'circleCheck', 'Autenticador do dispositivo registado com sucesso.');
      biometricStatus.style.color = 'var(--color-confirmed)';
    } catch (err) {
      setStatusIcon(biometricStatus, 'circleAlert', `Erro: ${err.message}`);
      biometricStatus.style.color = 'var(--color-cancelled)';
      console.error(err);
    } finally {
      captureFingerprintBtn.disabled = false;
    }
  });

  captureFacialBtn.addEventListener('click', async () => {
    biometricStatus.textContent = 'Acessando câmera...';
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Câmera não suportada');
      }
      const stream = await requestCameraStream();
      biometricVideo.srcObject = stream;
      biometricPreview.style.display = 'flex';
      capturePhotoBtn.style.display = 'inline-flex';
      biometricStatus.textContent = 'Posicione o rosto e selecione «Capturar Foto».';
      await waitForVideoReady(biometricVideo);
    } catch (err) {
      biometricPreview.style.display = 'none';
      capturePhotoBtn.style.display = 'none';
      biometricStatus.textContent = 'Não foi possível acessar a câmera.';
      console.error(err);
    }
  });

  capturePhotoBtn.addEventListener('click', async () => {
    capturePhotoBtn.disabled = true;
    try {
      biometricStatus.textContent = 'A extrair o modelo facial localmente...';
      const canvas = document.createElement('canvas');
      canvas.width = biometricVideo.videoWidth;
      canvas.height = biometricVideo.videoHeight;
      if (!canvas.width || !canvas.height) {
        throw new Error('A câmera ainda não disponibilizou uma imagem.');
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Não foi possível preparar a imagem da câmera.');
      ctx.drawImage(biometricVideo, 0, 0, canvas.width, canvas.height);
      const descriptor = await biometricService.extractFaceDescriptor(canvas);
      stopMediaStream(biometricVideo);
      biometricPreview.style.display = 'none';
      capturePhotoBtn.style.display = 'none';
      biometricIdFacialInput.value = biometricIdFacialInput.value || `face-${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`;
      biometricTemplateFacialInput.value = JSON.stringify(descriptor);
      biometricNoteInput.value = 'Modelo facial criado localmente no navegador.';
      biometricStatus.textContent = 'Modelo facial registado localmente com sucesso.';
      biometricStatus.style.color = 'var(--color-confirmed)';
    } catch (err) {
      biometricStatus.textContent = `Não foi possível registar o rosto: ${err.message}`;
      biometricStatus.style.color = 'var(--color-cancelled)';
      console.error(err);
    } finally {
      capturePhotoBtn.disabled = false;
    }
  });

  document.getElementById('closeEmpModal').addEventListener('click', closeHRModal);
  document.getElementById('cancelEmpBtn').addEventListener('click', closeHRModal);

  document.getElementById('empForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const methods = [];
    if (biometricFingerprintCheckbox.checked) {
      if (!biometricIdFingerprintInput.value || !biometricTemplateFingerprintInput.value) {
        alert('Registe o autenticador do dispositivo antes de guardar o funcionário.');
        return;
      }
      methods.push({
        type: 'fingerprint',
        id: biometricIdFingerprintInput.value,
        credentialId: biometricIdFingerprintInput.value,
        template: biometricIdFingerprintInput.value,
        note: biometricNoteInput.value,
        device: 'autenticador do dispositivo',
        registeredAt: new Date().toISOString(),
      });
    }
    if (biometricFacialCheckbox.checked) {
      if (!biometricTemplateFacialInput.value) {
        alert('Registe o rosto do funcionário antes de guardar.');
        return;
      }
      methods.push({
        type: 'facial',
        id: biometricIdFacialInput.value || `face-${crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)}`,
        template: biometricTemplateFacialInput.value,
        note: biometricNoteInput.value,
        device: 'câmera',
        registeredAt: new Date().toISOString(),
      });
    }

    const biometricData = methods.length === 0 ? null : (methods.length === 1 ? methods[0] : methods);

    const data = {
      name: document.getElementById('empName').value,
      email: document.getElementById('empEmail').value,
      phone: document.getElementById('empPhone').value,
      department_id: document.getElementById('empDept').value,
      role: document.getElementById('empRole').value,
      admission_date: document.getElementById('empAdmission').value,
      status: document.getElementById('empStatus').value,
      biometric: biometricData,
      auth_methods: methods.map(m => m.type),
    };

    if (isEdit) {
      store.updateEmployee(employee.id, data);
    } else {
      store.addEmployee(data);
    }

    closeHRModal();
    renderHR(parentContainer);
  });
}

function openAttendanceModal(record, employee, todayDate, parentContainer, action = 'manual') {
  const isEdit = !!record;
  const isPunchOut = action === 'punchOut';
  let punchOutVerified = false;
  const modal = document.getElementById('hrModal');
  const content = document.getElementById('hrModalContent');
  const hasFP = employeeHasBiometric(employee, 'fingerprint');
  const hasFace = employeeHasBiometric(employee, 'facial');
  const biometricHint = hasFP && hasFace ? 'Métodos registados: autenticador do dispositivo e reconhecimento facial.' : hasFP ? 'Método registado: autenticador do dispositivo.' : hasFace ? 'Método registado: reconhecimento facial.' : 'Nenhum método biométrico registado para este funcionário.';

  const statuses = isPunchOut ? [
    { value: 'completed', label: 'Concluído (Saída)' },
  ] : isEdit ? [
    { value: 'working', label: 'Trabalhando (Registrar apenas Entrada)' },
    { value: 'completed', label: 'Concluído (Entrada e Saída)' },
    { value: 'day_off', label: 'Folga' },
    { value: 'vacation', label: 'Férias' },
    { value: 'absent', label: 'Falta' },
  ] : [
    { value: 'day_off', label: 'Folga' },
    { value: 'vacation', label: 'Férias' },
    { value: 'absent', label: 'Falta' },
  ];

  content.innerHTML = `
    <div class="modal-header">
      <h2>${isPunchOut ? 'Registo de Saída Biométrica' : isEdit ? 'Editar Registo de Ponto' : 'Registo de Entrada Biométrica'}</h2>
      <button class="modal-close" id="closeAttModal">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="6" x2="6" y2="18"></line><line x1="6" y1="6" x2="18" y2="18"></line></svg>
      </button>
    </div>
    <div class="modal-body">
      <div style="background:var(--color-cream);padding:var(--space-md);border-radius:var(--radius-md);margin-bottom:var(--space-lg);">
        <strong>${employee.name}</strong><br>
        <span style="font-size:13px;color:var(--color-text-light);">${employee.role}</span><br>
        <span style="font-size:12px;color:var(--color-text-light);">${biometricHint}</span>
        <div id="attendanceBiometricStatus" style="margin-top:8px; font-size:12px; color:var(--color-text-muted); font-style:italic;">Detectando autenticadores...</div>
      </div>
      <form id="attForm">
        <div class="form-group">
          <label class="form-label">Status do Dia *</label>
          <select class="form-select" id="attStatus" required>
            ${statuses.map(s => `<option value="${s.value}" ${isEdit && record.status === s.value ? 'selected' : (!isEdit && s.value === 'day_off' ? 'selected' : '')}>${s.label}</option>`).join('')}
          </select>
        </div>
        ${(!isEdit || isPunchOut) ? `
          <div style="background:var(--color-surface);padding:12px;border-radius:var(--radius-md);margin-bottom:16px;border:1px solid var(--color-border-light);">
            <label class="form-label">Autenticação Biométrica</label>
            <div id="biometricStatus" style="font-size:13px;color:var(--color-text-light);margin-bottom:12px;">Escolha um método de autenticação abaixo</div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-secondary btn-sm biometric-punch-btn" data-method="fingerprint">Autenticador do dispositivo</button>
              <button type="button" class="btn btn-secondary btn-sm biometric-punch-btn" data-method="facial">Reconhecimento Facial</button>
            </div>
            <div id="attendanceBiometricPreview" style="display:none; flex-direction:column; gap:10px; margin-top:12px;">
              <video id="attendanceBiometricVideo" autoplay playsinline style="width:100%;max-width:280px;border-radius:8px;border:2px solid var(--color-primary);"></video>
              <button type="button" class="btn btn-sm btn-primary" id="attendanceCapturePhotoBtn" style="display:none;">Capturar Foto</button>
            </div>
            <div id="attendanceFingerprintWrapper" style="display:none; margin-top:12px; padding:14px; border-radius:12px; background:rgba(0,0,0,0.04); border:1px dashed var(--color-primary);">
              <div id="attendanceFingerprintText" style="font-size:13px; color:var(--color-text-light); display:flex; align-items:center; gap:10px;">
                ${iconSvg('fingerprint', 18)}
                <span>Abra o leitor de impressão digital e clique em "Iniciar Leitura".</span>
              </div>
              <button type="button" class="btn btn-sm btn-primary" id="attendanceFingerprintActionBtn" style="margin-top:10px;">Iniciar Leitura</button>
            </div>
          </div>
        ` : ''}
        <div class="form-row" id="timeFields" style="display: ${isEdit && (record.status === 'working' || record.status === 'completed') ? 'grid' : 'none'};">
          <div class="form-group">
            <label class="form-label">Hora Entrada</label>
            <input type="time" class="form-input" id="attTimeIn" value="${isEdit ? record.time_in : ''}" ${isPunchOut ? 'readonly' : ''}>
          </div>
          <div class="form-group">
            <label class="form-label">Hora Saída</label>
            <input type="time" class="form-input" id="attTimeOut" value="${isPunchOut ? new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: false }) : (isEdit ? record.time_out : '')}" ${isPunchOut ? 'readonly' : ''}>
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Observações</label>
          <textarea class="form-textarea" id="attNotes" placeholder="Notas adicionais...">${isEdit ? record.notes || '' : ''}</textarea>
        </div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelAttBtn">${t('btn.cancel')}</button>
          <button type="submit" class="btn btn-primary">Guardar Registo</button>
        </div>
      </form>
    </div>
  `;

  modal.style.display = 'flex';

  // Detect and display available biometric authenticators
  (async () => {
    try {
      const statusEl = document.getElementById('attendanceBiometricStatus');
      const detected = await biometricService.detectAuthenticators();
      if (statusEl) {
        if (detected.platformAuthenticator) {
          const platform = await biometricService.detectPlatform();
          setStatusIcon(statusEl, 'circleCheck', `Disponível: ${platform.biometricCapabilities.join(', ') || 'Autenticador local do dispositivo'}`);
        } else {
          setStatusIcon(statusEl, 'circleAlert', 'Nenhum autenticador local compatível detetado');
        }
      }
    } catch (err) {
      console.error('Error detecting biometric authenticators:', err);
    }
  })();

  const statusSelect = document.getElementById('attStatus');
  const timeFields = document.getElementById('timeFields');
  const biometricStatusEl = document.getElementById('biometricStatus');
  const biometricPreview = document.getElementById('attendanceBiometricPreview');
  const fingerprintWrapper = document.getElementById('attendanceFingerprintWrapper');
  const fingerprintText = document.getElementById('attendanceFingerprintText');
  const fingerprintActionBtn = document.getElementById('attendanceFingerprintActionBtn');
  const biometricVideo = document.getElementById('attendanceBiometricVideo');
  const capturePhotoBtn = document.getElementById('attendanceCapturePhotoBtn');

  statusSelect.addEventListener('change', () => {
    const val = statusSelect.value;
    if (val === 'working' || val === 'completed') {
      timeFields.style.display = 'grid';
    } else {
      timeFields.style.display = 'none';
    }
  });

  if (!isEdit) {
    statusSelect.dispatchEvent(new Event('change'));
  }

  document.getElementById('closeAttModal').addEventListener('click', () => {
    stopMediaStream(biometricVideo);
    closeHRModal();
  });
  document.getElementById('cancelAttBtn').addEventListener('click', () => {
    stopMediaStream(biometricVideo);
    closeHRModal();
  });

  const biometricButtons = content.querySelectorAll('.biometric-punch-btn');

  biometricButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const method = btn.dataset.method;
      
      // Check if employee has this biometric method registered
      const hasAny = employeeHasBiometric(employee, 'fingerprint') || employeeHasBiometric(employee, 'facial');
      if (hasAny && !employeeHasBiometric(employee, method)) {
        const registered = [];
      if (employeeHasBiometric(employee, 'fingerprint')) registered.push('autenticador do dispositivo');
        if (employeeHasBiometric(employee, 'facial')) registered.push('reconhecimento facial');
        setStatusIcon(biometricStatusEl, 'circleAlert', `Este funcionário foi cadastrado apenas com: ${registered.join(' e ')}. Use o método correto.`);
        biometricStatusEl.style.color = 'var(--color-cancelled)';
        return;
      }

      // Disable all buttons during processing
      biometricButtons.forEach(b => b.disabled = true);
      btn.style.opacity = '0.6';

      try {
        if (method === 'facial') {
          biometricStatusEl.innerHTML = `${iconSvg('camera')} Acessando câmera...`;
          biometricStatusEl.style.color = 'var(--color-text-light)';
          
          if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
            throw new Error('Câmera não suportada neste navegador.');
          }

          try {
            const stream = await requestCameraStream();
            biometricVideo.srcObject = stream;
            biometricPreview.style.display = 'flex';
            capturePhotoBtn.style.display = 'inline-flex';
            await waitForVideoReady(biometricVideo);
            
            setStatusIcon(biometricStatusEl, 'circleCheck', 'Câmera ativa. Posicione o rosto e clique em "Capturar Foto"');
            biometricStatusEl.style.color = 'var(--color-confirmed)';

            // Wait for photo capture
            const verification = await new Promise((resolve, reject) => {
              const onCapture = async () => {
                try {
                  const canvas = document.createElement('canvas');
                  canvas.width = biometricVideo.videoWidth;
                  canvas.height = biometricVideo.videoHeight;
                  if (!canvas.width || !canvas.height) {
                    throw new Error('A câmera ainda não disponibilizou uma imagem.');
                  }
                  const ctx = canvas.getContext('2d');
                  if (!ctx) throw new Error('Não foi possível preparar a imagem da câmera.');
                  ctx.drawImage(biometricVideo, 0, 0, canvas.width, canvas.height);
                  const verification = await biometricService.verifyFace(canvas, getFacialTemplate(employee));
                  if (!verification.verified) {
                    throw new Error('O rosto capturado não corresponde ao rosto registado.');
                  }

                  stopMediaStream(biometricVideo);
                  biometricPreview.style.display = 'none';
                  capturePhotoBtn.style.display = 'none';
                  capturePhotoBtn.removeEventListener('click', onCapture);
                  resolve(verification);
                } catch (e) {
                  stopMediaStream(biometricVideo);
                  biometricPreview.style.display = 'none';
                  capturePhotoBtn.style.display = 'none';
                  capturePhotoBtn.removeEventListener('click', onCapture);
                  reject(e);
                }
              };

              const onTimeout = () => {
                capturePhotoBtn.removeEventListener('click', onCapture);
                stopMediaStream(biometricVideo);
                biometricPreview.style.display = 'none';
                capturePhotoBtn.style.display = 'none';
                reject(new Error('Tempo esgotado para captura facial.'));
              };

              capturePhotoBtn.addEventListener('click', onCapture);
              setTimeout(onTimeout, 60000); // 60 second timeout
            });

            // Registar entrada ou saída com reconhecimento facial
            const now = formatAppTime(new Date());
            if (isPunchOut) {
              punchOutVerified = true;
              store.updateAttendanceRecord(record.id, {
                time_out: now,
                status: 'completed',
                notes: (record.notes ? record.notes + '\\n' : '') + 'Saída registada por reconhecimento facial',
                biometric_method: 'facial',
                biometric_device: 'câmera',
                biometric_match_score: Number(verification.similarity.toFixed(3)),
              });
              setStatusIcon(biometricStatusEl, 'circleCheck', 'Saída registada com reconhecimento facial!');
            } else {
              const data = {
                employee_id: employee.id,
                employee_name: employee.name,
                date: todayDate,
                time_in: now,
                time_out: '',
                status: 'working',
                notes: 'Entrada registada por reconhecimento facial',
                biometric_method: 'facial',
                biometric_device: 'câmera',
                biometric_match_score: Number(verification.similarity.toFixed(3)),
              };
              store.addAttendanceRecord(data);
              setStatusIcon(biometricStatusEl, 'circleCheck', 'Entrada registada com sucesso!');
            }
            biometricStatusEl.style.color = 'var(--color-confirmed)';
            
            setTimeout(() => {
              closeHRModal();
              renderHR(parentContainer);
            }, 1500);
            return;
          } catch (cameraErr) {
            stopMediaStream(biometricVideo);
            biometricPreview.style.display = 'none';
            capturePhotoBtn.style.display = 'none';
            throw cameraErr;
          }
        }

        if (method === 'fingerprint') {
          fingerprintWrapper.style.display = 'block';
          fingerprintActionBtn.style.display = 'none'; // Esconder o botão, pois aguardará automaticamente
          fingerprintText.textContent = 'Aguardando confirmação no autenticador do dispositivo...';
          biometricStatusEl.textContent = 'Confirme a sua identidade no dispositivo...';
          biometricStatusEl.style.color = 'var(--color-pending)';

          const processFingerprint = async () => {
            try {
              await performBiometricScan('fingerprint', employee, (msg) => {
                biometricStatusEl.textContent = msg;
                biometricStatusEl.style.color = 'var(--color-text-light)';
              });

              setStatusIcon(fingerprintText, 'circleCheck', 'Verificação concluída com sucesso.');
              const now = formatAppTime(new Date());
              if (isPunchOut) {
                punchOutVerified = true;
                store.updateAttendanceRecord(record.id, {
                  time_out: now,
                  status: 'completed',
                  notes: (record.notes ? record.notes + '\\n' : '') + 'Saída registada pelo autenticador do dispositivo (WebAuthn)',
                  biometric_method: 'fingerprint',
                  biometric_device: 'autenticador do dispositivo',
                });
                setStatusIcon(biometricStatusEl, 'circleCheck', 'Saída registada pelo autenticador do dispositivo');
              } else {
                const data = {
                  employee_id: employee.id,
                  employee_name: employee.name,
                  date: todayDate,
                  time_in: now,
                  time_out: '',
                  status: 'working',
                  notes: 'Ponto registado pelo autenticador do dispositivo (WebAuthn)',
                  biometric_method: 'fingerprint',
                  biometric_device: 'autenticador do dispositivo',
                };
                store.addAttendanceRecord(data);
                setStatusIcon(biometricStatusEl, 'circleCheck', 'Entrada registada pelo autenticador do dispositivo');
              }
              biometricStatusEl.style.color = 'var(--color-confirmed)';
              setTimeout(() => {
                stopMediaStream(biometricVideo);
                biometricPreview.style.display = 'none';
                capturePhotoBtn.style.display = 'none';
                fingerprintWrapper.style.display = 'none';
                closeHRModal();
                renderHR(parentContainer);
              }, 1500);
            } catch (err) {
              const errorMsg = err.message || 'Erro ao verificar o autenticador do dispositivo.';
              setStatusIcon(fingerprintText, 'circleAlert', 'Falha na verificação do autenticador.');
              setStatusIcon(biometricStatusEl, 'circleAlert', errorMsg);
              biometricStatusEl.style.color = 'var(--color-cancelled)';
              fingerprintActionBtn.style.display = 'inline-flex'; // Mostrar botão para tentar novamente
              fingerprintActionBtn.textContent = 'Tentar Novamente';
              fingerprintActionBtn.onclick = () => {
                fingerprintActionBtn.style.display = 'none';
                processFingerprint();
              };
              console.error('Fingerprint read error:', err);
            }
          };

          processFingerprint();
          return;
        }

      } catch (err) {
        const errorMsg = err.message || 'Erro ao processar autenticação biométrica';
        setStatusIcon(biometricStatusEl, 'circleAlert', errorMsg);
        biometricStatusEl.style.color = 'var(--color-cancelled)';
        console.error('Biometric error:', err);
        stopMediaStream(biometricVideo);
        biometricPreview.style.display = 'none';
        capturePhotoBtn.style.display = 'none';
      } finally {
        // Re-enable buttons
        biometricButtons.forEach(b => b.disabled = false);
        btn.style.opacity = '1';
      }
    });
  });

  capturePhotoBtn.addEventListener('click', async () => {
    // Handled by biometric punch button listener
  });

  document.getElementById('attForm').addEventListener('submit', (e) => {
    e.preventDefault();
    if (isPunchOut && !punchOutVerified) {
      alert('A saída exige validação biométrica. Escolha o rosto ou o autenticador do dispositivo.');
      return;
    }
    const status = document.getElementById('attStatus').value;
    if (!isEdit && (status === 'working' || status === 'completed')) {
      alert('O registo de entrada ou saída exige validação biométrica.');
      return;
    }
    let timeIn = '';
    let timeOut = '';

    if (status === 'working' || status === 'completed') {
      timeIn = document.getElementById('attTimeIn').value;
      timeOut = document.getElementById('attTimeOut').value;
    }

    const data = {
      employee_id: employee.id,
      date: todayDate,
      time_in: timeIn,
      time_out: timeOut,
      status: status,
      notes: document.getElementById('attNotes').value,
    };

    if (isEdit) {
      store.updateAttendanceRecord(record.id, data);
    } else {
      store.addAttendanceRecord(data);
    }

    stopMediaStream(biometricVideo);
    closeHRModal();
    renderHR(parentContainer);
  });
}

function closeHRModal() {
  document.getElementById('hrModal').style.display = 'none';
}

