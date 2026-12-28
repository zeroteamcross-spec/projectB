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
    // Naik setiap kali akun yang login berganti (forgetAccountData()). Data
    // akun yang datang setelahnya milik akun sebelumnya dan dibuang.
    this.accountGeneration = 0;
  }

  /**
   * Akun yang login berganti tanpa memuat ulang halaman (keluar lalu masuk
   * dengan akun lain, Admin "Login sebagai"). Data awal semua peran kecuali
   * publik dilupakan, juga yang sedang dimuat, supaya halaman berikutnya
   * memuat data akun baru. Sebelumnya data seperti showroom pemilik tetap
   * terpakai sampai halaman dimuat ulang, sehingga link Marketing showroom
   * baru memakai alamat showroom akun sebelumnya (2026-12-28). Data publik
   * (katalog, slider beranda, lokasi) sama untuk semua akun, jadi tetap.
   */
  forgetAccountData() {
    this.accountGeneration += 1;
    [...this.snapshotPromises.keys()]
      .filter((id) => !id.startsWith("public."))
      .forEach((id) => this.snapshotPromises.delete(id));
    [...this.bootPromises.keys()]
      .filter((role) => role !== "public")
      .forEach((role) => this.bootPromises.delete(role));
    Object.keys(this.store.get("snapshot", {}) ?? {})
      .filter((role) => role !== "public")
      .forEach((role) => this.store.patchState(`snapshot.${role}`, {}, "snapshot:forget-account"));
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
    const generation = this.accountGeneration;

    try {
      const data = await item.loader({ signal: controller.signal });
      // Akun berganti selagi data ini dimuat: data ini milik akun sebelumnya.
      if (role !== "public" && generation !== this.accountGeneration) {
        return null;
      }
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
