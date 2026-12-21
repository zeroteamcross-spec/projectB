export class PreloadManager {
  constructor({ store, cache, plans, bus } = {}) {
    this.store = store;
    this.cache = cache;
    this.plans = plans;
    this.bus = bus;
    this.controllers = new Set();
    // Satu janji per peran untuk boot(), dan satu per data (`peran.kunci`)
    // untuk ensure(). Pemanggil kedua mendapat janji yang sama, jadi data
    // yang sedang dimuat tidak diminta dua kali dan tetap bisa ditunggu.
    this.bootPromises = new Map();
    this.snapshotPromises = new Map();
    this.routeHydration = null;
  }

  plan(role) {
    return this.plans[role] ?? this.plans.buyer ?? { bootSnapshot: [] };
  }

  /**
   * Memuat seluruh data awal sebuah peran. Dipakai rute yang belum
   * menyebutkan data awal apa saja yang dibacanya (lihat ensureForRoute()).
   */
  boot(role = "buyer") {
    if (!this.bootPromises.has(role)) {
      const keys = (this.plan(role).bootSnapshot ?? []).map((item) => item.key);
      this.bootPromises.set(role, this.ensure(role, keys).then(() => {
        this.bus?.emit("preload:boot-complete", { role });
        return role;
      }));
    }

    return this.bootPromises.get(role);
  }

  /**
   * Memuat hanya data awal yang disebutkan. Data yang sudah dimuat atau
   * sedang dimuat tidak diminta ulang.
   */
  ensure(role, keys = []) {
    const items = this.plan(role).bootSnapshot ?? [];
    const tasks = [...new Set(keys)].map((key) => {
      const item = items.find((entry) => entry.key === key);
      if (!item) {
        return null;
      }

      const id = `${role}.${key}`;
      if (!this.snapshotPromises.has(id)) {
        this.snapshotPromises.set(id, this.loadSnapshot(role, item));
      }

      return this.snapshotPromises.get(id);
    });

    return Promise.allSettled(tasks);
  }

  /**
   * Data awal sebuah rute (A1 audit kecepatan 2026-12-18): yang dibaca
   * halaman itu ditunggu sebelum halaman dipasang, sedangkan data untuk
   * bingkai aplikasi (mis. Master Sidebar) dimuat tanpa ditunggu, karena
   * bingkainya menggambar ulang sendiri begitu datanya datang. Data peran
   * lain yang tidak dipakai halaman ini tidak dimuat sama sekali.
   */
  ensureForRoute(role, keys = []) {
    this.ensureBackground(role);
    return this.ensure(role, keys);
  }

  ensureBackground(role) {
    const keys = (this.plan(role).bootSnapshot ?? [])
      .filter((item) => item.background)
      .map((item) => item.key);

    if (keys.length) {
      this.ensure(role, keys);
    }
  }

  async hydrateRoute(route, context) {
    const items = route.preload?.working ?? [];
    this.routeHydration?.controllers.forEach((controller) => controller.abort());
    const hydration = { controllers: new Set() };
    this.routeHydration = hydration;

    try {
      return await Promise.allSettled(items.map((item) => this.loadWorking(route.workingStateKey, item, context, hydration)));
    } finally {
      if (this.routeHydration === hydration) {
        this.routeHydration = null;
      }
    }
  }

  async loadSnapshot(role, item) {
    const cacheKey = `${role}.${item.key}`;
    const cached = this.cache.read(cacheKey);

    if (cached) {
      this.store.patchState(`snapshot.${cacheKey}`, cached, "snapshot:cache-hit");
      if (!cached.stale) {
        return cached;
      }
    }

    if (typeof item.loader !== "function") {
      this.store.patchState(`snapshot.${cacheKey}`, {
        data: item.fallback ?? null,
        fetchedAt: 0,
        ttl: item.ttl ?? 300,
        version: item.version ?? cacheKey,
        stale: true,
      }, "snapshot:declared");
      return null;
    }

    const controller = new AbortController();
    this.controllers.add(controller);

    try {
      const data = await item.loader({ signal: controller.signal });
      const payload = this.cache.write(cacheKey, data, { ttl: item.ttl, version: item.version });
      this.store.patchState(`snapshot.${cacheKey}`, payload, "snapshot:loaded");
      return payload;
    } finally {
      this.controllers.delete(controller);
    }
  }

  async loadWorking(workingStateKey, item, context, hydration = null) {
    if (!workingStateKey || typeof item.loader !== "function") {
      return null;
    }

    const controller = new AbortController();
    this.controllers.add(controller);
    hydration?.controllers.add(controller);

    try {
      const data = await item.loader({ ...context, signal: controller.signal });
      if (hydration && this.routeHydration !== hydration) {
        return data;
      }

      this.store.patchState(`working.${workingStateKey}.${item.key}`, {
        data,
        hydratedAt: Date.now(),
      }, "working:hydrated");
      return data;
    } finally {
      this.controllers.delete(controller);
      hydration?.controllers.delete(controller);
    }
  }

  dispose() {
    this.controllers.forEach((controller) => controller.abort());
    this.controllers.clear();
    this.routeHydration = null;
  }
}
