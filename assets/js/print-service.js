/* 출력서비스 신청서 (3d-print.kr)
   - 공용 접수 헬퍼(assets/js/intake.js)로 Google Apps Script 웹앱에 JSON POST 한다.
   - 도면 파일은 브라우저 밖으로 전송되지 않으므로 파일명·용량·형식을 '첨부파일' 항목에 담아 함께 보낸다.
     (실제 파일은 접수 확인 메일에 회신으로 첨부하거나 대용량 링크로 받는다.)
   - 사용 용도 체크박스는 헬퍼가 checkbox를 건너뛰므로 여기서 모아 '사용 용도' 항목으로 붙인다. */
(function () {
  "use strict";

  var form = document.getElementById("print-form");
  if (!form) return;

  var status = form.querySelector(".form-status");
  var btn = form.querySelector('button[type="submit"]');
  var fileInput = form.querySelector('input[type="file"]');
  var fileList = document.getElementById("file-list");
  var dueInput = form.querySelector('input[type="date"]');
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

  function sizeText(bytes) {
    if (!bytes && bytes !== 0) return "";
    if (bytes >= 1024 * 1024) return (Math.round(bytes / 1024 / 102.4) / 10).toFixed(1) + "MB";
    if (bytes >= 1024) return Math.round(bytes / 1024) + "KB";
    return bytes + "B";
  }

  function chosenFiles() {
    var out = [];
    if (!fileInput || !fileInput.files) return out;
    for (var i = 0; i < fileInput.files.length; i++) out.push(fileInput.files[i]);
    return out;
  }

  function fileName(file) {
    return String(file.name || "").replace(/\s+/g, " ").trim();
  }

  function filesSummary() {
    var files = chosenFiles();
    if (!files.length) return "";
    var names = files.map(function (f) { return fileName(f) + " (" + sizeText(f.size) + ")"; });
    var head = files.length === 1 ? "1개" : files.length + "개";
    return head + ": " + names.join(", ");
  }

  function renderFiles() {
    if (!fileList) return;
    var files = chosenFiles();
    fileList.innerHTML = "";
    if (!files.length) {
      var empty = document.createElement("li");
      empty.className = "empty";
      empty.textContent = "선택한 파일이 없습니다.";
      fileList.appendChild(empty);
      return;
    }
    files.forEach(function (f) {
      var li = document.createElement("li");
      li.textContent = fileName(f) + " · " + sizeText(f.size);
      fileList.appendChild(li);
    });
  }

  if (fileInput) {
    fileInput.addEventListener("change", renderFiles);
    renderFiles();
  }

  if (dueInput) {
    var today = new Date();
    var pad = function (n) { return (n < 10 ? "0" : "") + n; };
    dueInput.min = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
  }

  function usageSummary() {
    var boxes = form.querySelectorAll('input[type="checkbox"][name^="용도_"]');
    var picked = [];
    for (var i = 0; i < boxes.length; i++) {
      if (boxes[i].checked) picked.push(boxes[i].value);
    }
    return picked.join(", ");
  }

  function goThanks() {
    var hasFiles = chosenFiles().length > 0;
    window.location.replace("print-service-thanks.html" + (hasFiles ? "?files=1" : ""));
  }

  function submitFailed(msg) {
    setSending(false);
    setStatus("err", msg || "전송이 확인되지 않았습니다. 다시 한 번 눌러 주세요. 계속 안 되면 info@3d-print.kr 으로 보내 주세요.");
  }

  function submitByAjax() {
    if (!window.Intake || typeof window.Intake.send !== "function") {
      submitFailed("전송 도구를 불러오지 못했습니다. 잠시 후 다시 시도하시거나 info@3d-print.kr 으로 보내 주세요.");
      return;
    }

    setSending(true);
    setStatus("ok", "신청서를 전송하고 있습니다. 잠시만 기다려 주세요.");

    var extra = {};
    var usage = usageSummary();
    if (usage) extra["사용 용도"] = usage;
    var files = filesSummary();
    if (files) extra["첨부파일"] = files;

    var data = window.Intake.collect(form, extra);
    var timer = setTimeout(function () { submitFailed(); }, 60000);

    window.Intake.send("3dprint", "출력서비스 신청", data).then(function (ok) {
      clearTimeout(timer);
      if (ok) { goThanks(); return; }
      submitFailed();
    }).catch(function () {
      clearTimeout(timer);
      submitFailed();
    });
  }

  form.addEventListener("submit", function (e) {
    if (sending) { e.preventDefault(); return; }

    var val = function (name) {
      var el = form.querySelector('[name="' + name + '"]');
      return el && el.value ? String(el.value).trim() : "";
    };

    function fail(msg, field) {
      e.preventDefault();
      setStatus("err", msg);
      var target = field && form.querySelector('[name="' + field + '"]');
      if (target) target.focus();
    }

    var name = val("이름");
    var phone = val("전화번호");
    var email = val("이메일");
    var honey = val("_gotcha");

    if (!name) { fail("이름을 입력해 주세요.", "이름"); return; }
    if (!phone) { fail("전화번호를 입력해 주세요.", "전화번호"); return; }
    if (!email) { fail("이메일을 입력해 주세요.", "이메일"); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { fail("이메일 주소 형식을 확인해 주세요.", "이메일"); return; }
    if (phone.replace(/[^0-9]/g, "").length < 8) { fail("전화번호를 다시 확인해 주세요.", "전화번호"); return; }
    if (honey) { fail("전송할 수 없습니다. 잠시 후 다시 시도해 주세요."); return; }

    var emailCopy = form.querySelector('input[name="email"]');
    if (emailCopy) emailCopy.value = email;

    // +82 처럼 '+'로 시작하는 번호는 구글 시트가 수식으로 읽어 #ERROR! 가 되므로
    // 작은따옴표를 앞에 붙여 텍스트로 저장되게 한다(시트에는 +82... 로 보임).
    var phoneEl = form.querySelector('[name="전화번호"]');
    if (phoneEl && phoneEl.value.charAt(0) === '+') {
      phoneEl.value = "'" + phoneEl.value;
    }

    e.preventDefault();
    setStatus("", "");
    submitByAjax();
  });
})();
