class GeoService {
  constructor() {
    this.position = null;
    this.watchId = null;
    this.listeners = [];
    this.errorListeners = [];
  }

  async getOnce() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject({ code: -1, message: 'no_geolocation' });
        return;
      }
      navigator.geolocation.getCurrentPosition(
        pos => resolve(this._extract(pos)),
        err => reject(err),
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 }
      );
    });
  }

  startWatch() {
    if (!navigator.geolocation || this.watchId) return;
    this.watchId = navigator.geolocation.watchPosition(
      pos => {
        this.position = this._extract(pos);
        this._saveToStorage(this.position);
        this.listeners.forEach(fn => fn(this.position));
      },
      err => this.errorListeners.forEach(fn => fn(err)),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 }
    );
  }

  stopWatch() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
      this.watchId = null;
    }
  }

  onChange(fn) { this.listeners.push(fn); }
  onError(fn) { this.errorListeners.push(fn); }

  _extract(pos) {
    return {
      lat: pos.coords.latitude,
      lon: pos.coords.longitude,
      accuracy: pos.coords.accuracy,
      timestamp: pos.timestamp
    };
  }

  _saveToStorage(pos) {
    try {
      localStorage.setItem('qibla_last_pos', JSON.stringify(pos));
    } catch {}
  }

  static loadSaved() {
    try {
      const raw = localStorage.getItem('qibla_last_pos');
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }
}

window.GeoService = GeoService;
