const TRANSLATIONS = {
  uz: {
    appName: "Qibla Finder Pro",
    tagline: "Aniq va ishonchli qibla yo'nalishi",
    getLocation: "Joylashuvni aniqlash",
    locating: "Joylashuv aniqlanmoqda...",
    qiblaDirection: "Qibla yo'nalishi",
    distanceToKaaba: "Ka'baga masofa",
    accuracy: "Aniqlik",
    soundOn: "Ovoz yoqilgan",
    soundOff: "Ovoz o'chirilgan",
    fullscreen: "To'liq ekran",
    exitFullscreen: "Chiqish",
    aligned: "Qibla topildi! 🕋",
    alignedMsg: "Siz qibla yo'nalishidasiz",
    km: "km",
    degrees: "°",
    north: "SH",
    south: "J",
    east: "SH-Q",
    west: "G'",
    permissionDenied: "Joylashuv ruxsati rad etildi",
    permissionDeniedMsg: "Sozlamalarda joylashuv ruxsatini bering",
    locationError: "Joylashuvni aniqlab bo'lmadi",
    locationErrorMsg: "GPS signalni tekshiring va qayta urinib ko'ring",
    noSensor: "Kompas sensori topilmadi",
    noSensorMsg: "Qurilmangizda kompas sensori mavjud emas. Yo'nalish manual ko'rsatilmoqda.",
    iosPermission: "Kompas ruxsati kerak",
    iosPermissionMsg: "Kompasdan foydalanish uchun ruxsat bering",
    allow: "Ruxsat berish",
    retry: "Qayta urinish",
    high: "Yuqori",
    medium: "O'rta",
    low: "Past",
    accuracyLabel: "GPS aniqlik",
    bearingLabel: "Yo'nalish",
    locationLabel: "Joylashuv",
    savedLocation: "Saqlangan joylashuv",
    currentLocation: "Hozirgi joylashuv",
    installApp: "Ilovani o'rnating",
    installMsg: "Qibla Finder Pro'ni uy ekraniga qo'shing",
    install: "O'rnatish",
    later: "Keyinroq",
    compassHeading: "Kompas",
    qiblaOffset: "Qibla og'ishi",
  },
  ru: {
    appName: "Qibla Finder Pro",
    tagline: "Точное направление киблы",
    getLocation: "Определить местоположение",
    locating: "Определение местоположения...",
    qiblaDirection: "Направление киблы",
    distanceToKaaba: "Расстояние до Каабы",
    accuracy: "Точность",
    soundOn: "Звук включён",
    soundOff: "Звук выключен",
    fullscreen: "Полный экран",
    exitFullscreen: "Выйти",
    aligned: "Кибла найдена! 🕋",
    alignedMsg: "Вы направлены в сторону киблы",
    km: "км",
    degrees: "°",
    north: "С",
    south: "Ю",
    east: "В",
    west: "З",
    permissionDenied: "Доступ к геолокации запрещён",
    permissionDeniedMsg: "Разрешите доступ к геолокации в настройках",
    locationError: "Не удалось определить местоположение",
    locationErrorMsg: "Проверьте GPS сигнал и попробуйте снова",
    noSensor: "Датчик компаса не найден",
    noSensorMsg: "На вашем устройстве нет датчика компаса. Направление показано вручную.",
    iosPermission: "Нужен доступ к компасу",
    iosPermissionMsg: "Разрешите использование компаса",
    allow: "Разрешить",
    retry: "Повторить",
    high: "Высокая",
    medium: "Средняя",
    low: "Низкая",
    accuracyLabel: "Точность GPS",
    bearingLabel: "Направление",
    locationLabel: "Местоположение",
    savedLocation: "Сохранённое место",
    currentLocation: "Текущее место",
    installApp: "Установить приложение",
    installMsg: "Добавьте Qibla Finder Pro на главный экран",
    install: "Установить",
    later: "Позже",
    compassHeading: "Компас",
    qiblaOffset: "Отклонение киблы",
  },
  en: {
    appName: "Qibla Finder Pro",
    tagline: "Accurate Qibla direction finder",
    getLocation: "Get Location",
    locating: "Locating...",
    qiblaDirection: "Qibla Direction",
    distanceToKaaba: "Distance to Kaaba",
    accuracy: "Accuracy",
    soundOn: "Sound On",
    soundOff: "Sound Off",
    fullscreen: "Fullscreen",
    exitFullscreen: "Exit",
    aligned: "Qibla Found! 🕋",
    alignedMsg: "You are facing the Qibla direction",
    km: "km",
    degrees: "°",
    north: "N",
    south: "S",
    east: "E",
    west: "W",
    permissionDenied: "Location permission denied",
    permissionDeniedMsg: "Please enable location access in settings",
    locationError: "Could not determine location",
    locationErrorMsg: "Check your GPS signal and try again",
    noSensor: "Compass sensor not found",
    noSensorMsg: "Your device has no compass sensor. Direction shown manually.",
    iosPermission: "Compass permission needed",
    iosPermissionMsg: "Allow access to use the compass",
    allow: "Allow",
    retry: "Retry",
    high: "High",
    medium: "Medium",
    low: "Low",
    accuracyLabel: "GPS Accuracy",
    bearingLabel: "Bearing",
    locationLabel: "Location",
    savedLocation: "Saved location",
    currentLocation: "Current location",
    installApp: "Install App",
    installMsg: "Add Qibla Finder Pro to your home screen",
    install: "Install",
    later: "Later",
    compassHeading: "Compass",
    qiblaOffset: "Qibla Offset",
  }
};

class I18n {
  constructor() {
    this.current = localStorage.getItem('qibla_lang') || 'uz';
    this.listeners = [];
  }

  t(key) {
    return TRANSLATIONS[this.current][key] || TRANSLATIONS['en'][key] || key;
  }

  setLang(lang) {
    if (!TRANSLATIONS[lang]) return;
    this.current = lang;
    localStorage.setItem('qibla_lang', lang);
    this.listeners.forEach(fn => fn(lang));
    this.updateDOM();
  }

  onChange(fn) {
    this.listeners.push(fn);
  }

  updateDOM() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
      const key = el.getAttribute('data-i18n');
      el.textContent = this.t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
      el.placeholder = this.t(el.getAttribute('data-i18n-placeholder'));
    });
    document.documentElement.lang = this.current;
  }
}

window.i18n = new I18n();
