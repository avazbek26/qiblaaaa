class CompassService {
  constructor() {
    this.heading = 0;
    this.supported = false;
    this.active = false;
    this.listeners = [];
    this._smoothHeading = 0;
    this._rafId = null;
  }

  async init() {
    if (!window.DeviceOrientationEvent) {
      return { supported: false, reason: 'no_api' };
    }

    // iOS 13+ requires explicit permission
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      return { supported: true, needsPermission: true };
    }

    // Android / desktop — start directly
    this._startListening();
    return { supported: true, needsPermission: false };
  }

  async requestPermission() {
    try {
      const result = await DeviceOrientationEvent.requestPermission();
      if (result === 'granted') {
        this._startListening();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  }

  _startListening() {
    this.supported = true;
    this.active = true;
    window.addEventListener('deviceorientationabsolute', this._handler.bind(this), true);
    window.addEventListener('deviceorientation', this._handler.bind(this), true);
    this._startSmoothing();
  }

  _handler(e) {
    let heading;

    // iOS webkitCompassHeading is most accurate on iOS
    if (e.webkitCompassHeading !== undefined && e.webkitCompassHeading !== null) {
      heading = e.webkitCompassHeading;
    } else if (e.absolute && e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    } else if (e.alpha !== null) {
      heading = (360 - e.alpha) % 360;
    } else {
      return;
    }

    this.heading = heading;
  }

  _startSmoothing() {
    const ALPHA = 0.15; // smoothing factor
    const tick = () => {
      // Circular interpolation to avoid 0/360 wrap-around jump
      let diff = this.heading - this._smoothHeading;
      if (diff > 180) diff -= 360;
      if (diff < -180) diff += 360;
      this._smoothHeading = (this._smoothHeading + ALPHA * diff + 360) % 360;
      this.listeners.forEach(fn => fn(this._smoothHeading));
      this._rafId = requestAnimationFrame(tick);
    };
    this._rafId = requestAnimationFrame(tick);
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  destroy() {
    if (this._rafId) cancelAnimationFrame(this._rafId);
    window.removeEventListener('deviceorientationabsolute', this._handler);
    window.removeEventListener('deviceorientation', this._handler);
    this.active = false;
  }
}

window.CompassService = CompassService;
