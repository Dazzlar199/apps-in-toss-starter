# Apps in Toss Starter

> 토스/비바리퍼블리카와 무관한 비공식 템플릿입니다.
> This is an unofficial template, not affiliated with Toss (Viva Republica).

[한국어](#한국어) · [English](#english)

---

## 한국어

### 무엇인가요

앱인토스(Apps in Toss) WebView 미니앱을 바로 시작할 수 있는 React + TypeScript + rsbuild 템플릿입니다.
홈 → 결과 → 기록 3개 화면 예시와, 미니앱 심사에서 자주 문제가 되는 광고·알림·날짜 처리를
미리 안전하게 구현한 공용 모듈이 들어 있습니다.

- React 18, TypeScript, rsbuild, Tailwind CSS 4, react-router, framer-motion, lucide-react
- SDK `@apps-in-toss/web-framework`(Apache-2.0)는 **npm 의존성으로만** 사용하며, SDK 코드는 이 저장소에 포함되어 있지 않습니다.

### 시작하기

Node.js 20 이상과 Yarn 4(`corepack enable`)가 필요합니다.

```bash
yarn install        # 의존성 설치
yarn dev            # 개발 서버 (http://localhost:3000)
yarn build:web      # 웹 번들만 빌드 (dist/)
yarn build          # 웹 번들 빌드 후 ait build로 .ait 패키지 생성
yarn lint           # ESLint
npx tsc --noEmit    # 타입 체크
```

처음 할 일:

1. 앱 이름 바꾸기: `apps-in-toss.config.ts`의 `appName`을 콘솔에 등록한 앱 이름으로 바꿉니다.
   `package.json`, `app.json`, `public/app.json`, `app.spec.json`의 `my-mini-app` / `My Mini App`도 함께 바꿉니다.
2. 아이콘 교체: `public/`의 `app-icon.png`, `icon.png`(640×640), `brand-icon.png`, `favicon.png`(600×600)는 단순 도형 예시입니다.
3. 광고 지면 ID 넣기: 아래 "광고 지면 ID 넣는 곳"을 참고합니다.

### 광고 지면 ID 넣는 곳

| 파일 | 키 | 쓰는 곳 |
| --- | --- | --- |
| `app.spec.json` | `ads.bannerId` | `src/components/TossBannerAd.tsx` |
| `app.spec.json` | `ads.interstitialId` | `src/hooks/useCliffAd.ts`, `src/hooks/useInterstitialAd.ts` |

- 기본값은 `ait.v2.live.REPLACE_WITH_YOUR_..._GROUP_ID` 형태의 예시 값입니다.
- `src/lib/adIds.ts`의 `resolveAdGroupId()`가 `REPLACE_WITH`가 들어간 값과 빈 문자열을 "미설정"으로 처리하므로,
  실제 ID를 넣기 전에는 광고를 요청하지 않고 광고 영역도 그리지 않습니다.
- 컴포넌트별로 다른 지면을 쓰려면 `<TossBannerAd adGroupId="..." />`, `useCliffAd('...')`처럼 인자로 넘깁니다.

스마트발송(알림) 동의를 쓰려면 `app.spec.json`의 `notifications.templateCode`에 콘솔의 템플릿 코드를 넣습니다.
비어 있으면 `NotificationOptIn`은 렌더되지 않습니다.

### 들어 있는 정책 패턴

| 모듈 | 규칙 |
| --- | --- |
| `src/components/adNotice.ts` + `AdNoticeHost.tsx` → `requestAdNotice(showAd)` | 전면 광고 직전에 앱 안 시트로 먼저 안내합니다. 안내 없이 띄우는 전면 광고, 시스템 `alert`/`confirm`은 쓰지 않습니다. `<AdNoticeHost />`는 App에 하나만 둡니다. |
| `src/hooks/useCliffAd.ts` + `AdRewardSheet.tsx` | 결과가 나온 순간에만 전면 광고를 제안합니다. 세션당 최대 3회, 직전 노출 후 3분 간격, 미리 로드된 경우에만 노출합니다. 항상 "광고 없이" 선택지를 둡니다. 닫히면 다음 광고를 다시 로드합니다. |
| `src/components/TossBannerAd.tsx` | 배너 지면. SDK 지원 여부와 초기화 성공을 확인한 뒤에만 붙이고, 실패하면 아무것도 그리지 않습니다. 핵심 행동 뒤 섹션 사이에 둡니다. |
| `src/components/NotificationOptIn.tsx` | 스마트발송 동의 CTA. **앱 진입 시 자동으로 요청하지 않습니다.** 사용자가 기록을 남긴 뒤 알림이 도움이 되는 자리에 둡니다. |
| `src/lib/dateUtils.ts` → `getKSTDateString()` | 하루 단위 날짜는 KST로 계산합니다. `toISOString().split('T')[0]`은 UTC라 KST 00:00~08:59에 전날을 돌려줍니다. |
| `src/hooks/useDailyStreak.ts` | 연속 기록. 마운트는 읽기만 하고, 실제 기록 행동 뒤에 `markToday()`를 부릅니다. |
| `src/utils/cardGenerator.ts` + `ShareResultCard.tsx` | 결과를 캔버스 이미지 카드로 만들어 저장·공유합니다. 결과가 확정된 뒤에만 노출합니다. |
| `src/utils/haptic.ts` → `TossHaptic` | 탭·저장 순간의 진동 피드백. 지원하지 않는 기기에서는 조용히 넘어갑니다. |
| `src/lib/migrateOriginStorage.ts` | 도메인(origin)이 바뀐 경우 이전 localStorage 값을 한 번만 옮깁니다. |

레이아웃: 콘텐츠 컨테이너에 `h-[600px]` 같은 고정 높이를 쓰지 말고 `min-height` + `overflow-y: auto`를 씁니다.

정책은 바뀔 수 있습니다. 출시 전에는 항상 앱인토스 공식 개발자 문서와 콘솔 안내를 직접 확인하세요.

### 라이선스

MIT. `LICENSE`를 참고하세요. `@apps-in-toss/web-framework` 등 의존성은 각자의 라이선스를 따릅니다.

---

## English

### What is this

A React + TypeScript + rsbuild starter for Apps in Toss WebView mini apps. It ships a three-screen
example (Home → Result → History) and shared modules that implement ad, notification, and date
handling patterns that commonly matter in mini app review.

- React 18, TypeScript, rsbuild, Tailwind CSS 4, react-router, framer-motion, lucide-react
- The SDK `@apps-in-toss/web-framework` (Apache-2.0) is used **only as an npm dependency**; no SDK code is included in this repository.

### Getting started

Requires Node.js 20+ and Yarn 4 (`corepack enable`).

```bash
yarn install        # install dependencies
yarn dev            # dev server (http://localhost:3000)
yarn build:web      # build the web bundle only (dist/)
yarn build          # build the web bundle, then package .ait with `ait build`
yarn lint           # ESLint
npx tsc --noEmit    # type check
```

First steps:

1. Rename the app: set `appName` in `apps-in-toss.config.ts` to the app name registered in the console,
   and replace `my-mini-app` / `My Mini App` in `package.json`, `app.json`, `public/app.json`, and `app.spec.json`.
2. Replace icons: `public/app-icon.png`, `icon.png` (640×640), `brand-icon.png`, `favicon.png` (600×600) are plain placeholder shapes.
3. Add your ad group IDs (see below).

### Where to put ad group IDs

| File | Key | Used by |
| --- | --- | --- |
| `app.spec.json` | `ads.bannerId` | `src/components/TossBannerAd.tsx` |
| `app.spec.json` | `ads.interstitialId` | `src/hooks/useCliffAd.ts`, `src/hooks/useInterstitialAd.ts` |

- Defaults are placeholders like `ait.v2.live.REPLACE_WITH_YOUR_..._GROUP_ID`.
- `resolveAdGroupId()` in `src/lib/adIds.ts` treats empty values and values containing `REPLACE_WITH` as unset,
  so no ad is requested or rendered until you add a real ID.
- To use a different placement per component, pass it explicitly: `<TossBannerAd adGroupId="..." />`, `useCliffAd('...')`.

For smart-send notification consent, set `notifications.templateCode` in `app.spec.json` to your console template code.
`NotificationOptIn` renders nothing while it is empty.

### Included policy patterns

| Module | Rule |
| --- | --- |
| `src/components/adNotice.ts` + `AdNoticeHost.tsx` → `requestAdNotice(showAd)` | Show an in-app pre-notice sheet before every interstitial. No un-announced interstitials, no system `alert`/`confirm`. Mount one `<AdNoticeHost />` in App. |
| `src/hooks/useCliffAd.ts` + `AdRewardSheet.tsx` | Offer an interstitial only at the result moment. Max 3 per session, 3-minute gap, shown only when preloaded. Always offer a "without ad" option. Reloads after close. |
| `src/components/TossBannerAd.tsx` | Banner slot. Attaches only after SDK support and init succeed; renders nothing on failure. Place it between sections after the core action. |
| `src/components/NotificationOptIn.tsx` | Smart-send consent CTA. **Never request on app entry.** Show it after the user has recorded something. |
| `src/lib/dateUtils.ts` → `getKSTDateString()` | Compute day-level dates in KST. `toISOString().split('T')[0]` is UTC and returns yesterday during KST 00:00–08:59. |
| `src/hooks/useDailyStreak.ts` | Daily streak. Mount only reads; call `markToday()` after the actual record action. |
| `src/utils/cardGenerator.ts` + `ShareResultCard.tsx` | Render the result as a canvas image card for saving/sharing. Show only after the result is final. |
| `src/utils/haptic.ts` → `TossHaptic` | Vibration feedback on tap/save; silently no-ops where unsupported. |
| `src/lib/migrateOriginStorage.ts` | One-time copy of localStorage values after an origin change. |

Layout: avoid fixed heights like `h-[600px]` on content containers; use `min-height` + `overflow-y: auto`.

Policies change. Always check the official Apps in Toss developer docs and console guidance before release.

### License

MIT. See `LICENSE`. Dependencies such as `@apps-in-toss/web-framework` are under their own licenses.
