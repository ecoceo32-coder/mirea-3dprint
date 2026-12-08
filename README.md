# 3D프린트(미래교역)

산업용 3D프린터 도입 상담 랜딩 페이지 (GitHub Pages)

- 사이트: https://ecoceo32-coder.github.io/mirea-3dprint/
- 문의: ecoceo32@gmail.com

## 상담 폼 백엔드

2026-12-08 FormSubmit(https://formsubmit.co) 장애(Cloudflare 521)로 폼이 죽어 Formspree로 교체했다.

| 항목 | 값 |
|---|---|
| 서비스 | Formspree 무료 (월 50건, 계정 `ecoceo32@gmail.com`) |
| 폼 이름 | 3D프린트(미래교역) 도입 상담 |
| 엔드포인트 | `https://formspree.io/f/xpprwlej` |
| 폼 형식 | `#consult-form` — 필드 `이름`·`회사명`·`전화번호`·`이메일`, 허니팟 `_gotcha`, 숨은 `subject`·`email`(회신주소)·`_next`(thanks.html) |
| 알림 메일 | `Formspree <noreply@formspree.io>` → `ecoceo32@gmail.com`, 제목 `[3D프린트(미래교역)] 신규 상담 신청`, Reply-To는 신청자 이메일 |
| 접수 확인 메일 | 예약 작업 `scheduled-actions/💌-3D프린트-상담-접수-확인-메일/`가 위 알림 메일을 감지해 신청자에게 발송 |
| 대시보드 | https://formspree.io/forms (접수·스팸함·설정) |

- 제출은 `assets/js/main.js`가 `fetch` POST(`Accept: application/json`)로 보내고, 성공 응답(`{"ok":true}`)이면 `thanks.html`로 이동한다. 실패하면 폼 아래에 오류 문구를 보여 주고 다시 누를 수 있게 둔다(두 번째 시도는 브라우저 기본 전송 → `_next`).
- 폼 ID는 공개 값이라 소스에 그대로 있다. 비밀 키가 아니다.
- 숨은 `_next`(thanks.html)는 자바스크립트가 없을 때 브라우저 기본 전송의 이동 주소다. Formspree 무료 플랜은 커스텀 리다이렉트를 유료 기능으로 두므로 이 값이 무시되고 Formspree 자체 감사 페이지로 갈 수 있다(JS가 켜진 보통 방문자는 `thanks.html`로 이동).
- 로컬 폼 검사: `python3 tools/test_form_formspree.py` (성공·실패·검증 경로, 네트워크 요청은 가로챔).
- 배포: `sh tools/deploy.sh` (main + gh-pages 동시 푸시, Pages 소스는 gh-pages).
