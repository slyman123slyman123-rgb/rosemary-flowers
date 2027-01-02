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
      visitorScriptUrl: '',
      merchantPin: '',
      merchantPinHash: '57f19b1647d623597c09ad21536b292c3348b28610b9fd4cc79b1d8c61f62a4b'
    };
    let githubToken = '';
    let localUpdatedAt = 0;
    let hasLoadedDataSafely = false;
    let lastGithubSyncAt = 0;

    function updateGithubSyncBadge(customText, tone) {
      const badge = document.getElementById('githubSyncStatusBadge');
      if (!badge) return;
      badge.className = 'text-[11px] font-bold px-2.5 py-1 rounded-full border';
      if (tone === 'ok') {
        badge.classList.add('bg-emerald-500/15', 'border-emerald-500/40', 'text-emerald-300');
        badge.textContent = customText || '🟢 متصل بـ GitHub (النشر التلقائي مفعّل)';
      } else if (tone === 'warn') {
        badge.classList.add('bg-amber-500/15', 'border-amber-500/40', 'text-amber-300');
        badge.textContent = customText || '🟠 حفظ محلي فقط (أدخل GitHub Token للنشر)';
      } else if (tone === 'err') {
        badge.classList.add('bg-rose-500/15', 'border-rose-500/40', 'text-rose-300');
        badge.textContent = customText || '🔴 فشل الاتصال بـ GitHub';
      } else if (githubToken) {
        badge.classList.add('bg-emerald-500/15', 'border-emerald-500/40', 'text-emerald-300');
        badge.textContent = lastGithubSyncAt ? '🟢 منشور على GitHub' : '🟢 متصل بـ GitHub (النشر التلقائي مفعّل)';
      } else {
        badge.classList.add('bg-amber-500/15', 'border-amber-500/40', 'text-amber-300');
        badge.textContent = '🟠 حفظ محلي فقط (أدخل GitHub Token للنشر)';
      }
    }

    function updateDataJsonSizeBadge() {
      const badge = document.getElementById('dataJsonSizeBadge');
      if (!badge) return;
      try {
        const bytes = new Blob([JSON.stringify(buildPublicPayload())]).size;
        const mb = bytes / (1024 * 1024);
        badge.textContent = mb >= 1
          ? `حجم data.json: ${mb.toFixed(2)} MB`
          : `حجم data.json: ${Math.round(bytes / 1024)} KB`;
        badge.className = 'text-[11px] font-bold px-2 py-0.5 rounded-lg border ' + (
          mb >= 4.5
            ? 'bg-rose-500/15 border-rose-500/40 text-rose-300'
            : (mb >= 3.0 ? 'bg-amber-500/15 border-amber-500/40 text-amber-300' : 'bg-zinc-950 border-zinc-800 text-zinc-400')
        );
      } catch (_) {}
    }

    const CATEGORY_LABELS = {
      natural: 'ورد طبيعي',
      artificial: 'ورد صناعي',
      occasions: 'مناسبات',
      bridal: 'مسكات عروس',
      gifts: 'هدايا وشوكولاتة',
      birthdays: 'أعياد ميلاد',
      showcase: 'معرض أعمالنا'
    };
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
        if (parsedCfg.merchantPinHash) STORE_CONFIG.merchantPinHash = parsedCfg.merchantPinHash;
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
      githubToken = localStorage.getItem('rosemary_github_token_v1') || '';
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
        visitorScriptUrl: STORE_CONFIG.visitorScriptUrl || '',
        announcementTexts: Array.isArray(STORE_CONFIG.announcementTexts) ? STORE_CONFIG.announcementTexts : [],
        announcementSeconds: Number(STORE_CONFIG.announcementSeconds) || 4,
        openTime: STORE_CONFIG.openTime || '11:00',
        closeTime: STORE_CONFIG.closeTime || '21:00',
        featuredNewEnabled: Boolean(STORE_CONFIG.featuredNewEnabled),
        featuredNewProductId: String(STORE_CONFIG.featuredNewProductId || ''),
        merchantPinHash: STORE_CONFIG.merchantPinHash || '',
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
    async function syncDataToGitHub(silent = false, allowEmpty = false) {
      updateDataJsonSizeBadge();
      if (!githubToken) {
        updateGithubSyncBadge();
        showToast('تم الحفظ على جهازك فقط — أدخل GitHub Token لنشر التعديل للزبائن.');
        return false;
      }
      if (!allowEmpty && state.products.length === 0 && !hasLoadedDataSafely) {
        updateGithubSyncBadge('⚠️ تم إيقاف النشر لحماية البيانات', 'warn');
        showToast('⚠️ تم منع النشر التلقائي لحماية بيانات المتجر من المسح (تعذر التأكد من تحميل المنتجات).');
        return false;
      }
      const apiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/data.json`;
      const headers = {
        'Authorization': `Bearer ${githubToken}`,
        'Accept': 'application/vnd.github+json',
        'Content-Type': 'application/json'
      };
      try {
        let sha = undefined;
        let remoteSize = 0;
        const getRes = await fetch(apiUrl + '?t=' + Date.now(), { headers, cache: 'no-store' });
        if (getRes.ok) {
          const getData = await getRes.json();
          sha = getData.sha;
          remoteSize = Number(getData.size || 0);
        } else if (getRes.status === 403) {
          const treeRes = await fetch(`https://api.github.com/repos/${GITHUB_REPO}/git/trees/HEAD?t=${Date.now()}`, { headers, cache: 'no-store' });
          if (treeRes.ok) {
            const treeData = await treeRes.json();
            const entry = (treeData.tree || []).find((t) => t.path === 'data.json');
            if (entry) {
              sha = entry.sha;
              remoteSize = Number(entry.size || 0);
            }
          }
          if (!sha) throw new Error('HTTP 403');
        } else if (getRes.status !== 404) {
          throw new Error('HTTP ' + getRes.status);
        }
        if (!allowEmpty && state.products.length === 0 && remoteSize > 2000) {
          updateGithubSyncBadge('⚠️ تم إيقاف النشر لحماية الكتالوج', 'warn');
          showToast('⚠️ تم منع استبدال data.json بقائمة منتجات فارغة لحماية متجرك!');
          return false;
        }
        // Upload any newly added Base64 images to images/<id>.<ext> FIRST so data.json never points to a missing image
        const mimeToExt = { 'image/webp': 'webp', 'image/jpeg': 'jpg', 'image/jpg': 'jpg', 'image/png': 'png', 'image/gif': 'gif' };
        const uploadImageIfBase64 = async (item, prefix, idx) => {
          if (!item || typeof item.image !== 'string' || !item.image.startsWith('data:image/')) return false;
          const m = item.image.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);
          if (!m) return false;
          const mime = m[1].toLowerCase();
          const b64 = m[2].replace(/\s+/g, '');
          const ext = mimeToExt[mime] || 'webp';
          const cleanId = String(item.id || `${prefix}-${idx}`).replace(/[^a-zA-Z0-9_-]/g, '').toLowerCase() || `${prefix}-${Date.now()}`;
          const relPath = `images/${cleanId}.${ext}`;
          const imgApiUrl = `https://api.github.com/repos/${GITHUB_REPO}/contents/${relPath}`;
          let imgSha = undefined;
          const checkRes = await fetch(imgApiUrl + '?t=' + Date.now(), { headers, cache: 'no-store' });
          if (checkRes.ok) {
            const checkJson = await checkRes.json();
            imgSha = checkJson.sha;
          }
          const imgBody = { message: `رفع صورة ${cleanId}.${ext}`, content: b64 };
          if (imgSha) imgBody.sha = imgSha;
          const upRes = await fetch(imgApiUrl, { method: 'PUT', headers, body: JSON.stringify(imgBody) });
          if (!upRes.ok) throw new Error(`IMAGE_PUT ${relPath} HTTP ${upRes.status}`);
          item.image = relPath;
          // Save immediately so a later network drop never re-uploads this image
          try {
            if (prefix === 'prod') saveProducts();
            else if (prefix.startsWith('flw-')) saveFlowers();
            else savePromoCodes();
          } catch (_) {}
          return true;
        };
        let uploadedImgCount = 0;
        let failedImages = [];
        for (let i = 0; i < (state.products || []).length; i++) {
          try {
            if (await uploadImageIfBase64(state.products[i], 'prod', i + 1)) uploadedImgCount++;
            if (Array.isArray(state.products[i].sizes)) {
              for (let sIdx = 0; sIdx < state.products[i].sizes.length; sIdx++) {
                const sz = state.products[i].sizes[sIdx];
                if (sz && typeof sz.image === 'string' && sz.image.startsWith('data:image/')) {
                  if (await uploadImageIfBase64(sz, `prod-sz-${i+1}`, sIdx + 1)) uploadedImgCount++;
                }
              }
            }
          } catch (imgErr) {
            failedImages.push(`${state.products[i]?.id || `prod-${i+1}`} (${imgErr?.message || 'خطأ'})`);
            console.error('Image upload failed:', imgErr);
          }
        }
        for (const tabKey of ['natural', 'artificial', 'wedding']) {
          const arr = (state.flowers && state.flowers[tabKey]) || [];
          for (let i = 0; i < arr.length; i++) {
            try {
              if (await uploadImageIfBase64(arr[i], `flw-${tabKey}`, i + 1)) uploadedImgCount++;
            } catch (imgErr) {
              failedImages.push(`${arr[i]?.id || `flw-${tabKey}-${i+1}`} (${imgErr?.message || 'خطأ'})`);
              console.error('Image upload failed:', imgErr);
            }
          }
        }
        for (let i = 0; i < (state.bouquetPresets || []).length; i++) {
          try {
            if (await uploadImageIfBase64(state.bouquetPresets[i], 'preset', i + 1)) uploadedImgCount++;
          } catch (imgErr) {
            failedImages.push(`${state.bouquetPresets[i]?.id || `preset-${i+1}`} (${imgErr?.message || 'خطأ'})`);
            console.error('Image upload failed:', imgErr);
          }
        }
        if (uploadedImgCount > 0) {
          renderMerchantLists();
        }
        if (failedImages.length > 0) {
          throw new Error(`فشل رفع ${failedImages.length} صورة: ${failedImages.slice(0, 2).join('، ')} — أعد الضغط على نشر الآن`);
        }
        const body = {
          message: 'تحديث بيانات متجر أزهار رووز ميري',
          content: utf8ToBase64(JSON.stringify(buildPublicPayload()))
        };
        if (sha) body.sha = sha;
        const putRes = await fetch(apiUrl, { method: 'PUT', headers, body: JSON.stringify(body) });
        if (!putRes.ok) throw new Error('PUT ' + putRes.status);
        lastGithubSyncAt = Date.now();
        updateGithubSyncBadge('🟢 تم النشر على GitHub بنجاح', 'ok');
        if (!silent) showToast('تم الحفظ والنشر! سيظهر للزبائن خلال دقيقة.');
        return true;
      } catch (err) {
        console.error('GitHub sync error:', err);
        const rawMsg = (err && err.message) ? String(err.message) : 'خطأ غير معروف';
        let shortReason = rawMsg.slice(0, 50);
        if (rawMsg.includes('401')) shortReason = 'HTTP 401 — التوكن غير صالح أو منتهي';
        else if (rawMsg.includes('403')) shortReason = 'HTTP 403 — التوكن بلا صلاحية كتابة';
        else if (rawMsg.toLowerCase().includes('failed to fetch')) shortReason = 'تعذر الاتصال بالإنترنت';
        updateGithubSyncBadge(`🔴 فشل النشر: ${shortReason}`, 'err');
        showToast(`حُفظ في جهازك، لكن فشل النشر على GitHub (${shortReason}).`);
        return false;
      }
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
          renderMerchantLists();
          tryOpenProductFromUrl();
        }
        if (!STORE_CONFIG.merchantPinHash && STORE_CONFIG.merchantPin && STORE_CONFIG.merchantPin !== '1234') {
          STORE_CONFIG.merchantPinHash = await hashPin(STORE_CONFIG.merchantPin);
        }
        if (state.products.length > 0) hasLoadedDataSafely = true;
        const res = await fetch(getPublicDataUrl(), { cache: 'no-store' });
        if (res.status === 404) { hasLoadedDataSafely = true; return; }
        if (!res.ok) return;
        hasLoadedDataSafely = true;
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
        if (typeof data.merchantPinHash === 'string' && data.merchantPinHash) STORE_CONFIG.merchantPinHash = data.merchantPinHash;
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
        renderMerchantLists();
        syncSecondWaVisibility();
        if (typeof syncSocialLinks === 'function') syncSocialLinks();
        if (typeof renderAnnouncementBar === 'function') renderAnnouncementBar();
        if (typeof updateStoreHoursBadge === 'function') updateStoreHoursBadge();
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

    const pendingImageCache = {};

    async function readFileAsDataUrl(file, maxWidth = 560, quality = 0.62) {
      if (!file) throw new Error('لم يتم اختيار ملف');

      // 1. Try createImageBitmap (most reliable on Android Chrome)
      if (typeof createImageBitmap === 'function') {
        try {
          const bitmap = await createImageBitmap(file);
          const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
          const w = Math.max(1, Math.round(bitmap.width * scale));
          const h = Math.max(1, Math.round(bitmap.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(bitmap, 0, 0, w, h);
          if (typeof bitmap.close === 'function') bitmap.close();
          const webp = canvas.toDataURL('image/webp', Math.min(0.82, quality + 0.1));
          if (webp && webp.startsWith('data:image/webp')) return webp;
          return canvas.toDataURL('image/jpeg', quality);
        } catch (_) {}
      }

      // 2. Fallback: ObjectURL -> Image -> Canvas, then FileReader
      return new Promise((resolve, reject) => {
        const fallbackReader = () => {
          const reader = new FileReader();
          reader.onerror = () => reject(new Error('تعذر قراءة الصورة من الجهاز'));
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

    function bindImmediateImagePreview(inputId, previewId, statusId, maxWidth, quality) {
      const inp = document.getElementById(inputId);
      if (!inp) return;
      inp.addEventListener('change', async () => {
        const file = inp.files && inp.files[0];
        const imgEl = document.getElementById(previewId);
        const emptyEl = document.getElementById(previewId + 'Empty');
        const statusEl = statusId ? document.getElementById(statusId) : null;
        delete pendingImageCache[inputId];

        if (!file) {
          if (imgEl) imgEl.classList.add('hidden');
          if (emptyEl) emptyEl.classList.remove('hidden');
          if (statusEl) statusEl.classList.add('hidden');
          return;
        }
        if (statusEl) {
          statusEl.classList.remove('hidden', 'text-rose-400', 'text-emerald-400');
          statusEl.classList.add('text-amber-300');
          statusEl.textContent = 'جاري تجهيز ومعاينة الصورة...';
        }
        try {
          const dataUrl = await readFileAsDataUrl(file, maxWidth, quality);
          pendingImageCache[inputId] = { file, dataUrl };
          if (imgEl) {
            imgEl.src = dataUrl;
            imgEl.classList.remove('hidden');
          }
          if (emptyEl) emptyEl.classList.add('hidden');
          if (statusEl) {
            statusEl.classList.remove('text-amber-300', 'text-rose-400');
            statusEl.classList.add('text-emerald-400');
            statusEl.textContent = '✓ الصورة جاهزة للمعاينة والحفظ';
          }
        } catch (err) {
          if (statusEl) {
            statusEl.classList.remove('text-amber-300', 'text-emerald-400');
            statusEl.classList.add('text-rose-400');
            statusEl.textContent = 'تعذر قراءة الصورة؛ اخترها من المعرض/التنزيلات مباشرة.';
          }
          showToast('تعذر قراءة الصورة، اخترها من المعرض أو التنزيلات.');
        }
      });
    }

    function getAllFlowers() {
      return [...(state.flowers.natural || []), ...(state.flowers.artificial || []), ...(state.flowers.wedding || [])];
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

    function updateLikeButtonsInDom(prodId) {
      const idStr = String(prodId);
      const isLiked = likedProductsSet.has(idStr);
      const count = Number(likeCountsCache[idStr] || 0);
      document.querySelectorAll(`[data-action="like-prod"][data-id="${idStr}"]`).forEach((btn) => {
        btn.className = `inline-flex items-center gap-1 px-2 py-1 rounded-full border ${
          isLiked
            ? 'bg-rose-500/20 border-rose-500/45 text-rose-400'
            : 'bg-zinc-900 border-zinc-800 hover:border-rose-500/40 text-zinc-400 hover:text-rose-300'
        } text-[11px] font-bold transition-colors cursor-pointer shrink-0`;
        const iconSpan = btn.querySelector('[data-like-icon]');
        const countSpan = btn.querySelector('[data-like-count]');
        if (iconSpan) iconSpan.textContent = isLiked ? '❤️' : '🤍';
        if (countSpan) countSpan.textContent = count > 0 ? count.toLocaleString('en-US') : '';
      });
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
      selected.forEach((item) => {
        const key = normalizeArText(item.name);
        selMap.set(key, (selMap.get(key) || 0) + Number(item.qty || 0));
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

        // 1. Strict 100% flower-type match (no missing types, no extra types)
        if (selMap.size !== ruleMap.size) return;

        const pWrap = normalizeArText(preset.wrapColor || '');
        const wrapMatches = !pWrap || (selWrap && (selWrap.includes(pWrap) || pWrap.includes(selWrap)));
        if (!wrapMatches) return;

        let isExact = true;
        let diffSum = 0;

        for (const [k, reqQty] of ruleMap.entries()) {
          if (!selMap.has(k)) return;
          const gotQty = selMap.get(k);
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


    let merchantShowAllProducts = false;
    let merchantShowAllFlowers = false;

    let _promoSyncInFlight = false;
    function renderMerchantPromoList() {
      const promoList = document.getElementById('merchantPromoList');
      if (!promoList) return;
      if (!state.promoCodes.length) {
        promoList.innerHTML = '<p class="text-xs text-zinc-500">لا توجد أكواد خصم مفعلة حالياً.</p>';
        return;
      }
      if (!_promoSyncInFlight) {
        const oncePromos = state.promoCodes.filter((p) => p.duration === 'once' && !remoteUsedPromoKeys[getPromoCounterKey(p)]);
        if (oncePromos.length) {
          _promoSyncInFlight = true;
          Promise.all(oncePromos.map((p) => syncRemotePromoUsage(p))).then((results) => {
            _promoSyncInFlight = false;
            if (results.some(Boolean)) renderMerchantPromoList();
          }).catch(() => { _promoSyncInFlight = false; });
        }
      }
      const durLabels = { once: 'لمرة واحدة', week: 'لمدة أسبوع', month: 'لمدة شهر', unlimited: 'مفتوح' };
      promoList.innerHTML = state.promoCodes.map((p) => {
        const usedOnce = p.duration === 'once' && isPromoUsed(p);
        const expired = p.expiresAt && Date.now() > Number(p.expiresAt);
        const expText = p.expiresAt ? new Date(Number(p.expiresAt)).toLocaleDateString('ar-SY') : (durLabels[p.duration] || 'مفتوح');
        let statusHtml = '<span class="text-emerald-400 font-bold">مفعّل</span>';
        if (usedOnce) statusHtml = '<span class="text-sky-400 font-bold">تم استخدامه</span>';
        else if (expired) statusHtml = '<span class="text-rose-400 font-bold">انتهت صلاحيته</span>';
        return `
          <div class="flex items-center justify-between gap-2 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
            <div class="space-y-0.5">
              <p class="font-extrabold text-amber-300">${p.code} <span class="text-white">— حسم ${p.percent}%</span></p>
              <p class="text-[11px] text-zinc-400">${durLabels[p.duration] || ''} ${p.expiresAt ? `(ينتهي: ${expText})` : ''} • ${statusHtml}</p>
            </div>
            <button type="button" data-del-promo="${p.code}" class="px-2.5 py-1 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-bold cursor-pointer">حذف</button>
          </div>
        `;
      }).join('');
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
        const { dayKey, monthKey } = getVisitorPeriodKeys();
        if (_visitTrackingInFlight || sessionStorage.getItem('rosemary_visit_' + dayKey)) return;
        _visitTrackingInFlight = true;
        const ns = 'rosemary-flowers-daraa';
        Promise.all([
          fetch(`https://api.counterapi.dev/v1/${ns}/${dayKey}/up`, { cache: 'no-store' }),
          fetch(`https://api.counterapi.dev/v1/${ns}/${monthKey}/up`, { cache: 'no-store' })
        ]).then(([dRes, mRes]) => {
          if (dRes && dRes.ok && mRes && mRes.ok) {
            sessionStorage.setItem('rosemary_visit_' + dayKey, '1');
          }
        }).catch(() => {}).finally(() => {
          _visitTrackingInFlight = false;
        });
      } catch (_) {
        _visitTrackingInFlight = false;
      }
    }

    async function loadMerchantVisitorStats() {
      const dayEl = document.getElementById('merchantDailyVisits');
      const weekEl = document.getElementById('merchantWeeklyVisits');
      const monthEl = document.getElementById('merchantMonthlyVisits');
      const hintEl = document.getElementById('visitorStatsHint');
      if (!dayEl || !monthEl) return;
      const scriptUrl = String(STORE_CONFIG.visitorScriptUrl || '').trim();
      if (!scriptUrl) {
        dayEl.textContent = '—';
        if (weekEl) weekEl.textContent = '—';
        monthEl.textContent = '—';
        if (hintEl) hintEl.textContent = 'لم يتم ربط رابط عدّاد Google Sheets بعد — الصقه في إعدادات التواصل بالأسفل لتظهر الأرقام تلقائياً.';
        return;
      }
      dayEl.textContent = '...';
      if (weekEl) weekEl.textContent = '...';
      monthEl.textContent = '...';
      const sep = scriptUrl.includes('?') ? '&' : '?';
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 25000);
      try {
        const res = await fetch(`${scriptUrl}${sep}action=stats&t=${Date.now()}`, { cache: 'no-store', signal: ctrl.signal });
        if (!res.ok) throw new Error('HTTP ' + res.status);
        const j = await res.json();
        dayEl.textContent = Number(j.today ?? 0).toLocaleString('en-US');
        if (weekEl) weekEl.textContent = Number(j.week ?? 0).toLocaleString('en-US');
        monthEl.textContent = Number(j.month ?? 0).toLocaleString('en-US');
        if (hintEl) hintEl.textContent = 'آخر تحديث الآن • يتم الحساب من Google Sheets مباشرةً.';
      } catch (_) {
        dayEl.textContent = 'خطأ';
        if (weekEl) weekEl.textContent = 'خطأ';
        monthEl.textContent = 'خطأ';
        if (hintEl) hintEl.textContent = 'تعذر الاتصال برابط Google Apps Script — تأكد من نشره بصلاحية Anyone وصحة الرابط.';
      } finally {
        clearTimeout(timer);
      }
    }


    function updateMerchantQrPreview() {
      const urlInput = document.getElementById('merchantQrUrlInput');
      const qrImg = document.getElementById('merchantQrImg');
      if (!urlInput || !qrImg) return;
      if (!urlInput.value.trim()) {
        urlInput.value = new URL('./', window.location.href).href;
      }
      const targetUrl = urlInput.value.trim();
      qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=320x320&margin=12&data=${encodeURIComponent(targetUrl)}`;
    }

    const qrUrlInput = document.getElementById('merchantQrUrlInput');
    if (qrUrlInput) {
      qrUrlInput.addEventListener('input', updateMerchantQrPreview);
    }
    const copyQrUrlBtn = document.getElementById('copyMerchantQrUrlBtn');
    if (copyQrUrlBtn) {
      copyQrUrlBtn.addEventListener('click', () => {
        const val = document.getElementById('merchantQrUrlInput')?.value.trim();
        if (val) {
          copyTextFallback(val, 'تم نسخ رابط المتجر!');
        }
      });
    }
    const dlQrBtn = document.getElementById('downloadMerchantQrBtn');
    if (dlQrBtn) {
      dlQrBtn.addEventListener('click', async () => {
        const targetUrl = document.getElementById('merchantQrUrlInput')?.value.trim() || new URL('./', window.location.href).href;
        const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=500x500&margin=16&data=${encodeURIComponent(targetUrl)}`;
        try {
          const res = await fetch(qrApiUrl);
          const blob = await res.blob();
          const objUrl = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = objUrl;
          a.download = 'rosemary-flowers-qr.png';
          document.body.appendChild(a);
          a.click();
          a.remove();
          URL.revokeObjectURL(objUrl);
          showToast('تم تحميل صورة رمز QR بنجاح!');
        } catch (_) {
          window.open(qrApiUrl, '_blank', 'noopener,noreferrer');
        }
      });
    }

    const refreshStatsBtn = document.getElementById('refreshVisitorStatsBtn');
    if (refreshStatsBtn) {
      refreshStatsBtn.addEventListener('click', loadMerchantVisitorStats);
    }
    document.getElementById('merchantProdSearch')?.addEventListener('input', renderMerchantLists);
    document.getElementById('merchantProdCatFilter')?.addEventListener('change', renderMerchantLists);
    document.getElementById('merchantProdStockFilter')?.addEventListener('change', renderMerchantLists);
    document.getElementById('merchantFlowerSearch')?.addEventListener('input', renderMerchantLists);
    document.getElementById('merchantFlowerTypeFilter')?.addEventListener('change', renderMerchantLists);
    document.getElementById('merchantFlowerStockFilter')?.addEventListener('change', renderMerchantLists);
    document.getElementById('newProdCat')?.addEventListener('change', () => syncShowcaseFieldState('newProdCat', 'newProdPrice', 'newProdDesc'));
    document.getElementById('editProdCat')?.addEventListener('change', () => syncShowcaseFieldState('editProdCat', 'editProdPrice', 'editProdDesc'));
    document.getElementById('newPresetTab')?.addEventListener('change', (e) => {
      populateFilteredPresetFlowers('presetFlowerSelect', e.target.value);
    });
    document.getElementById('editPresetTab')?.addEventListener('change', (e) => {
      populateEditPresetFlowerSelect(e.target.value);
    });

    document.getElementById('testGithubTokenBtn')?.addEventListener('click', async () => {
      const inp = document.getElementById('merchantGithubToken');
      const resEl = document.getElementById('githubTokenTestResult');
      const token = (inp?.value || '').trim();
      if (!resEl) return;
      resEl.classList.remove('hidden', 'text-emerald-300', 'text-rose-400', 'text-amber-300');
      if (!token) {
        resEl.classList.add('text-amber-300');
        resEl.textContent = 'أدخل رمز GitHub Token أولاً ثم اضغط اختبار الاتصال.';
        return;
      }
      resEl.classList.add('text-zinc-300');
      resEl.textContent = 'جارٍ فحص الاتصال بصلاحيات المستودع...';
      try {
        const r = await fetch(`https://api.github.com/repos/${GITHUB_REPO}`, {
          headers: { 'Authorization': `Bearer ${token}`, 'Accept': 'application/vnd.github+json' },
          cache: 'no-store'
        });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        const repoData = await r.json();
        const canPush = Boolean(repoData.permissions && repoData.permissions.push);
        if (canPush) {
          resEl.classList.remove('text-zinc-300');
          resEl.classList.add('text-emerald-300');
          resEl.textContent = '✅ الاتصال ناجح والرمز يملك صلاحية النشر على المستودع.';
          updateGithubSyncBadge('🟢 متصل بـ GitHub (جاهز للنشر)', 'ok');
        } else {
          resEl.classList.remove('text-zinc-300');
          resEl.classList.add('text-amber-300');
          resEl.textContent = '⚠️ الاتصال تم لكن الرمز لا يملك صلاحية الكتابة/النشر (Contents: Read & Write).';
        }
      } catch (err) {
        resEl.classList.remove('text-zinc-300');
        resEl.classList.add('text-rose-400');
        resEl.textContent = '❌ فشل الاتصال: الرمز غير صالح أو منتهي الصلاحية أو لا يوجد إنترنت.';
      }
    });

    document.getElementById('importDataJsonBtn')?.addEventListener('click', () => {
      document.getElementById('importDataJsonInput')?.click();
    });
    document.getElementById('importDataJsonInput')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      e.target.value = '';
      if (!file) return;
      try {
        const text = await file.text();
        const data = JSON.parse(text);
        if (!data || !Array.isArray(data.products) || !data.flowers || !Array.isArray(data.flowers.natural)) {
          showToast('❌ ملف غير صالح: تأكد أنه ملف data.json الخاص بالمتجر.');
          return;
        }
        const prodsCount = data.products.length;
        const flCount = (data.flowers.natural?.length || 0) + (data.flowers.artificial?.length || 0) + (data.flowers.wedding?.length || 0);
        const presetsCount = Array.isArray(data.bouquetPresets) ? data.bouquetPresets.length : 0;
        const promosCount = Array.isArray(data.promoCodes) ? data.promoCodes.length : 0;
        const ok = confirm(`هل تريد استعادة هذه النسخة الاحتياطية؟\n• المنتجات: ${prodsCount}\n• أصناف الورد: ${flCount}\n• صور المعاينة: ${presetsCount}\n• أكواد الخصم: ${promosCount}`);
        if (!ok) return;

        state.products = data.products;
        state.flowers = {
          natural: data.flowers.natural || [],
          artificial: data.flowers.artificial || [],
          wedding: Array.isArray(data.flowers.wedding) ? data.flowers.wedding : []
        };
        if (Array.isArray(data.bouquetPresets)) state.bouquetPresets = data.bouquetPresets;
        if (Array.isArray(data.promoCodes)) state.promoCodes = data.promoCodes;
        if (typeof data.whatsappNumber === 'string') STORE_CONFIG.whatsappNumber = data.whatsappNumber;
        if (typeof data.whatsappNumber2 === 'string') STORE_CONFIG.whatsappNumber2 = data.whatsappNumber2;
      if (typeof data.whatsapp2Label === 'string') STORE_CONFIG.whatsapp2Label = data.whatsapp2Label;
      if (typeof data.promoBannerEnabled === 'boolean') STORE_CONFIG.promoBannerEnabled = data.promoBannerEnabled;
      if (typeof data.promoBannerText === 'string') STORE_CONFIG.promoBannerText = data.promoBannerText;
      if (typeof data.promoBannerStyle === 'string') STORE_CONFIG.promoBannerStyle = data.promoBannerStyle;
      if (typeof data.promoBannerLink === 'string') STORE_CONFIG.promoBannerLink = data.promoBannerLink;
        if (typeof data.deliveryWhatsapp === 'string' && data.deliveryWhatsapp.trim()) STORE_CONFIG.deliveryWhatsapp = data.deliveryWhatsapp.trim();
        if (typeof data.deliveryCompanyName === 'string') STORE_CONFIG.deliveryCompanyName = data.deliveryCompanyName.trim();
        if (typeof data.deliveryCompanyLogo === 'string') STORE_CONFIG.deliveryCompanyLogo = data.deliveryCompanyLogo.trim();
        if (typeof data.channelUrl === 'string') STORE_CONFIG.channelUrl = data.channelUrl;
        if (typeof data.instagramUrl === 'string') STORE_CONFIG.instagramUrl = data.instagramUrl;
        if (typeof data.facebookUrl === 'string') STORE_CONFIG.facebookUrl = data.facebookUrl;
        if (Array.isArray(data.announcementTexts)) STORE_CONFIG.announcementTexts = data.announcementTexts;
        if (data.announcementSeconds) STORE_CONFIG.announcementSeconds = Math.max(1, Number(data.announcementSeconds) || 4);
        if (typeof data.openTime === 'string' && data.openTime) STORE_CONFIG.openTime = data.openTime;
        if (typeof data.closeTime === 'string' && data.closeTime) STORE_CONFIG.closeTime = data.closeTime;
        if (typeof data.featuredNewEnabled === 'boolean') STORE_CONFIG.featuredNewEnabled = data.featuredNewEnabled;
        if (typeof data.featuredNewProductId === 'string') STORE_CONFIG.featuredNewProductId = data.featuredNewProductId;
        if (typeof data.merchantPinHash === 'string' && data.merchantPinHash) STORE_CONFIG.merchantPinHash = data.merchantPinHash;

        hasLoadedDataSafely = true;
        saveCatalogState();
        saveConfig();
        openMerchantModal();
        showToast('✅ تم استيراد النسخة الاحتياطية بنجاح!');
        await syncDataToGitHub(false, true);
      } catch (err) {
        console.error('Import error:', err);
        showToast('❌ تعذر قراءة ملف JSON.');
      }
    });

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

    function populateFilteredPresetFlowers(selectId, tab) {
      const select = document.getElementById(selectId);
      if (!select) return;
      const groups = [
        { key: 'natural', label: 'طبيعي', list: state.flowers.natural || [] },
        { key: 'artificial', label: 'صناعي', list: state.flowers.artificial || [] },
        { key: 'wedding', label: 'مسكة عروس', list: state.flowers.wedding || [] }
      ];
      const filtered = (tab === 'natural' || tab === 'artificial' || tab === 'wedding')
        ? groups.filter((g) => g.key === tab)
        : groups;
      const items = filtered.flatMap((g) => g.list.map((f) => ({ ...f, grp: g.label })));
      select.innerHTML = items.length
        ? items.map((f) => {
            const cleanName = autoCorrectArabic(f.name);
            return `<option value="${cleanName.replace(/"/g, '&quot;')}">${cleanName} (${f.grp})</option>`;
          }).join('')
        : '<option value="">لا توجد ورود مضافة في هذا القسم</option>';
    }

    function renderMerchantPresetList() {
      const newTab = document.getElementById('newPresetTab')?.value || 'natural';
      populateFilteredPresetFlowers('presetFlowerSelect', newTab);
      const list = document.getElementById('merchantPresetList');
      if (!list) return;
      if (!state.bouquetPresets.length) {
        list.innerHTML = '<p class="text-xs text-zinc-500">لا توجد صور معاينة مضافة بعد.</p>';
        return;
      }
      const tabBadgeMap = {
        natural: { label: 'ورد طبيعي', cls: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30' },
        artificial: { label: 'ورد صناعي', cls: 'bg-sky-500/15 text-sky-300 border-sky-500/30' },
        wedding: { label: 'مسكة عروس', cls: 'bg-rose-500/15 text-rose-300 border-rose-500/30' }
      };
      list.innerHTML = state.bouquetPresets.map((p) => {
        const pTab = inferPresetTab(p);
        const badge = tabBadgeMap[pTab] || { label: 'غير محدد القسم', cls: 'bg-zinc-800 text-zinc-400 border-zinc-700' };
        return `
        <div class="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-zinc-950 border border-zinc-800 text-xs">
          <div class="flex items-center gap-2.5 min-w-0">
            <img src="${safeImageUrl(p.image)}" alt="${escapeHtml(p.title || 'معاينة الباقة')}" loading="lazy" decoding="async" class="w-11 h-11 rounded-lg object-cover shrink-0 border border-zinc-800" />
            <div class="min-w-0">
              <div class="flex items-center gap-1.5 flex-wrap">
                <p class="font-bold text-white truncate">${(p.title || 'باقة مرجعية').replace(/</g, '&lt;')}</p>
                <span class="text-[10px] px-1.5 py-0.5 rounded border font-bold ${badge.cls}">${badge.label}</span>
              </div>
              <p class="text-amber-300 truncate">${formatPresetRules(p.rules)}${p.wrapColor ? ` • غلاف ${p.wrapColor}` : ''}</p>
            </div>
          </div>
          <div class="flex items-center gap-1.5 shrink-0">
            <button type="button" data-edit-preset="${p.id}" class="px-2.5 py-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 text-amber-300 font-bold cursor-pointer">تعديل</button>
            <button type="button" data-delete-preset="${p.id}" class="px-2.5 py-1.5 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 font-bold cursor-pointer">حذف</button>
          </div>
        </div>
      `;
      }).join('');
      list.querySelectorAll('[data-edit-preset]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = btn.getAttribute('data-edit-preset');
          const preset = state.bouquetPresets.find((p) => String(p.id) === String(id));
          if (preset) openEditPresetModal(preset);
        });
      });
      list.querySelectorAll('[data-delete-preset]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const id = btn.getAttribute('data-delete-preset');
          state.bouquetPresets = state.bouquetPresets.filter((p) => String(p.id) !== String(id));
          saveCatalogState();
          renderMerchantPresetList();
          renderBuilderSummary();
          showToast('تم حذف صورة المعاينة.');
          await syncDataToGitHub(true);
        });
      });
    }

    function compareArabicByName(a, b) {
      const catA = String(a?.category || a?.type || '');
      const catB = String(b?.category || b?.type || '');
      if (catA !== catB) return catA.localeCompare(catB, 'ar', { numeric: true });
      return normalizeArText(a?.name || '').localeCompare(normalizeArText(b?.name || ''), 'ar', { numeric: true });
    }

    function isDuplicateInSection(items, candidateName, candidateImage, ignoreId = null) {
      const normName = normalizeArText(candidateName || '');
      const normImg = String(candidateImage || '').trim();
      if (!normName || !normImg) return false;
      return (items || []).some((it) => {
        if (!it) return false;
        if (ignoreId !== null && String(it.id) === String(ignoreId)) return false;
        return normalizeArText(it.name || '') === normName && String(it.image || '').trim() === normImg;
      });
    }

    
    function parseProductSizes(raw) {
      const s = String(raw || '').trim();
      if (!s) return [];
      return s.split(/[,،]+/).map((part) => {
        const clean = part.trim();
        if (!clean || !clean.includes(':')) return null;
        const idx = clean.indexOf(':');
        const label = clean.slice(0, idx).trim();
        let pricePart = clean.slice(idx + 1).trim();
        const bestValue = pricePart.includes('*');
        pricePart = pricePart.replace(/\*/g, '').replace(/[^0-9.]/g, '');
        const price = Number(pricePart);
        if (!label || !(price > 0)) return null;
        const obj = { label, price };
        if (bestValue) obj.bestValue = true;
        return obj;
      }).filter(Boolean);
    }
    function formatProductSizes(arr) {
      if (!Array.isArray(arr) || !arr.length) return '';
      return arr.map((x) => `${x.label}:${x.price}${x.bestValue ? '*' : ''}`).join(', ');
    }

    function syncShowcaseFieldState(catSelectId, priceId, descId) {
      const catEl = document.getElementById(catSelectId);
      const priceEl = document.getElementById(priceId);
      const descEl = document.getElementById(descId);
      const isShowcase = catEl && catEl.value === 'showcase';
      if (priceEl) {
        priceEl.required = !isShowcase;
        priceEl.min = isShowcase ? '0' : '1';
        priceEl.placeholder = isShowcase ? 'بدون سعر (معرض)' : '4000';
      }
      if (descEl) {
        descEl.required = !isShowcase;
        descEl.placeholder = isShowcase ? 'اختياري (مثال: من أعمال أزهار رووز ميري)' : 'اكتب وصفاً مختصراً للمنتج...';
      }
      const pReq = document.getElementById(priceId + 'Req');
      const dReq = document.getElementById(descId + 'Req');
      if (pReq) pReq.classList.toggle('hidden', isShowcase);
      if (dReq) dReq.classList.toggle('hidden', isShowcase);
      const readyId = catSelectId === 'editProdCat' ? 'editProdReadyNow' : 'newProdReadyNow';
      const readyEl = document.getElementById(readyId);
      if (readyEl) {
        const readyWrap = readyEl.closest('div');
        if (readyWrap) readyWrap.classList.toggle('hidden', isShowcase);
        if (isShowcase) readyEl.checked = false;
      }
      const sizesId = catSelectId === 'editProdCat' ? 'editProdSizes' : 'newProdSizes';
      const sizesEl = document.getElementById(sizesId);
      if (sizesEl) {
        const sizesWrap = sizesEl.closest('div');
        if (sizesWrap) sizesWrap.classList.toggle('hidden', isShowcase);
        if (isShowcase) sizesEl.value = '';
      }
    }

    function renderMerchantLists() {
      if (typeof populateFeaturedNewProductSelect === 'function') populateFeaturedNewProductSelect();
      renderMerchantPresetList();
      renderMerchantPromoList();
      updateGithubSyncBadge();
      updateDataJsonSizeBadge();
      const prodList = document.getElementById('merchantProductList');
      const flowerList = document.getElementById('merchantFlowerList');
      const prodQuery = normalizeArText(document.getElementById('merchantProdSearch')?.value || '');
      const prodCat = document.getElementById('merchantProdCatFilter')?.value || 'all';
      const prodStockFilter = document.getElementById('merchantProdStockFilter')?.value || 'all';
      const matchesStockFilter = (item, fVal) => {
        if (fVal === 'all') return true;
        const limited = hasLimitedStock(item);
        const qty = limited ? Number(item.stock) : null;
        if (fVal === 'out') return limited && qty <= 0;
        if (fVal === 'low') return limited && qty > 0 && qty <= 3;
        if (fVal === 'limited') return limited;
        if (fVal === 'unlimited') return !limited;
        return true;
      };
      const filteredProds = state.products.filter((p) => {
        if (prodCat !== 'all' && p.category !== prodCat) return false;
        if (!matchesStockFilter(p, prodStockFilter)) return false;
        if (prodQuery && !normalizeArText(p.name || '').includes(prodQuery)) return false;
        return true;
      }).sort(compareArabicByName);

      if (!filteredProds.length) {
        prodList.innerHTML = `<p class="text-xs text-zinc-500">${state.products.length ? 'لا توجد منتجات مطابقة للبحث.' : 'لا توجد منتجات مضافة بعد.'}</p>`;
      } else {
        const showAllFiltered = merchantShowAllProducts || Boolean(prodQuery) || prodCat !== 'all' || prodStockFilter !== 'all';
        const visibleProds = showAllFiltered ? filteredProds : filteredProds.slice(0, 4);
        const cardsHtml = visibleProds.map((p) => `
          <div class="flex flex-col gap-2.5 p-3 rounded-xl bg-zinc-950 border border-zinc-800 text-xs min-w-0">
            <div class="flex items-center gap-3 min-w-0">
              <img src="${safeImageUrl(p.image)}" alt="${escapeHtml(p.name)}" loading="lazy" decoding="async" class="w-12 h-12 rounded-xl object-cover shrink-0 border border-zinc-800" />
              <div class="min-w-0 flex-1">
                <p class="font-bold text-white text-sm leading-snug">${autoCorrectArabic(p.name)}</p>
                <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px]">
                  <span class="${p.category === 'showcase' ? 'text-emerald-400' : 'text-amber-400'} font-bold">${p.category === 'showcase' ? 'بدون سعر (معرض)' : formatPriceHtml(p.price)}</span>
                  <span class="text-zinc-500">•</span>
                  <span class="text-zinc-400">${CATEGORY_LABELS[p.category] || 'منتج'}</span>
                  <span class="text-zinc-500">•</span>
                  <span class="text-zinc-400">${hasLimitedStock(p) ? `الكمية: <strong class="text-amber-300">${p.stock}</strong>` : 'متوفر دائماً'}</span>
                  ${(p.readyNow === true || p.readyNow === 'true' || p.readyNow === 1 || p.readyNow === '1') && p.category !== 'showcase' ? '<span class="px-1.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-emerald-300 font-bold">⚡ جاهز</span>' : ''}
                </div>
              </div>
            </div>
            ${p.category !== 'showcase' ? `
            <div class="flex items-center gap-1.5 w-full pt-1 border-t border-zinc-800/80">
              <input type="number" min="0" step="any" data-quick-prod-price="${p.id}" value="${Number(p.price || 0)}" aria-label="السعر السريع" placeholder="السعر" class="w-24 px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-amber-300 text-[11px] font-bold focus:outline-none focus:border-amber-500" />
              <input type="number" min="0" step="1" data-quick-prod-stock="${p.id}" value="${hasLimitedStock(p) ? Number(p.stock) : ''}" aria-label="الكمية السريعة" placeholder="غير محدود" class="flex-1 min-w-[70px] px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-[11px] font-bold focus:outline-none focus:border-amber-500" />
              <button type="button" data-quick-prod-save="${p.id}" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-bold text-[11px] shrink-0 cursor-pointer">حفظ سريع</button>
            </div>` : ''}
            <div class="grid grid-cols-2 gap-2 w-full">
              <button type="button" data-edit-prod="${p.id}" class="w-full py-2 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 text-amber-300 font-bold cursor-pointer" title="تعديل الصنف والسعر والكمية">تعديل</button>
              <button type="button" data-del-prod="${p.id}" class="w-full py-2 px-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/25 text-rose-400 font-bold cursor-pointer">حذف</button>
            </div>
          </div>
        `).join('');
        const toggleBtn = (!prodQuery && prodCat === 'all' && prodStockFilter === 'all' && filteredProds.length > 4)
          ? `<button type="button" id="toggleMerchantProdsBtn" class="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold text-xs cursor-pointer">${merchantShowAllProducts ? 'عرض أقل' : `عرض أكثر (${filteredProds.length})`}</button>`
          : '';
        prodList.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${cardsHtml}</div>${toggleBtn}`;
      }

      const allFlowers = [
        ...(state.flowers.natural || []).map((f) => ({ ...f, type: 'natural', typeLabel: 'طبيعي' })),
        ...(state.flowers.artificial || []).map((f) => ({ ...f, type: 'artificial', typeLabel: 'صناعي' })),
        ...(state.flowers.wedding || []).map((f) => ({ ...f, type: 'wedding', typeLabel: 'مسكة عرس' }))
      ];

      const flQuery = normalizeArText(document.getElementById('merchantFlowerSearch')?.value || '');
      const flType = document.getElementById('merchantFlowerTypeFilter')?.value || 'all';
      const flStockFilter = document.getElementById('merchantFlowerStockFilter')?.value || 'all';
      const filteredFlowers = allFlowers.filter((f) => {
        if (flType !== 'all' && f.type !== flType) return false;
        if (!matchesStockFilter(f, flStockFilter)) return false;
        if (flQuery && !normalizeArText(f.name || '').includes(flQuery)) return false;
        return true;
      }).sort(compareArabicByName);

      if (!filteredFlowers.length) {
        flowerList.innerHTML = `<p class="text-xs text-zinc-500">${allFlowers.length ? 'لا توجد ورود مطابقة للبحث.' : 'لا توجد أصناف ورد مضافة بعد.'}</p>`;
      } else {
        const showAllFl = merchantShowAllFlowers || Boolean(flQuery) || flType !== 'all' || flStockFilter !== 'all';
        const visibleFlowers = showAllFl ? filteredFlowers : filteredFlowers.slice(0, 4);
        const fCardsHtml = visibleFlowers.map((f) => {
          const isOut = hasLimitedStock(f) && Number(f.stock) <= 0;
          return `
          <div class="flex flex-col gap-2.5 p-3 rounded-xl bg-zinc-950 border ${isOut ? 'border-rose-500/40' : 'border-zinc-800'} text-xs min-w-0">
            <div class="flex items-center gap-3 min-w-0">
              <div class="relative shrink-0">
                <img src="${safeImageUrl(f.image)}" alt="${escapeHtml(f.name)}" loading="lazy" decoding="async" class="w-12 h-12 rounded-xl object-cover border border-zinc-800 ${isOut ? 'brightness-50 grayscale-[40%]' : ''}" />
                ${isOut ? '<span class="absolute inset-0 flex items-center justify-center rounded-xl bg-black/40 text-[9px] font-extrabold text-rose-300">نفد</span>' : ''}
              </div>
              <div class="min-w-0 flex-1">
                <p class="font-bold text-white text-sm leading-snug">${autoCorrectArabic(f.name)} <span class="text-zinc-400 font-normal text-xs">(${f.typeLabel})</span></p>
                <div class="flex flex-wrap items-center gap-x-2 gap-y-0.5 mt-1 text-[11px]">
                  <span class="text-amber-400 font-bold">${formatPriceHtml(f.price)}</span>
                  <span class="text-zinc-500">•</span>
                  <span class="${isOut ? 'text-rose-400 font-bold' : 'text-zinc-400'}">${isOut ? 'نفد — سيتوفر قريباً بإذن الله' : (hasLimitedStock(f) ? `الكمية: <strong class="text-amber-300">${f.stock}</strong>` : 'متوفر دائماً')}</span>
                </div>
              </div>
            </div>
            <div class="flex items-center gap-1.5 w-full pt-1 border-t border-zinc-800/80">
              <input type="number" min="0" step="any" data-quick-flower-price="${f.id}" data-flower-type="${f.type}" value="${Number(f.price || 0)}" aria-label="السعر السريع" placeholder="السعر" class="w-24 px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-amber-300 text-[11px] font-bold focus:outline-none focus:border-amber-500" />
              <input type="number" min="0" step="1" data-quick-flower-stock="${f.id}" data-flower-type="${f.type}" value="${hasLimitedStock(f) ? Number(f.stock) : ''}" aria-label="الكمية السريعة" placeholder="غير محدود" class="flex-1 min-w-[70px] px-2 py-1.5 rounded-lg bg-zinc-900 border border-zinc-700 text-white text-[11px] font-bold focus:outline-none focus:border-amber-500" />
              <button type="button" data-quick-flower-save="${f.id}" data-flower-type="${f.type}" class="px-2.5 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300 font-bold text-[11px] shrink-0 cursor-pointer">حفظ سريع</button>
            </div>
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-1.5 w-full">
              <button type="button" data-toggle-flower-stock="${f.id}" data-flower-type="${f.type}" class="w-full py-2 px-2 rounded-lg ${isOut ? 'bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/35 text-emerald-300' : 'bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 text-rose-300'} font-bold cursor-pointer" title="${isOut ? 'إرجاع الوردة كمتوفرة' : 'تحديد الوردة كنافدة (سيتوفر قريباً)'}">${isOut ? 'إرجاع للتوفر' : 'نفد'}</button>
              <button type="button" data-edit-flower="${f.id}" data-flower-type="${f.type}" class="w-full py-2 px-2 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/25 text-amber-300 font-bold cursor-pointer" title="تعديل الاسم والنوع والسعر والكمية والصورة">تعديل</button>
              <button type="button" data-edit-flower-stock="${f.id}" data-flower-type="${f.type}" class="w-full py-2 px-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-amber-300 font-bold cursor-pointer" title="تعديل الكمية المتوفرة">الكمية</button>
              <button type="button" data-del-flower="${f.id}" data-flower-type="${f.type}" class="w-full py-2 px-2 rounded-lg bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/25 text-rose-400 font-bold cursor-pointer">حذف</button>
            </div>
          </div>
        `;
        }).join('');
        const fToggleBtn = (!flQuery && flType === 'all' && flStockFilter === 'all' && filteredFlowers.length > 4)
          ? `<button type="button" id="toggleMerchantFlowersBtn" class="w-full py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-amber-300 font-bold text-xs cursor-pointer">${merchantShowAllFlowers ? 'عرض أقل' : `عرض أكثر (${filteredFlowers.length})`}</button>`
          : '';
        flowerList.innerHTML = `<div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">${fCardsHtml}</div>${fToggleBtn}`;
      }
    }

    function openMerchantLockModal() {
      document.getElementById('merchantPinInput').value = '';
      document.getElementById('merchantLockError').classList.add('hidden');
      const lockModal = document.getElementById('merchantLockModal');
      lockModal.classList.remove('hidden');
      lockModal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
      setTimeout(() => document.getElementById('merchantPinInput').focus(), 50);
    }

    function closeMerchantLockModal() {
      const lockModal = document.getElementById('merchantLockModal');
      lockModal.classList.add('hidden');
      lockModal.classList.remove('flex');
    }

    function populateFeaturedNewProductSelect() {
      const sel = document.getElementById('merchantFeaturedNewProductId');
      if (!sel) return;
      const current = String(STORE_CONFIG.featuredNewProductId || '');
      sel.innerHTML = '<option value="">-- اختر منتجاً --</option>' + state.products.map((p) =>
        `<option value="${escapeHtml(p.id)}">${escapeHtml(autoCorrectArabic(p.name))} (${Number(p.price || 0).toLocaleString('en-US')} ل.س)</option>`
      ).join('');
      if (current) sel.value = current;
    }

    function openMerchantModal() {
      document.getElementById('merchantWhatsapp').value = STORE_CONFIG.whatsappNumber || '';
      const wa2El = document.getElementById('merchantWhatsapp2');
      if (wa2El) wa2El.value = STORE_CONFIG.whatsappNumber2 || '';
      const wa2LblEl = document.getElementById('merchantWhatsapp2Label');
      if (wa2LblEl) wa2LblEl.value = STORE_CONFIG.whatsapp2Label || 'المنسق الثاني';
      const pbEnEl = document.getElementById('merchantPromoBannerEnabled');
      if (pbEnEl) pbEnEl.checked = Boolean(STORE_CONFIG.promoBannerEnabled);
      const pbTxEl = document.getElementById('merchantPromoBannerText');
      if (pbTxEl) pbTxEl.value = STORE_CONFIG.promoBannerText || '';
      const pbStEl = document.getElementById('merchantPromoBannerStyle');
      if (pbStEl) pbStEl.value = STORE_CONFIG.promoBannerStyle || 'gold';
      const pbLkEl = document.getElementById('merchantPromoBannerLink');
      if (pbLkEl) pbLkEl.value = STORE_CONFIG.promoBannerLink || '';
      const delWaEl = document.getElementById('merchantDeliveryWhatsapp');
      if (delWaEl) delWaEl.value = STORE_CONFIG.deliveryWhatsapp || '963986754138';
      const delNameEl = document.getElementById('merchantDeliveryCompanyName');
      if (delNameEl) delNameEl.value = STORE_CONFIG.deliveryCompanyName || '';
      refreshDeliveryLogoPreviewUI();
      document.getElementById('merchantChannelUrl').value = STORE_CONFIG.channelUrl || '';
      document.getElementById('merchantInstagramUrl').value = STORE_CONFIG.instagramUrl || '';
      document.getElementById('merchantFacebookUrl').value = STORE_CONFIG.facebookUrl || '';
      const vsEl = document.getElementById('merchantVisitorScriptUrl'); if (vsEl) vsEl.value = STORE_CONFIG.visitorScriptUrl || '';
      const annTxtEl = document.getElementById('merchantAnnouncementTexts');
      if (annTxtEl) annTxtEl.value = (Array.isArray(STORE_CONFIG.announcementTexts) ? STORE_CONFIG.announcementTexts : []).join('\n');
      const annSecEl = document.getElementById('merchantAnnouncementSeconds');
      if (annSecEl) annSecEl.value = Number(STORE_CONFIG.announcementSeconds) || 4;
      const openTimeEl = document.getElementById('merchantOpenTime');
      if (openTimeEl) openTimeEl.value = STORE_CONFIG.openTime || '11:00';
      const closeTimeEl = document.getElementById('merchantCloseTime');
      if (closeTimeEl) closeTimeEl.value = STORE_CONFIG.closeTime || '21:00';
      populateFeaturedNewProductSelect();
      const fnEnEl = document.getElementById('merchantFeaturedNewEnabled');
      if (fnEnEl) fnEnEl.checked = Boolean(STORE_CONFIG.featuredNewEnabled);
      const fnIdEl = document.getElementById('merchantFeaturedNewProductId');
      if (fnIdEl) fnIdEl.value = String(STORE_CONFIG.featuredNewProductId || '');
      document.getElementById('merchantNewPin').value = '';
      document.getElementById('merchantGithubToken').value = githubToken || '';
      renderMerchantLists();
      loadMerchantVisitorStats();
      updateMerchantQrPreview();
      const modal = document.getElementById('merchantModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }

    function closeMerchantModal() {
      const modal = document.getElementById('merchantModal');
      if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
      }
      openMerchantLockModal();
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
    const PIN_LOCK_STORAGE_KEY = 'rosemary_pin_lock_v1';
    function getPinLockState() {
      try {
        const raw = localStorage.getItem(PIN_LOCK_STORAGE_KEY);
        return raw ? JSON.parse(raw) : { fails: 0, until: 0 };
      } catch (_) {
        return { fails: 0, until: 0 };
      }
    }
    function setPinLockState(st) {
      try { localStorage.setItem(PIN_LOCK_STORAGE_KEY, JSON.stringify(st)); } catch (_) {}
    }

    document.getElementById('merchantLockForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const errEl = document.getElementById('merchantLockError');
      const lockState = getPinLockState();
      const now = Date.now();
      if (lockState.until && now < lockState.until) {
        const secs = Math.ceil((lockState.until - now) / 1000);
        errEl.textContent = `تم إدخال الرمز بشكل خاطئ عدة مرات. يرجى الانتظار ${secs} ثانية قبل المحاولة مجدداً.`;
        errEl.classList.remove('hidden');
        return;
      }
      if (window._publicDataReady) {
        try { await window._publicDataReady; } catch (_) {}
      }
      const entered = document.getElementById('merchantPinInput').value.trim();
      let isValid = false;
      if (STORE_CONFIG.merchantPinHash) {
        const enteredHash = await hashPin(entered);
        isValid = enteredHash === STORE_CONFIG.merchantPinHash;
      } else {
        isValid = entered === STORE_CONFIG.merchantPin;
      }
      if (isValid) {
        setPinLockState({ fails: 0, until: 0 });
        errEl.textContent = 'الرمز غير صحيح، حاول مجدداً.';
        errEl.classList.add('hidden');
        closeMerchantLockModal();
        openMerchantModal();
      } else {
        const fails = (lockState.fails || 0) + 1;
        if (fails >= 5) {
          setPinLockState({ fails: 0, until: now + 30000 });
          errEl.textContent = 'تم إدخال الرمز بشكل خاطئ 5 مرات. يرجى الانتظار 30 ثانية قبل المحاولة مجدداً.';
        } else {
          setPinLockState({ fails, until: 0 });
          errEl.textContent = `الرمز غير صحيح، حاول مجدداً (${fails}/5).`;
        }
        errEl.classList.remove('hidden');
      }
    });
    document.getElementById('merchantCloseBtn').addEventListener('click', closeMerchantModal);
    document.getElementById('merchantBackdrop').addEventListener('click', closeMerchantModal);

    ['newProdName', 'newProdDesc', 'newFlowerName'].forEach((inpId) => {
      const el = document.getElementById(inpId);
      if (el) {
        el.addEventListener('blur', () => {
          el.value = autoCorrectArabic(el.value);
        });
      }
    });

    document.getElementById('addProductForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const rawName = document.getElementById('newProdName').value.trim();
      const price = Number(document.getElementById('newProdPrice').value);
      const category = document.getElementById('newProdCat').value;
      const rawDesc = document.getElementById('newProdDesc').value.trim();
      const stockRaw = document.getElementById('newProdStock').value.trim();
      const stock = stockRaw === '' ? null : Math.max(0, Number(stockRaw));
      const fileInput = document.getElementById('newProdImage');
      const file = fileInput.files && fileInput.files[0];

      const isShowcase = category === 'showcase';
      if (!rawName || (!isShowcase && !rawDesc) || !file) {
        showToast(isShowcase ? 'يرجى إدخال عنوان العمل واختيار الصورة.' : 'يرجى تعبئة الاسم والوصف واختيار صورة المنتج.');
        return;
      }
      if (!isShowcase && (!Number.isFinite(price) || price <= 0)) {
        showToast('يرجى إدخال سعر صحيح أكبر من صفر.');
        return;
      }

      const name = getUniqueProductName(rawName, state.products);
      const description = autoCorrectArabic(rawDesc || (isShowcase ? 'من أعمال أزهار رووز ميري' : ''));

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        const image = (pendingImageCache['newProdImage'] && pendingImageCache['newProdImage'].file === file) ? pendingImageCache['newProdImage'].dataUrl : await readFileAsDataUrl(file, 560, 0.62);
        const prodObj = {
          id: 'prod-' + Date.now(),
          name,
          price: isShowcase ? 0 : price,
          category,
          description,
          image
        };
        if (stock !== null && !Number.isNaN(stock)) prodObj.stock = stock;
        const isReadyNow = Boolean(document.getElementById('newProdReadyNow')?.checked);
        if (isReadyNow && !isShowcase) prodObj.readyNow = true;
        const newMulti = isShowcase ? null : readMultiSizeForm('new');
        const newSizes = isShowcase ? [] : (newMulti !== null ? newMulti : parseProductSizes(document.getElementById('newProdSizes')?.value));
        if (newSizes.length) prodObj.sizes = newSizes;
        resetMultiSizeForm('new');
        const sameCatProds = state.products.filter((p) => p.category === category);
        if (isDuplicateInSection(sameCatProds, rawName, image)) {
          showToast('⚠️ هذا المنتج مكرر (نفس الاسم ونفس الصورة داخل نفس القسم) — لم يتم الحفظ.');
          return;
        }
        state.products.push(prodObj);
        if (!saveProducts()) {
          state.products.pop();
          showToast('تعذر حفظ المنتج: مساحة التخزين ممتلئة، جرّب صورة أصغر أو احذف منتجات قديمة.');
          return;
        }
        renderCategoryFilters();
        renderCatalog();
        renderMerchantLists();
        const keepProdCat = category;
        e.target.reset();
        const prodCatEl = document.getElementById('newProdCat');
        if (prodCatEl) prodCatEl.value = keepProdCat;
        syncShowcaseFieldState('newProdCat', 'newProdPrice', 'newProdDesc');
        showToast(githubToken ? 'تمت الإضافة وجارٍ النشر للزبائن...' : 'تمت إضافة وحفظ المنتج في جهازك.');
        syncDataToGitHub();
      } catch (_) {
        showToast('تعذر تحميل الصورة، جرّب صورة أخرى.');
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });

    function openEditProductModal(prod) {
      if (!prod) return;
      document.getElementById('editProdId').value = prod.id;
      document.getElementById('editProdName').value = autoCorrectArabic(prod.name || '');
      document.getElementById('editProdCat').value = prod.category || 'natural';
      syncShowcaseFieldState('editProdCat', 'editProdPrice', 'editProdDesc');
      document.getElementById('editProdPrice').value = prod.price || '';
      document.getElementById('editProdStock').value = hasLimitedStock(prod) ? String(prod.stock) : '';
      const editReadyEl = document.getElementById('editProdReadyNow');
      if (editReadyEl) editReadyEl.checked = Boolean(prod.readyNow === true || prod.readyNow === 'true' || prod.readyNow === 1 || prod.readyNow === '1');
      const editSizesEl = document.getElementById('editProdSizes');
      const matchedMulti = populateMultiSizeForm('edit', prod.sizes);
        if (editSizesEl) editSizesEl.value = matchedMulti ? '' : formatProductSizes(prod.sizes);
      document.getElementById('editProdDesc').value = autoCorrectArabic(prod.description || '');
      const prevImg = document.getElementById('editProdImgPreview');
      if (prevImg) prevImg.src = prod.image || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      const fileInp = document.getElementById('editProdImage');
      if (fileInp) fileInp.value = '';
      const modal = document.getElementById('editProductModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }

    function closeEditProductModal() {
      const modal = document.getElementById('editProductModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    document.getElementById('editProductCloseBtn').addEventListener('click', closeEditProductModal);
    document.getElementById('editProductBackdrop').addEventListener('click', closeEditProductModal);

    document.getElementById('editProductForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('editProdId').value;
      const prod = state.products.find((p) => String(p.id) === String(id));
      if (!prod) return;
      const name = autoCorrectArabic(document.getElementById('editProdName').value.trim());
      const category = document.getElementById('editProdCat').value;
      const price = Number(document.getElementById('editProdPrice').value);
      const description = autoCorrectArabic(document.getElementById('editProdDesc').value.trim());
      const stockRaw = document.getElementById('editProdStock').value.trim();
      const imgFile = document.getElementById('editProdImage')?.files?.[0];

      const isShowcaseEdit = category === 'showcase';
      if (!name || (!isShowcaseEdit && !description)) {
        showToast(isShowcaseEdit ? 'يرجى إدخال عنوان العمل.' : 'يرجى تعبئة الاسم والوصف.');
        return;
      }
      if (!isShowcaseEdit && (!Number.isFinite(price) || price <= 0)) {
        showToast('يرجى إدخال سعر صحيح أكبر من صفر.');
        return;
      }

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        if (imgFile) {
          prod.image = await readFileAsDataUrl(imgFile, 560, 0.62);
        }
      } catch (_) {
        if (submitBtn) submitBtn.disabled = false;
        showToast('تعذر تحميل الصورة الجديدة، جرّب صورة أخرى.');
        return;
      }
      if (submitBtn) submitBtn.disabled = false;

      prod.name = name;
      prod.category = category;
      prod.price = isShowcaseEdit ? 0 : price;
      prod.description = description;
      const editMulti = isShowcase ? null : readMultiSizeForm('edit');
        const editedSizes = isShowcase ? [] : (editMulti !== null ? editMulti : parseProductSizes(document.getElementById('editProdSizes')?.value));
      if (editedSizes.length) prod.sizes = editedSizes;
      else delete prod.sizes;
      if (stockRaw === '') {
        delete prod.stock;
      } else {
        const sNum = Math.max(0, Number(stockRaw));
        if (!Number.isNaN(sNum)) prod.stock = sNum;
      }
      const editReadyNow = Boolean(document.getElementById('editProdReadyNow')?.checked);
      if (editReadyNow && !isShowcaseEdit) {
        prod.readyNow = true;
      } else {
        delete prod.readyNow;
      }

      saveProducts();
      renderCategoryFilters();
      renderCatalog();
      renderMerchantLists();
      closeEditProductModal();
      showToast(githubToken ? 'تم تعديل المنتج وجارٍ النشر للزبائن...' : 'تم تعديل المنتج بنجاح.');
      syncDataToGitHub();
    });

    document.getElementById('merchantProductList').addEventListener('click', (e) => {
      if (e.target.closest('#toggleMerchantProdsBtn')) {
        merchantShowAllProducts = !merchantShowAllProducts;
        renderMerchantLists();
        return;
      }
      const editBtn = e.target.closest('[data-edit-prod]');
      if (editBtn) {
        const id = editBtn.getAttribute('data-edit-prod');
        const prod = state.products.find((p) => String(p.id) === String(id));
        if (prod) openEditProductModal(prod);
        return;
      }
      const stockBtn = e.target.closest('[data-edit-stock]');
      if (stockBtn) {
        const id = stockBtn.getAttribute('data-edit-stock');
        const prod = state.products.find((p) => p.id === id);
        if (!prod) return;
        const currentVal = hasLimitedStock(prod) ? String(prod.stock) : '';
        const input = prompt(`أدخل الكمية المتوفرة لـ "${prod.name}" (اتركه فارغاً لجعله متوفراً دائماً):`, currentVal);
        if (input === null) return;
        const trimmed = input.trim();
        if (trimmed === '') {
          delete prod.stock;
        } else {
          const num = Math.max(0, Number(trimmed));
          if (Number.isNaN(num)) {
            showToast('يرجى إدخال رقم صحيح.');
            return;
          }
          prod.stock = num;
        }
        saveProducts();
        renderCatalog();
        renderMerchantLists();
        showToast(githubToken ? 'تم تحديث الكمية وجارٍ النشر...' : 'تم تحديث الكمية.');
        syncDataToGitHub();
        return;
      }
      const btn = e.target.closest('[data-del-prod]');
      if (!btn) return;
      const id = btn.getAttribute('data-del-prod');
      state.products = state.products.filter((p) => p.id !== id);
      saveProducts();
      renderCategoryFilters();
      renderCatalog();
      renderMerchantLists();
      showToast(githubToken ? 'تم الحذف وجارٍ التحديث للزبائن...' : 'تم حذف المنتج.');
      syncDataToGitHub();
    });

    document.getElementById('addFlowerForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = autoCorrectArabic(document.getElementById('newFlowerName').value.trim());
      const price = Number(document.getElementById('newFlowerPrice').value);
      const type = document.getElementById('newFlowerType').value;
      const stockRaw = document.getElementById('newFlowerStock').value.trim();
      const stock = stockRaw === '' ? null : Math.max(0, Number(stockRaw));
      const fileInput = document.getElementById('newFlowerImage');
      const file = fileInput.files && fileInput.files[0];

      if (!name || !price || !file) {
        showToast('يرجى إدخال اسم الوردة والسعر واختيار صورة.');
        return;
      }

      try {
        const image = (pendingImageCache['newFlowerImage'] && pendingImageCache['newFlowerImage'].file === file) ? pendingImageCache['newFlowerImage'].dataUrl : await readFileAsDataUrl(file, 240, 0.60);
        const flowerObj = {
          id: 'flw-' + Date.now(),
          name,
          price,
          image
        };
        if (stock !== null && !Number.isNaN(stock)) flowerObj.stock = stock;
        if (!Array.isArray(state.flowers[type])) state.flowers[type] = [];
        if (isDuplicateInSection(state.flowers[type], name, image)) {
          showToast('⚠️ هذه الوردة مكررة (نفس الاسم ونفس الصورة داخل نفس القسم) — لم يتم الحفظ.');
          return;
        }
        state.flowers[type].push(flowerObj);
        if (!saveFlowers()) {
          state.flowers[type].pop();
          showToast('تعذر حفظ الوردة: مساحة التخزين ممتلئة، جرّب صورة أصغر.');
          return;
        }
        renderBuilderFlowers();
        renderMerchantLists();
        const keepFlwType = type;
        e.target.reset();
        const flwTypeEl = document.getElementById('newFlowerType');
        if (flwTypeEl) flwTypeEl.value = keepFlwType;
        showToast(githubToken ? 'تمت الإضافة وجارٍ النشر للزبائن...' : 'تمت إضافة وحفظ الوردة في جهازك.');
        syncDataToGitHub();
      } catch (_) {
        showToast('تعذر تحميل الصورة، جرّب صورة أخرى.');
      }
    });


    function openEditFlowerModal(flw, type) {
      if (!flw) return;
      document.getElementById('editFlowerId').value = flw.id;
      document.getElementById('editFlowerOrigType').value = type;
      document.getElementById('editFlowerName').value = autoCorrectArabic(flw.name || '');
      document.getElementById('editFlowerType').value = type || 'natural';
      document.getElementById('editFlowerPrice').value = flw.price || '';
      document.getElementById('editFlowerStock').value = hasLimitedStock(flw) ? String(flw.stock) : '';
      const prevImg = document.getElementById('editFlowerImgPreview', 'editPresetImgPreview');
      if (prevImg) prevImg.src = flw.image || 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7';
      const fileInp = document.getElementById('editFlowerImage');
      if (fileInp) fileInp.value = '';
      const modal = document.getElementById('editFlowerModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }

    function closeEditFlowerModal() {
      const modal = document.getElementById('editFlowerModal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    document.getElementById('editFlowerCloseBtn')?.addEventListener('click', closeEditFlowerModal);
    document.getElementById('editFlowerBackdrop')?.addEventListener('click', closeEditFlowerModal);

    document.getElementById('editFlowerForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('editFlowerId').value;
      const origType = document.getElementById('editFlowerOrigType').value || 'natural';
      const newType = document.getElementById('editFlowerType').value || 'natural';
      const origArr = state.flowers[origType] || [];
      const idx = origArr.findIndex((f) => String(f.id) === String(id));
      if (idx === -1) return;
      const flw = origArr[idx];

      const name = autoCorrectArabic(document.getElementById('editFlowerName').value.trim());
      const price = Number(document.getElementById('editFlowerPrice').value);
      const stockRaw = document.getElementById('editFlowerStock').value.trim();
      const imgFile = document.getElementById('editFlowerImage')?.files?.[0];

      if (!name || !(price > 0)) {
        showToast('يرجى إدخال اسم الوردة وسعر صحيح.');
        return;
      }

      const submitBtn = e.target.querySelector('button[type="submit"]');
      if (submitBtn) submitBtn.disabled = true;
      try {
        if (imgFile) {
          flw.image = await readFileAsDataUrl(imgFile, 240, 0.60);
        }
      } catch (_) {
        if (submitBtn) submitBtn.disabled = false;
        showToast('تعذر تحميل الصورة الجديدة، جرّب صورة أخرى.');
        return;
      }
      if (submitBtn) submitBtn.disabled = false;

      flw.name = name;
      flw.price = price;
      if (stockRaw === '') {
        delete flw.stock;
      } else {
        const sNum = Math.max(0, Number(stockRaw));
        if (!Number.isNaN(sNum)) {
          flw.stock = sNum;
          if ((state.builderCounts[flw.id] || 0) > sNum) {
            state.builderCounts[flw.id] = sNum;
          }
        }
      }

      if (newType !== origType) {
        origArr.splice(idx, 1);
        if (!Array.isArray(state.flowers[newType])) state.flowers[newType] = [];
        state.flowers[newType].push(flw);
      }

      saveFlowers();
      renderBuilderFlowers();
      renderBuilderSummary();
      renderMerchantLists();
      closeEditFlowerModal();
      showToast(githubToken ? 'تم تعديل الوردة وجارٍ النشر للزبائن...' : 'تم تعديل الوردة بنجاح.');
      syncDataToGitHub();
    });

    document.getElementById('merchantFlowerList').addEventListener('click', (e) => {
      if (e.target.closest('#toggleMerchantFlowersBtn')) {
        merchantShowAllFlowers = !merchantShowAllFlowers;
        renderMerchantLists();
        return;
      }
      const editFlwBtn = e.target.closest('[data-edit-flower]');
      if (editFlwBtn) {
        const id = editFlwBtn.getAttribute('data-edit-flower');
        const type = editFlwBtn.getAttribute('data-flower-type');
        const flw = (state.flowers[type] || []).find((f) => String(f.id) === String(id));
        if (flw) openEditFlowerModal(flw, type);
        return;
      }
      const toggleOutBtn = e.target.closest('[data-toggle-flower-stock]');
      if (toggleOutBtn) {
        const id = toggleOutBtn.getAttribute('data-toggle-flower-stock');
        const type = toggleOutBtn.getAttribute('data-flower-type');
        const flw = (state.flowers[type] || []).find((f) => String(f.id) === String(id));
        if (!flw) return;
        const isOut = hasLimitedStock(flw) && Number(flw.stock) <= 0;
        if (isOut) {
          delete flw.stock;
        } else {
          flw.stock = 0;
          if ((state.builderCounts[flw.id] || 0) > 0) state.builderCounts[flw.id] = 0;
        }
        saveFlowers();
        renderBuilderFlowers();
        renderBuilderSummary();
        renderMerchantLists();
        showToast(isOut
          ? (githubToken ? `تم إرجاع "${flw.name}" للتوفر وجارٍ النشر...` : `تم إرجاع "${flw.name}" للتوفر.`)
          : (githubToken ? `تم تحديد "${flw.name}" كـ «نفد — سيتوفر قريباً» وجارٍ النشر...` : `تم تحديد "${flw.name}" كـ «نفد — سيتوفر قريباً».`));
        syncDataToGitHub();
        return;
      }
      const stockBtn = e.target.closest('[data-edit-flower-stock]');
      if (stockBtn) {
        const id = stockBtn.getAttribute('data-edit-flower-stock');
        const type = stockBtn.getAttribute('data-flower-type');
        const flw = (state.flowers[type] || []).find((f) => String(f.id) === String(id));
        if (!flw) return;
        const currentVal = hasLimitedStock(flw) ? String(flw.stock) : '';
        const input = prompt(`أدخل الكمية المتوفرة لـ "${flw.name}" (اتركه فارغاً لجعله متوفراً دائماً):`, currentVal);
        if (input === null) return;
        const trimmed = input.trim();
        if (trimmed === '') {
          delete flw.stock;
        } else {
          const num = Math.max(0, Number(trimmed));
          if (Number.isNaN(num)) {
            showToast('يرجى إدخال رقم صحيح.');
            return;
          }
          flw.stock = num;
          if ((state.builderCounts[flw.id] || 0) > num) {
            state.builderCounts[flw.id] = num;
          }
        }
        saveFlowers();
        renderBuilderFlowers();
        renderBuilderSummary();
        renderMerchantLists();
        showToast(githubToken ? 'تم تحديث كمية الوردة وجارٍ النشر...' : 'تم تحديث كمية الوردة.');
        syncDataToGitHub();
        return;
      }
      const btn = e.target.closest('[data-del-flower]');
      if (!btn) return;
      const id = btn.getAttribute('data-del-flower');
      const type = btn.getAttribute('data-flower-type');
      state.flowers[type] = state.flowers[type].filter((f) => f.id !== id);
      delete state.builderCounts[id];
      saveFlowers();
      renderBuilderFlowers();
      renderBuilderSummary();
      renderMerchantLists();
      showToast(githubToken ? 'تم الحذف وجارٍ التحديث للزبائن...' : 'تم حذف الوردة.');
      syncDataToGitHub();
    });

    function refreshDeliveryLogoPreviewUI() {
      const prev = document.getElementById('merchantDeliveryCompanyLogoPreview');
      const empty = document.getElementById('merchantDeliveryCompanyLogoEmpty');
      const clearBtn = document.getElementById('clearDeliveryLogoBtn');
      const logo = (STORE_CONFIG.deliveryCompanyLogo || '').trim();
      if (logo) {
        if (prev) { prev.src = logo; prev.classList.remove('hidden'); }
        if (empty) empty.classList.add('hidden');
        if (clearBtn) clearBtn.classList.remove('hidden');
      } else {
        if (prev) { prev.src = ''; prev.classList.add('hidden'); }
        if (empty) empty.classList.remove('hidden');
        if (clearBtn) clearBtn.classList.add('hidden');
      }
    }

    document.getElementById('merchantDeliveryCompanyLogo')?.addEventListener('change', async (e) => {
      const file = e.target.files && e.target.files[0];
      if (!file) return;
      try {
        const dataUrl = await readFileAsDataUrl(file, 320, 0.78);
        STORE_CONFIG.deliveryCompanyLogo = dataUrl;
        refreshDeliveryLogoPreviewUI();
        showToast('تم تحميل الشعار — اضغط حفظ الإعدادات لنشره.');
      } catch (_) {
        showToast('تعذر تحميل صورة الشعار، جرّب صورة أخرى.');
      }
    });

    document.getElementById('clearDeliveryLogoBtn')?.addEventListener('click', () => {
      STORE_CONFIG.deliveryCompanyLogo = '';
      const inp = document.getElementById('merchantDeliveryCompanyLogo');
      if (inp) inp.value = '';
      refreshDeliveryLogoPreviewUI();
    });

    document.getElementById('storeConfigForm').addEventListener('submit', async (e) => {
      e.preventDefault();
      STORE_CONFIG.whatsappNumber = document.getElementById('merchantWhatsapp').value.trim();
      STORE_CONFIG.whatsappNumber2 = (document.getElementById('merchantWhatsapp2')?.value || '').trim();
      STORE_CONFIG.whatsapp2Label = (document.getElementById('merchantWhatsapp2Label')?.value || '').trim() || 'المنسق الثاني';
      STORE_CONFIG.promoBannerEnabled = Boolean(document.getElementById('merchantPromoBannerEnabled')?.checked);
      STORE_CONFIG.promoBannerText = (document.getElementById('merchantPromoBannerText')?.value || '').trim();
      STORE_CONFIG.promoBannerStyle = (document.getElementById('merchantPromoBannerStyle')?.value || 'gold').trim();
      STORE_CONFIG.promoBannerLink = (document.getElementById('merchantPromoBannerLink')?.value || '').trim();
      STORE_CONFIG.deliveryWhatsapp = (document.getElementById('merchantDeliveryWhatsapp')?.value || '').trim() || '963986754138';
      STORE_CONFIG.deliveryCompanyName = (document.getElementById('merchantDeliveryCompanyName')?.value || '').trim();
      STORE_CONFIG.channelUrl = document.getElementById('merchantChannelUrl').value.trim();
      STORE_CONFIG.instagramUrl = document.getElementById('merchantInstagramUrl').value.trim();
      STORE_CONFIG.facebookUrl = document.getElementById('merchantFacebookUrl').value.trim();
      const vsIn = document.getElementById('merchantVisitorScriptUrl'); if (vsIn) STORE_CONFIG.visitorScriptUrl = vsIn.value.trim();
      const annRaw = (document.getElementById('merchantAnnouncementTexts')?.value || '');
      STORE_CONFIG.announcementTexts = annRaw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
      STORE_CONFIG.announcementSeconds = Math.max(1, Math.min(60, Number(document.getElementById('merchantAnnouncementSeconds')?.value || 4) || 4));
      STORE_CONFIG.openTime = document.getElementById('merchantOpenTime')?.value || '11:00';
      STORE_CONFIG.closeTime = document.getElementById('merchantCloseTime')?.value || '21:00';
      STORE_CONFIG.featuredNewEnabled = Boolean(document.getElementById('merchantFeaturedNewEnabled')?.checked);
      STORE_CONFIG.featuredNewProductId = String(document.getElementById('merchantFeaturedNewProductId')?.value || '');
      try { sessionStorage.removeItem('rosemary_new_arrival_closed'); } catch (_) {}
      if (typeof renderAnnouncementBar === 'function') renderAnnouncementBar();
      if (typeof updateStoreHoursBadge === 'function') updateStoreHoursBadge();
      if (typeof syncSocialLinks === 'function') syncSocialLinks();
      const newPin = document.getElementById('merchantNewPin').value.trim();
      if (newPin) {
        STORE_CONFIG.merchantPin = newPin;
        STORE_CONFIG.merchantPinHash = await hashPin(newPin);
        document.getElementById('merchantNewPin').value = '';
      }
      const tokenVal = document.getElementById('merchantGithubToken').value.trim();
      githubToken = tokenVal;
      try {
        if (tokenVal) localStorage.setItem('rosemary_github_token_v1', tokenVal);
        else localStorage.removeItem('rosemary_github_token_v1');
      } catch (_) {}
      saveConfig();
      showToast(githubToken ? 'تم حفظ الإعدادات وجارٍ النشر للزبائن...' : 'تم حفظ الإعدادات بنجاح.');
      syncDataToGitHub();
    });

    function getTodayDateStamp() {
      const d = new Date();
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${y}-${m}-${day}`;
    }

    function escapeCsvCell(val) {
      const s = String(val ?? '').replace(/\r?\n/g, ' ');
      return (s.includes(',') || s.includes('"') || s.includes(';')) ? `"${s.replace(/"/g, '""')}"` : s;
    }

    document.getElementById('downloadDataJsonBtn').addEventListener('click', () => {
      const stamp = getTodayDateStamp();
      const fname = `data-backup-${stamp}.json`;
      const blob = new Blob([JSON.stringify(buildPublicPayload())], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`تم تنزيل النسخة الاحتياطية: ${fname}`);
    });

    document.getElementById('topExportCsvBtn')?.addEventListener('click', () => {
      const headers = ['النوع', 'القسم', 'المعرف', 'الاسم', 'السعر (ل.س)', 'الكمية/الحالة', 'جاهز الآن', 'رابط الصورة'];
      const rows = [headers.map(escapeCsvCell).join(',')];
      (state.products || []).forEach((p) => {
        const stockText = hasLimitedStock(p) ? String(Number(p.stock)) : 'متوفر دائماً';
        const priceText = p.category === 'showcase' ? 'معرض' : String(Number(p.price || 0));
        const readyText = (p.readyNow === true || p.readyNow === 'true' || p.readyNow === 1 || p.readyNow === '1') && p.category !== 'showcase' ? 'نعم' : 'لا';
        rows.push(['منتج كتالوج', CATEGORY_LABELS[p.category] || p.category || '', p.id || '', p.name || '', priceText, stockText, readyText, p.image || ''].map(escapeCsvCell).join(','));
      });
      const typeMap = { natural: 'ورد طبيعي', artificial: 'ورد صناعي', wedding: 'مسكة عروس' };
      ['natural', 'artificial', 'wedding'].forEach((tKey) => {
        ((state.flowers && state.flowers[tKey]) || []).forEach((f) => {
          const stockText = hasLimitedStock(f) ? String(Number(f.stock)) : 'متوفر دائماً';
          rows.push(['منشئ الباقات', typeMap[tKey], f.id || '', f.name || '', String(Number(f.price || 0)), stockText, 'لا', f.image || ''].map(escapeCsvCell).join(','));
        });
      });
      const stamp = getTodayDateStamp();
      const fname = `rosemary-inventory-${stamp}.csv`;
      const blob = new Blob(['\uFEFF' + rows.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = fname;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast(`تم تصدير جدول المخزون: ${fname} (${rows.length - 1} صنف)`);
    });

    document.getElementById('merchantProductList')?.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-quick-prod-save]');
      if (!saveBtn) return;
      const id = saveBtn.getAttribute('data-quick-prod-save');
      const card = saveBtn.closest('div.flex.flex-col');
      const priceInput = card?.querySelector('[data-quick-prod-price]');
      const stockInput = card?.querySelector('[data-quick-prod-stock]');
      const prod = (state.products || []).find((p) => String(p.id) === String(id));
      if (!prod || !priceInput) return;
      const newPrice = Number(priceInput.value);
      if (isNaN(newPrice) || newPrice < 0) {
        showToast('⚠️ أدخل سعراً صحيحاً (0 أو أكثر).');
        return;
      }
      prod.price = newPrice;
      const rawStock = (stockInput?.value ?? '').trim();
      if (rawStock === '') {
        delete prod.stock;
      } else {
        const sVal = Math.max(0, Math.floor(Number(rawStock)));
        if (!isNaN(sVal)) prod.stock = sVal;
      }
      saveProducts();
      renderMerchantLists();
      showToast(`تم حفظ «${autoCorrectArabic(prod.name)}» محلياً — اضغط «نشر الآن» لظهوره للزبائن.`);
    });

    document.getElementById('merchantFlowerList')?.addEventListener('click', (e) => {
      const saveBtn = e.target.closest('[data-quick-flower-save]');
      if (!saveBtn) return;
      const id = saveBtn.getAttribute('data-quick-flower-save');
      const fType = saveBtn.getAttribute('data-flower-type');
      const card = saveBtn.closest('div.flex.flex-col');
      const priceInput = card?.querySelector('[data-quick-flower-price]');
      const stockInput = card?.querySelector('[data-quick-flower-stock]');
      const arr = (state.flowers && state.flowers[fType]) || [];
      const flw = arr.find((f) => String(f.id) === String(id));
      if (!flw || !priceInput) return;
      const newPrice = Number(priceInput.value);
      if (isNaN(newPrice) || newPrice < 0) {
        showToast('⚠️ أدخل سعراً صحيحاً (0 أو أكثر).');
        return;
      }
      flw.price = newPrice;
      const rawStock = (stockInput?.value ?? '').trim();
      if (rawStock === '') {
        delete flw.stock;
      } else {
        const sVal = Math.max(0, Math.floor(Number(rawStock)));
        if (!isNaN(sVal)) flw.stock = sVal;
      }
      saveFlowers();
      renderMerchantLists();
      showToast(`تم حفظ «${autoCorrectArabic(flw.name)}» محلياً — اضغط «نشر الآن» لظهوره للزبائن.`);
    });


    const appendRuleBtn = document.getElementById('appendPresetRuleBtn');
    if (appendRuleBtn) {
      appendRuleBtn.addEventListener('click', () => {
        const sel = document.getElementById('presetFlowerSelect');
        const qtyEl = document.getElementById('presetFlowerQty');
        const input = document.getElementById('newPresetRulesText');
        if (!sel || !sel.value || !input) return;
        const qty = Math.max(1, parseInt(qtyEl?.value || '1', 10) || 1);
        const chunk = `${qty} ${sel.value}`;
        input.value = input.value.trim() ? `${input.value.trim()} + ${chunk}` : chunk;
      });
    }

    const addPresetForm = document.getElementById('addBouquetPresetForm');
    if (addPresetForm) {
      addPresetForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const tab = document.getElementById('newPresetTab')?.value || 'natural';
        const title = document.getElementById('newPresetTitle').value.trim();
        const wrapColor = document.getElementById('newPresetWrap').value.trim();
        const rulesText = document.getElementById('newPresetRulesText').value.trim();
        const fileInput = document.getElementById('newPresetImage');
        const file = fileInput.files && fileInput.files[0];

        const rules = parsePresetRulesText(rulesText);
        if (!rules.length || !file) {
          showToast('يرجى إدخال شروط الورد واختيار صورة الباقة.');
          return;
        }

        let image = '';
        try {
          image = (pendingImageCache['newPresetImage'] && pendingImageCache['newPresetImage'].file === file) ? pendingImageCache['newPresetImage'].dataUrl : await readFileAsDataUrl(file, 560, 0.65);
        } catch (err) {
          showToast('تعذر قراءة الصورة، جرّب صورة أخرى.');
          return;
        }
        if (!Array.isArray(state.bouquetPresets)) state.bouquetPresets = [];
        state.bouquetPresets.unshift({
          id: 'preset-' + Date.now(),
          tab,
          title,
          wrapColor,
          rules,
          image
        });
        saveCatalogState();
        renderMerchantPresetList();
        renderBuilderSummary();
        addPresetForm.reset();
        delete pendingImageCache['newPresetImage'];
        document.getElementById('newPresetImgPreview')?.classList.add('hidden');
        document.getElementById('newPresetImgPreviewEmpty')?.classList.remove('hidden');
        document.getElementById('newPresetImgStatus')?.classList.add('hidden');
        showToast('تم حفظ صورة المعاينة بنجاح!');
        syncDataToGitHub(true);
      });
    }

    document.getElementById('addPromoCodeForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const code = document.getElementById('newPromoCode').value.trim();
      const percent = Number(document.getElementById('newPromoPercent').value);
      const duration = document.getElementById('newPromoDuration').value;
      if (!code || !(percent > 0 && percent < 100)) {
        showToast('يرجى إدخال كود صحيح ونسبة حسم بين 1 و 99.');
        return;
      }
      const now = Date.now();
      let expiresAt = null;
      if (duration === 'week') expiresAt = now + 7 * 24 * 60 * 60 * 1000;
      else if (duration === 'month') expiresAt = now + 30 * 24 * 60 * 60 * 1000;

      const cleanNewCode = code.toLowerCase();
      try {
        const used = getUsedPromos().filter((u) => u !== cleanNewCode);
        localStorage.setItem('rosemary_used_promos_v1', JSON.stringify(used));
      } catch (_) {}
      state.promoCodes = state.promoCodes.filter((p) => String(p.code).toLowerCase() !== cleanNewCode);
      state.promoCodes.unshift({ code, percent, duration, expiresAt, createdAt: now, active: true });
      savePromoCodes();
      renderMerchantPromoList();
      renderBuilderSummary();
      e.target.reset();
      showToast(`تم تفعيل كود الخصم ${code} بنسبة ${percent}%.`);
      if (typeof syncDataToGitHub === 'function' && (githubToken || localStorage.getItem('rosemary_github_token_v1'))) {
        syncDataToGitHub();
      }
    });

    document.getElementById('merchantPromoList').addEventListener('click', (e) => {
      const btn = e.target.closest('[data-del-promo]');
      if (!btn) return;
      const code = btn.getAttribute('data-del-promo');
      state.promoCodes = state.promoCodes.filter((p) => String(p.code) !== String(code));
      savePromoCodes();
      renderMerchantPromoList();
      renderBuilderSummary();
      showToast(`تم حذف كود الخصم ${code}.`);
      if (typeof syncDataToGitHub === 'function' && (githubToken || localStorage.getItem('rosemary_github_token_v1'))) {
        syncDataToGitHub();
      }
    });




    // Full-size Image Inspection Lightbox
    const imageZoomModal = document.getElementById('imageZoomModal');
    const imageZoomTarget = document.getElementById('imageZoomTarget');
    function openImageZoom(src) {
      if (!src || src.startsWith('data:image/gif;base64,R0lGODlhAQABAIAAAAAA')) return;
      imageZoomTarget.src = src;
      imageZoomModal.classList.remove('hidden');
      imageZoomModal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function closeImageZoom() {
      imageZoomModal.classList.add('hidden');
      imageZoomModal.classList.remove('flex');
    }
    document.getElementById('imageZoomCloseBtn')?.addEventListener('click', closeImageZoom);
    document.getElementById('imageZoomBackdrop')?.addEventListener('click', closeImageZoom);

    ['newProdImgPreview', 'newFlowerImgPreview', 'newPresetImgPreview', 'editProdImgPreview', 'editFlowerImgPreview', 'editPresetImgPreview'].forEach((pid) => {
      document.getElementById(pid)?.addEventListener('click', (e) => {
        openImageZoom(e.currentTarget.src);
      });
    });

    // Also allow clicking any thumbnail in the saved products/flowers/presets lists to zoom
    ['merchantProductList', 'merchantFlowerList', 'merchantPresetList'].forEach((listId) => {
      document.getElementById(listId)?.addEventListener('click', (e) => {
        const img = e.target.closest('img');
        if (img && img.src) {
          e.stopPropagation();
          openImageZoom(img.src);
        }
      });
    });


    function populateEditPresetFlowerSelect(tab) {
      const activeTab = tab || document.getElementById('editPresetTab')?.value || '';
      populateFilteredPresetFlowers('editPresetFlowerSelect', activeTab);
    }

    function openEditPresetModal(preset) {
      const detectedTab = inferPresetTab(preset) || 'natural';
      const tabEl = document.getElementById('editPresetTab');
      if (tabEl) tabEl.value = detectedTab;
      populateEditPresetFlowerSelect(detectedTab);
      document.getElementById('editPresetId').value = preset.id;
      document.getElementById('editPresetTitle').value = preset.title || '';
      document.getElementById('editPresetWrap').value = preset.wrapColor || '';
      document.getElementById('editPresetRulesText').value = formatPresetRules(preset.rules || []);
      document.getElementById('editPresetImgPreview').src = safeImageUrl(preset.image);
      document.getElementById('editPresetImage').value = '';
      delete pendingImageCache['editPresetImage'];
      const modal = document.getElementById('editPresetModal');
      modal.classList.remove('hidden');
      modal.classList.add('flex');
      if (window.lucide) lucide.createIcons();
    }
    function closeEditPresetModal() {
      const modal = document.getElementById('editPresetModal');
      modal.classList.add('hidden');
      modal.classList.remove('flex');
    }

    document.getElementById('editAppendPresetRuleBtn')?.addEventListener('click', () => {
      const sel = document.getElementById('editPresetFlowerSelect');
      const qtyInput = document.getElementById('editPresetFlowerQty');
      const rulesInput = document.getElementById('editPresetRulesText');
      if (!sel || !qtyInput || !rulesInput || !sel.value) return;
      const qty = Math.max(1, Number(qtyInput.value) || 1);
      const piece = `${qty} ${sel.value}`;
      const existing = rulesInput.value.trim();
      rulesInput.value = existing ? `${existing} + ${piece}` : piece;
    });
    document.getElementById('editClearPresetRulesBtn')?.addEventListener('click', () => {
      const rulesInput = document.getElementById('editPresetRulesText');
      if (rulesInput) rulesInput.value = '';
    });

    document.getElementById('editPresetCloseBtn')?.addEventListener('click', closeEditPresetModal);
    document.getElementById('editPresetBackdrop')?.addEventListener('click', closeEditPresetModal);
    document.getElementById('editPresetForm')?.addEventListener('submit', async (e) => {
      e.preventDefault();
      const id = document.getElementById('editPresetId').value;
      const preset = state.bouquetPresets.find((p) => String(p.id) === String(id));
      if (!preset) return;
      const rulesText = document.getElementById('editPresetRulesText').value.trim();
      const rules = parsePresetRulesText(rulesText);
      if (!rules.length) {
        showToast('يرجى إدخال شروط الورد والأعداد بشكل صحيح (مثال: 10 جوري + 5 جبسفيلا).');
        return;
      }
      preset.tab = document.getElementById('editPresetTab')?.value || inferPresetTab(preset) || 'natural';
      preset.title = document.getElementById('editPresetTitle').value.trim();
      preset.wrapColor = document.getElementById('editPresetWrap').value.trim();
      preset.rules = rules;
      const fileInput = document.getElementById('editPresetImage');
      const imgFile = fileInput.files && fileInput.files[0];
      if (imgFile) {
        try {
          preset.image = (pendingImageCache['editPresetImage'] && pendingImageCache['editPresetImage'].file === imgFile)
            ? pendingImageCache['editPresetImage'].dataUrl
            : await readFileAsDataUrl(imgFile, 560, 0.65);
        } catch (_) {
          showToast('تعذر قراءة الصورة الجديدة، تم الإبقاء على الصورة السابقة.');
        }
      }
      saveCatalogState();
      renderMerchantPresetList();
      closeEditPresetModal();
      showToast(githubToken ? 'تم تعديل المعاينة وجارٍ النشر...' : 'تم تعديل صورة المعاينة بنجاح.');
      await syncDataToGitHub(true);
    });

    // Bind live immediate image previews
    bindImmediateImagePreview('newProdImage', 'newProdImgPreview', 'newProdImgStatus', 560, 0.62);
    bindImmediateImagePreview('newFlowerImage', 'newFlowerImgPreview', 'newFlowerImgStatus', 240, 0.60);
    bindImmediateImagePreview('newPresetImage', 'newPresetImgPreview', 'newPresetImgStatus', 560, 0.65);
    bindImmediateImagePreview('editProdImage', 'editProdImgPreview', null, 560, 0.62);
    bindImmediateImagePreview('editFlowerImage', 'editFlowerImgPreview', 'editPresetImgPreview', null, 240, 0.60);
    bindImmediateImagePreview('editPresetImage', 'editPresetImgPreview', null, 560, 0.65);

    // Safe no-op stubs for customer-only renderers
    function renderCatalog() {}
    function renderCategoryFilters() {}
    function tryOpenProductFromUrl() {}
    function renderFlowers() {}
    function renderBuilderFlowers() {}
    function renderCart() {}
    function renderBuilderSummary() {}
    function renderFeaturedNewPopup() {}
    function maybeShowNewArrivalModal() {}
    function applyStoreConfigToDom() {}
    function renderAnnouncement() {}
    function renderAnnouncementBar() {}
    function updateStoreHoursBadge() {}
    function syncSocialLinks() {}
    function syncSecondWaVisibility() {}
    function restoreCustomerProfile() {}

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

    function parseArabicOrEnglishNumber(str) {
      if (!str) return NaN;
      const normalized = String(str)
        .replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d))
        .replace(/[^\d.]/g, '');
      return normalized ? Number(normalized) : NaN;
    }

    document.getElementById('verifyOrderBtn')?.addEventListener('click', () => {
      const raw = (document.getElementById('verifyOrderInput')?.value || '').trim();
      const resBox = document.getElementById('verifyOrderResult');
      if (!resBox) return;
      resBox.classList.remove('hidden', 'bg-emerald-500/15', 'border', 'border-emerald-500/40', 'text-emerald-200', 'bg-rose-500/15', 'border-rose-500/40', 'text-rose-200');
      if (!raw) {
        resBox.classList.add('bg-rose-500/15', 'border', 'border-rose-500/40', 'text-rose-200');
        resBox.textContent = 'يرجى لصق نص رسالة الطلب أولاً.';
        return;
      }

      const codeMatch = raw.match(/(?:رمز التحقق من السعر|رمز التحقق)\s*:?\*?\s*:?\s*(RM-[A-Z0-9]{6})/i);
      if (!codeMatch) {
        resBox.classList.add('bg-rose-500/15', 'border', 'border-rose-500/40', 'text-rose-200');
        resBox.textContent = '⚠️ لم يتم العثور على رمز التحقق (RM-XXXXXX) في الرسالة. قد تكون الرسالة قديمة أو تم حذف الرمز منها.';
        return;
      }
      const receivedCode = codeMatch[1].toUpperCase();

      const itemLines = [];
      const blocks = raw.split(/─{4,}/);
      for (const blk of blocks) {
        if (!/(?:باقة مصممة|منتج جاهز)/.test(blk)) continue;
        const nameQtyMatch = blk.match(/\*([^\*\n]+?)\*[^\n]*?العدد\s*:?\s*\*?(\d+)/);
        const priceMatch = blk.match(/السعر\s*:?\*?\s*\*?([^\n\r*]+)/);
        if (nameQtyMatch && priceMatch) {
          const name = nameQtyMatch[1].trim();
          const qty = Number(nameQtyMatch[2]);
          const lineTotal = parseArabicOrEnglishNumber(priceMatch[1]);
          if (name && qty > 0 && !isNaN(lineTotal)) {
            itemLines.push({ name, qty, price: lineTotal / qty, lineTotal });
          }
        }
      }
      if (!itemLines.length) {
        const itemRegex = /^\s*\d+\.\s+(.+?)\s+(?:×|—\s*العدد|العدد:?)\s+(\d+)\s*=\s*([^\n\r]+)/gm;
        let m;
        while ((m = itemRegex.exec(raw)) !== null) {
          const name = m[1].trim();
          const qty = Number(m[2]);
          const lineTotal = parseArabicOrEnglishNumber(m[3]);
          if (name && qty > 0 && !isNaN(lineTotal)) {
            itemLines.push({ name, qty, price: lineTotal / qty, lineTotal });
          }
        }
      }

      const newAfterMatch = raw.match(/المجموع النهائي بعد الحسم\s*:?\*?\s*\*?([^\n\r*]+)/);
      const newBeforeMatch = raw.match(/\*?المجموع\*?\s*:?\*?\s*\*?([^\n\r*]+)/);
      const oldAfterMatch = raw.match(/السعر بعد الخصم:\s*([^\n\r]+)/);
      const oldBeforeMatch = raw.match(/السعر قبل الخصم:\s*([^\n\r]+)/);
      const oldPlainMatch = raw.match(/المجموع \(قبل أجرة التوصيل\):\s*([^\n\r]+)/);

      let finalTotal = NaN;
      let originalSubtotal = NaN;
      if (newAfterMatch) {
        finalTotal = parseArabicOrEnglishNumber(newAfterMatch[1]);
        originalSubtotal = newBeforeMatch ? parseArabicOrEnglishNumber(newBeforeMatch[1]) : finalTotal;
      } else if (oldAfterMatch) {
        finalTotal = parseArabicOrEnglishNumber(oldAfterMatch[1]);
        originalSubtotal = oldBeforeMatch ? parseArabicOrEnglishNumber(oldBeforeMatch[1]) : finalTotal;
      } else if (newBeforeMatch) {
        finalTotal = parseArabicOrEnglishNumber(newBeforeMatch[1]);
        originalSubtotal = finalTotal;
      } else if (oldPlainMatch) {
        finalTotal = parseArabicOrEnglishNumber(oldPlainMatch[1]);
        originalSubtotal = finalTotal;
      }

      if (!itemLines.length || isNaN(finalTotal)) {
        resBox.classList.add('bg-rose-500/15', 'border', 'border-rose-500/40', 'text-rose-200');
        resBox.textContent = '⚠️ تعذّر قراءة بنود الطلب أو المجموع من النص. تأكد من لصق الرسالة كاملة كما وردت في واتساب.';
        return;
      }

      const expectedCode = computeOrderVerifyCode(itemLines, finalTotal, originalSubtotal);
      const printFeeMatch = raw.match(/الإهداء المطبوع\s*:?\*?\s*([^\n\r]+)/);
      const printFeeLine = printFeeMatch ? `<br>• الإهداء المطبوع: ${escapeHtml(printFeeMatch[1].replace(/\*/g, '').trim())}` : '';
      const itemsSummary = itemLines.map((it) => `• ${escapeHtml(it.name)} × ${it.qty} = ${formatPrice(it.lineTotal)}`).join('<br>') + printFeeLine;
      if (expectedCode === receivedCode) {
        resBox.classList.add('bg-emerald-500/15', 'border', 'border-emerald-500/40', 'text-emerald-200');
        resBox.innerHTML = `✅ <strong>الرسالة أصلية وسليمة تماماً!</strong><br>الرمز (${receivedCode}) يطابق الأصناف والمجموع (${formatPrice(finalTotal)}):<div class="mt-2 pt-2 border-t border-emerald-500/25 text-[11px] opacity-90">${itemsSummary}</div>`;
      } else {
        resBox.classList.add('bg-rose-500/15', 'border', 'border-rose-500/40', 'text-rose-200');
        resBox.innerHTML = `⚠️ <strong>تنبيه: تم تعديل محتوى الرسالة أو الأسعار!</strong><br>الرمز الموجود (${receivedCode}) لا يطابق المحسوب للأصناف والمجموع المكتوب. يرجى مراجعة الأسعار يدوياً.<div class="mt-2 pt-2 border-t border-rose-500/25 text-[11px] opacity-90">${itemsSummary}</div>`;
      }
    });

    document.getElementById('clearVerifyOrderBtn')?.addEventListener('click', () => {
      const inp = document.getElementById('verifyOrderInput');
      const resBox = document.getElementById('verifyOrderResult');
      if (inp) inp.value = '';
      if (resBox) resBox.classList.add('hidden');
    });

    // Initialize Admin Dashboard
    (async () => {
      if (typeof loadPublicDataJson === 'function') {
        await loadPublicDataJson();
      }
      renderMerchantLists();
      if (window.lucide) lucide.createIcons();
      openMerchantLockModal();
    })();

    document.getElementById('manualPublishBtn')?.addEventListener('click', async () => {
      if (!githubToken) {
        showToast('أدخل رمز GitHub Token أولاً في إعدادات التواصل ثم اضغط حفظ.');
        return;
      }
      const btn = document.getElementById('manualPublishBtn');
      if (btn) btn.disabled = true;
      updateGithubSyncBadge('⏳ جارٍ النشر على GitHub...', 'warn');
      try {
        await syncDataToGitHub(false);
      } finally {
        if (btn) btn.disabled = false;
      }
    });
    document.getElementById('topDownloadBackupBtn')?.addEventListener('click', () => {
      document.getElementById('downloadDataJsonBtn')?.click();
    });


    function syncShowcasePriceField(catId, priceId, descId) {
      const catEl = document.getElementById(catId);
      const priceEl = document.getElementById(priceId);
      const descEl = document.getElementById(descId);
      if (!catEl || !priceEl) return;
      const isSc = catEl.value === 'showcase';
      priceEl.required = !isSc;
      priceEl.placeholder = isSc ? 'بدون سعر (معرض)' : '4000';
      if (isSc && !priceEl.value) priceEl.value = '';
      if (descEl) descEl.required = !isSc;
    }
    document.getElementById('newProdCat')?.addEventListener('change', () => syncShowcasePriceField('newProdCat', 'newProdPrice', 'newProdDesc'));
    document.getElementById('editProdCat')?.addEventListener('change', () => syncShowcasePriceField('editProdCat', 'editProdPrice', 'editProdDesc'));
    syncShowcasePriceField('newProdCat', 'newProdPrice', 'newProdDesc');

    const MULTI_SIZE_TIERS = [
      { key: 'regular', label: 'باقة عادية' },
      { key: 'medium', label: 'باقة وسط' },
      { key: 'large', label: 'باقة كبيرة' },
      { key: 'royal', label: 'باقة ملكية' }
    ];

    function resetMultiSizeForm(prefix) {
      const toggle = document.getElementById(`${prefix}MultiSizeToggle`);
      const panel = document.getElementById(`${prefix}MultiSizePanel`);
      if (toggle) toggle.checked = false;
      if (panel) panel.classList.add('hidden');
      MULTI_SIZE_TIERS.forEach(({ key }) => {
        const pEl = document.getElementById(`${prefix}Size_${key}_price`);
        const rEl = document.getElementById(`${prefix}Size_${key}_roses`);
        const bEl = document.getElementById(`${prefix}Size_${key}_best`);
        const fEl = document.getElementById(`${prefix}Size_${key}_file`);
        const iEl = document.getElementById(`${prefix}Size_${key}_img`);
        const pvEl = document.getElementById(`${prefix}Size_${key}_preview`);
        const clrEl = document.getElementById(`${prefix}Size_${key}_clearImg`);
        if (pEl) pEl.value = '';
        if (rEl) rEl.value = '';
        if (bEl) bEl.checked = false;
        if (fEl) fEl.value = '';
        if (iEl) iEl.value = '';
        if (pvEl) { pvEl.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; pvEl.classList.add('hidden'); }
        if (clrEl) clrEl.classList.add('hidden');
      });
    }

    function populateMultiSizeForm(prefix, sizesArr) {
      resetMultiSizeForm(prefix);
      if (!Array.isArray(sizesArr) || !sizesArr.length) return false;
      let matchedAny = false;
      sizesArr.forEach((s) => {
        if (!s || !s.label) return;
        const found = MULTI_SIZE_TIERS.find((t) => t.label === String(s.label).trim());
        if (!found) return;
        matchedAny = true;
        const { key } = found;
        const pEl = document.getElementById(`${prefix}Size_${key}_price`);
        const rEl = document.getElementById(`${prefix}Size_${key}_roses`);
        const bEl = document.getElementById(`${prefix}Size_${key}_best`);
        const iEl = document.getElementById(`${prefix}Size_${key}_img`);
        const pvEl = document.getElementById(`${prefix}Size_${key}_preview`);
        const clrEl = document.getElementById(`${prefix}Size_${key}_clearImg`);
        if (pEl && Number(s.price) > 0) pEl.value = Number(s.price);
        if (rEl && Number(s.roseCount) > 0) rEl.value = Number(s.roseCount);
        if (bEl) bEl.checked = Boolean(s.bestValue);
        if (s.image && iEl) {
          iEl.value = s.image;
          if (pvEl) { pvEl.src = s.image; pvEl.classList.remove('hidden'); }
          if (clrEl) clrEl.classList.remove('hidden');
        }
      });
      if (matchedAny) {
        const toggle = document.getElementById(`${prefix}MultiSizeToggle`);
        const panel = document.getElementById(`${prefix}MultiSizePanel`);
        if (toggle) toggle.checked = true;
        if (panel) panel.classList.remove('hidden');
      }
      return matchedAny;
    }

    function readMultiSizeForm(prefix) {
      const toggle = document.getElementById(`${prefix}MultiSizeToggle`);
      if (!toggle || !toggle.checked) return null;
      const out = [];
      MULTI_SIZE_TIERS.forEach(({ key, label }) => {
        const priceVal = Number(document.getElementById(`${prefix}Size_${key}_price`)?.value || 0);
        if (!priceVal || priceVal <= 0) return;
        const rosesVal = Math.floor(Number(document.getElementById(`${prefix}Size_${key}_roses`)?.value || 0));
        const imgVal = String(document.getElementById(`${prefix}Size_${key}_img`)?.value || '').trim();
        const bestVal = Boolean(document.getElementById(`${prefix}Size_${key}_best`)?.checked);
        const obj = { label, price: priceVal };
        if (rosesVal > 0) obj.roseCount = rosesVal;
        if (imgVal) obj.image = imgVal;
        if (bestVal) obj.bestValue = true;
        out.push(obj);
      });
      return out;
    }

    ['new', 'edit'].forEach((prefix) => {
      document.getElementById(`${prefix}MultiSizeToggle`)?.addEventListener('change', (e) => {
        document.getElementById(`${prefix}MultiSizePanel`)?.classList.toggle('hidden', !e.target.checked);
      });
      MULTI_SIZE_TIERS.forEach(({ key }) => {
        const fileEl = document.getElementById(`${prefix}Size_${key}_file`);
        const imgEl = document.getElementById(`${prefix}Size_${key}_img`);
        const pvEl = document.getElementById(`${prefix}Size_${key}_preview`);
        const clrEl = document.getElementById(`${prefix}Size_${key}_clearImg`);
        fileEl?.addEventListener('change', async () => {
          const f = fileEl.files && fileEl.files[0];
          if (!f) return;
          try {
            const dataUrl = await readFileAsDataUrl(f, 560, 0.62);
            if (imgEl) imgEl.value = dataUrl;
            if (pvEl) { pvEl.src = dataUrl; pvEl.classList.remove('hidden'); }
            if (clrEl) clrEl.classList.remove('hidden');
          } catch (_) {
            showToast('تعذر قراءة صورة الحجم، جرّب صورة أخرى.');
          }
        });
        clrEl?.addEventListener('click', () => {
          if (fileEl) fileEl.value = '';
          if (imgEl) imgEl.value = '';
          if (pvEl) { pvEl.src = 'data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7'; pvEl.classList.add('hidden'); }
          clrEl.classList.add('hidden');
        });
      });
    });
