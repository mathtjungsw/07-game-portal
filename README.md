# 07게임 포털

[공개 포털](https://mathtjungsw.github.io/07-game-portal/)에서 게임 목록과 제안 게시판을 볼 수 있습니다. 글을 쓰려면 Google 계정으로 로그인합니다.

## 업데이트

- `src/games.ts`에서 게임과 개발·공개 기록을 수정합니다. 운영 상태 확인일은 `src/portal.tsx`에서 갱신합니다.
- `npm ci`, `npm run build`로 빌드합니다. GitHub Pages는 `main` 브랜치의 `docs/`에 있는 빌드 결과를 게시합니다.
- 삼국 · 주사위 천하는 프로젝트의 확인된 2026-10-23 배포본입니다. 게임 파일은 `public/games/samguk-dice/`에 있습니다. 플레이 기록은 현재 접속 주소의 브라우저에 저장됩니다.

## Firebase

Firebase 프로젝트 `tester-264505`의 표시 이름은 **07 Game Portal**입니다. 이 프로젝트의 Google 로그인과 포털 전용 Realtime Database를 사용합니다. 게시글은 `portalBoards`, 작성 간격 기록은 `portalPostLimits`에 저장합니다. 기존 Datastore는 보존합니다.

방문자는 게시판에서 최근 글을 15개씩 볼 수 있습니다. 공개 글에는 닉네임, 제목, 본문, 링크, 등록 시간만 저장합니다. 작성 간격 확인에 필요한 Google 로그인 식별자는 별도의 비공개 경로를 사용합니다.

포털 규칙을 배포할 때는 `firebase deploy --only database --project tester-264505`를 실행합니다. 공개 주소는 GitHub Pages를 계속 사용합니다. 이전 주소에서 로그인한 방문자는 새 Firebase 프로젝트에서 Google 계정으로 다시 로그인합니다.

### 로컬 확인

```sh
firebase emulators:exec --only database --project demo-game-portal-07 "npm run test:rules"
```

화면에서 글쓰기를 시험할 때는 `demo-game-portal-07`로 Auth와 Realtime Database 에뮬레이터를 시작하고, `VITE_EMULATOR=1`을 설정한 뒤 `npm run dev`로 개발 서버를 엽니다.
