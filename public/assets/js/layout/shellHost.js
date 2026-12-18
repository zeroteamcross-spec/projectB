import { AppShell } from "./appShell.js";
import { PublicShell } from "./publicShell.js";
import { createReleaseUpdateButton } from "./releaseUpdateButton.js";
import { isMobileFrameRoute, setMobileFrameActive } from "./mobileFrame.js";
import { publicContextService } from "../modules/public/services/publicContextService.js";

export class ShellHost {
  constructor({ store } = {}) {
    this.store = store;
    this.shells = {
      public: new PublicShell({ store }),
      app: new AppShell({ store }),
    };
    this.root = document.createElement("div");
    this.activeShellName = null;
    this.activeShellNode = null;
    this.releaseUpdateButton = createReleaseUpdateButton(store);
    this.unsubscribe = null;
  }

  render() {
    this.activate("public");
    this.unsubscribe = this.store?.subscribe?.(() => {
      this.releaseUpdateButton.sync();
      this.syncMobileFrame();
    }) ?? null;
    return this.root;
  }

  contentOutlet() {
    const shellName = this.store?.get("app.currentRoute.route.shell", "public") ?? "public";
    this.activate(shellName);
    // Sebelum halaman dipasang, supaya halaman pembeli/showroom langsung
    // tergambar dalam kolom HP, tanpa sempat tampil versi desktop.
    this.syncMobileFrame();
    return this.shells[this.normalize(shellName)].contentOutlet();
  }

  /**
   * Halaman pembeli dan halaman showroom selalu tampil seperti di HP, di
   * layar lebar sebagai kolom di tengah (layout/mobileFrame.js).
   */
  syncMobileFrame() {
    const current = this.store?.get("app.currentRoute", null) ?? null;
    const shell = this.normalize(current?.route?.shell ?? "public");
    const role = shell === "app" ? this.shells.app.currentRoleAndPath().role : "";
    setMobileFrameActive(isMobileFrameRoute({
      name: current?.name ?? null,
      path: current?.path ?? "",
      shell,
      role,
      customDomainShowroom: Boolean(publicContextService.customDomainShowroomSlug()),
    }));
  }

  activate(shellName) {
    const normalized = this.normalize(shellName);

    if (this.activeShellName === normalized) {
      return;
    }

    this.activeShellName = normalized;
    this.activeShellNode = this.shells[normalized].render();
    // Tombol "Muat Ulang" sengaja tidak lagi ditempel ke DOM -- pengecekan
    // versi rilis di app.js tetap jalan di latar belakang (dipakai halaman
    // lain), tapi FAB-nya sendiri terlalu sering muncul saat halaman baru
    // dimuat dan mengganggu.
    this.root.replaceChildren(this.activeShellNode);
  }

  normalize(shellName) {
    return this.shells[shellName] ? shellName : "public";
  }

  dispose() {
    Object.values(this.shells).forEach((shell) => shell?.dispose?.());
    this.unsubscribe?.();
  }
}
