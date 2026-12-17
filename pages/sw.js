/* Service worker: nhận thông báo nhắc học (Web Push) và mở trang Học tập khi bấm vào. */
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));

const HOME = new URL("../index.html#hoc", self.registration.scope).href;

self.addEventListener("push", e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch { d = { body: e.data && e.data.text() }; }
  e.waitUntil(self.registration.showNotification(d.title || "HSK 4 · Đến giờ học rồi!", {
    body: d.body || "Mở bài học hôm nay nhé.",
    icon: new URL("icon.svg", self.registration.scope).href,
    tag: "hsk4-reminder",
    renotify: true,
    data: { url: d.url || HOME },
  }));
});

self.addEventListener("notificationclick", e => {
  e.notification.close();
  const url = (e.notification.data && e.notification.data.url) || HOME;
  e.waitUntil((async () => {
    const wins = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    const w = wins.find(c => c.url.split("#")[0] === url.split("#")[0]);
    if (w) { await w.focus(); return w.navigate ? w.navigate(url) : null; }
    return self.clients.openWindow(url);
  })());
});
