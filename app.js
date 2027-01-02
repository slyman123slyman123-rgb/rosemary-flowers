const LIKE_COUNTER_NAMESPACE = 'rosemary-flowers-daraa';

function escapeHtml(str) {
      return String(str ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    }

    function safeImageUrl(url) {
      const s = String(url ?? '').trim();
      if (!s) return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      if (/^(https?:\/\/|data:image\/|images\/|\.\/)/i.test(s)) return escapeHtml(s);
      return 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
    }

    const GITHUB_REPO = 'slyman123slyman123-rgb/rosemary-flowers';
    const STORE_CONFIG = {
      storeName: 'أزهار رووز ميري',
      whatsappNumber: '',
      whatsappNumber2: '',
      whatsapp2Label: 'المنسق الثاني',
      promoBannerEnabled: false,
      promoBannerText: '',
      promoBannerStyle: 'gold',
      promoBannerLink: '',
      deliveryWhatsapp: '963986754138',
      deliveryCompanyName: '',
      deliveryCompanyLogo: '',
      channelUrl: '',
      instagramUrl: '',
      facebookUrl: '',
      announcementTexts: [
        'أهلاً بكم في أزهار رووز ميري — صيدا، درعا 🌸',
        'بطاقة إهداء مجانية مع كل باقة • توصيل سريع في صيدا ودرعا'
      ],
      announcementSeconds: 4,
      openTime: '11:00',
      closeTime: '21:00',
      featuredNewEnabled: false,
      featuredNewProductId: '',
      visitorScriptUrl: ''
    };
    let localUpdatedAt = 0;

    const CATEGORY_LABELS = {
      natural: 'ورد طبيعي',
      artificial: 'ورد صناعي',
      chocolate: 'باقات شوكولاتة',
      occasions: 'مناسبات',
      bridal: 'مسكات عروس',
      gifts: 'هدايا وشوكولاتة',
      birthdays: 'أعياد ميلاد',
      showcase: 'معرض أعمالنا'
    };
    const SHELF_ORDER = ['natural', 'artificial', 'chocolate', 'gifts', 'occasions', 'bridal', 'birthdays'];
    let catalogVisibleLimit = 8;

    function isChocolateProduct(p) {
      const text = `${p?.name || ''} ${p?.description || ''}`.toLowerCase();
      return /شوكلا|شكلا|شوكولات|كتكات|كاندي|نوتيلا/.test(text);
    }
    let isCatalogLoading = true;

    const state = {
      products: [],
      flowers: {
        natural: [],
        artificial: [],
        wedding: []
      },
      activeCategory: 'all',
      searchQuery: '',
      sortBy: 'default',
      builderTab: 'natural',
      builderCounts: {},
      selectedWrap: '',
      giftCardEnabled: false,
      giftMessage: '',
      builderPromoCode: '',
      promoCodes: [],
      bouquetPresets: [],
      cart: [],
      directOrderItem: null,
      customerLocationUrl: ''
    };

    // Load saved data safely from localStorage
    try {
      const savedCfg = localStorage.getItem('rosemary_config_v1');
      if (savedCfg) {
        const parsedCfg = JSON.parse(savedCfg);
        if (parsedCfg.whatsappNumber) STORE_CONFIG.whatsappNumber = parsedCfg.whatsappNumber;
        if (parsedCfg.whatsappNumber2) STORE_CONFIG.whatsappNumber2 = parsedCfg.whatsappNumber2;
        if (parsedCfg.whatsapp2Label) STORE_CONFIG.whatsapp2Label = parsedCfg.whatsapp2Label;
        if (typeof parsedCfg.promoBannerEnabled === 'boolean') STORE_CONFIG.promoBannerEnabled = parsedCfg.promoBannerEnabled;
        if (typeof parsedCfg.promoBannerText === 'string') STORE_CONFIG.promoBannerText = parsedCfg.promoBannerText;
        if (parsedCfg.promoBannerStyle) STORE_CONFIG.promoBannerStyle = parsedCfg.promoBannerStyle;
        if (typeof parsedCfg.promoBannerLink === 'string') STORE_CONFIG.promoBannerLink = parsedCfg.promoBannerLink;
        if (parsedCfg.deliveryWhatsapp) STORE_CONFIG.deliveryWhatsapp = parsedCfg.deliveryWhatsapp;
        if (typeof parsedCfg.deliveryCompanyName === 'string') STORE_CONFIG.deliveryCompanyName = parsedCfg.deliveryCompanyName;
        if (typeof parsedCfg.deliveryCompanyLogo === 'string') STORE_CONFIG.deliveryCompanyLogo = parsedCfg.deliveryCompanyLogo;
        if (parsedCfg.channelUrl) STORE_CONFIG.channelUrl = parsedCfg.channelUrl;
        if (parsedCfg.instagramUrl) STORE_CONFIG.instagramUrl = parsedCfg.instagramUrl;
        if (parsedCfg.facebookUrl) STORE_CONFIG.facebookUrl = parsedCfg.facebookUrl;
        if (typeof parsedCfg.visitorScriptUrl === 'string') STORE_CONFIG.visitorScriptUrl = parsedCfg.visitorScriptUrl;
        if (Array.isArray(parsedCfg.announcementTexts)) STORE_CONFIG.announcementTexts = parsedCfg.announcementTexts;
        if (parsedCfg.announcementSeconds) STORE_CONFIG.announcementSeconds = Math.max(1, Number(parsedCfg.announcementSeconds) || 4);
        if (parsedCfg.openTime) STORE_CONFIG.openTime = parsedCfg.openTime;
        if (parsedCfg.closeTime) STORE_CONFIG.closeTime = parsedCfg.closeTime;
        if (typeof parsedCfg.featuredNewEnabled === 'boolean') STORE_CONFIG.featuredNewEnabled = parsedCfg.featuredNewEnabled;
        if (parsedCfg.featuredNewProductId) STORE_CONFIG.featuredNewProductId = String(parsedCfg.featuredNewProductId);
      }
      const savedPromos = localStorage.getItem('rosemary_promos_v1');
      if (savedPromos) {
        const parsedPromos = JSON.parse(savedPromos);
        if (Array.isArray(parsedPromos)) state.promoCodes = parsedPromos;
        const parsedPresets = JSON.parse(localStorage.getItem('rosemary_presets_v1') || 'null');
        if (Array.isArray(parsedPresets)) state.bouquetPresets = parsedPresets;
      }
      const savedProducts = localStorage.getItem('rosemary_products_v1');
      if (savedProducts) {
        const parsedProducts = JSON.parse(savedProducts);
        if (Array.isArray(parsedProducts)) state.products = parsedProducts;
      }
      const savedFlowers = localStorage.getItem('rosemary_flowers_v1');
      if (savedFlowers) {
        const parsedFlowers = JSON.parse(savedFlowers);
        if (parsedFlowers && Array.isArray(parsedFlowers.natural) && Array.isArray(parsedFlowers.artificial)) {
          state.flowers = {
            natural: parsedFlowers.natural,
            artificial: parsedFlowers.artificial,
            wedding: Array.isArray(parsedFlowers.wedding) ? parsedFlowers.wedding : []
          };
        }
      }
      const savedCart = localStorage.getItem('rosemary_cart_v1');
      if (savedCart) {
        const parsedCart = JSON.parse(savedCart);
        if (Array.isArray(parsedCart)) state.cart = parsedCart;
      }
        localUpdatedAt = Number(localStorage.getItem('rosemary_updated_at_v1') || 0);
    } catch (_) {}

    function openStoreDb() {
      return new Promise((resolve, reject) => {
        if (!window.indexedDB) return reject(new Error('No IndexedDB'));
        const req = indexedDB.open('rosemary_db_v1', 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains('kv')) db.createObjectStore('kv');
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => reject(req.error);
      });
    }
    async function idbSet(key, val) {
      try {
        const db = await openStoreDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction('kv', 'readwrite');
          tx.objectStore('kv').put(val, key);
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
        return true;
      } catch (_) {
        return false;
      }
    }
    async function idbGet(key) {
      try {
        const db = await openStoreDb();
        return await new Promise((resolve, reject) => {
          const tx = db.transaction('kv', 'readonly');
          const req = tx.objectStore('kv').get(key);
          req.onsuccess = () => resolve(req.result);
          req.onerror = () => reject(req.error);
        });
      } catch (_) {
        return undefined;
      }
    }
    function touchUpdatedAt() {
      localUpdatedAt = Date.now();
      try { localStorage.setItem('rosemary_updated_at_v1', String(localUpdatedAt)); } catch (_) {}
      idbSet('updatedAt', localUpdatedAt);
    }
    function saveProducts() {
      touchUpdatedAt();
      idbSet('products', state.products);
      try { localStorage.setItem('rosemary_products_v1', JSON.stringify(state.products)); } catch (_) {}
      return true;
    }
    function saveFlowers() {
      touchUpdatedAt();
      idbSet('flowers', state.flowers);
      try { localStorage.setItem('rosemary_flowers_v1', JSON.stringify(state.flowers)); } catch (_) {}
      return true;
    }
    function saveCatalogState() {
      return savePromoCodes();
    }
    function savePromoCodes() {
      touchUpdatedAt();
      idbSet('promoCodes', state.promoCodes);
      idbSet('bouquetPresets', state.bouquetPresets);
      try { localStorage.setItem('rosemary_promos_v1', JSON.stringify(state.promoCodes)); } catch (_) {}
      try { localStorage.setItem('rosemary_presets_v1', JSON.stringify(state.bouquetPresets)); } catch (_) {}
      return true;
    }
    function saveCart() {
      try { localStorage.setItem('rosemary_cart_v1', JSON.stringify(state.cart)); } catch (_) {}
    }
    function saveConfig() {
      try {
        localStorage.setItem('rosemary_config_v1', JSON.stringify(STORE_CONFIG));
        touchUpdatedAt();
      } catch (_) {}
    }
    async function hashPin(pin) {
      if (window.crypto && window.crypto.subtle) {
        const data = new TextEncoder().encode('rosemary_salt_' + pin);
        const buf = await window.crypto.subtle.digest('SHA-256', data);
        return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
      }
      return 'plain_' + pin;
    }
    function buildPublicPayload() {
      return {
        updatedAt: localUpdatedAt || Date.now(),
        whatsappNumber: STORE_CONFIG.whatsappNumber,
        whatsappNumber2: STORE_CONFIG.whatsappNumber2,
        whatsapp2Label: STORE_CONFIG.whatsapp2Label || 'المنسق الثاني',
        promoBannerEnabled: Boolean(STORE_CONFIG.promoBannerEnabled),
        promoBannerText: STORE_CONFIG.promoBannerText || '',
        promoBannerStyle: STORE_CONFIG.promoBannerStyle || 'gold',
        promoBannerLink: STORE_CONFIG.promoBannerLink || '',
        deliveryWhatsapp: STORE_CONFIG.deliveryWhatsapp,
        deliveryCompanyName: STORE_CONFIG.deliveryCompanyName || '',
        deliveryCompanyLogo: STORE_CONFIG.deliveryCompanyLogo || '',
        channelUrl: STORE_CONFIG.channelUrl,
        instagramUrl: STORE_CONFIG.instagramUrl,
        facebookUrl: STORE_CONFIG.facebookUrl,
        announcementTexts: Array.isArray(STORE_CONFIG.announcementTexts) ? STORE_CONFIG.announcementTexts : [],
        announcementSeconds: Number(STORE_CONFIG.announcementSeconds) || 4,
        openTime: STORE_CONFIG.openTime || '11:00',
        closeTime: STORE_CONFIG.closeTime || '21:00',
        featuredNewEnabled: Boolean(STORE_CONFIG.featuredNewEnabled),
        featuredNewProductId: String(STORE_CONFIG.featuredNewProductId || ''),
        products: state.products,
        flowers: state.flowers,
        promoCodes: state.promoCodes,
        bouquetPresets: state.bouquetPresets
      };
    }
    function utf8ToBase64(str) {
      const bytes = new TextEncoder().encode(str);
      let bin = '';
      for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
      return btoa(bin);
    }
    function getPublicDataUrl() {
      const p = window.location.pathname;
      const base = p.endsWith('/') ? p : (p.endsWith('.html') ? p.replace(/[^/]+$/, '') : p + '/');
      return `${window.location.origin}${base}data.json?t=${Date.now()}`;
    }
    async function loadPublicDataJson() {
      try {
        const idbUpdatedAt = Number((await idbGet('updatedAt')) || 0);
        if (idbUpdatedAt >= localUpdatedAt) {
          const idbProds = await idbGet('products');
          const idbFlowers = await idbGet('flowers');
          const idbPromos = await idbGet('promoCodes');
          if (Array.isArray(idbProds)) state.products = idbProds;
          if (Array.isArray(idbPromos)) state.promoCodes = idbPromos;
          const idbPresets = await idbGet('bouquetPresets');
          if (Array.isArray(idbPresets)) state.bouquetPresets = idbPresets;
          if (idbFlowers && Array.isArray(idbFlowers.natural) && Array.isArray(idbFlowers.artificial)) {
            state.flowers = {
              natural: idbFlowers.natural,
              artificial: idbFlowers.artificial,
              wedding: Array.isArray(idbFlowers.wedding) ? idbFlowers.wedding : []
            };
          }
          if (idbUpdatedAt) localUpdatedAt = idbUpdatedAt;
          renderCatalog();
          renderBuilderFlowers();
          
          tryOpenProductFromUrl();
        }
        const ctrl = (typeof AbortController !== 'undefined') ? new AbortController() : null;
        const timerId = ctrl ? setTimeout(() => ctrl.abort(), 12000) : null;
        let res;
        try {
          res = await fetch(getPublicDataUrl(), ctrl ? { cache: 'no-cache', signal: ctrl.signal } : { cache: 'no-cache' });
        } finally {
          if (timerId) clearTimeout(timerId);
        }
        if (!res.ok) return;
        const data = await res.json();
        const remoteUpdatedAt = Number(data.updatedAt || 0);
        if (localUpdatedAt && remoteUpdatedAt && remoteUpdatedAt < localUpdatedAt) return;
        if (typeof data.whatsappNumber === 'string') STORE_CONFIG.whatsappNumber = data.whatsappNumber;
        if (typeof data.whatsappNumber2 === 'string') STORE_CONFIG.whatsappNumber2 = data.whatsappNumber2;
        if (typeof data.whatsapp2Label === 'string') STORE_CONFIG.whatsapp2Label = data.whatsapp2Label;
        if (typeof data.promoBannerEnabled === 'boolean') STORE_CONFIG.promoBannerEnabled = data.promoBannerEnabled;
        if (typeof data.promoBannerText === 'string') STORE_CONFIG.promoBannerText = data.promoBannerText;
        if (typeof data.promoBannerStyle === 'string') STORE_CONFIG.promoBannerStyle = data.promoBannerStyle;
        if (typeof data.promoBannerLink === 'string') STORE_CONFIG.promoBannerLink = data.promoBannerLink;
        if (typeof renderWidePromoBanner === 'function') renderWidePromoBanner();
        if (typeof data.deliveryWhatsapp === 'string' && data.deliveryWhatsapp.trim()) STORE_CONFIG.deliveryWhatsapp = data.deliveryWhatsapp.trim();
        if (typeof data.deliveryCompanyName === 'string') STORE_CONFIG.deliveryCompanyName = data.deliveryCompanyName.trim();
        if (typeof data.deliveryCompanyLogo === 'string') STORE_CONFIG.deliveryCompanyLogo = data.deliveryCompanyLogo.trim();
        if (typeof data.channelUrl === 'string') STORE_CONFIG.channelUrl = data.channelUrl;
        if (typeof data.instagramUrl === 'string') STORE_CONFIG.instagramUrl = data.instagramUrl;
        if (typeof data.facebookUrl === 'string') STORE_CONFIG.facebookUrl = data.facebookUrl;
        if (typeof data.visitorScriptUrl === 'string') STORE_CONFIG.visitorScriptUrl = data.visitorScriptUrl;
        if (Array.isArray(data.announcementTexts)) STORE_CONFIG.announcementTexts = data.announcementTexts;
        if (data.announcementSeconds) STORE_CONFIG.announcementSeconds = Math.max(1, Number(data.announcementSeconds) || 4);
        if (typeof data.openTime === 'string' && data.openTime) STORE_CONFIG.openTime = data.openTime;
        if (typeof data.closeTime === 'string' && data.closeTime) STORE_CONFIG.closeTime = data.closeTime;
        if (typeof data.featuredNewEnabled === 'boolean') STORE_CONFIG.featuredNewEnabled = data.featuredNewEnabled;
        if (typeof data.featuredNewProductId === 'string') STORE_CONFIG.featuredNewProductId = data.featuredNewProductId;
        if (Array.isArray(data.products)) state.products = data.products;
        if (Array.isArray(data.promoCodes)) state.promoCodes = data.promoCodes;
        if (Array.isArray(data.bouquetPresets)) state.bouquetPresets = data.bouquetPresets;
        if (data.flowers && Array.isArray(data.flowers.natural) && Array.isArray(data.flowers.artificial)) {
          state.flowers = {
            natural: data.flowers.natural,
            artificial: data.flowers.artificial,
            wedding: Array.isArray(data.flowers.wedding) ? data.flowers.wedding : []
          };
        }
        if (remoteUpdatedAt) {
          localUpdatedAt = remoteUpdatedAt;
          try { localStorage.setItem('rosemary_updated_at_v1', String(remoteUpdatedAt)); } catch (_) {}
        }
        idbSet('products', state.products);
        idbSet('flowers', state.flowers);
        idbSet('promoCodes', state.promoCodes);
        idbSet('bouquetPresets', state.bouquetPresets);
        if (remoteUpdatedAt) idbSet('updatedAt', remoteUpdatedAt);
        try {
          localStorage.setItem('rosemary_products_v1', JSON.stringify(state.products));
          localStorage.setItem('rosemary_flowers_v1', JSON.stringify(state.flowers));
          localStorage.setItem('rosemary_promos_v1', JSON.stringify(state.promoCodes));
          localStorage.setItem('rosemary_presets_v1', JSON.stringify(state.bouquetPresets));
          localStorage.setItem('rosemary_config_v1', JSON.stringify(STORE_CONFIG));
        } catch (_) {}
      } catch (_) {
      } finally {
        isCatalogLoading = false;
        renderCategoryFilters();
        renderCatalog();
        renderBuilderFlowers();
        renderBuilderSummary();
    startBuilderPresetHintRotation();
        
        syncSecondWaVisibility();
        syncDeliveryCompanyBranding();
        if (typeof syncSocialLinks === 'function') syncSocialLinks();
        if (typeof renderAnnouncementBar === 'function') renderAnnouncementBar();
        if (typeof updateStoreHoursBadge === 'function') updateStoreHoursBadge();
        if (typeof syncDeliveryCompanyBranding === 'function') syncDeliveryCompanyBranding();
      }
    }

    const NEW_SYRIA_FLAG_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 24" class="inline-block w-5 h-3.5 rounded-[2px] border border-zinc-700/80 shrink-0 align-middle" aria-label="علم سوريا الجديد"><rect width="36" height="8" y="0" fill="#007A3D"/><rect width="36" height="8" y="8" fill="#FFFFFF"/><rect width="36" height="8" y="16" fill="#000000"/><path fill="#CE1126" d="M9.5 9.2l.7 2.1h2.2l-1.8 1.3.7 2.1-1.8-1.3-1.8 1.3.7-2.1-1.8-1.3h2.2zM18 9.2l.7 2.1h2.2l-1.8 1.3.7 2.1-1.8-1.3-1.8 1.3.7-2.1-1.8-1.3h2.2zM26.5 9.2l.7 2.1h2.2l-1.8 1.3.7 2.1-1.8-1.3-1.8 1.3.7-2.1-1.8-1.3h2.2z"/></svg>`;

    function formatPrice(num) {
      return Number(num || 0).toLocaleString('en-US') + ' ل.س';
    }

    function formatPriceHtml(num) {
      return `<span class="inline-flex items-center gap-1.5">${Number(num || 0).toLocaleString('en-US')} ل.س ${NEW_SYRIA_FLAG_SVG}</span>`;
    }

    const ARABIC_SPELL_PAIRS = [
      ['باقه', 'باقة'], ['الباقه', 'الباقة'], ['جوريه', 'جورية'], ['زينه', 'زينة'],
      ['مناسبه', 'مناسبة'], ['المناسبه', 'المناسبة'], ['الفخمه', 'الفخمة'], ['فخمه', 'فخمة'],
      ['طبيعيه', 'طبيعية'], ['الطبيعيه', 'الطبيعية'], ['صناعيه', 'صناعية'], ['الصناعيه', 'الصناعية'],
      ['هديه', 'هدية'], ['حفله', 'حفلة'], ['عاروس', 'عروس'], ['عروسه', 'عروسة'],
      ['قاعده', 'قاعدة'], ['جميله', 'جميلة'], ['انيقه', 'أنيقة'], ['تشكيله', 'تشكيلة'],
      ['منسقه', 'منسقة'], ['مغلفه', 'مغلفة'], ['فاخره', 'فاخرة'], ['مميزه', 'مميزة'],
      ['ملونه', 'ملونة'], ['احمر', 'أحمر'], ['ابيض', 'أبيض'], ['اصفر', 'أصفر'],
      ['اسود', 'أسود'], ['بافخم', 'بأفخم'], ['اجنبيه', 'أجنبية'], ['مشكله', 'مشكلة'],
      ['مرتجعه', 'مرتجعة'], ['كتابه', 'كتابة'], ['تهنئه', 'تهنئة'], ['طاره', 'طارة'],
      ['مديل', 'موديل'], ['شكلا', 'شوكولاتة'], ['شوكولا', 'شوكولاتة'],
      ['تناسب جميع مناسبات', 'تناسب جميع المناسبات']
    ];
    const ARABIC_SPELL_MAP = [
      ...ARABIC_SPELL_PAIRS.map(([bad, good]) => [new RegExp(`(^|[^\\u0600-\\u06FF])${bad}(?=[^\\u0600-\\u06FF]|$)`, 'g'), `$1${good}`]),
      [/(^|[^\u0600-\u06FF])ب\s+اي(?=[^\u0600-\u06FF]|$)/g, '$1بأي']
    ];

    function autoCorrectArabic(text) {
      if (!text) return '';
      let out = String(text).trim().replace(/\s+/g, ' ');
      ARABIC_SPELL_MAP.forEach(([re, rep]) => {
        out = out.replace(re, rep);
      });
      return out;
    }

    function getUniqueProductName(rawName, existingProducts) {
      const cleanName = autoCorrectArabic(rawName);
      const baseNormalized = cleanName.replace(/\s*—\s*موديل\s+.*$/g, '').trim();
      const matches = existingProducts.filter((p) => {
        const pClean = autoCorrectArabic(p.name || '');
        const pBase = pClean.replace(/\s*—\s*موديل\s+.*$/g, '').trim();
        return pBase.toLowerCase() === baseNormalized.toLowerCase();
      });
      if (matches.length === 0) return cleanName;
      const ordinals = ['ثاني', 'ثالث', 'رابع', 'خامس', 'سادس', 'سابع', 'ثامن', 'تاسع', 'عاشر'];
      const idx = matches.length - 1;
      const label = ordinals[idx] || String(matches.length + 1);
      return `${baseNormalized} — موديل ${label}`;
    }

    function formatRoseWord(count) {
      if (count === 1) return 'وردة واحدة';
      if (count === 2) return 'وردتان';
      if (count >= 3 && count <= 10) return count + ' وردات';
      return count + ' وردة';
    }

    function showToast(msg, showCartBtn = false) {
      const toast = document.getElementById('toast');
      const text = document.getElementById('toastText');
      const cartBtn = document.getElementById('toastOpenCartBtn');
      text.textContent = msg;
      if (cartBtn) cartBtn.classList.toggle('hidden', !showCartBtn);
      toast.classList.remove('hidden');
      toast.classList.add('flex');
      clearTimeout(window._toastTimer);
      window._toastTimer = setTimeout(() => {
        toast.classList.add('hidden');
        toast.classList.remove('flex');
      }, 3600);
    }

    function compressImageElement(img, maxWidth, quality, fallbackResult) {
      try {
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, w, h);
        const webp = canvas.toDataURL('image/webp', Math.min(0.82, quality + 0.1));
        if (webp && webp.startsWith('data:image/webp')) return webp;
        return canvas.toDataURL('image/jpeg', quality);
      } catch (_) {
        return fallbackResult || null;
      }
    }

    function recompressDataUrlToWebp(dataUrl, maxWidth = 520, quality = 0.72) {
      return new Promise((resolve) => {
        if (!dataUrl || !String(dataUrl).startsWith('data:image/') || String(dataUrl).startsWith('data:image/webp')) {
          resolve(dataUrl);
          return;
        }
        const img = new Image();
        img.onload = () => {
          const out = compressImageElement(img, maxWidth, quality, dataUrl);
          resolve(out && out.length < dataUrl.length ? out : dataUrl);
        };
        img.onerror = () => resolve(dataUrl);
        img.src = dataUrl;
      });
    }

    function readFileAsDataUrl(file, maxWidth = 560, quality = 0.62) {
      return new Promise((resolve, reject) => {
        const fallbackReader = () => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('تعذر قراءة الصورة'));
          reader.onload = () => {
            const img = new Image();
            img.onerror = () => resolve(reader.result);
            img.onload = () => resolve(compressImageElement(img, maxWidth, quality, reader.result));
            img.src = reader.result;
          };
          reader.readAsDataURL(file);
        };

        try {
          if (typeof URL !== 'undefined' && URL.createObjectURL) {
            const objUrl = URL.createObjectURL(file);
            const img = new Image();
            img.onload = () => {
              const out = compressImageElement(img, maxWidth, quality, null);
              URL.revokeObjectURL(objUrl);
              if (out) resolve(out);
              else fallbackReader();
            };
            img.onerror = () => {
              URL.revokeObjectURL(objUrl);
              fallbackReader();
            };
            img.src = objUrl;
          } else {
            fallbackReader();
          }
        } catch (_) {
          fallbackReader();
        }
      });
    }

    function getAllFlowers() {
      return [
        ...(state.flowers.natural || []).map((f) => ({ ...f, _tab: 'natural' })),
        ...(state.flowers.artificial || []).map((f) => ({ ...f, _tab: 'artificial' })),
        ...(state.flowers.wedding || []).map((f) => ({ ...f, _tab: 'wedding' }))
      ];
    }

    function inferPresetTab(preset) {
      if (!preset) return '';
      if (preset.tab === 'natural' || preset.tab === 'artificial' || preset.tab === 'wedding') return preset.tab;
      if (preset.group === 'natural' || preset.group === 'artificial' || preset.group === 'wedding') return preset.group;
      const t = normalizeArText(preset.title || '');
      if (t.includes('مسك') || t.includes('عرس') || t.includes('عروس')) return 'wedding';
      if (t.includes('صناع')) return 'artificial';
      if (t.includes('طبيع')) return 'natural';
      return '';
    }

    function isReadyNowProduct(p) {
      return Boolean(p && (p.readyNow === true || p.readyNow === 'true' || p.readyNow === 1 || p.readyNow === '1'));
    }

    function renderCategoryFilters() {
      const container = document.getElementById('categoryFilters');
      if (!container) return;
      const counts = {};
      state.products.forEach((p) => {
        counts[p.category] = (counts[p.category] || 0) + 1;
        if (isChocolateProduct(p)) counts.chocolate = (counts.chocolate || 0) + 1;
        if (isReadyNowProduct(p)) counts.ready = (counts.ready || 0) + 1;
      });
      container.querySelectorAll('[data-cat]').forEach((btn) => {
        const cat = btn.getAttribute('data-cat');
        if (cat === 'all' || cat === 'favorites' || cat === 'showcase' || (counts[cat] && counts[cat] > 0) || isCatalogLoading) {
          btn.classList.remove('hidden');
        } else {
          btn.classList.add('hidden');
          if (state.activeCategory === cat) state.activeCategory = 'all';
        }
      });
    }

    function hasLimitedStock(p) {
      return p.stock !== undefined && p.stock !== null && p.stock !== '';
    }

    const likeCountsCache = {};
    let likedProductsSet = new Set();
    try {
      const savedLikes = JSON.parse(localStorage.getItem('rosemary_liked_prods_v1') || '[]');
      if (Array.isArray(savedLikes)) likedProductsSet = new Set(savedLikes.map(String));
    } catch (_) {}

    function safeLikeKey(id) {
      return 'like-' + String(id || '').replace(/[^a-zA-Z0-9_-]/g, '_');
    }

    function renderHeartSvg(isLiked) {
      return isLiked
        ? '<svg class="w-3.5 h-3.5 fill-rose-500 text-rose-500" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>'
        : '<svg class="w-3.5 h-3.5 text-zinc-200" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/></svg>';
    }

    function updateFavoritesFilterCount() {
      const el = document.getElementById('favoritesFilterCount');
      if (el) el.textContent = likedProductsSet.size > 0 ? `(${likedProductsSet.size})` : '';
    }

    function updateLikeButtonsInDom(prodId) {
      const idStr = String(prodId);
      const isLiked = likedProductsSet.has(idStr);
      const count = Number(likeCountsCache[idStr] || 0);
      document.querySelectorAll(`[data-action="like-prod"][data-id="${idStr}"]`).forEach((btn) => {
        btn.className = `inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${
          isLiked
            ? 'bg-rose-500/20 border-rose-500/60 text-rose-400'
            : 'bg-zinc-800/90 border-zinc-600/80 hover:border-rose-400 text-zinc-200 hover:text-rose-300'
        } text-[11px] font-bold transition-colors cursor-pointer shrink-0`;
        const iconSpan = btn.querySelector('[data-like-icon]');
        const countSpan = btn.querySelector('[data-like-count]');
        if (iconSpan) iconSpan.innerHTML = renderHeartSvg(isLiked);
        if (countSpan) countSpan.textContent = count > 0 ? count.toLocaleString('en-US') : '';
      });
      updateFavoritesFilterCount();
    }

    async function toggleProductLike(prodId) {
      const idStr = String(prodId);
      const wasLiked = likedProductsSet.has(idStr);
      if (wasLiked) {
        likedProductsSet.delete(idStr);
        likeCountsCache[idStr] = Math.max(0, Number(likeCountsCache[idStr] || 0) - 1);
      } else {
        likedProductsSet.add(idStr);
        likeCountsCache[idStr] = Number(likeCountsCache[idStr] || 0) + 1;
      }
      try {
        localStorage.setItem('rosemary_liked_prods_v1', JSON.stringify([...likedProductsSet]));
      } catch (_) {}
      updateLikeButtonsInDom(idStr);
      if (state.activeCategory === 'favorites') renderCatalog();
      try {
        const op = wasLiked ? 'down' : 'up';
        const res = await fetch(`https://api.counterapi.dev/v1/rosemary-flowers-daraa/${safeLikeKey(idStr)}/${op}`, { keepalive: true });
        if (res.ok) {
          const data = await res.json();
          if (data && typeof data.count === 'number') {
            likeCountsCache[idStr] = Math.max(0, data.count);
            updateLikeButtonsInDom(idStr);
          }
        }
      } catch (_) {}
    }

    let _likesHydrated = false;
    async function hydrateVisibleLikeCounts(products) {
      if (_likesHydrated || !Array.isArray(products) || !products.length) return;
      _likesHydrated = true;
      const queue = products.map((p) => String(p.id));
      const worker = async () => {
        while (queue.length) {
          const idStr = queue.shift();
          try {
            const res = await fetch(`https://api.counterapi.dev/v1/rosemary-flowers-daraa/${safeLikeKey(idStr)}`, { cache: 'no-store' });
            if (res.ok) {
              const data = await res.json();
              if (data && typeof data.count === 'number' && data.count > 0) {
                likeCountsCache[idStr] = data.count;
                updateLikeButtonsInDom(idStr);
              }
            }
          } catch (_) {}
        }
      };
      await Promise.all([worker(), worker(), worker(), worker()]);
    }

    function renderProductCard(p, isLarge = false) {
      const dispName = autoCorrectArabic(p.name);
      const dispDesc = autoCorrectArabic(p.description);
      const limited = hasLimitedStock(p);
      const stockNum = limited ? Number(p.stock) : null;
      const outOfStock = limited && stockNum <= 0;
      const stockBadge = limited
        ? (outOfStock
          ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-rose-600/90 text-white text-[10px] sm:text-xs font-extrabold">نفدت الكمية</span>`
          : `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-500/90 text-zinc-950 text-[10px] sm:text-xs font-extrabold">متبقي ${stockNum} فقط</span>`)
        : (isLarge
          ? `<span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-gradient-to-l from-amber-400 to-amber-500 text-zinc-950 text-[10px] sm:text-xs font-extrabold shadow">🔥 الأكثر طلباً</span>`
          : '');
      const imgHeight = isLarge ? 'h-60 sm:h-72' : 'h-44 sm:h-60';
      if (p.category === 'showcase') {
        const waNum = String((STORE_CONFIG && STORE_CONFIG.whatsappNumber) || '963954903143').replace(/[^\d]/g, '');
        const waText = encodeURIComponent(`مرحباً أزهار رووز ميري، أعجبني هذا العمل من معرض أعمالكم وأرغب بتصميم مشابه: ${dispName}`);
        const waHref = waNum ? `https://api.whatsapp.com/send?phone=${waNum}&text=${waText}` : '#';
        return `
        <article class="rounded-2xl sm:rounded-3xl bg-[#141418] border border-emerald-500/25 hover:border-emerald-400/50 overflow-hidden flex flex-col justify-between transition-all group">
          <div>
            <div data-action="preview-img" data-id="${p.id}" class="relative overflow-hidden bg-zinc-900 cursor-pointer" title="اضغط لمعاينة الصورة كاملة">
              <img src="${safeImageUrl(p.image)}" alt="${escapeHtml(dispName)}" loading="lazy" decoding="async" class="w-full ${imgHeight} object-cover group-hover:scale-105 transition-transform duration-500" />
              <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-zinc-950/85 border border-emerald-500/45 text-emerald-300 text-[10px] sm:text-xs font-bold">
                معرض أعمالنا
              </span>
            </div>
            <div class="p-3 sm:p-5 space-y-1.5 sm:space-y-2">
              <h3 class="text-sm sm:text-lg font-extrabold text-white leading-snug">${escapeHtml(dispName)}</h3>
              ${dispDesc ? `<p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">${escapeHtml(dispDesc)}</p>` : ''}
            </div>
          </div>
          <div class="px-3 pb-3 pt-1 sm:px-5 sm:pb-5 sm:pt-2 space-y-2 sm:space-y-3">
            <div class="flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-2 sm:pt-3">
              <span class="text-[11px] sm:text-xs font-bold text-emerald-300">من أعمالنا السابقة</span>
              <button type="button" data-action="like-prod" data-id="${p.id}" aria-label="أعجبني" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${likedProductsSet.has(String(p.id)) ? 'bg-rose-500/20 border-rose-500/60 text-rose-400' : 'bg-zinc-800/90 border-zinc-600/80 hover:border-rose-400 text-zinc-200 hover:text-rose-300'} text-[11px] font-bold transition-colors cursor-pointer shrink-0">
                <span data-like-icon class="inline-flex items-center">${renderHeartSvg(likedProductsSet.has(String(p.id)))}</span>
                <span data-like-count="${p.id}">${Number(likeCountsCache[String(p.id)] || 0) > 0 ? Number(likeCountsCache[String(p.id)]).toLocaleString('en-US') : ''}</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-1.5 sm:gap-2 pt-0.5">
              <button type="button" data-action="preview-img" data-id="${p.id}" class="w-full py-2 px-2.5 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 border border-zinc-700 text-zinc-100 font-bold text-[11px] sm:text-xs whitespace-nowrap inline-flex items-center justify-center transition-colors cursor-pointer">
                تكبير الصورة
              </button>
              <a href="${waHref}" target="_blank" rel="noopener noreferrer" class="w-full py-2 px-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[11px] sm:text-xs whitespace-nowrap inline-flex items-center justify-center transition-colors">
                اطلب مثل هذا
              </a>
            </div>
          </div>
        </article>
      `;
      }
      return `
        <article class="rounded-2xl sm:rounded-3xl bg-[#141418] border ${isLarge ? 'border-amber-500/35 gold-glow' : 'border-zinc-800 hover:border-amber-500/40'} overflow-hidden flex flex-col justify-between transition-all group">
          <div>
            <div data-action="preview-img" data-id="${p.id}" class="relative overflow-hidden bg-zinc-900 cursor-pointer" title="اضغط لمعاينة الصورة كاملة">
              <img src="${safeImageUrl(p.image)}" alt="${escapeHtml(dispName)}" loading="lazy" decoding="async" class="w-full ${imgHeight} object-cover group-hover:scale-105 transition-transform duration-500 ${outOfStock ? 'opacity-50 grayscale' : ''}" />
              <span class="absolute top-2.5 right-2.5 px-2.5 py-0.5 sm:py-1 rounded-full bg-zinc-950/85 border border-amber-500/35 text-amber-300 text-[10px] sm:text-xs font-bold">
                ${CATEGORY_LABELS[p.category] || 'منتج'}
              </span>
              ${stockBadge}
            </div>
            <div class="p-3 sm:p-5 space-y-1.5 sm:space-y-2">
              <h3 class="text-sm sm:text-lg font-extrabold text-white leading-snug">${escapeHtml(dispName)}</h3>
              <p class="text-xs sm:text-sm text-zinc-400 leading-relaxed">${escapeHtml(dispDesc)}</p>
              ${isReadyNowProduct(p) && !outOfStock ? '<p class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] sm:text-[11px] font-extrabold text-emerald-300">⚡ جاهز للاستلام الفوري</p>' : ''}
              ${p.category === 'natural' && !isReadyNowProduct(p) ? '<p class="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-2 py-1 mt-1">🌿 تجهيز طازج (30–90 د) • نرسل الغلاف المتوفر قبل التجهيز</p>' : ''}
            </div>
          </div>

          <div class="px-3 pb-3 pt-1 sm:px-5 sm:pb-5 sm:pt-2 space-y-2 sm:space-y-3">
            <div class="flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-2 sm:pt-3">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="hidden sm:inline text-xs text-zinc-400">السعر:</span>
                <span class="text-xs sm:text-lg font-black text-amber-400">${formatPriceHtml(p.price)}</span>
              </div>
              <button type="button" data-action="like-prod" data-id="${p.id}" aria-label="أعجبني" class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border ${likedProductsSet.has(String(p.id)) ? 'bg-rose-500/20 border-rose-500/60 text-rose-400' : 'bg-zinc-800/90 border-zinc-600/80 hover:border-rose-400 text-zinc-200 hover:text-rose-300'} text-[11px] font-bold transition-colors cursor-pointer shrink-0">
                <span data-like-icon class="inline-flex items-center">${renderHeartSvg(likedProductsSet.has(String(p.id)))}</span>
                <span data-like-count="${p.id}">${Number(likeCountsCache[String(p.id)] || 0) > 0 ? Number(likeCountsCache[String(p.id)]).toLocaleString('en-US') : ''}</span>
              </button>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 pt-0.5">
              <button type="button" data-action="order-now" data-id="${p.id}" ${outOfStock ? 'disabled' : ''} class="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-extrabold text-xs sm:text-sm shadow-sm shadow-amber-500/20 transition-colors cursor-pointer">
                ${outOfStock ? 'غير متوفر' : 'اطلب الآن'}
              </button>
              <button type="button" data-action="add-cart" data-id="${p.id}" ${outOfStock ? 'disabled' : ''} class="py-2.5 px-3 rounded-xl bg-zinc-800/90 hover:bg-zinc-700 disabled:opacity-40 disabled:cursor-not-allowed border border-amber-500/40 text-amber-200 font-bold text-xs sm:text-sm transition-colors cursor-pointer">
                + أضف للسلة
              </button>
            </div>
          </div>
        </article>
      `;
    }

    function getDisplayProductName(p) {
      const base = autoCorrectArabic(p.name);
      const sameNameItems = state.products.filter((x) => autoCorrectArabic(x.name) === base);
      if (sameNameItems.length <= 1) return base;
      const idx = sameNameItems.findIndex((x) => x.id === p.id);
      const catLabel = CATEGORY_LABELS[p.category] || '';
      return idx > 0 ? `${base} — موديل ${idx + 1}${catLabel ? ' (' + catLabel + ')' : ''}` : `${base}${catLabel ? ' (' + catLabel + ')' : ''}`;
    }

    function renderFeaturedLarge() {
      const wrap = document.getElementById('featuredLargeSection');
      const grid = document.getElementById('featuredLargeGrid');
      if (!wrap || !grid) return [];
      const isDefaultView = state.activeCategory === 'all' && !state.searchQuery.trim() && (!state.budgetFilter || state.budgetFilter === 'all') && state.sortBy === 'default';
      if (!isDefaultView) {
        wrap.classList.add('hidden');
        return [];
      }
      const available = state.products.filter((p) => !hasLimitedStock(p) || Number(p.stock) > 0);
      if (available.length < 2) {
        wrap.classList.add('hidden');
        return [];
      }
      // اختيار 3 منتجات عشوائية متجددة تلقائياً كل يوم (ثابتة طوال اليوم نفسه)
      const nowDay = new Date();
      let daySeed = (nowDay.getFullYear() * 10000 + (nowDay.getMonth() + 1) * 100 + nowDay.getDate()) >>> 0;
      function dailyRand() {
        daySeed = (Math.imul(daySeed, 1664525) + 1013904223) >>> 0;
        return daySeed / 4294967296;
      }
      const dailyPool = available.slice();
      for (let i = dailyPool.length - 1; i > 0; i--) {
        const j = Math.floor(dailyRand() * (i + 1));
        const tmp = dailyPool[i];
        dailyPool[i] = dailyPool[j];
        dailyPool[j] = tmp;
      }
      const picks = dailyPool.slice(0, 3);
      wrap.classList.remove('hidden');
      grid.innerHTML = picks.map((p) => renderProductCard({ ...p, name: getDisplayProductName(p) }, true)).join('');
      return picks.map((p) => p.id);
    }

    function getBudgetBounds() {
      const prices = state.products.map((p) => Number(p.price) || 0).filter((n) => n > 0).sort((a, b) => a - b);
      if (!prices.length) return { lowMax: 0, midMax: 0 };
      const lowMax = prices[Math.floor((prices.length - 1) * 0.33)];
      const midMax = prices[Math.floor((prices.length - 1) * 0.67)];
      return { lowMax, midMax };
    }

    function setActiveCatalogCategory(cat, shouldScroll = false) {
      if (cat === 'showcase') {
        const sc = document.getElementById('showcaseSection');
        if (sc) {
          sc.scrollIntoView({ behavior: 'smooth', block: 'start' });
          return;
        }
      }
      state.activeCategory = cat || 'all';
      catalogVisibleLimit = 8;
      const _mw = document.getElementById('catalogShowMoreWrap');
      const _mb = document.getElementById('catalogShowMoreBtn');
      if (_mw) _mw.classList.add('hidden');
      if (_mb) _mb.textContent = 'عرض المزيد';
      document.querySelectorAll('.cat-btn').forEach((b) => {
        const wasHidden = b.classList.contains('hidden');
        const isCurrent = b.getAttribute('data-cat') === state.activeCategory;
        b.className = isCurrent
          ? 'cat-btn whitespace-nowrap shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 text-zinc-950 transition-colors cursor-pointer'
          : 'cat-btn whitespace-nowrap shrink-0 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-bold bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-amber-500/40 transition-colors cursor-pointer';
        if (wasHidden) b.classList.add('hidden');
      });
      renderCategoryFilters();
      renderCatalog();
      if (shouldScroll) {
        document.getElementById('categoryFilters')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }

    function renderStandaloneShowcase() {
      const grid = document.getElementById('standaloneShowcaseGrid');
      const empty = document.getElementById('standaloneShowcaseEmpty');
      if (!grid) return;
      const items = (state.products || []).filter((p) => p && p.category === 'showcase');
      if (!items.length) {
        grid.innerHTML = '';
        if (empty) empty.classList.remove('hidden');
        return;
      }
      if (empty) empty.classList.add('hidden');
      grid.innerHTML = items.map((p) => renderProductCard(p, false)).join('');
      if (window.lucide) lucide.createIcons();
    }

    function renderCatalog() {
      document.getElementById('catalogNaturalNote')?.classList.toggle('hidden', state.activeCategory !== 'natural');
      renderStandaloneShowcase();
      const grid = document.getElementById('catalogGrid');
      const empty = document.getElementById('catalogEmpty');
      const moreWrap = document.getElementById('catalogShowMoreWrap');
      const moreBtn = document.getElementById('catalogShowMoreBtn');
      if (moreWrap) moreWrap.classList.add('hidden');
      if (moreBtn) moreBtn.textContent = 'عرض المزيد';
      const q = state.searchQuery.trim().toLowerCase();

      const featuredIds = renderFeaturedLarge();

      if (isCatalogLoading && state.products.length === 0) {
        grid.innerHTML = '';
        if (moreWrap) moreWrap.classList.add('hidden');
        empty.classList.remove('hidden');
        empty.innerHTML = '<span class="inline-flex items-center gap-2"><span class="w-4 h-4 border-2 border-amber-400 border-t-transparent rounded-full animate-spin"></span><span>جاري تحميل الباقات...</span></span>';
        return;
      }

      const activeOcc = state.activeOccasion || 'all';
      const isShelfMode = state.activeCategory === 'all' && activeOcc === 'all' && !q && (!state.budgetFilter || state.budgetFilter === 'all') && state.sortBy === 'default';
      updateFavoritesFilterCount();

      if (isShelfMode) {
        if (moreWrap) moreWrap.classList.add('hidden');
        const shelves = [];
        SHELF_ORDER.forEach((catKey) => {
          const items = state.products.filter((p) => {
            if (catKey === 'chocolate') return isChocolateProduct(p);
            return p.category === catKey;
          });
          if (!items.length) return;
          const preview = items.slice(0, 4);
          const remaining = items.length - preview.length;
          shelves.push(`
            <div class="space-y-3.5">
              <div class="flex items-center justify-between gap-3 border-b border-zinc-800/80 pb-2.5">
                <div class="flex items-center gap-2">
                  <h3 class="text-base sm:text-lg font-extrabold text-white">${CATEGORY_LABELS[catKey] || catKey}</h3>
                  <span class="px-2 py-0.5 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] font-bold text-zinc-400">${items.length}</span>
                </div>
                <button type="button" data-view-cat="${catKey}" class="px-3 py-1.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-amber-300 text-xs font-extrabold transition-colors cursor-pointer whitespace-nowrap">
                  ${remaining > 0 ? `عرض الكل (${items.length})` : 'تصفح القسم'}
                </button>
              </div>
              <div class="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5">
                ${preview.map((p) => renderProductCard({ ...p, name: getDisplayProductName(p) }, false)).join('')}
              </div>
            </div>
          `);
        });
        if (!shelves.length) {
          grid.className = 'grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6';
          grid.innerHTML = '';
          empty.classList.remove('hidden');
          empty.textContent = 'لا توجد منتجات مضافة حالياً.';
          return;
        }
        empty.classList.add('hidden');
        grid.className = 'space-y-10';
        grid.innerHTML = shelves.join('');
        if (typeof syncSocialLinks === 'function') syncSocialLinks();
        setTimeout(trackHiddenVisitorCounts, 1200);
        setTimeout(() => hydrateVisibleLikeCounts(state.products), 650);
        if (window.lucide) lucide.createIcons();
        return;
      }

      grid.className = 'grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6';
      const { lowMax, midMax } = getBudgetBounds();
      let filtered = state.products.filter((p) => {
        if (featuredIds.includes(p.id) && state.products.length > featuredIds.length) return false;
        const matchCat = state.activeCategory === 'all'
          ? p.category !== 'showcase'
          : state.activeCategory === 'favorites'
            ? likedProductsSet.has(String(p.id))
            : state.activeCategory === 'chocolate'
              ? isChocolateProduct(p)
              : state.activeCategory === 'ready'
                ? isReadyNowProduct(p)
                : p.category === state.activeCategory;
        const dispName = getDisplayProductName(p).toLowerCase();
        const d = autoCorrectArabic(p.description).toLowerCase();
        const matchQ = !q || dispName.includes(q) || d.includes(q) || (p.name || '').toLowerCase().includes(q);
        const price = Number(p.price) || 0;
        let matchBudget = true;
        if (state.budgetFilter === 'low') matchBudget = price <= lowMax;
        else if (state.budgetFilter === 'mid') matchBudget = price > lowMax && price <= midMax;
        else if (state.budgetFilter === 'high') matchBudget = price > midMax;
        let matchOcc = true;
        if (activeOcc && activeOcc !== 'all') {
          const hay = `${dispName} ${d} ${p.category || ''}`;
          const OCC_RX = {
            birthday: /عيد\s*ميلاد|ميلاد|كعك|كيك|بالون|حفلة|شموع/,
            love: /حب|رومانس|قلب|أحمر|احمر|جوري|عشق|مفاجأة|فخام/,
            graduation: /تخرج|تخرّج|مبروك|نجاح|قبعة/,
            baby: /مولود|بيبي|ولادة|ولد|بنت|طفل|دبدوب|ازرق|زهر/,
            wedding: /عرس|عروس|زفاف|خطوب|سيار|مسك/,
            thanks: /شكر|هدي|تقدير|مناسب|شوكول|فاخر/
          };
          matchOcc = OCC_RX[activeOcc] ? OCC_RX[activeOcc].test(hay) : true;
        }
        return matchCat && matchQ && matchBudget && matchOcc;
      });

      if (state.sortBy === 'price-asc') {
        filtered = filtered.filter((p) => p.category !== 'showcase' && Number(p.price) > 0).sort((a, b) => Number(a.price) - Number(b.price));
      } else if (state.sortBy === 'price-desc') {
        filtered = filtered.filter((p) => p.category !== 'showcase' && Number(p.price) > 0).sort((a, b) => Number(b.price) - Number(a.price));
      } else if (state.sortBy === 'likes-desc') {
        filtered = [...filtered].sort((a, b) => Number(likeCountsCache[String(b.id)] || 0) - Number(likeCountsCache[String(a.id)] || 0));
      }

      if (!filtered.length) {
        grid.innerHTML = '';
        if (moreWrap) moreWrap.classList.add('hidden');
        empty.classList.remove('hidden');
        empty.textContent = state.activeCategory === 'favorites'
          ? 'لم تقم بإضافة أي باقة إلى المفضلة بعد. اضغط على أيقونة القلب لحفظ باقاتك المفضلة.'
          : (state.products.length === 0
            ? 'لا توجد منتجات مضافة حالياً.'
            : 'لا توجد منتجات مطابقة لبحثك حالياً.');
        return;
      }
      empty.classList.add('hidden');
      const visible = filtered.slice(0, catalogVisibleLimit);
      const remaining = filtered.length - visible.length;
      grid.innerHTML = visible.map((p) => renderProductCard({ ...p, name: getDisplayProductName(p) }, false)).join('');
      if (moreWrap && moreBtn) {
        if (remaining > 0) {
          moreBtn.textContent = `عرض المزيد (متبقي ${remaining})`;
          moreWrap.classList.remove('hidden');
        } else {
          moreWrap.classList.add('hidden');
        }
      }
      if (typeof syncSocialLinks === 'function') syncSocialLinks();
      setTimeout(trackHiddenVisitorCounts, 1200);
      setTimeout(() => hydrateVisibleLikeCounts(state.products), 650);
      if (window.lucide) lucide.createIcons();
    }


    function updateNaturalPromoBadge() {
      const tab = document.getElementById('tabNatural');
      if (!tab) return;
      const hasActivePromo = Array.isArray(state.promoCodes) && state.promoCodes.some((p) => {
        if (!p || p.active === false) return false;
        if (p.expiresAt && Date.now() > Number(p.expiresAt)) return false;
        if (p.duration === 'once' && typeof isPromoUsed === 'function' && isPromoUsed(p)) return false;
        return Number(p.percent) > 0;
      });
      let badge = document.getElementById('naturalPromoTabBadge');
      if (hasActivePromo) {
        if (!badge) {
          badge = document.createElement('span');
          badge.id = 'naturalPromoTabBadge';
          badge.className = 'inline-block mr-1.5 px-1.5 py-0.5 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-extrabold leading-none align-middle';
          badge.textContent = 'كود خصم';
          tab.appendChild(badge);
        }
      } else if (badge) {
        badge.remove();
      }
    }

    function renderBuilderFlowers() {
      updateNaturalPromoBadge();
      document.getElementById('builderNaturalNote')?.classList.toggle('hidden', state.builderTab !== 'natural');
      const grid = document.getElementById('flowersGrid');
      const tabArt = document.getElementById('tabArtificial');
      if (tabArt) {
        tabArt.classList.remove('hidden');
      }
      const items = state.flowers[state.builderTab] || [];

      if (!items.length) {
        grid.innerHTML = `
          <div class="col-span-2 text-center py-10 px-4 rounded-2xl bg-[#141418] border border-zinc-800 text-zinc-400 text-sm">
            ${isCatalogLoading ? 'جاري تحميل أصناف الورد...' : 'لا توجد أصناف ورد مضافة في هذا القسم حالياً.'}
          </div>
        `;
        return;
      }

      grid.innerHTML = items.map((f) => {
        const qty = state.builderCounts[f.id] || 0;
        const fname = autoCorrectArabic(f.name);
        const limited = hasLimitedStock(f);
        const stockNum = limited ? Number(f.stock) : null;
        const outOfStock = limited && stockNum <= 0;
        const stockBadge = limited
          ? (outOfStock
            ? `<div class="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex flex-col items-center justify-center p-2 text-center pointer-events-none">
                <span class="px-2.5 py-0.5 rounded-full bg-rose-600/95 text-white text-[11px] sm:text-xs font-extrabold shadow">نفد</span>
                <span class="mt-1 text-[10px] sm:text-[11px] font-bold text-amber-200 leading-tight drop-shadow">سيتوفر قريباً بإذن الله</span>
              </div>`
            : `<span class="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-amber-500/90 text-zinc-950 text-[10px] font-extrabold">متبقي ${stockNum}</span>`)
          : '';
        return `
          <div class="rounded-2xl bg-[#141418] border ${qty > 0 ? 'border-amber-500/70 bg-amber-500/5 shadow-lg shadow-amber-500/10' : 'border-zinc-800 hover:border-zinc-700'} overflow-hidden transition-all flex flex-col justify-between group">
            <div data-flower-preview="${f.id}" title="اضغط لمعاينة الصورة كاملة" class="relative overflow-hidden bg-zinc-900 cursor-pointer">
              <img src="${safeImageUrl(f.image)}" alt="${escapeHtml(fname)}" loading="lazy" decoding="async" class="w-full h-28 sm:h-40 object-cover group-hover:scale-105 transition-transform duration-500 ${outOfStock ? 'brightness-50 grayscale-[35%]' : ''}" />
              ${stockBadge}
              <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-zinc-950/85 border border-amber-500/35 text-amber-300 text-[11px] font-bold">
                ${formatPriceHtml(f.price)}
              </span>
            </div>

            <div class="p-3 space-y-2.5">
              <h4 class="text-xs sm:text-sm font-extrabold text-white leading-snug text-center">${fname}</h4>
              <div class="flex items-center justify-between bg-zinc-900/90 rounded-xl p-1 border border-zinc-800">
                <button type="button" data-flower-dec="${f.id}" aria-label="إنقاص الكمية" class="w-8 h-8 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white font-bold flex items-center justify-center cursor-pointer">−</button>
                <span class="text-sm font-extrabold text-white px-2">${qty}</span>
                <button type="button" data-flower-inc="${f.id}" ${outOfStock ? 'disabled' : ''} aria-label="زيادة الكمية" class="w-8 h-8 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-40 disabled:cursor-not-allowed text-zinc-950 font-extrabold flex items-center justify-center cursor-pointer">+</button>
              </div>
            </div>
          </div>
        `;
      }).join('');
    }

    function getBuilderSummaryData() {
      const all = getAllFlowers();
      const selected = [];
      let totalCount = 0;
      let totalPrice = 0;

      all.forEach((f) => {
        const qty = state.builderCounts[f.id] || 0;
        if (qty > 0) {
          const lineTotal = qty * f.price;
          selected.push({ ...f, qty, lineTotal });
          totalCount += qty;
          totalPrice += lineTotal;
        }
      });

      return { selected, totalCount, totalPrice };
    }

    const remoteUsedPromoKeys = {};

    function getPromoCounterKey(promo) {
      const clean = String(promo?.code || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '-');
      const ts = promo?.createdAt ? String(promo.createdAt) : '0';
      return `promo-${clean}-${ts}`;
    }

    function getUsedPromos() {
      try {
        const raw = localStorage.getItem('rosemary_used_promos_v1');
        const arr = raw ? JSON.parse(raw) : [];
        return Array.isArray(arr) ? arr : [];
      } catch (_) {
        return [];
      }
    }

    function markPromoUsed(code, counterKey = '') {
      if (!code) return;
      const clean = String(code).trim().toLowerCase();
      const used = getUsedPromos();
      const storeKey = counterKey || clean;
      if (!used.includes(storeKey)) {
        used.push(storeKey);
        try { localStorage.setItem('rosemary_used_promos_v1', JSON.stringify(used)); } catch (_) {}
      }
      if (counterKey) {
        remoteUsedPromoKeys[counterKey] = true;
        try {
          fetch(`https://api.counterapi.dev/v1/${LIKE_COUNTER_NAMESPACE}/${encodeURIComponent(counterKey)}/up`, { keepalive: true }).catch(() => {});
        } catch (_) {}
      }
    }

    async function syncRemotePromoUsage(promo) {
      if (!promo || promo.duration !== 'once') return false;
      const key = getPromoCounterKey(promo);
      if (remoteUsedPromoKeys[key]) return true;
      try {
        const res = await fetch(`https://api.counterapi.dev/v1/${LIKE_COUNTER_NAMESPACE}/${encodeURIComponent(key)}`, { cache: 'no-store' });
        if (!res.ok) return false;
        const data = await res.json();
        const count = Number(data?.count || 0);
        if (count >= 1) {
          remoteUsedPromoKeys[key] = true;
          return true;
        }
      } catch (_) {}
      return false;
    }

    function isPromoUsed(promo) {
      if (!promo || promo.duration !== 'once') return false;
      const clean = String(promo.code || '').trim().toLowerCase();
      const key = getPromoCounterKey(promo);
      const used = getUsedPromos();
      if (promo.createdAt) {
        return Boolean(remoteUsedPromoKeys[key] || used.includes(key));
      }
      return Boolean(remoteUsedPromoKeys[key] || used.includes(clean));
    }

    function validateBuilderPromo(rawCode) {
      const clean = String(rawCode || '').trim().toLowerCase();
      if (!clean) return { valid: false, reason: '' };
      const promo = state.promoCodes.find((p) => String(p.code || '').trim().toLowerCase() === clean);
      if (!promo || promo.active === false) {
        return { valid: false, reason: 'كود الخصم غير صالح أو غير مفعّل حالياً.' };
      }
      if (promo.expiresAt && Date.now() > Number(promo.expiresAt)) {
        return { valid: false, reason: 'انتهت صلاحية هذا الكود.' };
      }
      const { selected: selForPromo } = getBuilderSummaryData();
      const naturalSubtotal = selForPromo.filter((s) => s._tab === 'natural').reduce((sum, s) => sum + s.lineTotal, 0);
      if (state.builderTab !== 'natural' || naturalSubtotal <= 0) {
        return { valid: false, reason: 'كود الخصم مخصص فقط لقسم «ورد طبيعي فاخر» في صمم باقتك.' };
      }
      if (promo.duration === 'once' && isPromoUsed(promo)) {
        return { valid: false, reason: 'تم استخدام هذا الكود مسبقاً (صالح لمرة واحدة فقط).' };
      }
      return { valid: true, promo };
    }

    function normalizeArText(str) {
      return String(str || '')
        .trim()
        .toLowerCase()
        .replace(/[أإآ]/g, 'ا')
        .replace(/ة/g, 'ه')
        .replace(/ى/g, 'ي')
        .replace(/\s+/g, ' ');
    }

    function parsePresetRulesText(text) {
      const parts = String(text || '').split(/[+،,\n]+/).map((s) => s.trim()).filter(Boolean);
      const rules = [];
      parts.forEach((part) => {
        const mStart = part.match(/^(\d+)\s+(.+)$/);
        const mEnd = part.match(/^(.+?)\s*[×x*]\s*(\d+)$/i);
        if (mStart) {
          rules.push({ flowerName: mStart[2].trim(), qty: Math.max(1, parseInt(mStart[1], 10)) });
        } else if (mEnd) {
          rules.push({ flowerName: mEnd[1].trim(), qty: Math.max(1, parseInt(mEnd[2], 10)) });
        } else {
          rules.push({ flowerName: part, qty: 1 });
        }
      });
      return rules;
    }

    function formatPresetRules(rules) {
      return (rules || []).map((r) => `${r.qty} ${r.flowerName}`).join(' + ');
    }

    function findMatchingBouquetPreset(selected, wrapText) {
      const presets = Array.isArray(state.bouquetPresets) ? state.bouquetPresets : [];
      if (!presets.length || !selected.length) return null;

      const selMap = new Map();
      const selTabs = new Set();
      selected.forEach((item) => {
        const key = normalizeArText(item.name);
        selMap.set(key, (selMap.get(key) || 0) + Number(item.qty || 0));
        if (item._tab) selTabs.add(item._tab);
      });
      const selWrap = normalizeArText(wrapText);

      let bestExact = null;
      let bestSimilar = null;
      let bestDiff = Infinity;

      presets.forEach((preset) => {
        const rules = Array.isArray(preset.rules) ? preset.rules : [];
        if (!rules.length) return;
        const ruleMap = new Map();
        rules.forEach((r) => {
          const key = normalizeArText(r.flowerName);
          if (key) ruleMap.set(key, (ruleMap.get(key) || 0) + Number(r.qty || 1));
        });
        if (!ruleMap.size) return;

        // 0. Strict section match: wedding -> wedding, artificial -> artificial, natural -> natural
        const reqTab = inferPresetTab(preset);
        if (reqTab && (selTabs.size !== 1 || !selTabs.has(reqTab))) return;

        // 1. Strict 100% flower-type match (no missing types, no extra types)
        if (selMap.size !== ruleMap.size) return;

        const pWrap = normalizeArText(preset.wrapColor || '');
        const wrapMatches = !pWrap || (selWrap && (selWrap.includes(pWrap) || pWrap.includes(selWrap)));
        if (!wrapMatches) return;

        let isExact = true;
        let diffSum = 0;
        const usedSelKeys = new Set();

        for (const [k, reqQty] of ruleMap.entries()) {
          let matchedSelKey = null;
          if (selMap.has(k) && !usedSelKeys.has(k)) {
            matchedSelKey = k;
          } else {
            for (const sk of selMap.keys()) {
              if (!usedSelKeys.has(sk) && (sk.includes(k) || k.includes(sk))) {
                matchedSelKey = sk;
                break;
              }
            }
          }
          if (!matchedSelKey) return;
          usedSelKeys.add(matchedSelKey);
          const gotQty = selMap.get(matchedSelKey);
          const minQty = Math.max(1, reqQty - 1);
          const maxQty = reqQty + 3;
          // 2. Quantity tolerance: at most -1 below and +3 above per flower type
          if (gotQty < minQty || gotQty > maxQty) return;
          if (gotQty !== reqQty) isExact = false;
          diffSum += Math.abs(gotQty - reqQty);
        }

        if (isExact) {
          bestExact = { preset, matchType: 'exact' };
          return;
        }

        if (diffSum < bestDiff) {
          bestDiff = diffSum;
          bestSimilar = { preset, matchType: 'similar', diffSum };
        }
      });

      return bestExact || bestSimilar;
    }

    function renderBuilderVisualPreview(selected, totalCount) {
      const box = document.getElementById('builderVisualPreview');
      if (!box) return;
      if (!selected.length || totalCount <= 0) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const match = findMatchingBouquetPreset(selected, state.selectedWrap);
      if (!match) {
        box.classList.add('hidden');
        box.innerHTML = '';
        return;
      }

      const { preset, matchType } = match;
      const isExact = matchType === 'exact';
      const badgeClass = isExact
        ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
        : 'bg-amber-500/15 border-amber-500/35 text-amber-300';
      const badgeText = isExact ? '✨ شكل الباقة المطابق لاختيارك' : '🌸 نموذج مشابه لاختيارك';
      const rulesSummary = formatPresetRules(preset.rules) + (preset.wrapColor ? ` — غلاف ${preset.wrapColor}` : '');

      box.classList.remove('hidden');
      box.innerHTML = `
        <div class="flex items-center justify-between gap-2">
          <span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[11px] font-extrabold ${badgeClass}">
            ${badgeText}
          </span>
          ${preset.title ? `<span class="text-[11px] text-zinc-300 font-bold leading-snug">${preset.title.replace(/</g, '&lt;')}</span>` : ''}
        </div>
        <div data-action="preview-preset-img" class="relative rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800 cursor-pointer group">
          <img src="${safeImageUrl(preset.image)}" alt="${escapeHtml(preset.title || badgeText)}" loading="lazy" decoding="async" class="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300" />
          <span class="absolute bottom-2 left-2 px-2 py-0.5 rounded-lg bg-black/70 text-[10px] text-zinc-200 font-semibold">اضغط للتكبير</span>
        </div>
        <p class="text-[11px] text-zinc-400 leading-relaxed">${rulesSummary.replace(/</g, '&lt;')}</p>
      `;
      const imgWrap = box.querySelector('[data-action="preview-preset-img"]');
      if (imgWrap) {
        imgWrap.addEventListener('click', () => {
          openImageModal(preset.image, preset.title || badgeText, rulesSummary);
        });
      }
    }

    function renderBuilderSummary() {
      const list = document.getElementById('builderSummaryList');
      const countEl = document.getElementById('builderTotalCount');
      const wrapEl = document.getElementById('builderWrapSummary');
      const priceEl = document.getElementById('builderTotalPrice');
      const promoBox = document.getElementById('builderPromoBox');
      const promoStatus = document.getElementById('builderPromoStatus');
      const clearPromoBtn = document.getElementById('clearBuilderPromoBtn');

      const { selected, totalCount, totalPrice } = getBuilderSummaryData();
      renderBuilderVisualPreview(selected, totalCount);

      if (!selected.length) {
        list.innerHTML = '<p class="text-zinc-500 text-center py-4">اختر الورود من القائمة لتبدأ بتصميم باقتك.</p>';
      } else {
        let html = selected.map((item) => `
          <div class="flex items-center justify-between gap-2 text-zinc-200">
            <span>${autoCorrectArabic(item.name)} <span class="text-zinc-400">(${formatRoseWord(item.qty)} × ${item.price})</span></span>
            <span class="font-bold text-amber-300 shrink-0">${formatPriceHtml(item.lineTotal)}</span>
          </div>
        `).join('');

        if (state.giftCardEnabled) {
          html += `
            <div class="flex items-center justify-between gap-2 text-emerald-300 text-xs pt-1 border-t border-zinc-800/60">
              <span>بطاقة إهداء مخصصة</span>
              <span>مجاناً</span>
            </div>
          `;
        }
        list.innerHTML = html;
      }

      countEl.textContent = formatRoseWord(totalCount);
      wrapEl.textContent = state.selectedWrap.trim() || '—';

      const naturalTotal = selected.filter((s) => s._tab === 'natural').reduce((sum, s) => sum + s.lineTotal, 0);
      const hasOtherTabs = selected.some((s) => s._tab !== 'natural');
      if (promoBox) {
        promoBox.classList.toggle('hidden', totalCount === 0 || state.builderTab !== 'natural');
      }

      const check = validateBuilderPromo(state.builderPromoCode);
      if (totalCount > 0 && check.valid && naturalTotal > 0) {
        const pct = Number(check.promo.percent) || 0;
        const discountAmt = Math.round(naturalTotal * (pct / 100));
        const discounted = Math.max(0, totalPrice - discountAmt);
        priceEl.innerHTML = `<span class="inline-flex flex-col items-end"><span class="text-xs text-zinc-400 line-through">${formatPrice(totalPrice)}</span><span>${formatPriceHtml(discounted)}</span></span>`;
        if (promoStatus) {
          const scopeLabel = hasOtherTabs ? ' (على الورد الطبيعي فقط)' : '';
          promoStatus.textContent = `تم تطبيق كود ${check.promo.code} (حسم ${pct}%)${scopeLabel}: المجموع ${formatPrice(totalPrice)} — بعد الحسم ${formatPrice(discounted)}`;
          promoStatus.className = 'text-xs font-bold text-emerald-400';
          promoStatus.classList.remove('hidden');
        }
        if (clearPromoBtn) clearPromoBtn.classList.remove('hidden');
      } else {
        priceEl.innerHTML = formatPriceHtml(totalPrice);
        if (promoStatus) {
          if (state.builderPromoCode && check.reason) {
            promoStatus.textContent = check.reason;
            promoStatus.className = 'text-xs font-bold text-rose-400';
            promoStatus.classList.remove('hidden');
          } else {
            promoStatus.classList.add('hidden');
          }
        }
        if (clearPromoBtn) clearPromoBtn.classList.toggle('hidden', !state.builderPromoCode);
      }
    }

    function getVisitorPeriodKeys() {
      const now = new Date();
      const y = now.getFullYear();
      const m = String(now.getMonth() + 1).padStart(2, '0');
      const d = String(now.getDate()).padStart(2, '0');
      return { dayKey: `day-${y}-${m}-${d}`, monthKey: `month-${y}-${m}` };
    }

    let _visitTrackingInFlight = false;
    function trackHiddenVisitorCounts() {
      try {
        const { dayKey } = getVisitorPeriodKeys();
        if (_visitTrackingInFlight || sessionStorage.getItem('rosemary_visit_' + dayKey)) return;
        const scriptUrl = String(STORE_CONFIG.visitorScriptUrl || '').trim();
        if (!scriptUrl) return;
        _visitTrackingInFlight = true;
        const sep = scriptUrl.includes('?') ? '&' : '?';
        fetch(`${scriptUrl}${sep}action=hit&d=${encodeURIComponent(dayKey)}`, {
          method: 'GET',
          mode: 'no-cors',
          cache: 'no-store',
          keepalive: true
        }).then(() => {
          sessionStorage.setItem('rosemary_visit_' + dayKey, '1');
        }).catch(() => {}).finally(() => {
          _visitTrackingInFlight = false;
        });
      } catch (_) {
        _visitTrackingInFlight = false;
      }
    }

    function buildCustomBouquetItem() {
      const { selected, totalCount, totalPrice } = getBuilderSummaryData();
      if (!selected.length) {
        showToast('يرجى اختيار وردة واحدة على الأقل أولاً.');
        return null;
      }
      const details = selected.map((s) => `${s.name} (${s.qty})`).join('، ');
      const extras = [
        state.selectedWrap.trim() ? `لون الغلاف: ${state.selectedWrap.trim()}` : '',
        state.giftCardEnabled && state.giftMessage.trim() ? `رسالة الإهداء: "${state.giftMessage.trim()}"` : ''
      ].filter(Boolean).join(' | ');

      const naturalTotalForItem = selected.filter((s) => s._tab === 'natural').reduce((sum, s) => sum + s.lineTotal, 0);
      const check = validateBuilderPromo(state.builderPromoCode);
      let finalPrice = totalPrice;
      let promoInfo = null;
      if (check.valid && naturalTotalForItem > 0) {
        const pct = Number(check.promo.percent) || 0;
        const discountAmt = Math.round(naturalTotalForItem * (pct / 100));
        finalPrice = Math.max(0, totalPrice - discountAmt);
        promoInfo = {
          code: check.promo.code,
          percent: pct,
          duration: check.promo.duration,
          key: getPromoCounterKey(check.promo),
          originalPrice: totalPrice
        };
      }

      const promoMeta = promoInfo ? `كود خصم ${promoInfo.code} (${promoInfo.percent}%): قبل الخصم ${formatPrice(promoInfo.originalPrice)} — بعد الخصم ${formatPrice(finalPrice)}` : '';
      const allMeta = [details, extras, promoMeta].filter(Boolean).join(' — ');

      const matchedPreset = findMatchingBouquetPreset(selected, state.selectedWrap);
      return {
        id: 'custom-' + Date.now(),
        name: `باقة مصممة (${formatRoseWord(totalCount)})`,
        meta: allMeta,
        image: (matchedPreset && matchedPreset.preset && matchedPreset.preset.image) ? matchedPreset.preset.image : '',
        price: finalPrice,
        originalPrice: promoInfo ? promoInfo.originalPrice : totalPrice,
        promoCode: promoInfo ? promoInfo.code : '',
        promoPercent: promoInfo ? promoInfo.percent : 0,
        promoDuration: promoInfo ? promoInfo.duration : '',
        promoKey: promoInfo ? promoInfo.key : '',
        qty: 1
      };
    }

    function renderCart() {
      const countEl = document.getElementById('headerCartCount');
      const container = document.getElementById('cartItemsContainer');
      const totalEl = document.getElementById('cartTotalPrice');
      const checkoutBtn = document.getElementById('checkoutOpenBtn');

      const totalQty = state.cart.reduce((sum, item) => sum + item.qty, 0);
      const totalPrice = state.cart.reduce((sum, item) => sum + item.price * item.qty, 0);

      countEl.textContent = totalQty;
      totalEl.innerHTML = formatPriceHtml(totalPrice);
      checkoutBtn.disabled = state.cart.length === 0;
      const clearBtn = document.getElementById('clearCartBtn');
      if (clearBtn) clearBtn.disabled = state.cart.length === 0;

      if (!state.cart.length) {
        container.innerHTML = `
          <div class="text-center py-14 space-y-3 text-zinc-500">
            <i data-lucide="shopping-bag" class="w-10 h-10 mx-auto opacity-40"></i>
            <p class="text-sm font-semibold">سلة الطلبات فارغة حالياً.</p>
          </div>
        `;
        if (window.lucide) lucide.createIcons();
        return;
      }

      container.innerHTML = state.cart.map((item) => {
        const prod = state.products.find((p) => String(p.id) === String(item.id));
        const thumbSrc = item.image || (prod && prod.image) || '';
        const isCustom = String(item.id).startsWith('custom-');
        const displayName = (!isCustom && prod) ? getDisplayProductName(prod) : item.name;
        const thumbHtml = thumbSrc
          ? `<img src="${safeImageUrl(thumbSrc)}" alt="${escapeHtml(displayName)}" loading="eager" decoding="async" class="w-14 h-14 rounded-xl object-cover border border-zinc-700 shrink-0 bg-zinc-950" />`
          : `<div class="w-14 h-14 rounded-xl bg-zinc-800/90 border border-zinc-700 flex items-center justify-center text-amber-400 shrink-0"><i data-lucide="${isCustom ? 'sparkles' : 'flower-2'}" class="w-6 h-6"></i></div>`;
        return `
        <div class="p-4 rounded-2xl bg-zinc-900/80 border border-zinc-800 space-y-2.5">
          <div class="flex items-start justify-between gap-2.5">
            <div class="flex items-start gap-3 min-w-0 flex-1">
              <button type="button" data-cart-preview="${item.id}" title="${isCustom ? 'العودة لمصمم الباقات' : 'معاينة وتكبير الصورة'}" class="shrink-0 cursor-pointer hover:opacity-90 transition-opacity">
                ${thumbHtml}
              </button>
              <div class="min-w-0 flex-1">
                <button type="button" data-cart-preview="${item.id}" class="text-right cursor-pointer hover:text-amber-300 transition-colors">
                  <h4 class="text-sm font-extrabold text-white leading-snug">${escapeHtml(displayName)}</h4>
                </button>
                ${item.meta ? `<p class="text-xs text-zinc-400 mt-1 leading-relaxed">${escapeHtml(item.meta)}</p>` : ''}
                <div class="mt-1.5 flex flex-wrap items-center gap-3">
                  ${thumbSrc ? `<button type="button" data-cart-preview="${item.id}" class="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 cursor-pointer"><i data-lucide="eye" class="w-3 h-3"></i><span>معاينة وتكبير الصورة</span></button>` : ''}
                  ${isCustom ? `<button type="button" data-cart-edit-builder="${item.id}" class="inline-flex items-center gap-1 text-[11px] font-bold text-zinc-300 hover:text-amber-300 cursor-pointer"><i data-lucide="sliders-horizontal" class="w-3 h-3"></i><span>تعديل في المصمم</span></button>` : ''}
                </div>
              </div>
            </div>
            <button type="button" data-cart-remove="${item.id}" aria-label="حذف" class="text-zinc-500 hover:text-rose-400 p-1 cursor-pointer shrink-0">
              <i data-lucide="trash-2" class="w-4 h-4"></i>
            </button>
          </div>
          <div class="flex items-center justify-between pt-1">
            <div class="inline-flex items-center gap-2 bg-zinc-950 rounded-xl p-1 border border-zinc-800">
              <button type="button" data-cart-dec="${item.id}" class="w-7 h-7 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-white text-xs font-bold cursor-pointer">−</button>
              <span class="text-xs font-bold text-white px-1.5">${item.qty}</span>
              <button type="button" data-cart-inc="${item.id}" class="w-7 h-7 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold cursor-pointer">+</button>
            </div>
            <span class="text-sm font-black text-amber-400">${formatPriceHtml(item.price * item.qty)}</span>
          </div>
        </div>
      `;}).join('');

      if (window.lucide) lucide.createIcons();
    }

    function openCart() {
      document.getElementById('cartDrawer').classList.remove('hidden');
    }

    function closeCart() {
      document.getElementById('cartDrawer').classList.add('hidden');
    }

    function safeOpenExternal(url) {
      if (!url) return;
      try {
        const win = window.open(url, '_blank', 'noopener,noreferrer');
        if (!win) {
          window.location.href = url;
        }
      } catch (_) {
        window.location.href = url;
      }
    }

    function getStoreBaseUrl() {
      const p = window.location.pathname;
      const base = p.endsWith('/') ? p : (p.endsWith('.html') ? p.replace(/[^/]+$/, '') : p + '/');
      return `${window.location.origin}${base}`;
    }


    function computeOrderVerifyCode(items, finalTotal, originalSubtotal) {
      const normalized = items.map(i => `${String(i.name || '').trim()}|${Number(i.qty) || 1}|${Math.round((Number(i.price) || 0) * (Number(i.qty) || 1))}`).join(';');
      const payload = `RMv2|${normalized}|${Math.round(finalTotal)}|${Math.round(originalSubtotal)}`;
      let h1 = 0x811c9dc5;
      let h2 = 0x9e3779b9;
      for (let i = 0; i < payload.length; i++) {
        const c = payload.charCodeAt(i);
        h1 ^= c;
        h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 = (Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0);
      }
      const combined = ((h1 >>> 0).toString(36) + (h2 >>> 0).toString(36)).toUpperCase().replace(/[^A-Z0-9]/g, '');
      return 'RM-' + combined.slice(0, 6).padEnd(6, 'X');
    }

    function getGiftPrintSelection() {
      const enabled = Boolean(document.getElementById('checkoutGiftToggle')?.checked);
      if (!enabled) {
        return { enabled: false, type: 'card', label: '', fee: 0 };
      }
      const checkedRadio = document.querySelector('input[name="giftPrintType"]:checked');
      const type = checkedRadio?.value === 'ribbon' ? 'ribbon' : 'card';
      if (type === 'ribbon') {
        return {
          enabled: true,
          type: 'ribbon',
          label: 'شريط كرتون إهداء طباعة (A4 × 4.5 سم)',
          fee: 100
        };
      }
      return {
        enabled: true,
        type: 'card',
        label: 'كرت إهداء طباعة (مربع)',
        fee: 50
      };
    }

    function buildOrderSummaryText(name, phone, address, deliveryTime, notes) {
      const items = state.directOrderItem ? [state.directOrderItem] : state.cart;
      const originalSubtotal = items.reduce((s, i) => s + (i.originalPrice || i.price) * i.qty, 0);
      const finalTotal = items.reduce((s, i) => s + i.price * i.qty, 0);
      const hasDiscount = originalSubtotal > finalTotal;
      const isGiftRecipient = Boolean(document.getElementById('isGiftRecipientToggle')?.checked);
      const recipientName = isGiftRecipient ? (document.getElementById('customerRecipientName')?.value || '').trim() : '';
      const recipientPhone = isGiftRecipient ? (document.getElementById('customerRecipientPhone')?.value || '').trim() : '';
      const area = (document.getElementById('customerArea')?.value || '').trim();
      const paymentMethod = (document.getElementById('customerPaymentMethod')?.value || 'الدفع شام كاش داخل سوريا').trim();
      const giftPrint = getGiftPrintSelection();
      const giftNote = giftPrint.enabled ? (document.getElementById('customerGiftNote')?.value || '').trim() : '';
      const originalSubtotalWithPrint = originalSubtotal + giftPrint.fee;
      const finalTotalWithPrint = finalTotal + giftPrint.fee;
      const notesToggleOn = Boolean(document.getElementById('checkoutNotesToggle')?.checked);
      const activeNotes = notesToggleOn ? (notes || '').trim() : '';
      const baseUrl = getStoreBaseUrl();

      const lines = [
        `*🌸 طلب جديد — ${STORE_CONFIG.storeName}*`,
        isGiftRecipient ? `👤 *اسم المرسل:* ${name || 'غير محدد'}` : `👤 *الاسم:* ${name || 'غير محدد'}`,
        isGiftRecipient ? `📞 *هاتف المرسل:*\n${phone || 'غير محدد'}` : `📞 *رقم الهاتف:*\n${phone || 'غير محدد'}`,
        recipientName ? `🎁 *اسم المستلم:* ${recipientName}` : '',
        recipientPhone ? `📱 *هاتف المستلم:*\n${recipientPhone}` : '',
        area ? `📍 *المنطقة:* ${area}` : '',
        address ? `🏠 *العنوان:* ${address}` : '',
        deliveryTime ? `⏰ *موعد التوصيل:* ${deliveryTime}` : '',
        `💳 *طريقة الدفع:* ${paymentMethod}`,
        (state.customerLocationUrl || (document.getElementById('manualCustomerLocationInput')?.value || '').trim()) ? `🗺️ *الموقع على الخريطة:* ${state.customerLocationUrl || document.getElementById('manualCustomerLocationInput').value.trim()}` : '',
        '*─── تفاصيل الطلب ───*',
        ...items.map((i, idx) => {
          const isCustomItem = String(i.id || '').startsWith('custom-');
          const headerBadge = isCustomItem
            ? `🎨 *باقة مصممة (${idx + 1})*`
            : `🎁 *منتج جاهز (${idx + 1})*`;
          const itemLines = [
            '──────────',
            headerBadge
          ];
          if (isCustomItem) {
            itemLines.push(`*${i.name}* — العدد: *${i.qty} باقة*`);
            itemLines.push(`💵 *السعر:* *${formatPrice(i.price * i.qty)}*`);
            if (i.meta) {
              const segments = String(i.meta).split(' — ').map((s) => s.trim()).filter(Boolean);
              const flowerLines = [];
              let wrapLine = '';
              const extraLines = [];
              segments.forEach((seg) => {
                if (seg.startsWith('لون الغلاف:')) {
                  wrapLine = `*الغلاف:* ${seg.replace('لون الغلاف:', '').trim()}`;
                } else if (seg.startsWith('الغلاف:')) {
                  wrapLine = `*الغلاف:* ${seg.replace('الغلاف:', '').trim()}`;
                } else if (/\(\d+\)/.test(seg) && !seg.includes('بطاقة')) {
                  seg.split('،').map((x) => x.trim()).filter(Boolean).forEach((entry) => {
                    const m = entry.match(/^(.+?)\s*\((\d+)\)$/);
                    if (m) {
                      const n = Number(m[2]);
                      const unit = (n >= 2 && n <= 10) ? 'وردات' : 'وردة';
                      flowerLines.push(`• ${m[1].trim()}: *${n} ${unit}*`);
                    } else {
                      flowerLines.push(`• ${entry}`);
                    }
                  });
                } else {
                  extraLines.push(seg);
                }
              });
              if (flowerLines.length) {
                itemLines.push('*تفاصيل الورد:*');
                flowerLines.forEach((fl) => itemLines.push(fl));
              }
              if (wrapLine) itemLines.push(wrapLine);
              extraLines.forEach((ex) => itemLines.push(ex));
            }
          } else {
            const catText = i.meta ? ` (${i.meta})` : '';
            itemLines.push(`*${i.name}*${catText} — العدد: *${i.qty}*`);
            itemLines.push(`💵 *السعر:* *${formatPrice(i.price * i.qty)}*`);
            if (i.id) {
              itemLines.push(`🖼️ *صورة المنتج:* ${baseUrl}?product=${encodeURIComponent(i.id)}`);
            }
          }
          return itemLines.join('\n');
        }),
        '──────────',
        giftPrint.enabled
          ? `🖨️ *الإهداء المطبوع:* ${giftPrint.label} (+${formatPrice(giftPrint.fee)})` +
            (giftNote
              ? `\n💌 *نص الإهداء:*\n\`\`\`${giftNote}\`\`\`\n🔗 *رابط التصميم والطباعة:*\n${baseUrl}card.html?type=${giftPrint.type}&text=${encodeURIComponent(Array.from(giftNote).slice(0, 180).join(''))}`
              : '')
          : '',
        `💰 *المجموع:* *${formatPrice(hasDiscount ? originalSubtotalWithPrint : finalTotalWithPrint)}*`,
        hasDiscount
          ? `🏷️ *كود الحسم:* ${items.filter(i => i.promoCode).map(i => `${i.promoCode} (${i.promoPercent}%)`).join('، ') || 'مطبق'}\n✅ *المجموع النهائي بعد الحسم:* *${formatPrice(finalTotalWithPrint)}*`
          : '🏷️ *كود الحسم:* لا يوجد',
        activeNotes ? `📝 *ملاحظات إضافية:* ${activeNotes}` : '',
        `🔒 *رمز التحقق:* ${computeOrderVerifyCode(items, finalTotalWithPrint, originalSubtotalWithPrint)}`
      ].filter(Boolean);

      return lines.join('\n');
    }

    function syncDeliveryCompanyBranding() {
      const name = (STORE_CONFIG.deliveryCompanyName || '').trim();
      const logo = (STORE_CONFIG.deliveryCompanyLogo || '').trim();
      const hasAny = Boolean(name || logo);

      const cardBadge = document.getElementById('deliveryCompanyCardBadge');
      const cardLogo = document.getElementById('deliveryCompanyCardLogo');
      const cardName = document.getElementById('deliveryCompanyCardName');
      if (cardBadge) cardBadge.classList.toggle('hidden', !hasAny);
      if (cardLogo) {
        if (logo) { cardLogo.src = safeImageUrl(logo); cardLogo.classList.remove('hidden'); }
        else { cardLogo.removeAttribute('src'); cardLogo.classList.add('hidden'); }
      }
      if (cardName) {
        cardName.textContent = name;
        cardName.classList.toggle('hidden', !name);
      }

      const modalBadge = document.getElementById('deliveryCompanyModalBadge');
      const modalLogo = document.getElementById('deliveryCompanyModalLogo');
      const modalName = document.getElementById('deliveryCompanyModalName');
      if (modalBadge) modalBadge.classList.toggle('hidden', !hasAny);
      if (modalLogo) {
        if (logo) { modalLogo.src = safeImageUrl(logo); modalLogo.classList.remove('hidden'); }
        else { modalLogo.removeAttribute('src'); modalLogo.classList.add('hidden'); }
      }
      if (modalName) {
        modalName.textContent = name;
        modalName.classList.toggle('hidden', !name);
      }
    }

    function syncSecondWaVisibility() {
      const wrap = document.getElementById('secondWaWrapper');
      if (!wrap) return;
      const hasSecond = Boolean(STORE_CONFIG.whatsappNumber2 && STORE_CONFIG.whatsappNumber2.trim() && STORE_CONFIG.whatsappNumber2.trim() !== (STORE_CONFIG.whatsappNumber || '').trim());
      wrap.classList.toggle('hidden', !hasSecond);
    }


    function saveCustomerProfile() {
      try {
        const profile = {
          name: (document.getElementById('customerName')?.value || '').trim(),
          phone: (document.getElementById('customerPhone')?.value || '').trim(),
          recipientName: (document.getElementById('customerRecipientName')?.value || '').trim(),
          recipientPhone: (document.getElementById('customerRecipientPhone')?.value || '').trim(),
          area: (document.getElementById('customerArea')?.value || '').trim(),
          address: (document.getElementById('customerAddress')?.value || '').trim(),
          paymentMethod: (document.getElementById('customerPaymentMethod')?.value || '').trim()
        };
        localStorage.setItem('rosemary_customer_profile_v1', JSON.stringify(profile));
      } catch (_) {}
    }

    function restoreCustomerProfile() {
      try {
        const raw = localStorage.getItem('rosemary_customer_profile_v1');
        if (!raw) return;
        const p = JSON.parse(raw);
        if (p.name && !document.getElementById('customerName').value.trim()) document.getElementById('customerName').value = p.name;
        if (p.phone && !document.getElementById('customerPhone').value.trim()) document.getElementById('customerPhone').value = p.phone;
        if (p.recipientName && document.getElementById('customerRecipientName') && !document.getElementById('customerRecipientName').value.trim()) document.getElementById('customerRecipientName').value = p.recipientName;
        if (p.recipientPhone && document.getElementById('customerRecipientPhone') && !document.getElementById('customerRecipientPhone').value.trim()) document.getElementById('customerRecipientPhone').value = p.recipientPhone;
        if (p.address && !document.getElementById('customerAddress').value.trim()) document.getElementById('customerAddress').value = p.address;
        if (p.paymentMethod && document.getElementById('customerPaymentMethod')) document.getElementById('customerPaymentMethod').value = p.paymentMethod;
        if (p.area && !document.getElementById('customerArea').value.trim()) {
          document.getElementById('customerArea').value = p.area;
          let matchedChip = false;
          document.querySelectorAll('.area-chip-btn').forEach((btn) => {
            const active = btn.getAttribute('data-area-choice') === p.area;
            if (active) matchedChip = true;
            btn.classList.toggle('bg-amber-500', active);
            btn.classList.toggle('text-zinc-950', active);
            btn.classList.toggle('border-amber-400', active);
            btn.classList.toggle('bg-zinc-900', !active);
            btn.classList.toggle('text-zinc-200', !active);
            btn.classList.toggle('border-zinc-800', !active);
          });
          if (!matchedChip) {
            const customInp = document.getElementById('customAreaNameInput');
            const otherBox = document.getElementById('otherAreaBox');
            if (customInp) customInp.value = p.area;
            if (otherBox) otherBox.classList.remove('hidden');
          }
        }
      } catch (_) {}
    }

    function openCheckoutModal(directItem = null) {
      state.directOrderItem = directItem;
      restoreCustomerProfile();
      const modal = document.getElementById('checkoutModal');
      const preview = document.getElementById('checkoutOrderPreview');
      preview.textContent = buildOrderSummaryText(
        document.getElementById('customerName').value,
        document.getElementById('customerPhone').value,
        document.getElementById('customerAddress').value,
        document.getElementById('customerDeliveryTime').value,
        document.getElementById('customerNotes').value
      );
      syncSecondWaVisibility();
      updatePaymentMethodHint();
      modal.classList.remove('hidden');
      modal.classList.add('flex');
    }

    function closeCheckoutModal() {
      const modal = document.getElementById('checkoutModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      state.directOrderItem = null;
    }

    function copyTextFallback(text, successMsg = 'تم نسخ تفاصيل الطلب بنجاح.') {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(() => {
          showToast(successMsg);
        }).catch(() => {
          legacyCopy(text, successMsg);
        });
      } else {
        legacyCopy(text, successMsg);
      }
    }

    function legacyCopy(text, successMsg = 'تم نسخ تفاصيل الطلب بنجاح.') {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        showToast(successMsg);
      } catch (_) {
        showToast('تعذر النسخ التلقائي.');
      }
      document.body.removeChild(ta);
    }

    // Event Listeners
    let _secretTapCount = 0;
    let _secretTapTimer = null;
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('mobileMenu').classList.toggle('hidden');
    });

    document.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.add('hidden');
      });
    });

    document.getElementById('catalogSearch').addEventListener('input', (e) => {
      state.searchQuery = e.target.value;
      renderCatalog();
    });

    document.getElementById('catalogSort').addEventListener('change', (e) => {
      state.sortBy = e.target.value;
      renderCatalog();
    });

    document.getElementById('categoryFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-cat]');
      if (!btn) return;
      setActiveCatalogCategory(btn.getAttribute('data-cat'), false);
    });

    document.getElementById('catalogShowMoreBtn')?.addEventListener('click', () => {
      catalogVisibleLimit += 8;
      renderCatalog();
    });

    document.getElementById('budgetFilters').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-budget]');
      if (!btn) return;
      state.budgetFilter = btn.getAttribute('data-budget');
      document.querySelectorAll('.budget-btn').forEach((b) => {
        const isCurrent = b.getAttribute('data-budget') === state.budgetFilter;
        b.className = isCurrent
          ? 'budget-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/40 transition-colors cursor-pointer'
          : 'budget-btn px-3 py-1.5 rounded-lg text-xs font-bold bg-zinc-900 text-zinc-300 border border-zinc-800 hover:border-amber-500/40 transition-colors cursor-pointer';
      });
      renderCatalog();
    });

    document.getElementById('toastOpenCartBtn').addEventListener('click', () => {
      document.getElementById('toast').classList.add('hidden');
      document.getElementById('toast').classList.remove('flex');
      openCart();
    });

    function handleCatalogCardClick(e) {
      const viewCatBtn = e.target.closest('[data-view-cat]');
      if (viewCatBtn) {
        setActiveCatalogCategory(viewCatBtn.getAttribute('data-view-cat'), true);
        return;
      }
      const btn = e.target.closest('[data-action]');
      if (!btn) return;
      const action = btn.getAttribute('data-action');
      const id = btn.getAttribute('data-id');
      const product = state.products.find((p) => String(p.id) === String(id));
      if (!product) return;

      if (action === 'preview-img') {
        openProductPreview(product, true);
        return;
      }

      if (hasLimitedStock(product) && Number(product.stock) <= 0) {
        showToast('عذراً، نفدت كمية هذه الباقة حالياً.');
        return;
      }

      const dispName = getDisplayProductName(product);
      if (action === 'add-cart') {
        const existing = state.cart.find((c) => c.id === product.id);
        const nextQty = existing ? existing.qty + 1 : 1;
        if (hasLimitedStock(product) && nextQty > Number(product.stock)) {
          showToast(`الكمية المتوفرة من هذه الباقة هي ${product.stock} فقط.`);
          return;
        }
        if (existing) existing.qty += 1;
        else state.cart.push({ id: product.id, name: dispName, price: product.price, qty: 1, meta: CATEGORY_LABELS[product.category] || '' });
        saveCart();
        renderCart();
        showToast('تمت إضافة الباقة إلى السلة.', true);
      } else if (action === 'order-now') {
        openCheckoutModal({ id: product.id, name: dispName, price: product.price, qty: 1, meta: CATEGORY_LABELS[product.category] || '' });
      } else if (action === 'like-prod') {
        toggleProductLike(product.id);
      }
    }

    document.getElementById('catalogGrid').addEventListener('click', handleCatalogCardClick);
    document.getElementById('featuredLargeGrid').addEventListener('click', handleCatalogCardClick);
    document.getElementById('standaloneShowcaseGrid')?.addEventListener('click', handleCatalogCardClick);

    function setBuilderTab(tab) {
      const prevTab = state.builderTab;
      if (prevTab && prevTab !== tab) {
        const hasAnyItems = Object.values(state.builderCounts || {}).some((cnt) => Number(cnt) > 0);
        const hadPromo = Boolean(state.builderPromoCode);
        state.builderCounts = {};
        state.builderPromoCode = '';
        const bPromoInput = document.getElementById('builderPromoInput');
        if (bPromoInput) bPromoInput.value = '';
        if (hasAnyItems || hadPromo) {
          const tabNames = { natural: 'ورد طبيعي فاخر', artificial: 'ورد صناعي فخم', wedding: 'صممي مسكة العرس' };
          showToast(`تم تصفير العداد للبدء من جديد في قسم «${tabNames[tab] || tab}».`);
        }
      }
      state.builderTab = tab;
      const activeCls = 'px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-amber-500 text-zinc-950 transition-all cursor-pointer';
      const inactiveCls = 'px-4 sm:px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-zinc-300 hover:text-white transition-all cursor-pointer';
      const tabs = {
        natural: document.getElementById('tabNatural'),
        artificial: document.getElementById('tabArtificial'),
        wedding: document.getElementById('tabWedding')
      };
      Object.entries(tabs).forEach(([k, el]) => {
        if (el) el.className = (k === tab) ? activeCls : inactiveCls;
      });
      renderBuilderFlowers();
      renderBuilderSummary();
      if (typeof updateBuilderPresetHint === 'function') {
        _presetHintIdx = 0;
        updateBuilderPresetHint(false);
      }
    }

    document.getElementById('tabNatural')?.addEventListener('click', () => setBuilderTab('natural'));
    document.getElementById('tabArtificial')?.addEventListener('click', () => setBuilderTab('artificial'));
    document.getElementById('tabWedding')?.addEventListener('click', () => setBuilderTab('wedding'));

    document.querySelectorAll('.wrap-chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const color = btn.getAttribute('data-wrap-chip') || '';
        const inp = document.getElementById('customWrapInput');
        if (inp) inp.value = color;
        state.selectedWrap = color;
        document.querySelectorAll('.wrap-chip-btn').forEach((b) => {
          const active = b === btn;
          b.classList.toggle('bg-amber-500', active);
          b.classList.toggle('text-zinc-950', active);
          b.classList.toggle('border-amber-400', active);
          b.classList.toggle('bg-zinc-900', !active);
          b.classList.toggle('text-zinc-200', !active);
          b.classList.toggle('border-zinc-700', !active);
        });
        renderBuilderSummary();
      });
    });

    document.getElementById('tryPresetHintBtn')?.addEventListener('click', () => {
      const presets = typeof getPresetsForTab === 'function'
        ? getPresetsForTab(state.builderTab)
        : (Array.isArray(state.bouquetPresets) ? state.bouquetPresets : []).filter((p) => p && Array.isArray(p.rules) && p.rules.length);
      const preset = presets[_presetHintIdx] || presets[0];
      if (!preset) {
        showToast('لا توجد باقات معاينة متوفرة بالكامل حالياً.');
        if (typeof updateBuilderPresetHint === 'function') updateBuilderPresetHint(false);
        return;
      }
      const presetTab = inferPresetTab(preset) || state.builderTab || 'natural';
      if (typeof isPresetFullyAvailable === 'function' && !isPresetFullyAvailable(preset, presetTab)) {
        showToast('عذراً، هذه الباقة تتضمن صنفاً غير متوفر حالياً.');
        if (typeof updateBuilderPresetHint === 'function') updateBuilderPresetHint(false);
        return;
      }
      state.builderCounts = {};
      let targetTab = presetTab;
      const groups = [presetTab];
      const skippedOutOfStock = [];
      let addedAny = false;
      preset.rules.forEach((r) => {
        const want = normalizeArText(r.flowerName || r.name || '');
        const qty = Math.max(1, Number(r.qty ?? r.count) || 1);
        if (!want) return;
        let matched = null;
        let matchedGrp = null;
        // 1) Exact match first across prioritized groups
        for (const grp of groups) {
          const exact = (state.flowers[grp] || []).find((f) => normalizeArText(f.name) === want);
          if (exact) {
            matched = exact;
            matchedGrp = grp;
            break;
          }
        }
        // 2) Fallback to partial match only if no exact match exists
        if (!matched) {
          for (const grp of groups) {
            const partial = (state.flowers[grp] || []).find((f) => normalizeArText(f.name).includes(want) || want.includes(normalizeArText(f.name)));
            if (partial) {
              matched = partial;
              matchedGrp = grp;
              break;
            }
          }
        }
        if (matched) {
          if (hasLimitedStock(matched) && Number(matched.stock) <= 0) {
            skippedOutOfStock.push(autoCorrectArabic(matched.name));
          } else {
            const safeQty = hasLimitedStock(matched) ? Math.min(qty, Math.max(0, Number(matched.stock))) : qty;
            if (safeQty > 0) {
              state.builderCounts[matched.id] = safeQty;
              addedAny = true;
              if (!targetTab) targetTab = matchedGrp;
            }
          }
        }
      });
      if (skippedOutOfStock.length > 0) {
        if (!addedAny) {
          showToast(`عذراً، هذه الباقة تتضمن وروداً نافدة حالياً: ${skippedOutOfStock.join('، ')}.`);
        } else {
          showToast(`تم تخطي الأصناف النافدة حالياً من المعاينة: ${skippedOutOfStock.join('، ')}.`);
        }
      }
      if (preset.wrapColor) {
        state.selectedWrap = preset.wrapColor;
        const wrapInp = document.getElementById('customWrapInput');
        if (wrapInp) wrapInp.value = preset.wrapColor;
      }
      if (targetTab) setBuilderTab(targetTab);
      else renderBuilderFlowers();
      renderBuilderSummary();
      const _vp = document.getElementById('builderVisualPreview');
      if (_vp && !_vp.classList.contains('hidden')) {
        _vp.scrollIntoView({ behavior: 'smooth', block: 'center' });
      } else {
        document.getElementById('builderSummaryList')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });

    document.getElementById('flowersGrid').addEventListener('click', (e) => {
      const prev = e.target.closest('[data-flower-preview]');
      if (prev) {
        const fid = prev.getAttribute('data-flower-preview');
        const flower = getAllFlowers().find((f) => String(f.id) === String(fid));
        if (flower) {
          openProductPreview({
            image: flower.image,
            name: flower.name,
            price: flower.price,
            flowerType: state.builderTab,
            description: 'السعر للوردة الواحدة — قسم صمم باقتك على ذوقك'
          });
        }
        return;
      }
      const inc = e.target.closest('[data-flower-inc]');
      const dec = e.target.closest('[data-flower-dec]');
      if (inc) {
        const id = inc.getAttribute('data-flower-inc');
        const currentTabIds = new Set((state.flowers[state.builderTab] || []).map((f) => String(f.id)));
        Object.keys(state.builderCounts || {}).forEach((k) => {
          if (!currentTabIds.has(String(k))) delete state.builderCounts[k];
        });
        const flower = getAllFlowers().find((f) => String(f.id) === String(id));
        const nextQty = (state.builderCounts[id] || 0) + 1;
        if (flower && hasLimitedStock(flower) && nextQty > Number(flower.stock)) {
          showToast(Number(flower.stock) <= 0
            ? `عذراً، نفدت كمية "${autoCorrectArabic(flower.name)}" حالياً.`
            : `الكمية المتوفرة من "${autoCorrectArabic(flower.name)}" هي ${flower.stock} فقط.`);
          return;
        }
        state.builderCounts[id] = nextQty;
        renderBuilderFlowers();
        renderBuilderSummary();
      } else if (dec) {
        const id = dec.getAttribute('data-flower-dec');
        state.builderCounts[id] = Math.max(0, (state.builderCounts[id] || 0) - 1);
        renderBuilderFlowers();
        renderBuilderSummary();
      }
    });

    document.getElementById('customWrapInput').addEventListener('input', (e) => {
      state.selectedWrap = e.target.value;
      renderBuilderSummary();
    });

    document.getElementById('giftCardToggle').addEventListener('change', (e) => {
      state.giftCardEnabled = e.target.checked;
      document.getElementById('giftMessageInput').disabled = !state.giftCardEnabled;
      renderBuilderSummary();
    });

    document.getElementById('giftMessageInput').addEventListener('input', (e) => {
      state.giftMessage = e.target.value;
    });


    // Builder Promo Code Listeners
    async function applyBuilderPromoCode(rawVal) {
      state.builderPromoCode = String(rawVal || '').trim();
      const promoObj = state.promoCodes.find((p) => String(p.code || '').trim().toLowerCase() === state.builderPromoCode.toLowerCase());
      if (promoObj && promoObj.duration === 'once') {
        await syncRemotePromoUsage(promoObj);
      }
      renderBuilderSummary();
      const check = validateBuilderPromo(state.builderPromoCode);
      if (state.builderPromoCode) {
        if (check.valid) showToast(`تم تفعيل كود الخصم ${check.promo.code} بنسبة ${check.promo.percent}%!`);
        else if (check.reason) showToast(check.reason);
      }
    }
    document.getElementById('applyBuilderPromoBtn').addEventListener('click', () => {
      applyBuilderPromoCode(document.getElementById('builderPromoInput').value);
    });
    document.getElementById('builderPromoInput').addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        applyBuilderPromoCode(e.target.value);
      }
    });
    document.getElementById('clearBuilderPromoBtn').addEventListener('click', () => {
      state.builderPromoCode = '';
      document.getElementById('builderPromoInput').value = '';
      renderBuilderSummary();
    });

    document.getElementById('resetBuilderBtn').addEventListener('click', () => {
      state.builderCounts = {};
      state.selectedWrap = '';
      state.giftCardEnabled = false;
      state.giftMessage = '';
      state.builderPromoCode = '';
      const bPromoInput = document.getElementById('builderPromoInput');
      if (bPromoInput) bPromoInput.value = '';
      document.getElementById('customWrapInput').value = '';
      document.getElementById('giftCardToggle').checked = false;
      document.getElementById('giftMessageInput').value = '';
      document.getElementById('giftMessageInput').disabled = true;
      renderBuilderFlowers();
      renderBuilderSummary();
      showToast('تمت إعادة ضبط مصمم الباقات.');
    });

    document.getElementById('addCustomToCartBtn').addEventListener('click', () => {
      const item = buildCustomBouquetItem();
      if (!item) return;
      state.cart.push(item);
      saveCart();
      renderCart();
      showToast('تمت إضافة الباقة المصممة إلى السلة.', true);
    });

    document.getElementById('orderCustomNowBtn').addEventListener('click', () => {
      const item = buildCustomBouquetItem();
      if (!item) return;
      openCheckoutModal(item);
    });

    document.getElementById('cartOpenBtn').addEventListener('click', openCart);
    document.getElementById('cartCloseBtn').addEventListener('click', closeCart);
    document.getElementById('cartBackdrop').addEventListener('click', closeCart);

    document.getElementById('cartItemsContainer').addEventListener('click', (e) => {
      const editBuilderBtn = e.target.closest('[data-cart-edit-builder]');
      if (editBuilderBtn) {
        if (typeof closeCart === 'function') closeCart();
        document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        return;
      }
      const prevBtn = e.target.closest('[data-cart-preview]');
      if (prevBtn) {
        const id = prevBtn.getAttribute('data-cart-preview');
        const item = state.cart.find((c) => String(c.id) === String(id));
        if (item) {
          const prod = state.products.find((p) => String(p.id) === String(item.id));
          if (prod) {
            openProductPreview(prod, false);
          } else if (item.image) {
            openProductPreview({ id: item.id, name: item.name, price: item.price, image: item.image, description: item.meta || '' }, false);
          } else {
            if (typeof closeCart === 'function') closeCart();
            document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
        }
        return;
      }
      const inc = e.target.closest('[data-cart-inc]');
      const dec = e.target.closest('[data-cart-dec]');
      const rem = e.target.closest('[data-cart-remove]');
      if (inc) {
        const item = state.cart.find((c) => c.id === inc.getAttribute('data-cart-inc'));
        if (item) {
          const prod = state.products.find((p) => p.id === item.id);
          if (prod && hasLimitedStock(prod) && item.qty + 1 > Number(prod.stock)) {
            showToast(`الكمية المتوفرة من هذه الباقة هي ${prod.stock} فقط.`);
            return;
          }
          item.qty += 1;
        }
      } else if (dec) {
        const id = dec.getAttribute('data-cart-dec');
        const item = state.cart.find((c) => c.id === id);
        if (item) {
          item.qty -= 1;
          if (item.qty <= 0) state.cart = state.cart.filter((c) => c.id !== id);
        }
      } else if (rem) {
        const id = rem.getAttribute('data-cart-remove');
        state.cart = state.cart.filter((c) => c.id !== id);
      } else {
        return;
      }
      saveCart();
      renderCart();
    });


    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const hash = link.getAttribute('href');
        if (!hash || hash === '#') return;
        const target = document.querySelector(hash);
        if (!target) return;
        e.preventDefault();
        const mobileMenu = document.getElementById('mobileMenu');
        if (mobileMenu) mobileMenu.classList.add('hidden');
        const y = target.getBoundingClientRect().top + window.scrollY - 88;
        window.scrollTo({ top: Math.max(0, y), behavior: 'smooth' });
        history.replaceState(null, '', hash);
      });
    });

    document.getElementById('checkoutOpenBtn').addEventListener('click', () => {
      if (!state.cart.length) return;
      closeCart();
      openCheckoutModal(null);
    });

    document.getElementById('checkoutCloseBtn').addEventListener('click', closeCheckoutModal);
    document.getElementById('checkoutBackdrop').addEventListener('click', closeCheckoutModal);

    ['customerName', 'customerPhone', 'customerRecipientName', 'customerRecipientPhone', 'customerArea', 'customerPaymentMethod', 'customerAddress', 'customerDeliveryTime', 'customerGiftNote', 'customerNotes'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', refreshCheckoutPreview);
        el.addEventListener('change', refreshCheckoutPreview);
      }
    });

    function bindCheckoutOptionalToggle(toggleId, boxId) {
      const t = document.getElementById(toggleId);
      const b = document.getElementById(boxId);
      if (!t || !b) return;
      t.addEventListener('change', () => {
        b.classList.toggle('hidden', !t.checked);
        refreshCheckoutPreview();
      });
    }
    bindCheckoutOptionalToggle('isGiftRecipientToggle', 'giftRecipientFields');
    document.getElementById('isGiftRecipientToggle')?.addEventListener('change', (e) => {
      const req = Boolean(e.target.checked);
      const rName = document.getElementById('customerRecipientName');
      const rPhone = document.getElementById('customerRecipientPhone');
      if (rName) rName.required = req;
      if (rPhone) rPhone.required = req;
    });
    bindCheckoutOptionalToggle('checkoutGiftToggle', 'checkoutGiftBox');
    document.querySelectorAll('input[name="giftPrintType"]').forEach((radio) => {
      radio.addEventListener('change', refreshCheckoutPreview);
    });
    bindCheckoutOptionalToggle('checkoutNotesToggle', 'checkoutNotesBox');

    function updatePaymentMethodHint() {
      const hintEl = document.getElementById('paymentMethodHint');
      const payEl = document.getElementById('customerPaymentMethod');
      const phoneEl = document.getElementById('customerPhone');
      if (!hintEl || !payEl) return;
      if (payEl.value.includes('حوالة')) {
        hintEl.textContent = '🌍 نرسل لك بيانات الحوالة عبر واتساب، ونصوّر لك الباقة قبل التوصيل لتطمئن على كل التفاصيل.';
        if (phoneEl) phoneEl.placeholder = 'مثال: +9665xxxxxxxx (مع رمز الدولة)';
      } else {
        hintEl.textContent = '💳 يُعتمد الطلب ويبدأ التنسيق فور إرسال إشعار الدفع عبر شام كاش على واتساب.';
        if (phoneEl) phoneEl.placeholder = '09xxxxxxxx';
      }
    }

    function refreshCheckoutPreview() {
      updatePaymentMethodHint();
      document.getElementById('checkoutOrderPreview').textContent = buildOrderSummaryText(
        document.getElementById('customerName').value,
        document.getElementById('customerPhone').value,
        document.getElementById('customerAddress').value,
        document.getElementById('customerDeliveryTime').value,
        document.getElementById('customerNotes').value
      );
    }

    function requestFastLocation(onSuccess, onError) {
      if (!navigator.geolocation) {
        if (onError) onError('unsupported');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        onSuccess,
        (err) => {
          if (err && err.code === 1) {
            if (onError) onError('denied');
            return;
          }
          navigator.geolocation.getCurrentPosition(
            onSuccess,
            () => { if (onError) onError('failed'); },
            { enableHighAccuracy: true, maximumAge: 180000, timeout: 9000 }
          );
        },
        { enableHighAccuracy: false, maximumAge: 60000, timeout: 3500 }
      );
    }

    async function autoFillAreaNameFromCoords(lat, lng) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lng)}&accept-language=ar`, { cache: 'no-store' });
        if (!res.ok) return;
        const data = await res.json();
        const addr = data && data.address ? data.address : {};
        const detected = (addr.village || addr.town || addr.suburb || addr.neighbourhood || addr.city_district || addr.city || addr.county || '').trim();
        if (!detected) return;
        const areaInput = document.getElementById('customerArea');
        const customAreaInput = document.getElementById('customAreaNameInput');
        const otherBox = document.getElementById('otherAreaBox');
        const isOtherOpen = otherBox && !otherBox.classList.contains('hidden');
        if (customAreaInput && !customAreaInput.dataset.userEdited && (isOtherOpen || !areaInput?.value)) {
          customAreaInput.value = detected;
          if (areaInput) areaInput.value = detected;
          refreshCheckoutPreview();
        } else if (areaInput && !areaInput.value) {
          areaInput.value = detected;
          refreshCheckoutPreview();
        }
      } catch (_) {}
    }

    async function triggerCheckoutLocationLookup() {
      const statusEl = document.getElementById('locationStatus');
      const clearBtn = document.getElementById('clearLocationBtn');
      const helpEl = document.getElementById('locationPermissionHelp');
      if (helpEl) helpEl.classList.add('hidden');
      if (navigator.permissions && navigator.permissions.query) {
        try {
          const perm = await navigator.permissions.query({ name: 'geolocation' });
          if (perm.state === 'denied') {
            if (statusEl) statusEl.classList.add('hidden');
            if (helpEl) helpEl.classList.remove('hidden');
            showToast('صلاحية الموقع محظورة؛ اتبع الخطوات الظاهرة لتفعيلها بسرعة.');
            return;
          }
        } catch (_) {}
      }
      if (statusEl) {
        statusEl.textContent = 'جارٍ تحديد الموقع...';
        statusEl.classList.remove('hidden');
      }
      requestFastLocation(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          state.customerLocationUrl = `https://maps.google.com/?q=${lat},${lng}`;
          if (statusEl) {
            statusEl.textContent = 'تم تحديد وإرفاق الموقع ✓';
            statusEl.classList.remove('hidden');
          }
          if (clearBtn) clearBtn.classList.remove('hidden');
          refreshCheckoutPreview();
          autoFillAreaNameFromCoords(lat, lng);
          showToast('تم تحديد موقعك بنجاح!');
        },
        (reason) => {
          if (statusEl) statusEl.classList.add('hidden');
          if (reason === 'denied') {
            if (helpEl) helpEl.classList.remove('hidden');
            showToast('يرجى السماح بصلاحية الموقع أو تحديده من خرائط جوجل.');
          } else {
            showToast('تعذر التحديد التلقائي، يمكنك اختيار الموقع من خرائط جوجل.');
          }
        }
      );
    }

    document.getElementById('getLocationBtn').addEventListener('click', triggerCheckoutLocationLookup);
    document.getElementById('retryGeoPermBtn')?.addEventListener('click', triggerCheckoutLocationLookup);

    const otherAreaGeoBtn = document.getElementById('otherAreaGeoBtn');
    if (otherAreaGeoBtn) {
      otherAreaGeoBtn.addEventListener('click', triggerCheckoutLocationLookup);
    }

    const manualCustomerLocInput = document.getElementById('manualCustomerLocationInput');
    if (manualCustomerLocInput) {
      manualCustomerLocInput.addEventListener('input', refreshCheckoutPreview);
    }

    // Area Picker with "عرض أقل / عرض أكثر" & "غير ذلك (حدد موقعك)"
    (function initAreaPicker() {
      const areaInput = document.getElementById('customerArea');
      const moreGrid = document.getElementById('moreAreasGrid');
      const toggleBtn = document.getElementById('toggleMoreAreasBtn');
      const toggleText = document.getElementById('toggleMoreAreasText');
      const toggleIcon = document.getElementById('toggleMoreAreasIcon');
      const otherBox = document.getElementById('otherAreaBox');
      const customAreaInput = document.getElementById('customAreaNameInput');
      if (!areaInput) return;

      if (toggleBtn && moreGrid) {
        toggleBtn.addEventListener('click', () => {
          const isHidden = moreGrid.classList.contains('hidden');
          moreGrid.classList.toggle('hidden', !isHidden);
          moreGrid.classList.toggle('flex', isHidden);
          if (toggleText) toggleText.textContent = isHidden ? 'عرض أقل' : 'عرض المزيد من المناطق';
          if (toggleIcon) toggleIcon.style.transform = isHidden ? 'rotate(180deg)' : '';
        });
      }

      document.querySelectorAll('.area-chip-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          document.querySelectorAll('.area-chip-btn').forEach((b) => {
            b.classList.remove('bg-amber-500', 'text-zinc-950', 'border-amber-400');
            b.classList.add('bg-zinc-900', 'text-zinc-200', 'border-zinc-800');
          });
          btn.classList.remove('bg-zinc-900', 'text-zinc-200', 'border-zinc-800');
          btn.classList.add('bg-amber-500', 'text-zinc-950', 'border-amber-400');

          const choice = btn.getAttribute('data-area-choice') || '';
          if (choice === '__other__') {
            if (otherBox) otherBox.classList.remove('hidden');
            areaInput.value = (customAreaInput?.value || '').trim();
            if (customAreaInput) customAreaInput.focus();
          } else {
            if (otherBox) otherBox.classList.add('hidden');
            areaInput.value = choice;
          }
          refreshCheckoutPreview();
        });
      });

      if (customAreaInput) {
        customAreaInput.addEventListener('input', () => {
          customAreaInput.dataset.userEdited = customAreaInput.value.trim() ? '1' : '';
          areaInput.value = customAreaInput.value.trim();
          refreshCheckoutPreview();
        });
      }
    })();

    document.getElementById('clearLocationBtn').addEventListener('click', () => {
      state.customerLocationUrl = '';
      document.getElementById('locationStatus').classList.add('hidden');
      document.getElementById('clearLocationBtn').classList.add('hidden');
      refreshCheckoutPreview();
    });

    let _previewedProduct = null;
    function openImageModal(imgSrc, title, subtitle) {
      _previewedProduct = null;
      const imgEl = document.getElementById('previewProdImg');
      if (imgEl) {
        imgEl.src = imgSrc || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
        imgEl.alt = title || 'معاينة الباقة';
      }
      document.getElementById('previewProdName').textContent = title || 'معاينة الباقة';
      document.getElementById('previewProdPrice').innerHTML = '';
      document.getElementById('previewProdDesc').textContent = subtitle || '';
      document.getElementById('previewNaturalNote')?.classList.add('hidden');
      const actionsEl = document.getElementById('previewProdActions');
      if (actionsEl) {
        actionsEl.classList.add('hidden');
        actionsEl.classList.remove('grid');
      }
      const modal = document.getElementById('productPreviewModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      document.body.classList.add('overflow-hidden');
      if (window.lucide) lucide.createIcons();
    }

    function openProductPreview(product, showActions = false) {
      if (!product) return;
      _previewedProduct = product;
      document.getElementById('previewProdImg').src = product.image || '';
      document.getElementById('previewProdImg').alt = autoCorrectArabic(product.name || '');
      document.getElementById('previewProdName').textContent = autoCorrectArabic(product.name || '');
      const isShowcaseItem = product.category === 'showcase';
      const sizes = (!isShowcaseItem && Array.isArray(product.sizes)) ? product.sizes.filter((s) => s && s.label && Number(s.price) > 0) : [];
      window._previewSelectedSize = null;
      const sizesWrap = document.getElementById('previewSizesWrap');
      const sizesList = document.getElementById('previewSizesList');
      if (sizes.length && sizesWrap && sizesList) {
        const defaultIdx = Math.max(0, sizes.findIndex((s) => s.bestValue));
        window._previewSelectedSize = sizes[defaultIdx];
        sizesWrap.classList.remove('hidden');
        const applySelectedSizeVisual = (sz) => {
          document.getElementById('previewProdPrice').innerHTML = formatPriceHtml(sz.price);
          const pImg = document.getElementById('previewProdImg');
          if (pImg) pImg.src = (sz && sz.image) ? sz.image : (product.image || '');
        };
        const renderSizeBtns = (activeIdx) => {
          sizesList.innerHTML = sizes.map((s, idx) => `
            <button type="button" data-size-idx="${idx}" class="relative px-3 py-2 rounded-xl border text-xs font-extrabold transition-colors cursor-pointer ${idx === activeIdx ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:border-amber-500/50'}">
              ${s.bestValue ? '<span class="block text-[9px] text-emerald-300 leading-none mb-0.5">أفضل قيمة</span>' : ''}
              <span>${escapeHtml(s.label)}</span>
              ${Number(s.roseCount) > 0 ? `<span class="block text-[10px] text-zinc-300 font-bold mt-0.5">${Number(s.roseCount)} وردة</span>` : ''}
              <span class="block text-[10px] opacity-85 mt-0.5">${Number(s.price).toLocaleString('en-US')} ل.س</span>
            </button>
          `).join('');
          sizesList.querySelectorAll('[data-size-idx]').forEach((b) => {
            b.addEventListener('click', () => {
              const idx = Number(b.getAttribute('data-size-idx'));
              window._previewSelectedSize = sizes[idx];
              applySelectedSizeVisual(sizes[idx]);
              renderSizeBtns(idx);
            });
          });
        };
        renderSizeBtns(defaultIdx);
        applySelectedSizeVisual(sizes[defaultIdx]);
      } else {
        if (sizesWrap) sizesWrap.classList.add('hidden');
        if (sizesList) sizesList.innerHTML = '';
        document.getElementById('previewProdPrice').innerHTML = isShowcaseItem
          ? '<span class="text-xs sm:text-sm font-bold text-emerald-300">من أعمالنا السابقة</span>'
          : formatPriceHtml(product.price);
      }
      document.getElementById('previewProdDesc').textContent = autoCorrectArabic(product.description || '');
      const isNaturalItem = product.category === 'natural' || product.flowerType === 'natural';
      document.getElementById('previewNaturalNote')?.classList.toggle('hidden', !isNaturalItem);
      const actionsEl = document.getElementById('previewProdActions');
      const outOfStock = hasLimitedStock(product) && Number(product.stock) <= 0;
      if (showActions && product.id && !isShowcaseItem) {
        actionsEl.classList.remove('hidden');
        actionsEl.classList.add('grid');
        document.getElementById('previewOrderNowBtn').disabled = outOfStock;
        document.getElementById('previewAddCartBtn').disabled = outOfStock;
      } else {
        actionsEl.classList.add('hidden');
        actionsEl.classList.remove('grid');
      }
      const modal = document.getElementById('productPreviewModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }

    function buildProductConsultMessage(product) {
      const baseUrl = `${window.location.origin}${window.location.pathname}`;
      const prodUrl = (product && product.id && !String(product.id).startsWith('custom-'))
        ? `${baseUrl}?product=${encodeURIComponent(product.id)}`
        : baseUrl;
      const prodName = product && product.name ? autoCorrectArabic(product.name) : '';
      return [
        'معكم متجر أزهار رووز ميري',
        `هذه استشارة لهذا المنتج${prodName ? ` (${prodName})` : ''} رأيك يهمنا ❤`,
        'شكراً لثقتكم',
        `رابط المنتج: ${prodUrl}`,
        `رابط المتجر نتشرف بزيارتكم بمتجرنا المتواضع: ${baseUrl}`
      ].join('\n');
    }

    const consultWaBtn = document.getElementById('previewConsultWaBtn');
    if (consultWaBtn) {
      consultWaBtn.addEventListener('click', async () => {
        const msg = buildProductConsultMessage(_previewedProduct);
        if (navigator.share) {
          try {
            await navigator.share({ title: 'أزهار رووز ميري', text: msg });
            return;
          } catch (err) {
            if (err && err.name === 'AbortError') return;
          }
        }
        safeOpenExternal(`https://wa.me/?text=${encodeURIComponent(msg)}`);
      });
    }

    const copyLinkBtn = document.getElementById('previewCopyLinkBtn');
    if (copyLinkBtn) {
      copyLinkBtn.addEventListener('click', () => {
        const msg = buildProductConsultMessage(_previewedProduct);
        copyTextFallback(msg, 'تم نسخ رسالة ورابط الاستشارة!');
      });
    }

    document.getElementById('previewOrderNowBtn').addEventListener('click', () => {
      if (!_previewedProduct) return;
      const p = _previewedProduct;
      closeProductPreview();
      const sz = window._previewSelectedSize;
      const finalPrice = sz ? Number(sz.price) : p.price;
      const szLabel = sz ? (Number(sz.roseCount) > 0 ? `${sz.label} - ${Number(sz.roseCount)} وردة` : sz.label) : '';
      const finalName = sz ? `${autoCorrectArabic(p.name)} (${szLabel})` : autoCorrectArabic(p.name);
      openCheckoutModal({ id: sz ? `${p.id}__${sz.label}` : p.id, name: finalName, price: finalPrice, qty: 1, image: (sz && sz.image) || p.image || '', meta: CATEGORY_LABELS[p.category] || '' });
    });

    document.getElementById('previewAddCartBtn').addEventListener('click', () => {
      if (!_previewedProduct) return;
      const p = _previewedProduct;
      const sz = window._previewSelectedSize;
      const cartId = sz ? `${p.id}__${sz.label}` : p.id;
      const finalPrice = sz ? Number(sz.price) : p.price;
      const szLabel = sz ? (Number(sz.roseCount) > 0 ? `${sz.label} - ${Number(sz.roseCount)} وردة` : sz.label) : '';
      const finalName = sz ? `${autoCorrectArabic(p.name)} (${szLabel})` : autoCorrectArabic(p.name);
      const existing = state.cart.find((c) => c.id === cartId);
      const nextQty = existing ? existing.qty + 1 : 1;
      if (hasLimitedStock(p) && nextQty > Number(p.stock)) {
        showToast(`الكمية المتوفرة من هذه الباقة هي ${p.stock} فقط.`);
        return;
      }
      if (existing) existing.qty += 1;
      else state.cart.push({ id: cartId, name: finalName, price: finalPrice, qty: 1, image: (sz && sz.image) || p.image || '', meta: CATEGORY_LABELS[p.category] || '' });
      saveCart();
      renderCart();
      closeProductPreview();
      showToast('تمت إضافة الباقة إلى السلة.');
    });

    function closeProductPreview() {
      const modal = document.getElementById('productPreviewModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      document.body.classList.remove('overflow-hidden');
    }

    document.getElementById('productPreviewCloseBtn').addEventListener('click', closeProductPreview);
    document.getElementById('productPreviewBackdrop').addEventListener('click', closeProductPreview);

    document.getElementById('copyOrderTextBtn').addEventListener('click', () => {
      const form = document.getElementById('checkoutForm');
      if (form && !form.reportValidity()) return;
      const text = buildOrderSummaryText(
        document.getElementById('customerName').value,
        document.getElementById('customerPhone').value,
        document.getElementById('customerAddress').value,
        document.getElementById('customerDeliveryTime').value,
        document.getElementById('customerNotes').value
      );
      copyTextFallback(text);
    });

    function logOrderToSheet(data) {
      try {
        const scriptUrl = String(STORE_CONFIG.visitorScriptUrl || '').trim();
        if (!scriptUrl) return;
        const sep = scriptUrl.includes('?') ? '&' : '?';
        const params = new URLSearchParams({
          action: 'order',
          name: String(data.name || '').slice(0, 80),
          phone: String(data.phone || '').slice(0, 30),
          area: String(data.area || '').slice(0, 60),
          items: String(data.items || '').slice(0, 400),
          promo: String(data.promo || '').slice(0, 60),
          total: String(Math.round(Number(data.total) || 0)),
          payment: String(data.payment || '').slice(0, 50),
          code: String(data.code || '').slice(0, 20),
          target: String(data.target || '').slice(0, 20)
        });
        fetch(`${scriptUrl}${sep}${params.toString()}`, {
          method: 'GET',
          mode: 'no-cors',
          keepalive: true
        }).catch(() => {});
      } catch (_) {}
    }

    function dispatchCheckoutOrderToWa(targetWaNumber, triggerBtn = null) {
      const nameEl = document.getElementById('customerName');
      const phoneEl = document.getElementById('customerPhone');
      const isGiftRec = Boolean(document.getElementById('isGiftRecipientToggle')?.checked);
      const recPhoneEl = document.getElementById('customerRecipientPhone');
      const name = nameEl.value.trim();
      const phone = phoneEl.value.trim();
      const recPhone = (isGiftRec && recPhoneEl) ? recPhoneEl.value.trim() : '';
      const address = document.getElementById('customerAddress').value.trim();
      const deliveryTime = document.getElementById('customerDeliveryTime').value.trim();
      const notes = document.getElementById('customerNotes').value.trim();

      if (name.length < 2) {
        showToast('يرجى إدخال الاسم الكامل بشكل صحيح.');
        nameEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nameEl.focus();
        return;
      }
      const phoneDigits = phone.replace(/[^\d]/g, '');
      if (phoneDigits.length < 8) {
        showToast('يرجى إدخال رقم هاتف صحيح (8 أرقام على الأقل).');
        phoneEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
        phoneEl.focus();
        return;
      }
      if (isGiftRec) {
        const recNameEl = document.getElementById('customerRecipientName');
        const recName = (recNameEl?.value || '').trim();
        if (recName.length < 2) {
          showToast('يرجى إدخال اسم المستلم.');
          recNameEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          recNameEl?.focus();
          return;
        }
        if (recPhone.replace(/[^\d]/g, '').length < 8) {
          showToast('يرجى إدخال رقم هاتف المستلم بشكل صحيح (8 أرقام على الأقل).');
          recPhoneEl?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          recPhoneEl?.focus();
          return;
        }
      }

      if (triggerBtn) {
        if (triggerBtn.disabled) return;
        triggerBtn.disabled = true;
        setTimeout(() => { triggerBtn.disabled = false; }, 3000);
      }

      saveCustomerProfile();
      const text = buildOrderSummaryText(name, phone, address, deliveryTime, notes);
      try {
        const ordItems = state.directOrderItem ? [state.directOrderItem] : state.cart;
        const origSub = ordItems.reduce((s, i) => s + (i.originalPrice || i.price) * i.qty, 0);
        const finTot = ordItems.reduce((s, i) => s + i.price * i.qty, 0);
        const promoUsedStr = ordItems.filter(i => i.promoCode).map(i => `${i.promoCode} (${i.promoPercent}%)`).join(', ');
        const itemsStr = ordItems.map(i => `${i.name} ×${i.qty}`).join(' | ');
        const areaStr = (document.getElementById('customerArea')?.value || '').trim();
        const payStr = (document.getElementById('customerPaymentMethod')?.value || '').trim();
        logOrderToSheet({
          name,
          phone,
          area: areaStr || address,
          items: itemsStr,
          promo: promoUsedStr,
          total: finTot,
          payment: payStr,
          code: computeOrderVerifyCode(ordItems, finTot, origSub),
          target: String(targetWaNumber || '').replace(/[^\d]/g, '')
        });
      } catch (_) {}
      try {
        const orderedItems = state.directOrderItem ? [state.directOrderItem] : state.cart;
        orderedItems.forEach((item) => {
          if (item.promoCode && item.promoDuration === 'once') {
            markPromoUsed(item.promoCode, item.promoKey || '');
          }
        });
        if (state.builderPromoCode) {
          const usedCheck = validateBuilderPromo(state.builderPromoCode);
          if (!usedCheck.valid) renderBuilderSummary();
        }
      } catch (_) {}
      const cleanTargetWa = String(targetWaNumber || '').replace(/[^\d]/g, '');
      if (cleanTargetWa) {
        const url = `https://api.whatsapp.com/send?phone=${cleanTargetWa}&text=${encodeURIComponent(text)}`;
        const fallbackBox = document.getElementById('waDirectFallbackBox');
        const fallbackLink = document.getElementById('waDirectFallbackLink');
        if (fallbackBox && fallbackLink) {
          fallbackLink.href = url;
          fallbackLink.textContent = `فتح واتساب مباشرة (+${cleanTargetWa})`;
          fallbackBox.classList.remove('hidden');
        }
        try {
          const isMobile = /Android|iPhone|iPad|iPod/i.test(navigator.userAgent || '');
          if (isMobile) {
            window.location.href = url;
          } else {
            safeOpenExternal(url);
          }
        } catch (_) {
          window.location.href = url;
        }
        showToast('جارٍ فتح واتساب لإرسال الطلب... إذا لم يفتح اضغط الرابط أسفل الزر.');
      } else {
        copyTextFallback(text);
        showToast('تم نسخ نص الطلب! أضف رقم الواتساب من إعدادات التاجر.');
      }
    }

    document.getElementById('checkoutForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const primaryWa = STORE_CONFIG.whatsappNumber || STORE_CONFIG.whatsappNumber2;
      const submitBtn = e.target.querySelector('button[type="submit"]');
      dispatchCheckoutOrderToWa(primaryWa, submitBtn);
    });

    const sendToSecondWaBtn = document.getElementById('sendToSecondWaBtn');
    if (sendToSecondWaBtn) {
      sendToSecondWaBtn.addEventListener('click', () => {
        const wa2 = STORE_CONFIG.whatsappNumber2;
        if (!wa2) return;
        dispatchCheckoutOrderToWa(wa2, sendToSecondWaBtn);
      });
    }

    document.getElementById('joinChannelBtn').addEventListener('click', () => {
      if (STORE_CONFIG.channelUrl) {
        safeOpenExternal(STORE_CONFIG.channelUrl);
      } else {
        showToast('أضف رابط قناة رواد الورد من إعدادات التاجر.');
      }
    });

    document.getElementById('footerInstagramBtn').addEventListener('click', (e) => {
      if (STORE_CONFIG.instagramUrl) {
        e.currentTarget.href = STORE_CONFIG.instagramUrl;
      } else {
        e.preventDefault();
        showToast('أضف رابط صفحة إنستغرام من إعدادات التاجر.');
      }
    });

    document.getElementById('footerFacebookBtn').addEventListener('click', (e) => {
      if (STORE_CONFIG.facebookUrl) {
        e.currentTarget.href = STORE_CONFIG.facebookUrl;
      } else {
        e.preventDefault();
        showToast('أضف رابط صفحة فيسبوك من إعدادات التاجر.');
      }
    });

    function syncSocialLinks() {
      const ig = document.getElementById('footerInstagramBtn');
      const fb = document.getElementById('footerFacebookBtn');
      const wa = document.getElementById('footerWhatsappBtn');
      if (ig) ig.href = STORE_CONFIG.instagramUrl || '#';
      if (fb) fb.href = STORE_CONFIG.facebookUrl || '#';
      const cleanWa = String(STORE_CONFIG.whatsappNumber || '').replace(/[^\d]/g, '');
      if (wa) wa.href = cleanWa ? `https://wa.me/${cleanWa}` : '#';
    }

    document.getElementById('footerWhatsappBtn').addEventListener('click', (e) => {
      const cleanWa = String(STORE_CONFIG.whatsappNumber || '').replace(/[^\d]/g, '');
      if (cleanWa) {
        e.currentTarget.href = `https://wa.me/${cleanWa}`;
      } else {
        e.preventDefault();
        openCheckoutModal(null);
      }
    });

    const floatingWaBtn = document.getElementById('floatingWhatsappBtn');
    if (floatingWaBtn) {
      floatingWaBtn.addEventListener('click', () => {
        const cleanWa = String(STORE_CONFIG.whatsappNumber || '').replace(/[^\d]/g, '');
        if (cleanWa) {
          safeOpenExternal(`https://wa.me/${cleanWa}`);
        } else {
          openCheckoutModal(null);
        }
      });
    }



    // Auto-hide floating WhatsApp button when overlapping filter bar or footer
    (function setupFloatingWaAutoHide() {
      const btn = document.getElementById('floatingWhatsappBtn');
      if (!btn) return;
      const updateVisibility = () => {
        const vh = window.innerHeight || document.documentElement.clientHeight;
        const filtersEl = document.getElementById('budgetFilters') || document.getElementById('categoryFilters');
        const footerEl = document.querySelector('footer');
        let shouldHide = false;
        if (filtersEl) {
          const r = filtersEl.getBoundingClientRect();
          if (r.bottom > vh - 84 && r.top < vh - 8) shouldHide = true;
        }
        if (!shouldHide && footerEl) {
          const fr = footerEl.getBoundingClientRect();
          if (fr.top < vh - 12) shouldHide = true;
        }
        btn.classList.toggle('opacity-0', shouldHide);
        btn.classList.toggle('pointer-events-none', shouldHide);
        btn.classList.toggle('scale-90', shouldHide);
      };
      window.addEventListener('scroll', updateVisibility, { passive: true });
      window.addEventListener('resize', updateVisibility, { passive: true });
      setTimeout(updateVisibility, 250);
    })();

    let deliveryLocationUrl = '';
    function openDeliveryInquiryModal() {
      document.getElementById('deliveryLocationError').classList.add('hidden');
      const modal = document.getElementById('deliveryInquiryModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function closeDeliveryInquiryModal() {
      const modal = document.getElementById('deliveryInquiryModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }
    document.getElementById('deliveryCompanyCardBtn').addEventListener('click', openDeliveryInquiryModal);
    document.getElementById('deliveryInquiryCloseBtn').addEventListener('click', closeDeliveryInquiryModal);
    document.getElementById('deliveryInquiryBackdrop').addEventListener('click', closeDeliveryInquiryModal);

    const clearDelLocBtn = document.getElementById('deliveryClearLocationBtn');
    if (clearDelLocBtn) {
      clearDelLocBtn.addEventListener('click', () => {
        deliveryLocationUrl = '';
        document.getElementById('deliveryLocationStatus').classList.add('hidden');
        clearDelLocBtn.classList.add('hidden');
      });
    }

    document.getElementById('deliveryGetLocationBtn').addEventListener('click', () => {
      const statusEl = document.getElementById('deliveryLocationStatus');
      const errEl = document.getElementById('deliveryLocationError');
      errEl.classList.add('hidden');
      if (!navigator.geolocation) {
        errEl.textContent = 'المتصفح لا يدعم تحديد الموقع الجغرافي.';
        errEl.classList.remove('hidden');
        return;
      }
      statusEl.textContent = 'جارٍ تحديد موقعك...';
      statusEl.classList.remove('hidden');
      requestFastLocation(
        (pos) => {
          const lat = pos.coords.latitude.toFixed(6);
          const lng = pos.coords.longitude.toFixed(6);
          deliveryLocationUrl = `https://maps.google.com/?q=${lat},${lng}`;
          statusEl.textContent = 'تم تحديد وإرفاق موقعك بنجاح ✓';
          if (clearDelLocBtn) clearDelLocBtn.classList.remove('hidden');
        },
        () => {
          deliveryLocationUrl = '';
          statusEl.classList.add('hidden');
          if (clearDelLocBtn) clearDelLocBtn.classList.add('hidden');
          errEl.textContent = 'تعذر التحديد التلقائي؛ يمكنك لصق رابط الموقع من خرائط Google أو الإرسال بالعنوان فقط.';
          errEl.classList.remove('hidden');
        }
      );
    });

    document.getElementById('deliveryInquiryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const address = document.getElementById('deliveryAddressInput').value.trim();
      const delTime = (document.getElementById('deliveryTimeInput')?.value || '').trim();
      const manualLoc = document.getElementById('deliveryManualLocationInput').value.trim();
      const finalLoc = deliveryLocationUrl || manualLoc;
      if (!address) {
        showToast('يرجى كتابة عنوان المستلم والبلدة.');
        return;
      }
      const msg = [
        'السلام عليكم',
        'لنا طلب عند أزهار رووز ميري',
        'كم تكلفة التوصيل؟',
        `العنوان والبلدة: ${address}`,
        delTime ? `وقت التوصيل المطلوب: ${delTime}` : '',
        finalLoc ? `الموقع على الخريطة: ${finalLoc}` : ''
      ].filter(Boolean).join('\n');
      const targetWa = (STORE_CONFIG.deliveryWhatsapp || '963986754138').replace(/[^\d]/g, '') || '963986754138';
      const url = `https://wa.me/${targetWa}?text=${encodeURIComponent(msg)}`;
      safeOpenExternal(url);
      showToast('جارٍ تحويلك إلى واتساب شركة التوصيل...');
    });


    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (typeof closeCheckoutModal === 'function') closeCheckoutModal();
      if (typeof closeProductPreview === 'function') closeProductPreview();
      if (typeof closeDeliveryInquiryModal === 'function') closeDeliveryInquiryModal();
      if (typeof closeCart === 'function') closeCart();
      if (typeof closeNewArrivalModal === 'function') closeNewArrivalModal();
      if (typeof closePoliciesModal === 'function') closePoliciesModal();
    });


    const clearCartBtn = document.getElementById('clearCartBtn');
    if (clearCartBtn) {
      clearCartBtn.addEventListener('click', () => {
        if (!state.cart.length) return;
        state.cart = [];
        saveCart();
        renderCart();
        showToast('تم تفريغ السلة.');
      });
    }


    let _announcementTimer = null;
    let _announcementIdx = 0;
    function renderAnnouncementBar() {
      const bar = document.getElementById('announcementBar');
      const textEl = document.getElementById('announcementText');
      if (!bar || !textEl) return;
      if (_announcementTimer) {
        clearInterval(_announcementTimer);
        _announcementTimer = null;
      }
      const list = Array.isArray(STORE_CONFIG.announcementTexts)
        ? STORE_CONFIG.announcementTexts.map((s) => String(s || '').trim()).filter(Boolean)
        : [];
      if (!list.length) {
        bar.classList.add('hidden');
        return;
      }
      bar.classList.remove('hidden');
      _announcementIdx = 0;
      textEl.textContent = list[0];
      textEl.classList.remove('opacity-0');
      if (list.length === 1) return;
      const ms = Math.max(1, Number(STORE_CONFIG.announcementSeconds) || 4) * 1000;
      _announcementTimer = setInterval(() => {
        textEl.classList.add('opacity-0');
        setTimeout(() => {
          _announcementIdx = (_announcementIdx + 1) % list.length;
          textEl.textContent = list[_announcementIdx];
          textEl.classList.remove('opacity-0');
        }, 260);
      }, ms);
    }

    function getSyriaTimeParts() {
      // Syria uses permanent UTC+3 year-round; direct UTC+3 avoids outdated phone timezone tables
      const d = new Date(Date.now() + 3 * 3600 * 1000);
      return { month: d.getUTCMonth() + 1, hour: d.getUTCHours(), minute: d.getUTCMinutes() };
    }

    function parseTimeToMinutes(hhmm, fallbackMins) {
      const m = String(hhmm || '').match(/^(\d{1,2}):(\d{2})$/);
      if (!m) return fallbackMins;
      return Math.min(23, Math.max(0, Number(m[1]))) * 60 + Math.min(59, Math.max(0, Number(m[2])));
    }

    function updateStoreHoursBadge() {
      const dotEl = document.getElementById('storeStatusDot');
      const statusEl = document.getElementById('storeStatusText');
      if (!dotEl || !statusEl) return;

      const { hour, minute } = getSyriaTimeParts();
      const mins = hour * 60 + minute;
      const openMins = parseTimeToMinutes(STORE_CONFIG.openTime, 11 * 60);
      const closeMins = parseTimeToMinutes(STORE_CONFIG.closeTime, 21 * 60);

      const isOpen = closeMins > openMins
        ? (mins >= openMins && mins < closeMins)
        : (mins >= openMins || mins < closeMins);

      statusEl.textContent = isOpen ? 'مفتوح الآن' : 'مغلق الآن';
      statusEl.className = isOpen ? 'font-extrabold text-emerald-300' : 'font-extrabold text-rose-300';
      dotEl.className = isOpen
        ? 'w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse shrink-0'
        : 'w-2.5 h-2.5 rounded-full bg-rose-400 shrink-0';
    }


    let _newArrivalProduct = null;
    function closeNewArrivalModal() {
      const modal = document.getElementById('newArrivalModal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
      try { sessionStorage.setItem('rosemary_new_arrival_closed', '1'); } catch (_) {}
    }

    function closeNewArrivalBanner() {
      const banner = document.getElementById('newArrivalTopBanner');
      if (banner) banner.classList.add('hidden');
      try { sessionStorage.setItem('rosemary_new_arrival_closed', '1'); } catch (_) {}
    }

    function maybeShowNewArrivalModal() {
      if (!STORE_CONFIG.featuredNewEnabled || !STORE_CONFIG.featuredNewProductId) return;
      if (new URLSearchParams(window.location.search).get('product')) return;
      try {
        if (sessionStorage.getItem('rosemary_new_arrival_closed') === '1') return;
      } catch (_) {}
      const prod = state.products.find((p) => String(p.id) === String(STORE_CONFIG.featuredNewProductId));
      if (!prod) return;
      _newArrivalProduct = prod;
      const banner = document.getElementById('newArrivalTopBanner');
      const bImg = document.getElementById('newArrivalBannerImg');
      const bName = document.getElementById('newArrivalBannerName');
      const bPrice = document.getElementById('newArrivalBannerPrice');
      if (banner && bName && bPrice) {
        if (bImg) {
          bImg.src = prod.image || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
          bImg.alt = autoCorrectArabic(prod.name || 'منتج جديد');
        }
        bName.textContent = autoCorrectArabic(prod.name || '');
        bPrice.innerHTML = formatPriceHtml(prod.price);
        banner.classList.remove('hidden');
        if (window.lucide) lucide.createIcons();
      }
    }

    document.getElementById('newArrivalBannerCloseBtn')?.addEventListener('click', closeNewArrivalBanner);
    document.getElementById('newArrivalBannerTryBtn')?.addEventListener('click', () => {
      if (_newArrivalProduct) openProductPreview(_newArrivalProduct, true);
    });

    document.getElementById('newArrivalBackdrop')?.addEventListener('click', closeNewArrivalModal);
    document.getElementById('newArrivalCloseIconBtn')?.addEventListener('click', closeNewArrivalModal);
    document.getElementById('newArrivalDismissBtn')?.addEventListener('click', closeNewArrivalModal);
    document.getElementById('newArrivalGoBtn')?.addEventListener('click', () => {
      const target = _newArrivalProduct;
      closeNewArrivalModal();
      if (target) openProductPreview(target, true);
    });

    // Init
    let _openedFromUrlId = null;
    function tryOpenProductFromUrl() {
      const prodId = new URLSearchParams(window.location.search).get('product');
      if (!prodId) return false;
      if (_openedFromUrlId === String(prodId)) return true;
      const found = state.products.find((p) => String(p.id) === String(prodId));
      if (found) {
        _openedFromUrlId = String(prodId);
        openProductPreview(found);
        return true;
      }
      return false;
    }

    if (typeof syncSocialLinks === 'function') syncSocialLinks();
    document.getElementById('closeAnnouncementBtn')?.addEventListener('click', () => {
      document.getElementById('announcementBar')?.classList.add('hidden');
    });
    renderAnnouncementBar();
    updateStoreHoursBadge();
    setInterval(updateStoreHoursBadge, 60000);
    setTimeout(trackHiddenVisitorCounts, 2000);
    window._publicDataReady = loadPublicDataJson().then(() => {
      if (!tryOpenProductFromUrl()) {
        const prodId = new URLSearchParams(window.location.search).get('product');
        if (prodId) showToast('عذراً، لم يتم العثور على هذا المنتج.');
      }
      maybeShowNewArrivalModal();
      startBuilderPresetHintRotation();
    });
    renderCatalog();
    if (new URLSearchParams(window.location.search).get('product') && !tryOpenProductFromUrl()) {
      showToast('جاري فتح المنتج...');
    }
    renderBuilderFlowers();
    renderBuilderSummary();
    renderCart();
    if (window.lucide) lucide.createIcons();


    // Rotating Builder Preset Hints (every 5 seconds)
    let _presetHintIdx = 0;
    let _presetHintTimer = null;

    function formatPresetHintHtml(preset) {
      if (!preset || !Array.isArray(preset.rules) || !preset.rules.length) return '';
      const parts = preset.rules.map((r) => `<strong class="text-rose-400 font-extrabold">${Number(r.qty ?? r.count) || 1} ${escapeHtml(autoCorrectArabic(r.flowerName || r.name || ''))}</strong>`);
      const rulesStr = parts.join(' و');
      const wrapStr = preset.wrapColor ? ` و<strong class="text-rose-400 font-extrabold">غلاف ${escapeHtml(autoCorrectArabic(preset.wrapColor))}</strong>` : '';
      const titlePrefix = preset.title ? `<span class="text-amber-300 font-extrabold">[${escapeHtml(autoCorrectArabic(preset.title))}]</span> ` : '';
      return `💡 للمعاينة: ${titlePrefix}جرّب اختيار ${rulesStr}${wrapStr} لتشاهد معاينة حقيقية للباقة.`;
    }

    function matchFlowerForPresetRule(rule, tab) {
      const want = normalizeArText(rule?.flowerName || rule?.name || '');
      if (!want) return null;
      const list = (state.flowers && state.flowers[tab]) ? state.flowers[tab] : [];
      const exact = list.find((f) => normalizeArText(f.name) === want);
      if (exact) return exact;
      return list.find((f) => normalizeArText(f.name).includes(want) || want.includes(normalizeArText(f.name))) || null;
    }

    function isPresetFullyAvailable(preset, tab) {
      if (!preset || !Array.isArray(preset.rules) || !preset.rules.length) return false;
      const targetTab = inferPresetTab(preset) || tab || state.builderTab || 'natural';
      return preset.rules.every((r) => {
        const matched = matchFlowerForPresetRule(r, targetTab);
        if (!matched) return false;
        if (hasLimitedStock(matched) && Number(matched.stock) <= 0) return false;
        return true;
      });
    }

    function getPresetsForTab(tab) {
      const all = (Array.isArray(state.bouquetPresets) ? state.bouquetPresets : []).filter((p) => p && Array.isArray(p.rules) && p.rules.length);
      if (!all.length) return [];
      let candidates = all;
      if (tab) {
        const byTab = all.filter((p) => inferPresetTab(p) === tab);
        if (byTab.length) {
          candidates = byTab;
        } else {
          const tabFlowers = (state.flowers && state.flowers[tab]) ? state.flowers[tab] : [];
          const tabNames = tabFlowers.map((f) => normalizeArText(f.name));
          candidates = all.filter((p) => {
            const pTab = inferPresetTab(p);
            if (pTab && pTab !== tab) return false;
            const firstWant = normalizeArText(p.rules[0]?.flowerName || p.rules[0]?.name || '');
            if (!firstWant) return false;
            return tabNames.some((n) => n === firstWant || n.includes(firstWant) || firstWant.includes(n));
          });
        }
      }
      return candidates.filter((p) => isPresetFullyAvailable(p, tab));
    }

    let _presetFadeTimer = null;
    function updateBuilderPresetHint(animate = false) {
      const el = document.getElementById('builderPresetHintText');
      if (!el) return;
      const bannerEl = el.parentElement;
      if (_presetFadeTimer) { clearTimeout(_presetFadeTimer); _presetFadeTimer = null; }
      const presets = getPresetsForTab(state.builderTab);
      if (!presets.length) {
        if (bannerEl) bannerEl.classList.add('hidden');
        return;
      }
      if (bannerEl) bannerEl.classList.remove('hidden');
      if (_presetHintIdx >= presets.length) _presetHintIdx = 0;
      const html = formatPresetHintHtml(presets[_presetHintIdx]);
      if (!html) { el.style.opacity = '1'; return; }
      if (animate) {
        el.style.opacity = '0';
        _presetFadeTimer = setTimeout(() => {
          el.innerHTML = html;
          el.style.opacity = '1';
        }, 180);
      } else {
        el.innerHTML = html;
        el.style.opacity = '1';
      }
    }

    function startBuilderPresetHintRotation() {
      if (_presetHintTimer) clearInterval(_presetHintTimer);
      updateBuilderPresetHint(false);
      _presetHintTimer = setInterval(() => {
        const presets = getPresetsForTab(state.builderTab);
        if (presets.length <= 1) return;
        _presetHintIdx = (_presetHintIdx + 1) % presets.length;
        updateBuilderPresetHint(true);
      }, 10000);
    }

    // Smooth Scroll for Internal Anchor Links (#hero, #catalog, #builder, #info, etc.)
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener('click', (e) => {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        if (href === '#hero') {
          e.preventDefault();
          window.scrollTo({ top: 0, behavior: 'smooth' });
          history.replaceState(null, '', '#hero');
          return;
        }
        const target = document.querySelector(href);
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          history.replaceState(null, '', href);
        }
      });
    });

    // Policies Modal
    const policiesModal = document.getElementById('policiesModal');
    function openPoliciesModal() {
      if (!policiesModal) return;
      policiesModal.classList.remove('hidden');
      policiesModal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function closePoliciesModal() {
      if (!policiesModal) return;
      policiesModal.classList.add('hidden');
      policiesModal.classList.remove('flex');
    }
    document.getElementById('openPoliciesBtn')?.addEventListener('click', openPoliciesModal);
    document.getElementById('policiesCloseBtn')?.addEventListener('click', closePoliciesModal);
    document.getElementById('policiesBackdrop')?.addEventListener('click', closePoliciesModal);
    document.getElementById('policiesConfirmBtn')?.addEventListener('click', closePoliciesModal);


    document.getElementById('heroShowcaseBtn')?.addEventListener('click', () => {
      const sc = document.getElementById('showcaseSection');
      if (sc) {
        sc.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        document.getElementById('categoryFilters')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });

    // PWA Install Button & Service Worker (added safely)
    (function initPwaInstall() {
      // Service Worker is managed cleanly by OneSignal init in index.html

      let deferredPrompt = null;
      const installBtn = document.getElementById('installAppBtn');
      const iosModal = document.getElementById('iosInstallModal');
      const iosCloseBtn = document.getElementById('iosInstallCloseBtn');
      const iosBackdrop = document.getElementById('iosInstallBackdrop');
      const iosConfirmBtn = document.getElementById('iosInstallConfirmBtn');

      const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
      const isIOS = /iphone|ipad|ipod/i.test(window.navigator.userAgent || '');

      if (isStandalone && installBtn) {
        installBtn.classList.add('hidden');
        return;
      }

      window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        if (installBtn) installBtn.classList.remove('hidden');
      });

      window.addEventListener('appinstalled', () => {
        deferredPrompt = null;
        if (installBtn) installBtn.classList.add('hidden');
      });

      function openIosModal() {
        if (!iosModal) return;
        iosModal.classList.remove('hidden');
        iosModal.classList.add('flex');
        if (window.lucide) lucide.createIcons();
      }
      function closeIosModal() {
        if (!iosModal) return;
        iosModal.classList.add('hidden');
        iosModal.classList.remove('flex');
      }

      iosCloseBtn?.addEventListener('click', closeIosModal);
      iosBackdrop?.addEventListener('click', closeIosModal);
      iosConfirmBtn?.addEventListener('click', closeIosModal);

      installBtn?.addEventListener('click', async () => {
        if (deferredPrompt) {
          deferredPrompt.prompt();
          try { await deferredPrompt.userChoice; } catch (_) {}
          deferredPrompt = null;
          return;
        }
        if (isIOS) {
          openIosModal();
          return;
        }
        alert('لتثبيت تطبيق المتجر على جهازك: افتح قائمة المتصفح (⋮) بالأعلى واضغط "تثبيت التطبيق" أو "الإضافة إلى الشاشة الرئيسية".');
      });
    })();

    // Site Guide & Lazy-Loaded Tutorial Videos (Auto-linked to videos/ folder!)
    const SITE_GUIDE_VIDEOS = [
      {
        title: 'طريقة تصفّح المتجر وإرسال الطلب عبر واتساب',
        description: 'خطوات اختيار الباقة وإضافتها للطلب وتأكيده برسالة جاهزة.',
        url: 'videos/1-order.mp4'
      },
      {
        title: 'طريقة استخدام قسم «صمّم باقتك على ذوقك»',
        description: 'كيف تختار نوع الورد واللون والعدد والغلاف وتحسب السعر تلقائياً.',
        url: 'videos/2-builder.mp4'
      },
      {
        title: 'طريقة تثبيت المتجر كتطبيق على هاتفك',
        description: 'إضافة أيقونة أزهار رووز ميري إلى الشاشة الرئيسية للأندرويد والآيفون.',
        url: 'videos/3-app.mp4'
      }
    ];

    (function initSiteGuideModal() {
      const openBtn = document.getElementById('openGuideBtn');
      const modal = document.getElementById('siteGuideModal');
      const closeBtn = document.getElementById('siteGuideCloseBtn');
      const backdrop = document.getElementById('siteGuideBackdrop');
      const confirmBtn = document.getElementById('siteGuideConfirmBtn');
      const listEl = document.getElementById('siteGuideVideosList');
      const playerWrap = document.getElementById('siteGuidePlayerWrap');
      const playerSlot = document.getElementById('siteGuidePlayerSlot');
      const playerTitle = document.getElementById('siteGuidePlayerTitle');
      const stopBtn = document.getElementById('siteGuideStopVideoBtn');

      if (!openBtn || !modal || !listEl) return;

      const availabilityCache = {};

      async function checkVideoExists(url) {
        if (!url) return false;
        if (url in availabilityCache) return availabilityCache[url];
        try {
          const res = await fetch(url, { method: 'HEAD', cache: 'no-store' });
          availabilityCache[url] = res.ok;
          return res.ok;
        } catch (_) {
          availabilityCache[url] = false;
          return false;
        }
      }

      function stopVideo() {
        if (playerSlot) playerSlot.innerHTML = '';
        if (playerWrap) playerWrap.classList.add('hidden');
      }

      function playVideo(item) {
        if (!item.url || !playerSlot || !playerWrap) return;
        if (playerTitle) playerTitle.textContent = item.title || '';
        playerWrap.classList.remove('hidden');
        playerSlot.innerHTML = `<video src="${item.url}" class="w-full h-full bg-black" controls autoplay playsinline preload="none"></video>`;
        playerWrap.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }

      async function renderGuideVideos() {
        listEl.innerHTML = SITE_GUIDE_VIDEOS.map((item, idx) => `
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl bg-zinc-900/75 border border-zinc-800 p-3.5">
            <div class="space-y-0.5 min-w-0">
              <p class="text-xs sm:text-sm font-bold text-white">${item.title}</p>
              <p class="text-[11px] sm:text-xs text-zinc-400 leading-relaxed">${item.description}</p>
            </div>
            <span id="guide-status-${idx}" class="shrink-0 inline-flex items-center justify-center px-3 py-1.5 rounded-xl bg-zinc-800/80 border border-zinc-700 text-zinc-400 text-[11px] font-bold">جارٍ التحقق...</span>
          </div>
        `).join('');

        await Promise.all(SITE_GUIDE_VIDEOS.map(async (item, idx) => {
          const statusEl = document.getElementById(`guide-status-${idx}`);
          if (!statusEl) return;
          const exists = await checkVideoExists(item.url);
          if (exists) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'shrink-0 inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/40 text-sky-300 text-xs font-extrabold cursor-pointer';
            btn.textContent = '▶ تشغيل الفيديو';
            btn.addEventListener('click', () => playVideo(item));
            statusEl.replaceWith(btn);
          } else {
            statusEl.textContent = 'قريباً';
          }
        }));
      }

      function openModal() {
        modal.classList.remove('hidden');
        modal.classList.add('flex');
        if (window.lucide) lucide.createIcons();
        renderGuideVideos();
      }

      function closeModal() {
        stopVideo();
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }

      openBtn.addEventListener('click', openModal);
      closeBtn?.addEventListener('click', closeModal);
      backdrop?.addEventListener('click', closeModal);
      confirmBtn?.addEventListener('click', closeModal);
      stopBtn?.addEventListener('click', stopVideo);
    })();


    // === 99 Warda-Inspired UX Upgrades (#1, #4, #5, #6) ===
    const READY_GIFT_PHRASES = {
      love: [
        'كل عام وأنت أجمل ما في حياتي',
        'لك في القلب مكان لا يملؤه أحد سواك',
        'وردة لقلبك الجميل… أحبك دائماً'
      ],
      mom: [
        'إلى أغلى إنسانة في حياتي… حفظكِ الله يا أمي',
        'الجنة تحت أقدامك… كل عام وأنتِ بألف خير',
        'شكراً لعطائك وحنانك الذي لا ينتهي'
      ],
      birthday: [
        'عيد ميلاد سعيد وعمر مديد مليء بالفرح',
        'كل عام وأيامك ورد وسعادة لا تنتهي',
        'أمنياتي لك بسنة جديدة أجمل مما تتمنى'
      ],
      grad: [
        'ألف مبروك التخرّج ومنها للأعلى دائماً',
        'فخورون بنجاحك… تستحق كل الخير',
        'بداية جديدة مليئة بالنجاح والتألق'
      ],
      baby: [
        'ألف مبروك المولود الجديد… يتربى بعزكم',
        'جعله الله من مواليد السعادة والصحة',
        'نوّرت الدنيا بقدوم أغلى هدية'
      ],
      thanks: [
        'شكراً من القلب على كل شيء جميل',
        'تقديراً ومحبة… دمتَ بخير دائماً',
        'هدية بسيطة تعبّر عن امتنان كبير'
      ]
    };

    (function initStoreEnhancementsV26() {
      // #6 Occasion filter pills
      const occWrap = document.getElementById('occasionFilters');
      if (occWrap) {
        occWrap.addEventListener('click', (e) => {
          const btn = e.target.closest('[data-occasion]');
          if (!btn) return;
          state.activeOccasion = btn.getAttribute('data-occasion') || 'all';
          occWrap.querySelectorAll('[data-occasion]').forEach((b) => {
            const active = b === btn;
            b.className = active
              ? 'occ-btn whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/45 cursor-pointer'
              : 'occ-btn whitespace-nowrap shrink-0 px-2.5 py-1 rounded-full text-[11px] font-bold bg-zinc-900/90 text-zinc-300 border border-zinc-800 hover:border-amber-500/40 cursor-pointer';
          });
          catalogVisibleLimit = 12;
          renderCatalog();
        });
      }

      // #5 Same-day delivery countdown pill
      const pill = document.getElementById('sameDayCountdownPill');
      const pillText = document.getElementById('sameDayCountdownText');
      function updateSameDayCountdown() {
        if (!pill || !pillText) return;
        const closeStr = String((STORE_CONFIG && STORE_CONFIG.closeTime) || '21:00');
        const parts = closeStr.split(':');
        const ch = Number(parts[0]);
        const cm = Number(parts[1] || 0);
        if (Number.isNaN(ch)) { pill.classList.add('hidden'); return; }
        const now = new Date();
        const close = new Date(now);
        close.setHours(ch, cm, 0, 0);
        const diffMs = close - now;
        pill.classList.remove('hidden');
        if (diffMs <= 0) {
          pillText.textContent = '🌙 انتهى توصيل اليوم — احجز لغدٍ';
        } else {
          const totalMin = Math.floor(diffMs / 60000);
          const hrs = Math.floor(totalMin / 60);
          const mins = totalMin % 60;
          pillText.textContent = hrs > 0
            ? `⏱️ باقي ${hrs} س و${mins} د على توصيل اليوم`
            : `⏱️ باقي ${mins} د على توصيل اليوم`;
        }
      }
      updateSameDayCountdown();
      setInterval(updateSameDayCountdown, 60000);

      // #4 Quick delivery time slot chips
      const slotsWrap = document.getElementById('deliveryQuickSlots');
      const timeInp = document.getElementById('customerDeliveryTime');
      if (slotsWrap && timeInp) {
        let selDay = 'اليوم';
        let selSlot = '';
        const applySlot = () => {
          if (selSlot) {
            timeInp.value = `${selDay} — ${selSlot}`;
            timeInp.dispatchEvent(new Event('input', { bubbles: true }));
          }
        };
        slotsWrap.addEventListener('click', (e) => {
          const dayBtn = e.target.closest('[data-day]');
          const slotBtn = e.target.closest('[data-slot]');
          if (dayBtn) {
            selDay = dayBtn.getAttribute('data-day') || 'اليوم';
            slotsWrap.querySelectorAll('[data-day]').forEach((b) => {
              const active = b === dayBtn;
              b.className = active
                ? 'del-day-btn px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/45 text-amber-300 text-[11px] font-bold cursor-pointer'
                : 'del-day-btn px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-zinc-300 text-[11px] font-bold cursor-pointer';
            });
            applySlot();
          } else if (slotBtn) {
            selSlot = slotBtn.getAttribute('data-slot') || '';
            slotsWrap.querySelectorAll('[data-slot]').forEach((b) => {
              const active = b === slotBtn;
              b.className = active
                ? 'del-slot-btn px-2.5 py-1 rounded-lg bg-emerald-500/20 border border-emerald-400 text-emerald-300 text-[11px] font-bold cursor-pointer'
                : 'del-slot-btn px-2.5 py-1 rounded-lg bg-zinc-900 border border-zinc-700 hover:border-amber-500/40 text-zinc-200 text-[11px] font-bold cursor-pointer';
            });
            applySlot();
          }
        });
      }

      // #1 Ready gift phrases in checkout
      const helper = document.getElementById('giftPhraseHelper');
      const list = document.getElementById('giftPhraseList');
      const noteInp = document.getElementById('customerGiftNote');
      if (helper && list && noteInp) {
        const renderPhrases = (occKey) => {
          const arr = READY_GIFT_PHRASES[occKey] || READY_GIFT_PHRASES.love;
          list.innerHTML = arr.map((txt) => `
            <button type="button" class="px-2.5 py-1 rounded-lg bg-zinc-900 hover:bg-amber-500/15 border border-zinc-700 hover:border-amber-500/40 text-[10px] text-zinc-200 font-semibold text-right leading-snug cursor-pointer">${txt}</button>
          `).join('');
          list.querySelectorAll('button').forEach((b) => {
            b.addEventListener('click', () => {
              noteInp.value = b.textContent.trim();
              noteInp.dispatchEvent(new Event('input', { bubbles: true }));
            });
          });
        };
        helper.addEventListener('click', (e) => {
          const gbtn = e.target.closest('[data-gocc]');
          if (!gbtn) return;
          helper.querySelectorAll('[data-gocc]').forEach((b) => {
            const active = b === gbtn;
            b.className = active
              ? 'gocc-btn whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/20 border border-amber-500/45 text-amber-300 cursor-pointer'
              : 'gocc-btn whitespace-nowrap shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-950 border border-zinc-800 text-zinc-300 cursor-pointer';
          });
          renderPhrases(gbtn.getAttribute('data-gocc'));
        });
        renderPhrases('love');
      }
    })();


