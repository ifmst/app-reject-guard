# 🛡️ 리젝가드 — Reject Guard

앱스토어·구글플레이에 **제출하기 전에** 반려 사유를 먼저 찾아내는 웹툴입니다.
서버 없이 GitHub Pages에서만 동작하고, 올린 파일은 브라우저 밖으로 나가지 않습니다.

**라이브:** https://ifmst.github.io/app-reject-guard/

![리젝가드 결과 화면](docs/preview.png)

## 무엇을 하나요

| 방식 | 입력 | 결과 |
|---|---|---|
| 저장소 스캔 | 공개 GitHub 저장소 URL | package.json · Info.plist · AndroidManifest.xml · PrivacyInfo.xcprivacy · build.gradle 등을 읽어 자동 점검 |
| 파일 진단 | 파일 업로드 또는 붙여넣기 | 같은 규칙으로 즉시 점검 |
| 자가진단 | 질문 26개 (비개발자용) | 코드 없이 제출 준비 상태 점검 |

결과는 **BLOCKED / WARNING / CLEAR** 판정과 100점 점수, 항목별 근거 위치·규정 조항·수정 방법, 그리고 Claude·Cursor에 그대로 붙여넣는 **수정 프롬프트**로 나옵니다. 리포트는 `.md`로 저장하거나 PDF로 인쇄할 수 있습니다.

## 규칙은 어디서 왔나

- Apple App Store Review Guidelines (2.1, 2.3, 2.5, 3.1, 4.2, 4.8, 5.1 등)
- Google Play 정책 (Target API level, Data safety, Account deletion, 권한 정책, 결제 정책, AI 생성 콘텐츠)
- Apple 프라이버시 매니페스트(PrivacyInfo.xcprivacy) required reason API 요구사항
- 앱인토스 미니앱 심사에서 자주 걸리는 항목(자체 정리 체크리스트)

규칙은 원문을 읽고 이 프로젝트용으로 직접 작성했습니다. 방법론 참고: [mjmirza/app-store-compliance](https://github.com/mjmirza/app-store-compliance) (ORA 2.3) — 해당 프로젝트의 데이터·문서를 복제하지 않았습니다.

## 구조

```
index.html            화면
assets/style.css      디자인
assets/i18n.js        한국어/영어
assets/rules.js       심사 규칙 60여 개 (스캔 조건 포함)
assets/assessment.js  자가진단 문항 26개
assets/scanner.js     파일 종류 판별 · 규칙 매칭 · GitHub 파일 수집
assets/app.js         UI · 리포트 생성
assets/config.js      결제 링크·애드센스 슬롯 설정
```

## 결제·광고 연결

`assets/config.js`만 고치면 됩니다.

```js
links: { pro: 'https://...gumroad.com/l/...', consult: 'https://kmong.com/gig/...' }
adsense: { client: 'ca-pub-...', slot: '...' }
```

## 개발

빌드 도구가 없습니다. 정적 파일이라 아무 서버로 열면 됩니다.

```bash
python3 -m http.server 8000
# http://localhost:8000
```

GitHub 저장소 스캔은 인증 없이 시간당 60회 조회 제한이 있습니다. 반복 점검용으로 화면의 선택 항목에 개인 토큰을 넣을 수 있고, 토큰은 브라우저에서만 쓰입니다.

## 면책

진단은 참고용입니다. 최종 판정은 각 스토어 심사 결과이며, 이 도구는 심사 통과를 보장하지 않습니다.
