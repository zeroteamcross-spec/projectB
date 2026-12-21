import { notificationService } from "../services/notificationService.js";
import { showToast } from "../../../ui/primitives/toast.js";
import { NotificationIcon } from "./notificationIcon.js";
import { navigateToLink } from "../utils/navigateToLink.js";
import { notificationDisplay } from "../utils/notificationText.js";
import { notificationRelativeTime } from "../utils/notificationTime.js";

export function NotificationItem({
  item = {},
  onNavigate = null,
  onClose = null,
} = {}) {
  const article = document.createElement("article");
  article.className = "pb-notification-item";
  article.id = `ntf_item_${safeId(item.id)}`;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "pb-notification-item__button";
  button.addEventListener("click", async () => {
    const unread = !readFlag(item);

    try {
      if (unread && item.id) {
        await notificationService.markRead(item.id);
      }

      const link = item.linkUrl ?? item.link_url ?? "";
      if (link) {
        onClose?.();
        navigateToLink(link, onNavigate);
      }
    } catch (error) {
      showToast(error.message || "Gagal menandai notifikasi.", { type: "error" });
    }
  });

  const dot = document.createElement("span");
  dot.className = readFlag(item)
    ? "pb-notification-item__dot pb-notification-item__dot--hidden"
    : "pb-notification-item__dot";
  dot.setAttribute("aria-hidden", "true");

  const content = document.createElement("section");
  content.className = "pb-notification-item__content";
  // Jenis lain tampil apa adanya; dua jenis marketing memakai kata halaman marketing.
  const display = notificationDisplay(item);
  content.append(
    textNode("h3", display.title),
    textNode("p", display.summary),
  );

  const time = textNode("span", notificationRelativeTime(item.createdAt ?? item.created_at));
  time.className = "pb-notification-item__time";

  button.append(dot, NotificationIcon({ item }), content, time);
  article.append(button);
  return article;
}

function readFlag(item = {}) {
  return Boolean(item.isRead ?? item.is_read);
}

function textNode(tagName, text) {
  const node = document.createElement(tagName);
  node.textContent = text ?? "";
  return node;
}

function safeId(value) {
  return String(value ?? "unknown")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "") || "unknown";
}