// === v29 Wide Promo Banner + 4 Quick Action Cards + Hotline & Expats Modals ===
function renderWidePromoBanner() {
  const banner = document.getElementById('widePromoBanner');
  const linkEl = document.getElementById('widePromoBannerLink');
  const textEl = document.getElementById('widePromoBannerText');
  if (!banner || !linkEl || !textEl) return;
  const enabled = Boolean(STORE_CONFIG.promoBannerEnabled);
  const txt = String(STORE_CONFIG.promoBannerText || '').trim();
  if (!enabled || !txt) {
    banner.classList.add('hidden');
    return;
  }
  const styleKey = String(STORE_CONFIG.promoBannerStyle || 'gold');
  const styles = {
    gold: {
      wrap: 'border-b border-amber-500/35 bg-gradient-to-l from-amber-500/20 via-amber-500/10 to-amber-500/20',
      text: 'text-xs sm:text-sm font-black text-amber-200 leading-snug'
    },
    emerald: {
      wrap: 'border-b border-emerald-500/35 bg-gradient-to-l from-emerald-500/20 via-emerald-500/10 to-emerald-500/20',
      text: 'text-xs sm:text-sm font-black text-emerald-200 leading-snug'
    },
    rose: {
      wrap: 'border-b border-rose-500/35 bg-gradient-to-l from-rose-500/20 via-rose-500/10 to-rose-500/20',
      text: 'text-xs sm:text-sm font-black text-rose-200 leading-snug'
    }
  };
  const chosen = styles[styleKey] || styles.gold;
  banner.className = chosen.wrap;
  const url = String(STORE_CONFIG.promoBannerLink || '').trim();
  if (url && /^(https?:\/\/|#)/i.test(url)) {
    linkEl.href = url;
    linkEl.textContent = txt;
    linkEl.className = chosen.text + ' hover:underline';
    linkEl.classList.remove('hidden');
    textEl.classList.add('hidden');
  } else {
    textEl.textContent = txt;
    textEl.className = chosen.text;
    textEl.classList.remove('hidden');
    linkEl.classList.add('hidden');
  }
  banner.classList.remove('hidden');
}

function openWaHotlineModal() {
  const modal = document.getElementById('waHotlineModal');
  const list = document.getElementById('waHotlineList');
  if (!modal || !list) return;
  const n1 = String(STORE_CONFIG.whatsappNumber || '963954903143').replace(/[^\d]/g, '') || '963954903143';
  const n2 = String(STORE_CONFIG.whatsappNumber2 || '').replace(/[^\d]/g, '');
  const l2 = String(STORE_CONFIG.whatsapp2Label || 'المنسق الثاني').trim() || 'المنسق الثاني';
  const rows = [
    { label: 'الإدارة / الطلبات الرئيسية', num: n1 }
  ];
  if (n2 && n2 !== n1) rows.push({ label: l2, num: n2 });
  list.innerHTML = rows.map((r) => `
    <a href="https://wa.me/${r.num}" target="_blank" rel="noopener noreferrer" class="flex items-center justify-between gap-3 p-3.5 rounded-2xl bg-zinc-900 hover:bg-emerald-500/15 border border-zinc-800 hover:border-emerald-500/40 transition-colors">
      <div class="min-w-0">
        <p class="text-sm font-extrabold text-white truncate">${escapeHtml(r.label)}</p>
        <p dir="ltr" class="text-xs text-emerald-300 font-bold text-right mt-0.5">+${r.num}</p>
      </div>
      <span class="px-3 py-1.5 rounded-xl bg-emerald-500 text-zinc-950 text-xs font-black shrink-0">واتساب</span>
    </a>
  `).join('');
  modal.classList.remove('hidden');
}

function closeWaHotlineModal() {
  document.getElementById('waHotlineModal')?.classList.add('hidden');
}

function openExpatsModal() {
  document.getElementById('expatsModal')?.classList.remove('hidden');
}

function closeExpatsModal() {
  document.getElementById('expatsModal')?.classList.add('hidden');
}

function jumpToDeliverySection() {
  const btn = document.getElementById('deliveryCompanyCardBtn');
  if (btn) {
    btn.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => btn.click(), 380);
  } else if (document.getElementById('deliveryInquiryModal')) {
    document.getElementById('deliveryInquiryModal').classList.remove('hidden');
  }
}

