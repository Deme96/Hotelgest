import { store } from '../store.js';
import { deleteVideoFile, getVideoObjectUrl, resolveVideoUrl, saveVideoFile } from '../video-storage.js';

function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[character]);
}

function makeVideoId() {
  return window.crypto?.randomUUID
    ? window.crypto.randomUUID()
    : `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`;
}

export function renderVideos(container, { embedded = false, onChange = null } = {}) {
  const videos = store.getVideos().slice().sort((a, b) => (b.created_at || '').localeCompare(a.created_at || ''));
  const managerMarkup = `
    <div id="videoManager" class="table-container" style="margin-top:24px;">
      <div style="padding:16px; display:flex; justify-content:space-between; align-items:center; border-bottom:1px solid var(--color-border-light);">
        <div>
          <h3 style="margin:0;">Gestão de Vídeos</h3>
          <p class="video-storage-note" style="margin:4px 0 0;">Ficheiros carregados ficam neste navegador; para partilhar entre dispositivos, use um URL público.</p>
        </div>
        <button class="btn btn-primary" id="addVideoBtn">Adicionar vídeo</button>
      </div>
      <table class="data-table">
        <thead><tr><th>Título</th><th>Origem</th><th>Estado</th><th>Ações</th></tr></thead>
        <tbody>
          ${videos.length ? videos.map(video => `
            <tr>
              <td><strong>${escapeHtml(video.title)}</strong><br><span class="video-description">${escapeHtml(video.description || '')}</span></td>
              <td>${video.source_type === 'upload' ? 'Ficheiro local' : escapeHtml(video.url || '')}</td>
              <td><span class="badge ${video.status === 'published' ? 'badge-confirmed' : 'badge-checked-out'}">${video.status === 'published' ? 'Publicado' : 'Rascunho'}</span></td>
              <td><div class="video-admin-actions">
                <button class="btn btn-ghost btn-sm edit-video-btn" data-id="${escapeHtml(video.id)}">Editar</button>
                <button class="btn btn-ghost btn-sm delete-video-btn" data-id="${escapeHtml(video.id)}" style="color:var(--color-cancelled);">Excluir</button>
              </div></td>
            </tr>
          `).join('') : '<tr><td colspan="4" style="text-align:center;">Ainda não há vídeos. Adicione um URL ou carregue um ficheiro.</td></tr>'}
        </tbody>
      </table>
    </div>
    <div class="modal-overlay" id="videoModal" style="display:none;">
      <div class="modal-content" id="videoModalContent"></div>
    </div>
  `;
  if (embedded) {
    container.insertAdjacentHTML('beforeend', managerMarkup);
  } else {
    container.innerHTML = `
      <div class="admin-page-header animate-fade-in">
        <div><h1>Vídeos</h1><p>Adicione vídeos por URL ou carregue ficheiros do seu dispositivo para apresentar no site.</p></div>
      </div>
      ${managerMarkup}
    `;
  }

  const manager = container.querySelector('#videoManager');
  manager.querySelector('#addVideoBtn').addEventListener('click', () => openVideoModal(container, null, onChange));
  manager.querySelector('tbody').addEventListener('click', async event => {
    const editButton = event.target.closest('.edit-video-btn');
    const deleteButton = event.target.closest('.delete-video-btn');
    if (editButton) {
      const video = store.getVideos().find(item => item.id === editButton.dataset.id);
      if (video) openVideoModal(container, video, onChange);
    }
    if (deleteButton) {
      const video = store.getVideos().find(item => item.id === deleteButton.dataset.id);
      if (!video || !confirm(`Excluir o vídeo "${video.title}"?`)) return;
      store.deleteVideo(video.id);
      if (video.source_type === 'upload') {
        try {
          await deleteVideoFile(video.file_id);
        } catch (error) {
          alert(`O vídeo foi removido da lista, mas não foi possível apagar o ficheiro local: ${error.message}`);
        }
      }
      if (onChange) onChange();
      else renderVideos(container);
    }
  });
}

