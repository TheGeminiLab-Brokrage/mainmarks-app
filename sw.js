/* Main Marks, build 224. "Send later" was removed (Muhanad, 29 Nov 2026: "remove this function ( Send later )").
   This worker only ever showed its phone notification and never stored or served the app's files. A phone that
   registered it takes this file, and the worker lets itself go. */
self.addEventListener('install', function () { self.skipWaiting(); });
self.addEventListener('activate', function (e) { e.waitUntil(self.registration.unregister()); });
