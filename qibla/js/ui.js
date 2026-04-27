const UI = (() => {
  let _roseAngle = 0;
  let _arrowAngle = 0;
  let _rafPending = false;

  function _scheduleRender() {
    if (_rafPending) return;
    _rafPending = true;
    requestAnimationFrame(_render);
  }

  function _render() {
    _rafPending = false;
    const rose = document.getElementById('compassRose');
    const arrow = document.getElementById('qiblaArrow');
    if (rose) rose.style.transform = `rotate(${_roseAngle}deg)`;
    if (arrow) arrow.style.transform = `rotate(${_arrowAngle}deg)`;
  }

  function setCompassRotation(roseAngle, arrowAngle) {
    _roseAngle = roseAngle;
    _arrowAngle = arrowAngle;
    _scheduleRender();
  }

  function setQiblaBearingDisplay(bearing) {
    const el = document.getElementById('qiblaBearing');
    if (el) el.textContent = `${Math.round(bearing)}°`;
  }

  function setAligned(aligned) {
    const ring = document.getElementById('compassRing');
    const badge = document.getElementById('alignedBadge');
    if (ring) ring.classList.toggle('aligned', aligned);
    if (badge) badge.classList.toggle('visible', aligned);
  }

  function updateCards({ bearing, distance, accuracy, lat, lon }) {
    const bearingEl = document.getElementById('cardBearing');
    const distEl = document.getElementById('cardDistance');
    const accEl = document.getElementById('cardAccuracy');
    const accLabelEl = document.getElementById('accuracyLabel');
    const coordEl = document.getElementById('cardCoords');

    if (bearingEl) bearingEl.textContent = `${Math.round(bearing)}°`;
    if (distEl) distEl.textContent = `${QiblaCalc.formatDistance(distance)} ${i18n.t('km')}`;
    if (accEl) {
      const label = QiblaCalc.getAccuracyLabel(accuracy);
      accEl.textContent = `±${Math.round(accuracy)}m`;
      accEl.className = `accuracy-value ${label}`;
    }
    if (accLabelEl) {
      const label = QiblaCalc.getAccuracyLabel(accuracy);
      accLabelEl.className = `accuracy-dot ${label}`;
    }
    if (coordEl) {
      coordEl.textContent = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    }
  }

  function setLocating(active) {
    const btn = document.getElementById('locateBtn');
    const spinner = document.getElementById('locatingSpinner');
    if (btn) btn.disabled = active;
    if (spinner) spinner.style.display = active ? 'block' : 'none';
    if (btn) {
      btn.querySelector('.btn-text').textContent = i18n.t(active ? 'locating' : 'getLocation');
    }
  }

  function showStatus(key) {
    const el = document.getElementById('statusMsg');
    if (el) {
      el.textContent = i18n.t(key);
      el.className = 'status-msg visible';
    }
  }

  function showError(titleKey, msgKey) {
    const overlay = document.getElementById('errorOverlay');
    if (!overlay) return;
    overlay.querySelector('.error-title').textContent = i18n.t(titleKey);
    overlay.querySelector('.error-msg').textContent   = i18n.t(msgKey);
    overlay.classList.add('visible');
  }

  function hideError() {
    const overlay = document.getElementById('errorOverlay');
    if (overlay) overlay.classList.remove('visible');
  }

  function showIosPermissionBanner(onAllow) {
    const banner = document.getElementById('iosPermissionBanner');
    if (!banner) return;
    banner.classList.add('visible');
    banner.querySelector('.allow-btn').addEventListener('click', () => {
      onAllow();
    }, { once: true });
  }

  function hideIosPermissionBanner() {
    const banner = document.getElementById('iosPermissionBanner');
    if (banner) banner.classList.remove('visible');
  }

  function showNoSensorWarning() {
    const el = document.getElementById('noSensorWarning');
    if (el) el.classList.add('visible');
  }

  function showInstallBanner(onInstall) {
    const banner = document.getElementById('installBanner');
    if (!banner) return;
    banner.classList.add('visible');
    banner.querySelector('.install-btn').addEventListener('click', onInstall, { once: true });
    banner.querySelector('.later-btn').addEventListener('click', () => {
      banner.classList.remove('visible');
    }, { once: true });
  }

  function hideInstallBanner() {
    const banner = document.getElementById('installBanner');
    if (banner) banner.classList.remove('visible');
  }

  return {
    setCompassRotation, setQiblaBearingDisplay, setAligned,
    updateCards, setLocating, showStatus, showError, hideError,
    showIosPermissionBanner, hideIosPermissionBanner,
    showNoSensorWarning, showInstallBanner, hideInstallBanner
  };
})();

window.UI = UI;
