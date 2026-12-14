(function () {
  "use strict";

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var drawer = document.getElementById("mobile-nav");
  if (toggle && drawer) {
    toggle.addEventListener("click", function () {
      var open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "메뉴 닫기" : "메뉴 열기");
    });
    drawer.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "메뉴 열기");
      }
    });
  }

  /* ---------- consultation form ----------
     AJAX POST: 폼 값을 Formspree 엔드포인트(https://formspree.io/f/xpprwlej)로 보내고,
     성공 응답({"ok":true})을 받으면 thanks.html로 이동한다. 실패하면 폼 아래에 오류를 보여 준다.
     스크립트가 없으면 action(Formspree)과 _next로 네이티브 전송된다. */
  var form = document.getElementById("consult-form");
  if (!form) return;

  // 접수는 모든 홈페이지 공용 Google Apps Script 웹앱(assets/js/intake.js)으로 보낸다
  var INTAKE_SITE = "3dprint";
  var INTAKE_FORM = "상담 신청";
  var SEND_TIMEOUT = 60000;
  var status = form.querySelector(".form-status");
  var btn = form.querySelector('button[type="submit"]');
  var submitLabel = btn ? btn.textContent : "";
  var sending = false;

  function setStatus(kind, text) {
    if (!status) return;
    status.className = "form-status" + (kind ? " " + kind : "");
    status.textContent = text || "";
  }

  function setSending(on) {
    sending = !!on;
    if (!btn) return;
    btn.disabled = !!on;
    btn.textContent = on ? "전송 중입니다" : submitLabel;
  }

  // 폼에 실제로 담길 값을 그대로 모은다(체크 안 된 항목·제어용 필드 제외)
  function fieldPairs() {
    var pairs = [];
    var els = form.querySelectorAll("input[name], select[name], textarea[name]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (el.type === "checkbox" && !el.checked) continue;
      if (el.name === "_gotcha" || el.name === "_next") continue;
      pairs.push([el.name, el.value]);
    }
    return pairs;
  }

  function goThanks() {
    window.location.replace("thanks.html");
  }

  function submitFailed() {
    setSending(false);
    setStatus("err", "전송이 확인되지 않았습니다. 다시 한 번 눌러 주세요. 계속 안 되면 info@3d-print.kr 으로 보내 주세요.");
  }

  function submitByAjax() {
    setSending(true);
    setStatus("ok", "신청서를 전송하고 있습니다. 잠시만 기다려 주세요.");

    var timer = setTimeout(function () { submitFailed(); }, SEND_TIMEOUT);

    Intake.sendForm(INTAKE_SITE, INTAKE_FORM, form).then(function (ok) {
      clearTimeout(timer);
      if (ok) goThanks();
      else submitFailed();
    });
  }

  form.addEventListener("submit", function (e) {
    if (sending) { e.preventDefault(); return; }

    var nameEl = form.querySelector('[name="이름"]');
    var companyEl = form.querySelector('[name="회사명"]');
    var phoneEl = form.querySelector('[name="전화번호"]');
    var emailEl = form.querySelector('[name="이메일"]');
    var honeyEl = form.querySelector('[name="_gotcha"]');

    var name = (nameEl && nameEl.value || "").trim();
    var company = (companyEl && companyEl.value || "").trim();
    var phone = (phoneEl && phoneEl.value || "").trim();
    var email = (emailEl && emailEl.value || "").trim();
    var honey = (honeyEl && honeyEl.value || "").trim();

    function fail(msg) {
      e.preventDefault();
      setStatus("err", msg);
      var bad = form.querySelector("input:invalid") || nameEl;
      if (bad) bad.focus();
    }

    if (!name || !company || !phone || !email) { fail("이름, 회사명, 전화번호, 이메일을 모두 입력해 주세요."); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail("이메일 주소 형식을 확인해 주세요."); return; }
    if (phone.replace(/[^0-9]/g, "").length < 8) { fail("전화번호를 다시 확인해 주세요."); return; }
    if (honey) { fail("전송할 수 없습니다. 잠시 후 다시 시도해 주세요."); return; }

    // Formspree는 name="email" 필드의 주소를 알림 메일 Reply-To로 쓴다
    var emailCopy = form.querySelector('input[name="email"]');
    if (emailCopy) emailCopy.value = email;

    e.preventDefault();
    setStatus("", "");
    submitByAjax();
  });
})();
