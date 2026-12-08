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
     네이티브 POST: 폼이 formsubmit.co/ecoceo32@gmail.com 으로 직접 전송되고,
     처리 후 _next(thanks.html)로 이동한다. 스크립트는 검증과 _replyto 채우기만 맡는다. */
  var form = document.getElementById("consult-form");
  if (!form) return;

  form.addEventListener("submit", function (e) {
    if (form.dataset.busy === "1") { e.preventDefault(); return; }

    var status = form.querySelector(".form-status");
    var btn = form.querySelector('button[type="submit"]');
    var name = (form.querySelector('[name="이름"]') || {}).value || "";
    var company = (form.querySelector('[name="회사명"]') || {}).value || "";
    var phone = (form.querySelector('[name="전화번호"]') || {}).value || "";
    var email = (form.querySelector('[name="이메일"]') || {}).value || "";
    var honey = (form.querySelector('[name="_honey"]') || {}).value || "";

    name = name.trim();
    company = company.trim();
    phone = phone.trim();
    email = email.trim();

    function fail(msg) {
      if (status) { status.className = "form-status err"; status.textContent = msg; }
      var bad = form.querySelector("input:invalid") || form.querySelector('[name="이름"]');
      if (bad) bad.focus();
    }

    if (!name || !company || !phone || !email) {
      e.preventDefault();
      fail("이름, 회사명, 전화번호, 이메일을 모두 입력해 주세요.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      e.preventDefault();
      fail("이메일 주소 형식을 확인해 주세요.");
      return;
    }
    if (phone.replace(/[^0-9]/g, "").length < 8) {
      e.preventDefault();
      fail("전화번호를 다시 확인해 주세요.");
      return;
    }
    if (honey) {
      e.preventDefault();
      fail("전송할 수 없습니다. 잠시 후 다시 시도해 주세요.");
      return;
    }

    if (status) { status.className = "form-status"; status.textContent = ""; }
    var reply = form.querySelector('[name="_replyto"]');
    if (reply) reply.value = email;

    form.dataset.busy = "1";
    if (btn) { btn.disabled = true; btn.textContent = "전송 중입니다"; }
    if (status) { status.className = "form-status ok"; status.textContent = "신청서를 전송하고 있습니다. 잠시만 기다려 주세요."; }
  });
})();
