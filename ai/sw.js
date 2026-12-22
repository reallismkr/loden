/* IOG AI Prompt Hub — Minimal Network-Passthrough Service Worker */
self.addEventListener("install", function () {
  self.skipWaiting();
});

self.addEventListener("activate", function (event) {
  event.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", function () {
  // Network passthrough (no cache interception)
});