function openVideoModal(container, video = null, onChange = null) {
  const modal = container.querySelector('#videoModal');
  const modalContent = container.querySelector('#videoModalContent');
  const originalType = video?.source_type || 'url';
  modalContent.innerHTML = `
    <div class="modal-header">
      <h2>${video ? 'Editar vídeo' : 'Adicionar vídeo'}</h2>
      <button type="button" class="modal-close" id="closeVideoModal" aria-label="Fechar">×</button>
    </div>
    <div class="modal-body">
      <form id="videoForm">
        <div class="form-group">
          <label class="form-label" for="videoTitle">Título *</label>
          <input class="form-input" id="videoTitle" required maxlength="120" value="${escapeHtml(video?.title || '')}">
        </div>
        <div class="form-group">
          <label class="form-label" for="videoDescription">Descrição</label>
          <textarea class="form-textarea" id="videoDescription" maxlength="1000">${escapeHtml(video?.description || '')}</textarea>
        </div>
        <div class="form-group">
          <label class="form-label" for="videoSourceType">Origem do vídeo *</label>
          <select class="form-select" id="videoSourceType">
            <option value="url" ${originalType === 'url' ? 'selected' : ''}>URL (YouTube, Vimeo, Drive ou vídeo direto)</option>
            <option value="upload" ${originalType === 'upload' ? 'selected' : ''}>Ficheiro do computador</option>
          </select>
        </div>
        <div class="form-group" id="videoUrlGroup" ${originalType === 'upload' ? 'hidden' : ''}>
          <label class="form-label" for="videoUrl">URL do vídeo *</label>
          <input type="url" class="form-input" id="videoUrl" placeholder="https://..." value="${escapeHtml(video?.source_type === 'url' ? video.url : '')}">
          <small>YouTube, Vimeo e ligações partilhadas do Google Drive ou ficheiros de vídeo diretos.</small>
        </div>
        <div class="form-group" id="videoFileGroup" ${originalType !== 'upload' ? 'hidden' : ''}>
          <label class="form-label" for="videoFile">Selecionar vídeo</label>
          <input type="file" class="form-input" id="videoFile" accept="video/*">
          <small>${video?.source_type === 'upload' ? 'Já existe um ficheiro guardado. Selecione outro apenas para o substituir.' : 'Escolha um ficheiro de vídeo do seu computador.'}</small>
        </div>
        <div class="form-group">
          <label class="form-label" for="videoStatus">Estado</label>
          <select class="form-select" id="videoStatus">
            <option value="published" ${video?.status === 'published' || !video ? 'selected' : ''}>Publicado</option>
            <option value="draft" ${video?.status === 'draft' ? 'selected' : ''}>Rascunho</option>
          </select>
        </div>
        <div id="videoFormError" class="video-form-error" role="alert"></div>
        <div class="modal-footer" style="padding:0;margin-top:16px;">
          <button type="button" class="btn btn-outline" id="cancelVideoBtn">Cancelar</button>
          <button type="submit" class="btn btn-primary" id="saveVideoBtn">Guardar vídeo</button>
        </div>
      </form>
    </div>
  `;
  modal.style.display = 'flex';

  const closeModal = () => {
    modal.style.display = 'none';
  };
  modal.querySelector('#closeVideoModal').addEventListener('click', closeModal);
  modal.querySelector('#cancelVideoBtn').addEventListener('click', closeModal);
  modal.onclick = event => {
    if (event.target === modal) closeModal();
  };

  const sourceType = modal.querySelector('#videoSourceType');
  const syncSourceFields = () => {
    const isUpload = sourceType.value === 'upload';
    modal.querySelector('#videoUrlGroup').hidden = isUpload;
    modal.querySelector('#videoFileGroup').hidden = !isUpload;
  };
  sourceType.addEventListener('change', syncSourceFields);
  modal.querySelector('#videoForm').addEventListener('submit', async event => {
    event.preventDefault();
    const saveButton = modal.querySelector('#saveVideoBtn');
    const errorEl = modal.querySelector('#videoFormError');
    saveButton.disabled = true;
    errorEl.textContent = '';
    let newlyUploadedFileId = null;

    try {
      const title = modal.querySelector('#videoTitle').value.trim();
      const description = modal.querySelector('#videoDescription').value.trim();
      const status = modal.querySelector('#videoStatus').value;
      const file = modal.querySelector('#videoFile').files[0];
      let sourceData;
      let newFileId = null;

      if (sourceType.value === 'upload') {
        if (file) {
          if (!file.type.startsWith('video/') && !/\.(mp4|webm|mov|ogv|m4v|avi|mkv)$/i.test(file.name)) {
            throw new Error('Selecione um ficheiro de vídeo válido.');
          }
          newFileId = makeVideoId();
          newlyUploadedFileId = newFileId;
          await saveVideoFile(newFileId, file);
          sourceData = { source_type: 'upload', file_id: newFileId, url: '', url_type: '' };
        } else if (video?.source_type === 'upload') {
          sourceData = { source_type: 'upload', file_id: video.file_id, url: '', url_type: '' };
        } else {
          throw new Error('Selecione o ficheiro de vídeo que pretende carregar.');
        }
      } else {
        const urlValue = modal.querySelector('#videoUrl').value.trim();
        if (urlValue) {
          const resolved = resolveVideoUrl(urlValue);
          sourceData = { source_type: 'url', url: resolved.url, url_type: resolved.type, file_id: '' };
        } else if (video?.source_type === 'url' && originalType === 'url') {
          sourceData = { source_type: 'url', url: video.url, url_type: video.url_type, file_id: '' };
        } else {
          throw new Error('Introduza o URL do vídeo.');
        }
      }

      const data = { title, description, status, ...sourceData };
      if (video) {
        store.updateVideo(video.id, data);
        if (video.source_type === 'upload' && video.file_id !== sourceData.file_id) {
          try {
            await deleteVideoFile(video.file_id);
          } catch (error) {
            console.error('Não foi possível remover o ficheiro de vídeo substituído:', error);
          }
        }
      } else {
        store.addVideo({ ...data, created_at: new Date().toISOString() });
      }
      newlyUploadedFileId = null;
      if (onChange) {
        onChange();
      } else {
        closeModal();
        renderVideos(container);
      }
    } catch (error) {
      if (newlyUploadedFileId) {
        try {
          await deleteVideoFile(newlyUploadedFileId);
        } catch (cleanupError) {
          console.error('Não foi possível limpar o ficheiro carregado após uma falha:', cleanupError);
        }
      }
      errorEl.textContent = error.message || 'Não foi possível guardar o vídeo.';
      saveButton.disabled = false;
    }
  });
}
