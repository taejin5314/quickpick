# QuickPick

근처 맛집을 Tinder 스타일로 스와이프해서 고르는 React Native 앱.

## 기능

- **스와이프 덱** — 카드 좌우 스와이프로 PASS / LIKE
- **음식 사진** — Google Places API 사진 최대 6장, 탭으로 넘기기
- **배치 시스템** — 한 번에 10장, Swipe Again으로 새 카드 표시
- **필터** — 반경 / 평점 / 리뷰 수 / 가격대 / 음식 종류 / 체인점 / 영업 중
- **Your Pick** — 오늘 갈 곳 픽하기
- **세션 PASS** — 패스한 카드는 세션 동안 숨김, Reset으로 복원

## 기술 스택

- React Native (Expo ~54)
- TypeScript
- React Navigation (Stack + Bottom Tabs)
- Expo Location

## 시작하기

```bash
npm install
```

`.env` 파일 생성:

```
EXPO_PUBLIC_API_URL=http://localhost:3000
```

백엔드 서버 실행 후:

```bash
npm start
```

Android 실기기 연결 시 ADB reverse 설정:

```bash
adb reverse tcp:3000 tcp:3000
```

## 배포

EAS Build로 APK 생성:

```bash
eas build --profile preview --platform android
```

## 관련 레포

- [quickpick-backend](https://github.com/taejin5314/quickpick-backend) — Express + Google Places API 서버
