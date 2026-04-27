/* Main application controller */
class QiblaApp {
  constructor() {
    this.geo = new GeoService();
    this.compass = new CompassService();
    this.audio = new AudioService();
    this.position = null;
    this.qibla = null;
    this.compassHeading = 0;
    this.compassActive = false;
    this.deferredInstall = null;
    this._lastAligned = false;
    this._rotationTarget = 0;
    this._currentRotation = 0;
  }

  async init() {
    i18n.updateDOM();
    this._setupTheme();
    this._setupLangSwitcher();
    this._setupButtons();
    this._setupInstallPrompt();
    this._setupFullscreen();
    this._updateSoundBtn();

    // Try saved location first
    const saved = GeoService.loadSaved();
    if (saved) {
      this.position = saved;
      this.qibla = QiblaCalc.getQiblaFromCoords(saved.lat, saved.lon);
      this._updateInfoCards();
      UI.showStatus('savedLocation');
    }

    // Init compass
    const compassResult = await this.compass.init();
    if (compassResult.needsPermission) {
      UI.showIosPermissionBanner(() => this._requestCompass());
    } else if (compassResult.supported) {
      this._attachCompassListener();
    } else {
      UI.showNoSensorWarning();
    }

    // Setup geo watch
    this.geo.onChange(pos => this._onPosition(pos));
    this.geo.onError(err => this._onGeoError(err));

    // Auto-request location
    this._requestLocation();
  }

  async _requestCompass() {
    const granted = await this.compass.requestPermission();
    if (granted) {
      this._attachCompassListener();
      UI.hideIosPermissionBanner();
    }
  }

  _attachCompassListener() {
    this.compassActive = true;
    this.compass.onChange(heading => {
      this.compassHeading = heading;
      this._updateCompassVisual();
    });
  }

  async _requestLocation() {
    UI.setLocating(true);
    try {
      const pos = await this.geo.getOnce();
      this._onPosition(pos);
      this.geo.startWatch();
    } catch (err) {
      this._onGeoError(err);
    }
  }

  _onPosition(pos) {
    this.position = pos;
    this.qibla = QiblaCalc.getQiblaFromCoords(pos.lat, pos.lon);
    UI.setLocating(false);
    UI.hideError();
    this._updateInfoCards();
    this._updateCompassVisual();
    UI.showStatus('currentLocation');
  }

  _onGeoError(err) {
    UI.setLocating(false);
    if (err.code === 1) {
      UI.showError('permissionDenied', 'permissionDeniedMsg');
    } else if (err.code === -1) {
      UI.showError('locationError', 'locationErrorMsg');
    } else {
      UI.showError('locationError', 'locationErrorMsg');
    }
  }

  _updateCompassVisual() {
    if (!this.qibla) return;

    const qiblaBearing = this.qibla.bearing;
    const heading = this.compassActive ? this.compassHeading : 0;

    // Compass rose rotates opposite to device heading (keeps N up)
    const roseAngle = -heading;
    // Qibla arrow is at bearing minus current heading = where to look relative to screen top
    const arrowAngle = qiblaBearing - heading;

    UI.setCompassRotation(roseAngle, arrowAngle);
    UI.setQiblaBearingDisplay(qiblaBearing);

    // Check alignment
    const aligned = this.compassActive
      ? QiblaCalc.isAligned(qiblaBearing, heading)
      : false;

    if (aligned !== this._lastAligned) {
      this._lastAligned = aligned;
      UI.setAligned(aligned);
      this.audio.onAlignmentChange(aligned);
    }
  }

  _updateInfoCards() {
    if (!this.qibla || !this.position) return;
    UI.updateCards({
      bearing: this.qibla.bearing,
      distance: this.qibla.distance,
      accuracy: this.position.accuracy,
      lat: this.position.lat,
      lon: this.position.lon
    });
  }

  _setupTheme() {
    const saved = localStorage.getItem('qibla_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const theme = saved || (prefersDark ? 'dark' : 'light');
    this._applyTheme(theme);

    document.getElementById('themeToggle').addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      this._applyTheme(next);
      localStorage.setItem('qibla_theme', next);
    });

    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', e => {
      if (!localStorage.getItem('qibla_theme')) {
        this._applyTheme(e.matches ? 'dark' : 'light');
      }
    });
  }

  _applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    const btn = document.getElementById('themeToggle');
    if (btn) btn.textContent = theme === 'dark' ? '☀️' : '🌙';
  }

  _setupLangSwitcher() {
    document.querySelectorAll('.lang-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const lang = btn.getAttribute('data-lang');
        i18n.setLang(lang);
        document.querySelectorAll('.lang-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        this._updateInfoCards();
      });
      if (btn.getAttribute('data-lang') === i18n.current) {
        btn.classList.add('active');
      }
    });
  }

  _setupButtons() {
    document.getElementById('locateBtn').addEventListener('click', () => {
      this._requestLocation();
    });

    document.getElementById('soundToggle').addEventListener('click', () => {
      const on = this.audio.toggle();
      this._updateSoundBtn(on);
    });
  }

  _updateSoundBtn(on) {
    const btn = document.getElementById('soundToggle');
    if (!btn) return;
    const enabled = on !== undefined ? on : this.audio.enabled;
    btn.classList.toggle('active', enabled);
    btn.querySelector('.sound-icon').textContent = enabled ? '🔊' : '🔇';
    btn.querySelector('.sound-label').setAttribute('data-i18n', enabled ? 'soundOn' : 'soundOff');
    btn.querySelector('.sound-label').textContent = i18n.t(enabled ? 'soundOn' : 'soundOff');
  }

  _setupFullscreen() {
    const btn = document.getElementById('fullscreenBtn');
    if (!btn) return;
    btn.addEventListener('click', () => {
      if (!document.fullscreenElement) {
        document.documentElement.requestFullscreen?.();
      } else {
        document.exitFullscreen?.();
      }
    });
    document.addEventListener('fullscreenchange', () => {
      const isFs = !!document.fullscreenElement;
      btn.querySelector('.fs-label').textContent = i18n.t(isFs ? 'exitFullscreen' : 'fullscreen');
    });
  }

  _setupInstallPrompt() {
    window.addEventListener('beforeinstallprompt', e => {
      e.preventDefault();
      this.deferredInstall = e;
      UI.showInstallBanner(() => {
        this.deferredInstall.prompt();
        this.deferredInstall.userChoice.then(() => {
          this.deferredInstall = null;
          UI.hideInstallBanner();
        });
      });
    });
  }
}

/* ── bootstrap ── */
document.addEventListener('DOMContentLoaded', () => {
  window.app = new QiblaApp();
  app.init();

  // Register service worker
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  }
});
