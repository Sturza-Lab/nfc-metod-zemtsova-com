/* Согласие на аналитику + Яндекс Метрика. Общий модуль для сайтов (ФТК, НФК).
   Подключение: <script src="/consent.js" defer data-counter="ID" data-policy="/politika.html#analytics"
                data-accent="#1b6cb5" data-ink="#13233a" data-paper="#ffffff" data-line="#d6e0ea"></script>
   В <head> страницы до всех скриптов стоит заглушка ym (см. consent-stub.html): вызовы ym() до согласия никуда не идут.
   Пока человек не нажал «Да, можно», тег Метрики не загружается и cookie _ym не ставятся.
   Выбор хранится в localStorage под ключом consent-analytics. Изменить: ссылка с атрибутом data-kd-consent. */
(function () {
  "use strict";
  var me = document.currentScript;
  if (!me) { var all = document.getElementsByTagName("script"); for (var i = all.length - 1; i >= 0; i--) { if (/consent\.js/.test(all[i].src)) { me = all[i]; break; } } }
  if (!me) return;
  var ID = me.getAttribute("data-counter");
  if (!ID) return;
  var isEn = (document.documentElement.lang || "").toLowerCase().indexOf("en") === 0;
  var POLICY = me.getAttribute("data-policy") || (isEn ? "/en/privacy.html#analytics" : "/politika.html#analytics");
  var C = {
    accent: me.getAttribute("data-accent") || "#244c3c",
    ink: me.getAttribute("data-ink") || "#263d32",
    paper: me.getAttribute("data-paper") || "#ffffff",
    line: me.getAttribute("data-line") || "#d6ddd1"
  };
  var KEY = "consent-analytics";
  function read() { try { return localStorage.getItem(KEY); } catch (_) { return null; } }
  function write(v) { try { localStorage.setItem(KEY, v); } catch (_) {} }

  var started = false;
  function start(fresh) {
    if (started) return; started = true;
    window["disableYaCounter" + ID] = false;
    var q = (!fresh && window.ym && window.ym.a) ? window.ym.a.slice() : [];
    window.ym = function () { (window.ym.a = window.ym.a || []).push(arguments); };
    window.ym.a = q; window.ym.l = 1 * new Date();
    var s = document.createElement("script"); s.async = 1; s.src = "https://mc.yandex.ru/metrika/tag.js?id=" + ID;
    document.head.appendChild(s);
    window.ym(Number(ID), "init", { ssr: true, webvisor: false, clickmap: true, ecommerce: "dataLayer", referrer: document.referrer, url: location.href, accurateTrackBounce: true, trackLinks: true });
  }
  function stop() {
    window["disableYaCounter" + ID] = true; started = false;
    try {
      var host = location.hostname.replace(/^www\./, "");
      document.cookie.split(";").forEach(function (c) {
        var n = c.split("=")[0].trim();
        if (/^_ym/.test(n)) {
          ["", "; domain=" + location.hostname, "; domain=." + host].forEach(function (d) {
            document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
          });
        }
      });
    } catch (_) {}
    window.ym = function () {};
  }

  var CSS = ".kd-consent{position:fixed;z-index:2147483000;left:16px;bottom:16px;max-width:420px;width:calc(100% - 32px);box-sizing:border-box;" +
    "background:" + C.paper + ";color:" + C.ink + ";border:1px solid " + C.line + ";border-radius:20px;padding:20px 22px;box-shadow:0 14px 44px rgba(10,20,40,.18);" +
    "font-size:14px;line-height:1.6;font-family:inherit;opacity:0;transform:translateY(12px);transition:opacity .35s ease,transform .35s ease;text-align:left}" +
    ".kd-consent.is-in{opacity:1;transform:none}" +
    ".kd-consent .kd-c-t{font-size:18px;line-height:1.3;font-weight:600;margin:0 0 8px;color:inherit;text-transform:none;letter-spacing:0}" +
    ".kd-consent .kd-c-d{margin:0 0 14px;font-size:13px;line-height:1.6;color:inherit;opacity:.9;max-width:none}" +
    ".kd-consent a{color:" + C.accent + ";text-underline-offset:3px}" +
    ".kd-consent__row{display:flex;gap:10px;flex-wrap:wrap}" +
    ".kd-consent button{flex:1 1 140px;min-height:44px;border-radius:99px;border:1px solid " + C.accent + ";font-weight:600;font-size:14px;line-height:1.2;font-family:inherit;cursor:pointer;padding:12px 18px;letter-spacing:0;text-transform:none;margin:0}" +
    ".kd-consent__yes{background:" + C.accent + ";color:#fff}.kd-consent__yes:hover{filter:brightness(1.12)}" +
    ".kd-consent__no{background:transparent;color:" + C.accent + "}.kd-consent__no:hover{background:rgba(127,127,127,.12)}" +
    ".kd-consent button:focus-visible,.kd-consent a:focus-visible{outline:3px solid " + C.accent + ";outline-offset:3px}" +
    "@media (max-width:520px){.kd-consent{left:12px;right:12px;bottom:12px;width:auto;max-width:none;padding:18px}}" +
    "@media (prefers-reduced-motion:reduce){.kd-consent{transition:none}}";
  var box = null;
  function closeBox() { if (!box) return; var b = box; box = null; b.classList.remove("is-in"); setTimeout(function () { if (b.parentNode) b.parentNode.removeChild(b); }, 380); }
  function choose(v) { write(v); closeBox(); if (v === "yes") start(true); else stop(); }
  function show() {
    if (box) return;
    if (!document.getElementById("kd-consent-css")) { var st = document.createElement("style"); st.id = "kd-consent-css"; st.textContent = CSS; document.head.appendChild(st); }
    box = document.createElement("div"); box.className = "kd-consent"; box.setAttribute("role", "dialog");
    box.setAttribute("aria-labelledby", "kd-c-t"); box.setAttribute("aria-describedby", "kd-c-d");
    box.innerHTML = isEn
      ? "<p class=\"kd-c-t\" id=\"kd-c-t\">May we measure how you use this site?</p>" +
        "<p class=\"kd-c-d\" id=\"kd-c-d\">This helps us see which pages are useful and improve the site. We use Yandex Metrika for this. " +
        "We do not record your screen or send anything you type into forms. You can change your choice anytime. <a href=\"" + POLICY + "\">Learn more</a></p>" +
        "<div class=\"kd-consent__row\"><button type=\"button\" class=\"kd-consent__yes\">Yes, allow</button><button type=\"button\" class=\"kd-consent__no\">No thanks</button></div>"
      : "<p class=\"kd-c-t\" id=\"kd-c-t\">Можно мы будем смотреть, как вы пользуетесь сайтом?</p>" +
        "<p class=\"kd-c-d\" id=\"kd-c-d\">Так мы понимаем, какие страницы вам полезны, и делаем сайт удобнее. Для этого мы используем Яндекс Метрику. " +
        "Экран мы не записываем, а то, что вы вводите в формах, не передаём. Передумать можно в любой момент. <a href=\"" + POLICY + "\">Подробнее</a></p>" +
        "<div class=\"kd-consent__row\"><button type=\"button\" class=\"kd-consent__yes\">Да, можно</button><button type=\"button\" class=\"kd-consent__no\">Не нужно</button></div>";
    box.querySelector(".kd-consent__yes").addEventListener("click", function () { choose("yes"); });
    box.querySelector(".kd-consent__no").addEventListener("click", function () { choose("no"); });
    document.body.appendChild(box);
    requestAnimationFrame(function () { requestAnimationFrame(function () { if (box) box.classList.add("is-in"); }); });
  }
  function footerLink() {
    var host = document.querySelector("footer"); if (!host || host.querySelector("[data-kd-consent]")) return;
    var p = document.createElement("p"); p.style.cssText = "margin:12px 0 0;font-size:12px;text-align:center";
    var a = document.createElement("a"); a.href = "#"; a.setAttribute("data-kd-consent", ""); a.textContent = isEn ? "Analytics settings" : "Настройки аналитики";
    p.appendChild(a); host.appendChild(p);
  }
  document.addEventListener("click", function (e) { var t = e.target.closest && e.target.closest("[data-kd-consent]"); if (t) { e.preventDefault(); show(); } });
  function init() {
    footerLink();
    var s = read();
    if (s === "yes") start(false); else if (s === "no") stop(); else setTimeout(show, 1200);
  }
  if (document.readyState === "complete") init(); else window.addEventListener("load", init);
})();
