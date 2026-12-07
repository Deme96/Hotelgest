const DATABASE_NAME = 'gestao-hotelar-media';
const STORE_NAME = 'videos';
const objectUrls = new Map();

function openDatabase() {
  if (!('indexedDB' in window)) {
    return Promise.reject(new Error('Este navegador não suporta o armazenamento local de vídeos.'));
  }

  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1);
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) {
        request.result.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error || new Error('Não foi possível abrir o armazenamento de vídeos.'));
  });
}

export async function saveVideoFile(id, file) {
  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).put(file, id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Não foi possível guardar o vídeo.'));
    transaction.onabort = () => reject(transaction.error || new Error('O armazenamento do vídeo foi cancelado.'));
  });
}

export async function getVideoObjectUrl(id) {
  if (objectUrls.has(id)) return objectUrls.get(id);

  const database = await openDatabase();
  const file = await new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readonly');
    const request = transaction.objectStore(STORE_NAME).get(id);
    request.onsuccess = () => resolve(request.result || null);
    request.onerror = () => reject(request.error || new Error('Não foi possível carregar o vídeo local.'));
  });

  if (!file) {
    throw new Error('O ficheiro de vídeo não está disponível neste dispositivo.');
  }

  const objectUrl = URL.createObjectURL(file);
  objectUrls.set(id, objectUrl);
  return objectUrl;
}

export async function deleteVideoFile(id) {
  if (objectUrls.has(id)) {
    URL.revokeObjectURL(objectUrls.get(id));
    objectUrls.delete(id);
  }

  const database = await openDatabase();
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite');
    transaction.objectStore(STORE_NAME).delete(id);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error || new Error('Não foi possível remover o ficheiro de vídeo.'));
    transaction.onabort = () => reject(transaction.error || new Error('A remoção do vídeo foi cancelada.'));
  });
}

export function resolveVideoUrl(value) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new Error('Introduza um URL de vídeo válido.');
  }

  if (!['http:', 'https:'].includes(url.protocol)) {
    throw new Error('O URL do vídeo deve começar com http:// ou https://.');
  }

  const host = url.hostname.toLowerCase().replace(/^www\./, '');
  if (host === 'youtu.be' || host === 'youtube.com' || host === 'youtube-nocookie.com') {
    let videoId = host === 'youtu.be'
      ? url.pathname.split('/').filter(Boolean)[0]
      : url.searchParams.get('v');
    if (!videoId && /^\/(?:embed|shorts)\/[^/]+/.test(url.pathname)) {
      videoId = url.pathname.split('/')[2];
    }
    if (!videoId || !/^[\w-]{11}$/.test(videoId)) {
      throw new Error('O endereço do YouTube não contém um identificador de vídeo válido.');
    }
    return { type: 'embed', url: `https://www.youtube-nocookie.com/embed/${videoId}` };
  }

  if (host === 'vimeo.com' || host === 'player.vimeo.com') {
    const videoId = url.pathname.split('/').filter(Boolean).pop();
    if (!videoId || !/^\d+$/.test(videoId)) {
      throw new Error('O endereço do Vimeo não contém um identificador de vídeo válido.');
    }
    return { type: 'embed', url: `https://player.vimeo.com/video/${videoId}` };
  }

  if (host === 'drive.google.com') {
    const fileId = url.pathname.match(/\/file\/d\/([^/]+)/)?.[1] || url.searchParams.get('id');
    if (!fileId) throw new Error('O endereço do Google Drive não contém um ficheiro válido.');
    return { type: 'embed', url: `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview` };
  }

  return { type: 'file', url: url.href };
}
