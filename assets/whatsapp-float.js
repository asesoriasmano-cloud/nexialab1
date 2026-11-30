/* Nexia Lab — Botón flotante de WhatsApp.
   Basta con incluir <script src="assets/whatsapp-float.js"></script> en cada página. */
(function () {
  if (window.__nexiaWaLoaded) return;
  window.__nexiaWaLoaded = true;

  var WA_URL = "https://wa.me/56965088060";

  var css = `
  .nx-wa{position:fixed;bottom:24px;right:24px;z-index:500;display:flex;align-items:center;cursor:pointer;text-decoration:none}
  .nx-wa-btn{width:56px;height:56px;background:#25d366;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px rgba(37,211,102,.45);transition:transform .25s,background .2s;flex-shrink:0;position:relative}
  .nx-wa:hover .nx-wa-btn{background:#1db954;transform:scale(1.08)}
  .nx-wa-btn svg{width:28px;height:28px;fill:#fff}
  .nx-wa-label{background:#0E1812;color:#fff;font-size:12px;font-weight:600;padding:8px 14px 8px 18px;border-radius:24px 0 0 24px;margin-right:-10px;white-space:nowrap;opacity:0;transform:translateX(10px);transition:opacity .25s,transform .25s;pointer-events:none;font-family:system-ui,-apple-system,sans-serif}
  .nx-wa:hover .nx-wa-label{opacity:1;transform:translateX(0)}
  .nx-wa-btn::after{content:'';position:absolute;width:56px;height:56px;border-radius:50%;border:2px solid rgba(37,211,102,.5);animation:nxPulse 2.2s ease-out infinite}
  @keyframes nxPulse{0%{transform:scale(1);opacity:.7}100%{transform:scale(1.7);opacity:0}}
  @media(max-width:640px){.nx-wa{right:16px}}
  `;
  var style = document.createElement("style");
  style.id = "nx-wa-styles";
  style.textContent = css;
  document.head.appendChild(style);

  var wrap = document.createElement("div");
  wrap.innerHTML = `
  <a href="${WA_URL}" target="_blank" rel="noopener" class="nx-wa" aria-label="WhatsApp">
    <span class="nx-wa-label">¿Hablamos?</span>
    <div class="nx-wa-btn">
      <svg viewBox="0 0 24 24"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
    </div>
  </a>`;
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
})();
