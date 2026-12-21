import { deepClone } from "../utils/deepClone.js";
import { getByPath } from "../utils/objectPath.js";
import { captureFocus } from "../utils/focusPreservation.js";

// Bagian data yang perubahannya hanya dikirim ke pendengar yang memintanya
// (subscribe(..., { includeScoped: true })). Data notifikasi diperbarui
// berkali-kali (pemeriksaan berkala, tab kembali aktif), dan hanya modul
// notifikasi yang membacanya: tanpa ini setiap pembaruan notifikasi
// menggambar ulang seluruh halaman yang sedang terbuka (A9 audit kecepatan
// 2026-12-18).
const SCOPED_PATHS = ["modules.notifications"];

export function isScopedStatePath(path = "") {
  const value = String(path ?? "");
  return SCOPED_PATHS.some((scoped) => value === scoped || value.startsWith(`${scoped}.`));
}

/**
 * Salinan baru dari `source` dengan `value` di `path`: hanya objek di
 * sepanjang jalur itu yang disalin (dangkal), bagian lain dipakai bersama.
 * Aturan jalurnya sama dengan setByPath(): bagian jalur yang belum ada atau
 * bukan objek diganti objek kosong.
 */
export function copyAlongPath(source, path, value) {
  const keys = String(path).split(".").filter(Boolean);
  const root = { ...(source ?? {}) };
  let cursor = root;

  keys.slice(0, -1).forEach((key) => {
    const current = cursor[key];
    cursor[key] = current && typeof current === "object"
      ? (Array.isArray(current) ? [...current] : { ...current })
      : {};
    cursor = cursor[key];
  });

  cursor[keys[keys.length - 1]] = value;
  return root;
}

export class StateEngine {
  constructor(initialState = {}) {
    this.state = deepClone(initialState);
    // listener -> pilihan langganan.
    this.listeners = new Map();
  }

  registerModuleState(namespace, initialState = {}) {
    if (!namespace || this.get(namespace, undefined) !== undefined) {
      return;
    }

    this.patchState(namespace, initialState, "state:module-register");
  }

  getState() {
    return deepClone(this.state);
  }

  get(path = "", fallback = null) {
    if (!path) {
      return this.getState();
    }

    return getByPath(this.state, path, fallback);
  }

  setState(nextState, action = "state:set") {
    this.state = deepClone(typeof nextState === "function" ? nextState(this.getState()) : nextState);
    this.emit(action);
  }

  // Dulu seluruh data disalin dua kali setiap perubahan (sampai ratusan KB,
  // puluhan kali per halaman). Sekarang hanya nilai baru yang disalin (supaya
  // tetap terlepas dari objek milik pemanggil) dan objek di sepanjang
  // jalurnya; bagian lain dipakai bersama. Data yang dipegang pendengar
  // diperlakukan hanya-baca, sama seperti hasil get().
  patchState(path, value, action = "state:patch") {
    this.state = copyAlongPath(this.state, path, deepClone(value));
    this.emit(action, String(path ?? ""));
  }

  resetState(path = "", action = "state:reset") {
    if (!path) {
      this.state = {};
    } else {
      this.patchState(path, {}, action);
      return;
    }

    this.emit(action);
  }

  /**
   * @param {(state: object, action: string) => void} listener menerima data
   *        terkini (hanya-baca) dan nama aksinya.
   * @param {{ includeScoped?: boolean }} [options] includeScoped: ikut
   *        menerima perubahan di bagian data terbatas (SCOPED_PATHS).
   */
  subscribe(listener, options = {}) {
    this.listeners.set(listener, { includeScoped: options?.includeScoped === true });
    listener(this.state, "state:init");
    return () => this.unsubscribe(listener);
  }

  unsubscribe(listener) {
    this.listeners.delete(listener);
  }

  destroyWorkingState(key = "") {
    if (!key) {
      this.patchState("working", {}, "working:destroy-all");
      return;
    }

    this.patchState(`working.${key}`, null, "working:destroy");
  }

  destroyRuntimeState(key = "") {
    if (!key) {
      this.patchState("runtime", {}, "runtime:destroy-all");
      return;
    }

    this.patchState(`runtime.${key}`, null, "runtime:destroy");
  }

  emit(action, path = "") {
    const snapshot = this.state;
    const scoped = isScopedStatePath(path);
    // Listener (biasanya page.js) sering full re-render pada patchState
    // apapun, termasuk yang tidak terkait dengan apa yang sedang diketik
    // user -- capture fokus di sini supaya restore-nya generik untuk semua
    // subscriber, bukan cuma yang kebetulan mengetahui soal ini.
    const restoreFocus = captureFocus();
    // Salinan daftar: pendengar boleh berhenti/mulai berlangganan saat
    // dipanggil.
    [...this.listeners].forEach(([listener, options]) => {
      if (scoped && !options.includeScoped) {
        return;
      }
      if (!this.listeners.has(listener)) {
        return;
      }
      listener(snapshot, action);
    });
    restoreFocus();
  }
}