document.getElementById('qaWaHotlineBtn')?.addEventListener('click', openWaHotlineModal);
document.getElementById('waHotlineCloseBtn')?.addEventListener('click', closeWaHotlineModal);
document.getElementById('waHotlineBackdrop')?.addEventListener('click', closeWaHotlineModal);

document.getElementById('qaDeliveryBtn')?.addEventListener('click', jumpToDeliverySection);

document.getElementById('qaExpatsBtn')?.addEventListener('click', openExpatsModal);
document.getElementById('expatsCloseBtn')?.addEventListener('click', closeExpatsModal);
document.getElementById('expatsBackdrop')?.addEventListener('click', closeExpatsModal);

document.getElementById('qaBuilderBtn')?.addEventListener('click', () => {
  document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('expatsGoDeliveryBtn')?.addEventListener('click', () => {
  closeExpatsModal();
  jumpToDeliverySection();
});

document.getElementById('expatsGoBuilderBtn')?.addEventListener('click', () => {
  closeExpatsModal();
  document.getElementById('builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
});

document.getElementById('expatsWaBtn')?.addEventListener('click', () => {
  closeExpatsModal();
  openWaHotlineModal();
});

document.getElementById('expatsCategoryButtons')?.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-expat-cat]');
  if (!btn) return;
  const cat = btn.getAttribute('data-expat-cat');
  closeExpatsModal();
  if (typeof setActiveCatalogCategory === 'function') {
    setActiveCatalogCategory(cat, true);
  } else {
    document.getElementById('catalog')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
});

// Initial promo banner render
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', renderWidePromoBanner);
} else {
  renderWidePromoBanner();
}
