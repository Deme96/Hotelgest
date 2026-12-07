// ============================================================
// Biometric Service - Local face matching and WebAuthn integration
// ============================================================

class BiometricService {
  constructor() {
    this.supported = false;
    this.platformAuthenticatorAvailable = false;
    this.detectedAuthenticators = [];
    this.faceModelPromise = null;
    this.init();
  }

  async init() {
    if (window.PublicKeyCredential && navigator.credentials) {
      this.supported = true;
      try {
        this.platformAuthenticatorAvailable =
          await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      } catch (err) {
        console.warn('Erro ao verificar o autenticador local:', err);
      }
    }
  }

  /**
   * Detect whether the device exposes a local user-verifying authenticator.
   * WebAuthn does not reveal whether the user verified with a face, fingerprint, or PIN.
   */
  async detectAuthenticators() {
    const detected = {
      platformAuthenticator: false,
      windowsHello: false,
      touchId: false,
      fingerprint: false,
      windowsHelloFacial: false,
      windowsHelloFingerprint: false,
      userVerifiable: false
    };

    if (!this.supported) {
      return detected;
    }

    try {
      detected.platformAuthenticator =
        await window.PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      detected.userVerifiable = detected.platformAuthenticator;
      this.platformAuthenticatorAvailable = detected.platformAuthenticator;
      this.detectedAuthenticators = detected;
    } catch (err) {
      console.error('Erro ao detetar o autenticador local:', err);
    }

    return detected;
  }

  /**
   * Return a description without guessing the authenticator's verification method.
   */
  async getAvailableBiometricMethods() {
    const detected = await this.detectAuthenticators();
    return detected.platformAuthenticator
      ? 'Autenticadores locais e externos compatíveis com este dispositivo'
      : 'Nenhum autenticador compatível detetado';
  }

  /**
   * Register a credential with the device's platform authenticator.
   * @param {Object} options - Registration options
   * @param {string} options.username - Username/email for the credential
   * @param {string} options.displayName - Display name for the user
   * @param {string} options.userHandle - Unique user ID (base64)
   * @param {Function} options.onStatus - Status callback function
   * @returns {Promise<Object|null>} Credential data or null if registration failed
   */
  async registerCredential(options = {}) {
    const {
      username = 'user',
      displayName = 'User',
      userHandle = null,
      onStatus = () => {}
    } = options;

    if (!this.supported) {
      throw new Error('Este navegador não suporta autenticação do dispositivo.');
    }

    try {
      onStatus('A preparar o autenticador do dispositivo...');

      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = userHandle 
        ? this.base64ToBuffer(userHandle)
        : crypto.getRandomValues(new Uint8Array(16));

      const publicKeyOptions = {
        challenge,
        rp: {
          name: 'Gestão Hotelar',
          id: this.getRpId()
        },
        user: {
          id: userId,
          name: username,
          displayName
        },
        pubKeyCredParams: [
          { type: 'public-key', alg: -7 },  // ES256
          { type: 'public-key', alg: -257 } // RS256
        ],
        authenticatorSelection: {
          userVerification: 'required',
          residentKey: 'discouraged'
        },
        timeout: 60000,
        attestation: 'none',
        extensions: {
          hmacSecret: true
        }
      };

      onStatus('Confirme a sua identidade no dispositivo...');
      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions
      });

      if (!credential) {
        onStatus('Registro cancelado pelo utilizador');
        return null;
      }

      onStatus('Credencial registada com sucesso!');

