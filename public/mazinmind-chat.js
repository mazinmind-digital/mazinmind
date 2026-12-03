(function () {
  "use strict";

  if (window.__MAZINMIND_CHAT_LOADED__) return;
  window.__MAZINMIND_CHAT_LOADED__ = true;

  var script = document.currentScript;
  if (!script) return;

  var source = new URL(script.src, window.location.href);
  var site = script.getAttribute("data-site") || window.location.hostname;
  var mode = script.getAttribute("data-mode") || "visitor";
  var title = script.getAttribute("data-title") || "MazinMind Chat";
  var frame = document.createElement("iframe");
  var button = document.createElement("button");
  var style = document.createElement("style");

  style.textContent = "#mazinmind-chat-launcher{position:fixed;right:20px;bottom:20px;z-index:2147483000;border:0;border-radius:999px;padding:14px 18px;background:linear-gradient(135deg,#39e6ef,#9e5cf7);color:#081017;font:700 14px/1.1 system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.28);cursor:pointer}#mazinmind-chat-frame{position:fixed;right:20px;bottom:78px;z-index:2147482999;width:min(390px,calc(100vw - 32px));height:min(700px,calc(100vh - 110px));border:0;border-radius:24px;box-shadow:0 18px 60px rgba(0,0,0,.35);background:#0c1018;display:none}@media(max-width:480px){#mazinmind-chat-launcher{right:12px;bottom:12px}#mazinmind-chat-frame{right:12px;bottom:68px;width:calc(100vw - 24px);height:calc(100vh - 88px)}}";
  document.head.appendChild(style);

  button.id = "mazinmind-chat-launcher";
  button.type = "button";
  button.textContent = title;
  button.setAttribute("aria-controls", "mazinmind-chat-frame");
  button.setAttribute("aria-expanded", "false");

  frame.id = "mazinmind-chat-frame";
  frame.title = title;
  frame.loading = "lazy";
  frame.src = source.origin + "/chat?embed=1&mode=" + encodeURIComponent(mode) + "&site=" + encodeURIComponent(site);
  frame.setAttribute("allow", "clipboard-write");

  button.addEventListener("click", function () {
    var isOpen = frame.style.display === "block";
    frame.style.display = isOpen ? "none" : "block";
    button.setAttribute("aria-expanded", String(!isOpen));
    button.textContent = isOpen ? title : "Close chat";
  });

  document.body.appendChild(frame);
  document.body.appendChild(button);
}());
