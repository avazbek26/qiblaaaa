class AudioService {
  constructor() {
    this.enabled = localStorage.getItem('qibla_sound') !== 'off';
    this._ctx = null;
    this._aligned = false;
    this._alignedTimeout = null;
  }

  toggle() {
    this.enabled = !this.enabled;
    localStorage.setItem('qibla_sound', this.enabled ? 'on' : 'off');
    return this.enabled;
  }

  _getCtx() {
    if (!this._ctx) {
      this._ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    return this._ctx;
  }

  playAligned() {
    if (!this.enabled) return;
    try {
      const ctx = this._getCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.frequency.setValueAtTime(528, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.3);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);
      osc.start(ctx.currentTime);
      osc.stop(ctx.currentTime + 0.8);
    } catch {}
  }

  onAlignmentChange(isAligned) {
    if (isAligned && !this._aligned) {
      this._aligned = true;
      this.playAligned();
      if (navigator.vibrate) navigator.vibrate([100, 50, 100, 50, 200]);
    } else if (!isAligned) {
      this._aligned = false;
    }
  }
}

window.AudioService = AudioService;