      return {
        credentialId: this.bufferToBase64(credential.rawId),
        registeredAt: new Date().toISOString(),
        transports: credential.response.getTransports ? credential.response.getTransports() : []
      };
    } catch (err) {
      const message = this.parseWebAuthnError(err);
      onStatus(`Erro no registo: ${message}`);
      console.error('Erro no registo WebAuthn:', err);
      throw err;
    }
  }

  /**
   * Verify a specific credential with required user verification.
   * @param {Object} options - Verification options
   * @param {string} options.credentialId - The credential ID (base64)
   * @param {Function} options.onStatus - Status callback function
   * @returns {Promise<Object|null>} Assertion data or null if verification failed
   */
  async verifyCredential(options = {}) {
    const {
      credentialId = null,
      onStatus = () => {}
    } = options;

    if (!this.supported) {
      throw new Error('Este navegador não suporta autenticação do dispositivo.');
    }
    if (!credentialId) {
      throw new Error('Este utilizador não tem um autenticador do dispositivo registado.');
    }

    try {
      onStatus('A preparar a verificação no dispositivo...');

      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const allowCredentials = [
        {
          type: 'public-key',
          id: this.base64ToBuffer(credentialId)
        }
      ];

      const publicKeyOptions = {
        challenge,
        allowCredentials,
        rpId: this.getRpId(),
        timeout: 60000,
        userVerification: 'required'
      };

      onStatus('Confirme a sua identidade no dispositivo...');
      const assertion = await navigator.credentials.get({
        publicKey: publicKeyOptions
      });

      if (!assertion) {
        onStatus('Verificação cancelada pelo utilizador');
        return null;
      }

      onStatus('Verificação bem-sucedida!');

      return {
        credentialId: this.bufferToBase64(assertion.rawId),
        clientDataJSON: this.bufferToBase64(assertion.response.clientDataJSON),
        authenticatorData: this.bufferToBase64(assertion.response.authenticatorData),
        signature: this.bufferToBase64(assertion.response.signature),
        userHandle: assertion.response.userHandle 
          ? this.bufferToBase64(assertion.response.userHandle)
          : null,
        verifiedAt: new Date().toISOString()
      };
    } catch (err) {
      const message = this.parseWebAuthnError(err);
      onStatus(`Erro na verificação: ${message}`);
      console.error('Erro na verificação WebAuthn:', err);
      throw err;
    }
  }

  async loadFaceModel() {
    if (!this.faceModelPromise) {
      this.faceModelPromise = this.createFaceModel().catch((err) => {
        this.faceModelPromise = null;
        throw err;
      });
    }
    return this.faceModelPromise;
  }

  async createFaceModel() {
    if (!window.Human || !window.Human.Human) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = '/vendor/human/dist/human.js';
        script.async = true;
        script.onload = resolve;
        script.onerror = () => reject(new Error('Não foi possível carregar o modelo facial local.'));
        document.head.appendChild(script);
      });
    }

    const Human = window.Human && window.Human.Human;
    if (!Human) {
      throw new Error('A biblioteca de reconhecimento facial não foi carregada.');
    }

    const human = new Human({
      modelBasePath: '/vendor/human/models/',
      face: {
        enabled: true,
        detector: { enabled: true, maxDetected: 2 },
        mesh: { enabled: false },
        attention: { enabled: false },
        iris: { enabled: false },
        description: { enabled: true },
        emotion: { enabled: false },
        antispoof: { enabled: false },
        liveness: { enabled: false },
        gear: { enabled: false }
      },
      body: { enabled: false },
      hand: { enabled: false },
      object: { enabled: false },
      gesture: { enabled: false }
    });

    await human.load();
    await human.warmup();
    return human;
  }

  async extractFaceDescriptor(input) {
    const human = await this.loadFaceModel();
    const result = await human.detect(input);
    if (result.face.length !== 1) {
      throw new Error(result.face.length === 0
        ? 'Não foi detetado um rosto. Ajuste a iluminação e tente novamente.'
        : 'Foi detetado mais de um rosto. Deixe apenas uma pessoa na imagem.');
    }

    const descriptor = result.face[0].embedding;
    if (!Array.isArray(descriptor) || descriptor.length === 0 ||
      !descriptor.every(value => Number.isFinite(value))) {
      throw new Error('Não foi possível extrair um modelo facial válido.');
    }
    return descriptor;
  }

  async verifyFace(input, registeredTemplate) {
    if (!registeredTemplate) {
      throw new Error('Este funcionário não tem um rosto registado.');
    }

    let registeredDescriptor;
    if (registeredTemplate.startsWith('data:image/')) {
      const image = new Image();
      image.src = registeredTemplate;
      await image.decode();
      registeredDescriptor = await this.extractFaceDescriptor(image);
    } else {
      try {
        registeredDescriptor = JSON.parse(registeredTemplate);
      } catch {
        throw new Error('O modelo facial registado está inválido. Registe o rosto novamente.');
      }
      if (!Array.isArray(registeredDescriptor) || registeredDescriptor.length === 0 ||
        !registeredDescriptor.every(value => Number.isFinite(value))) {
        throw new Error('O modelo facial registado está inválido. Registe o rosto novamente.');
      }
    }

    const capturedDescriptor = await this.extractFaceDescriptor(input);
    if (capturedDescriptor.length !== registeredDescriptor.length) {
      throw new Error('O modelo facial não é compatível com o modelo registado.');
    }

    const human = await this.loadFaceModel();
    const similarity = human.match.similarity(registeredDescriptor, capturedDescriptor);
    const threshold = 0.58;
    return {
      verified: Number.isFinite(similarity) && similarity >= threshold,
      similarity,
      threshold
    };
  }

  /**
   * Perform platform-specific biometric detection and messaging
   * @returns {Promise<Object>} Platform information and capabilities
   */
  async detectPlatform() {
    const ua = navigator.userAgent;
    const platform = {
      os: 'Unknown',
      browser: 'Unknown',
      hasWebAuthn: this.supported,
      hasPlatformAuthenticator: this.platformAuthenticatorAvailable,
      biometricCapabilities: []
    };

    // Detect OS
    if (ua.includes('Windows')) {
      platform.os = 'Windows';
    } else if (ua.includes('Mac')) {
      platform.os = 'macOS';
    } else if (ua.includes('iPhone') || ua.includes('iPad')) {
      platform.os = 'iOS';
    } else if (ua.includes('Android')) {
      platform.os = 'Android';
    }

    if (this.platformAuthenticatorAvailable) {
      platform.biometricCapabilities.push('Autenticador local do dispositivo');
    }

    // Detect browser
    if (ua.includes('Chrome')) {
      platform.browser = 'Chrome';
    } else if (ua.includes('Firefox')) {
      platform.browser = 'Firefox';
    } else if (ua.includes('Safari')) {
      platform.browser = 'Safari';
    } else if (ua.includes('Edge')) {
      platform.browser = 'Edge';
    }

    return platform;
  }

  /**
   * Get system information string for display
   * @returns {Promise<string>} Human-readable system info
   */
  async getSystemInfo() {
    const platform = await this.detectPlatform();
    const methods = await this.getAvailableBiometricMethods();
    
    return `Sistema: ${platform.os} | Navegador: ${platform.browser} | Métodos Biométricos Disponíveis: ${methods}`;
  }

  // ---- HELPER METHODS ----

  isWindows() {
    return navigator.userAgent.includes('Windows');
  }

  isMacOS() {
    return navigator.userAgent.includes('Mac') && !navigator.userAgent.includes('iPhone');
  }

  isIOS() {
    return navigator.userAgent.includes('iPhone') || navigator.userAgent.includes('iPad');
  }

  getRpId() {
    // Return the RP ID (Relying Party) - typically the domain
    // For localhost/development, use the full domain
    const host = window.location.hostname;
    if (host === 'localhost' || host === '127.0.0.1') {
      return host;
    }
    if (/^\d{1,3}(?:\.\d{1,3}){3}$/.test(host)) {
      return host;
    }
    return host;
  }

  bufferToBase64(buffer) {
    const bytes = new Uint8Array(buffer);
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunkSize));
    }
    return btoa(binary);
  }

  base64ToBuffer(base64) {
    const binary = atob(base64);
    const len = binary.length;
    const bytes = new Uint8Array(len);
    for (let i = 0; i < len; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes.buffer;
  }

  parseWebAuthnError(err) {
    if (!err) return 'Erro desconhecido';

    const errorMap = {
      'NotAllowedError': 'Operação não permitida. Verifique as permissões do navegador.',
      'InvalidStateError': 'Credencial já registada neste autenticador.',
      'NotSupportedError': 'Autenticador não suportado.',
      'AbortError': 'Operação cancelada pelo utilizador.',
      'SecurityError': 'Erro de segurança. Verifique se o site usa HTTPS.',
      'NetworkError': 'Erro de rede ao comunicar com o autenticador.',
      'UnknownError': 'Erro desconhecido ao comunicar com o autenticador.'
    };

    return errorMap[err.name] || `${err.name}: ${err.message}`;
  }

  /**
   * Log detailed information about biometric state
   * @returns {Promise<void>}
   */
  async logBiometricState() {
    const platform = await this.detectPlatform();
    const detected = await this.detectAuthenticators();
    const methods = await this.getAvailableBiometricMethods();

    console.group('🔐 Biometric Service Status');
    console.log('WebAuthn Supported:', this.supported);
    console.log('Platform Authenticator Available:', this.platformAuthenticatorAvailable);
    console.log('OS:', platform.os);
    console.log('Browser:', platform.browser);
    console.log('Detected Authenticators:', detected);
    console.log('Available Methods:', methods);
    console.groupEnd();
  }
}

// Export singleton instance
export const biometricService = new BiometricService();
