import { createPageLifecycle } from "../../../core/lifecycle.js";
import { googleLoginService } from "../services/googleLoginService.js";
import { AuthSplitLayout, authHeading, authSecondaryButton } from "../components/authSplitLayout.js";

/**
 * /google-login: pilih jenis akun, lalu ke halaman login peran itu (tujuan
 * tombolnya sama seperti sebelumnya).
 */
export function GoogleLoginChooserPage() {
  let root = null;

  return createPageLifecycle({
    mount(context) {
      root = document.createElement("div");
      root.className = "min-w-0";
      render(root, context);
      return root;
    },
  });
}

function render(root, context) {
  const list = document.createElement("div");
  list.className = "pbauth-actions";
  googleLoginService.routes().forEach((config) => {
    const button = authSecondaryButton({
      id: `google_login_chooser_${config.slug}_button`,
      // Marketing: "Login sebagai Marketing" (atas permintaan); peran lain tetap.
      label: config.slug === "affiliate" ? "Login sebagai Marketing" : `Masuk sebagai ${config.label}`,
      onClick: () => context.router.navigate(`/google-login/${config.slug}`),
    });
    list.append(button);
  });

  root.replaceChildren(AuthSplitLayout({
    id: "google_login_chooser_frame",
    content: [authHeading({ title: "Masuk", hidden: true }), list],
    enter: true,
  }));
}
