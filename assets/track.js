/* Mesure first-party des clics d’appel, WhatsApp et formulaires. Aucun cookie. */
(function () {
  var ENDPOINT = "https://mjwebpro-contact.rapid-dawn-b1df.workers.dev/event";
  var UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign"];
  var STORE = "mj_utm";

  function readStore() {
    try {
      var raw = sessionStorage.getItem(STORE);
      return raw ? JSON.parse(raw) : {};
    } catch (e) {
      return {};
    }
  }

  function writeStore(data) {
    try {
      sessionStorage.setItem(STORE, JSON.stringify(data));
    } catch (e) {}
  }

  function captureUtm() {
    var stored = readStore();
    var params = new URLSearchParams(location.search);
    var changed = false;
    for (var i = 0; i < UTM_KEYS.length; i++) {
      var key = UTM_KEYS[i];
      var value = params.get(key);
      if (value) {
        stored[key] = String(value).slice(0, 120);
        changed = true;
      }
    }
    if (changed) writeStore(stored);
    return stored;
  }

  function payload(eventName, extra) {
    var utm = captureUtm();
    var body = {
      v: 1,
      event: eventName,
      page: location.pathname,
      utm_source: utm.utm_source || "",
      utm_medium: utm.utm_medium || "",
      utm_campaign: utm.utm_campaign || "",
      ts: Date.now()
    };
    if (extra) {
      for (var key in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, key) && extra[key]) body[key] = extra[key];
      }
    }
    return body;
  }

  function send(eventName, extra) {
    var body = JSON.stringify(payload(eventName, extra));
    try {
      if (navigator.sendBeacon) {
        var blob = new Blob([body], { type: "text/plain" });
        if (navigator.sendBeacon(ENDPOINT, blob)) return;
      }
    } catch (e) {}
    try {
      fetch(ENDPOINT, {
        method: "POST",
        body: body,
        headers: { "Content-Type": "text/plain" },
        keepalive: true,
        mode: "cors",
        credentials: "omit",
        referrerPolicy: "no-referrer"
      }).catch(function () {});
    } catch (e) {}
  }

  captureUtm();

  document.addEventListener("click", function (event) {
    var link = event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    var href = link.getAttribute("href") || "";
    if (href.indexOf("tel:") === 0) send("tel_click", { href: href });
    else if (href.indexOf("https://wa.me/") === 0 || href.indexOf("http://wa.me/") === 0) {
      send("whatsapp_click", { href: href.split("?")[0] });
    }
  }, true);

  document.addEventListener("mj:form-success", function (event) {
    var formId = event.detail && event.detail.form ? String(event.detail.form) : "";
    send("form_success", { form: formId });
  });
})();
