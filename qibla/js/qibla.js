const KAABA = { lat: 21.4225, lon: 39.8262 };
const EARTH_RADIUS_KM = 6371;
const ALIGNMENT_THRESHOLD = 5; // degrees

function toRad(deg) { return deg * Math.PI / 180; }
function toDeg(rad) { return rad * 180 / Math.PI; }

function calculateBearing(lat1, lon1, lat2, lon2) {
  const φ1 = toRad(lat1);
  const φ2 = toRad(lat2);
  const Δλ = toRad(lon2 - lon1);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

function calculateDistance(lat1, lon1, lat2, lon2) {
  const φ1 = toRad(lat1), φ2 = toRad(lat2);
  const Δφ = toRad(lat2 - lat1);
  const Δλ = toRad(lon2 - lon1);
  const a = Math.sin(Δφ / 2) ** 2 + Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function getQiblaFromCoords(lat, lon) {
  const bearing = calculateBearing(lat, lon, KAABA.lat, KAABA.lon);
  const distance = calculateDistance(lat, lon, KAABA.lat, KAABA.lon);
  return { bearing: Math.round(bearing * 10) / 10, distance: Math.round(distance) };
}

function isAligned(qiblaBearing, compassHeading) {
  let diff = Math.abs(qiblaBearing - compassHeading) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff <= ALIGNMENT_THRESHOLD;
}

function getAccuracyLabel(accuracyMeters) {
  if (accuracyMeters <= 20) return 'high';
  if (accuracyMeters <= 100) return 'medium';
  return 'low';
}

function formatDistance(km) {
  if (km < 1) return `${Math.round(km * 1000)} m`;
  return km.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

window.QiblaCalc = { getQiblaFromCoords, isAligned, getAccuracyLabel, formatDistance, ALIGNMENT_THRESHOLD };
