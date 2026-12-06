// ============================================================
// Biometric Service - WebAuthn & Platform Authenticator Integration
// ============================================================
// Provides robust communication with platform biometric devices:
// Windows Hello, Touch ID, fingerprint readers, etc.

class BiometricService {
  constructor() {
    this.supported = false;
    this.platformAuthenticatorAvailable = false;
    this.detectedAuthenticators = [];
    this.init();
  }

  async init() {
    // Check WebAuthn support
    if (window.PublicKeyCredential && navigator.credentials) {
      this.supported = true;
      try {
        this.platformAuthenticatorAvailable = 
          await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      } catch (e) {
        console.warn('Error checking platform authenticator availability:', e);
      }
    }
  }

  /**
   * Detect available authenticator types on the device
   * @returns {Promise<Object>} Object with boolean flags for detected types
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
      detected.platformAuthenticator = await PublicKeyCredential.isUserVerifyingPlatformAuthenticatorAvailable();
      detected.userVerifiable = detected.platformAuthenticator;

      // Detect Windows Hello (Windows only)
      if (this.isWindows()) {
        detected.windowsHello = detected.platformAuthenticator;
        // Windows Hello supports both facial and fingerprint
        detected.windowsHelloFacial = detected.windowsHello;
        detected.windowsHelloFingerprint = detected.windowsHello;
      }

      // Detect Touch ID (macOS/iOS)
      if (this.isMacOS() || this.isIOS()) {
        detected.touchId = detected.platformAuthenticator;
      }

      // Generic fingerprint support
      if (detected.platformAuthenticator) {
        detected.fingerprint = true;
      }

      this.detectedAuthenticators = detected;
    } catch (err) {
      console.error('Error detecting authenticators:', err);
    }

    return detected;
  }

  /**
   * Get a human-readable description of available biometric methods
   * @returns {Promise<string>} Description of available methods
   */
  async getAvailableBiometricMethods() {
    const detected = await this.detectAuthenticators();
    const methods = [];

    if (detected.windowsHelloFacial) {
      methods.push('Windows Hello (Reconhecimento Facial)');
    }
    if (detected.windowsHelloFingerprint) {
      methods.push('Windows Hello (Impressão Digital)');
    }
    if (detected.touchId) {
      methods.push('Touch ID');
    }
    if (detected.fingerprint && !detected.windowsHello && !detected.touchId) {
      methods.push('Leitor Biométrico');
    }

    return methods.length > 0 
      ? methods.join(', ')
      : 'Nenhum autenticador biométrico detectado';
  }

  /**
   * Register a new credential with the platform authenticator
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
      onStatus('WebAuthn não é suportado neste navegador');
      return null;
    }

    try {
      onStatus('Preparando autenticador biométrico...');

      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const userId = userHandle 
        ? this.base64ToBuffer(userHandle)
        : crypto.getRandomValues(new Uint8Array(16));

      const publicKeyOptions = {
        challenge,
        rp: {
          name: 'Gestão Hotelar'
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
          userVerification: 'discouraged',
          residentKey: 'discouraged'
        },
        timeout: 60000,
        attestation: 'none',
        extensions: {
          hmacSecret: true
        }
      };

      onStatus('Aguardando interação com o autenticador biométrico...');
      const credential = await navigator.credentials.create({
        publicKey: publicKeyOptions
      });

      if (!credential) {
        onStatus('Registro cancelado pelo utilizador');
        return null;
      }

      onStatus('Credencial registada com sucesso!');

      return {
        credentialId: this.bufferToBase64(credential.id),
        publicKeyBase64: this.bufferToBase64(credential.response.getPublicKey()),
        attestationObject: this.bufferToBase64(credential.response.attestationObject),
        clientDataJSON: this.bufferToBase64(credential.response.clientDataJSON),
        registeredAt: new Date().toISOString(),
        transports: credential.response.getTransports ? credential.response.getTransports() : []
      };
    } catch (err) {
      const message = this.parseWebAuthnError(err);
      onStatus(`Erro no registro: ${message}`);
      console.error('WebAuthn registration error:', err);
      return null;
    }
  }

  /**
   * Verify a credential with the platform authenticator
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
      onStatus('WebAuthn não é suportado neste navegador');
      return null;
    }

    try {
      onStatus('Preparando verificação biométrica...');

      const challenge = crypto.getRandomValues(new Uint8Array(32));
      const allowCredentials = credentialId ? [
        {
          type: 'public-key',
          id: this.base64ToBuffer(credentialId)
        }
      ] : [];

      const publicKeyOptions = {
        challenge,
        allowCredentials,
        timeout: 60000,
        userVerification: 'preferred'
      };

      onStatus('Aguardando verificação biométrica...');
      const assertion = await navigator.credentials.get({
        publicKey: publicKeyOptions
      });

      if (!assertion) {
        onStatus('Verificação cancelada pelo utilizador');
        return null;
      }

      onStatus('Verificação bem-sucedida!');

      return {
        credentialId: this.bufferToBase64(assertion.id),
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
      console.error('WebAuthn assertion error:', err);
      return null;
    }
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
      if (this.platformAuthenticatorAvailable) {
        platform.biometricCapabilities.push('Windows Hello Facial', 'Windows Hello Fingerprint', 'Windows Hello PIN');
      }
    } else if (ua.includes('Mac')) {
      platform.os = 'macOS';
      if (this.platformAuthenticatorAvailable) {
        platform.biometricCapabilities.push('Touch ID', 'Face ID');
      }
    } else if (ua.includes('iPhone') || ua.includes('iPad')) {
      platform.os = 'iOS';
      if (this.platformAuthenticatorAvailable) {
        platform.biometricCapabilities.push('Face ID', 'Touch ID');
      }
    } else if (ua.includes('Android')) {
      platform.os = 'Android';
      if (this.platformAuthenticatorAvailable) {
        platform.biometricCapabilities.push('Fingerprint', 'Face Unlock');
      }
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
    return host === 'localhost' || host === '127.0.0.1' 
      ? host 
      : host.split('.').slice(-2).join('.');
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
