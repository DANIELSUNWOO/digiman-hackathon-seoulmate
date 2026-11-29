# 서울메이트 (ソウルメイト)

서울에 사는 한국인 **메이트**가 만든 **비밀지도**를 따라, 일본인 **여행자**가 취향에 맞는 서울 여행을 하는 모바일 앱입니다.

> 여행자는 메이트들의 지도 카드를 둘러보고 공개 스팟 2곳을 미리 본 뒤 지도를 고릅니다. 고르는 순간 매칭되어 그 지도가 여행 코스가 됩니다. 스팟을 방문 인증하며 숨은 스팟을 열고, 스팟의 50%를 채우면 메이트와 채팅을 엽니다. 여행이 끝나면 방문 기록이 앨범으로 남습니다. 메이트의 글, 여행자의 후기, 채팅은 AI가 일본어 ↔ 한국어로 번역합니다.

<p align="center"><img src="docs/06-architecture.png" alt="서울메이트 시스템 아키텍처" width="900"></p>

---

## 목차

1. [주요 기능](#주요-기능)
2. [서비스 규칙](#서비스-규칙)
3. [기술 스택](#기술-스택)
4. [시스템 구조](#시스템-구조)
5. [폴더 구조](#폴더-구조)
6. [실행 방법](#실행-방법)
7. [배포](#배포)
8. [문서](#문서)
9. [팀](#팀)
10. [협업 규칙](#협업-규칙)

---

## 주요 기능

### 여행자 (일본어)

| 기능 | 설명 |
|---|---|
| 가입 · 온보딩 | 국적 선택 → 이메일 가입 → 여권 인증(MVP: 업로드만) → 프로필 → 여행 취향 · 推し · 가고 싶은 동네 → 매칭 조건 → 여행 일정 |
| 지도 고르기 | 조건(성별 · 연령대 · 정원)에 맞는 메이트의 공개 지도를 카드로. 추천순 · 핀 수 · 최신 · 인기 정렬, 동네 필터, 카드마다 공개 스팟 사진 · 겹치는 취향 수 |
| 미리보기 → 매칭 | 공개 스팟 2곳과 겹치는 취향을 보고 「この地図を選ぶ」→ 바로 매칭, 그 지도가 코스 |
| 방문 인증 | 스팟 반경 200m 안에서 사진 + 한 줄 후기. 좌표는 저장하지 않음 |
| 채팅 | 인증이 스팟의 50%(내림, 최소 1)에 닿으면 채팅 열기 가능. 쪽지는 자동 번역 |
| 여행 완료 · 앨범 | 직접 완료하거나 종료일이 지나면 자동 완료 · 만료, 어느 쪽이든 앨범 생성 |
| 안전 | 신고, 언제든 차단(사유 필수), 매칭 끊기 |

### 메이트 (한국어)

| 기능 | 설명 |
|---|---|
| 가입 · 온보딩 | 국적 선택 → 가입(가입 즉시 인증 완료) → 프로필 → 추천할 수 있는 취향 · 최애 · 잘 아는 동네 |
| 비밀지도 만들기 | 장소 검색(네이버)으로 스팟 등록, 스팟마다 사진 · 추천 이유 · 소개. 5곳 이상 + 공개 스팟 2곳 지정 → 공개 |
| 여행자 맞이 | 매칭 알림, 방문 기록에 리액션(좋아요 · 웃음 · 응원) · 댓글, 채팅 |
| 지도 잠금 | 내 지도로 여행 중인 여행자가 있으면 기존 스팟 · 이름 수정 불가 (새 스팟 추가는 가능) |

### 공통

- 알림 8종 (매칭 · 매칭 종료 · 방문 인증 · 리액션 · 채팅 가능 · 채팅 열림 · 완료 · 만료), 마이페이지 활동 요약
- AI 번역: 지도 제목 · 캡션, 스팟 추천 이유 · 소개, 방문 후기, 댓글, 쪽지 — 실패하면 원문 표시

---

## 서비스 규칙

| 규칙 | 값 |
|---|---|
| 지도 공개 조건 | 스팟 5곳 이상 + 공개 스팟 정확히 2곳 |
| 채팅에 필요한 방문 수 | `floor(코스 스팟 수 × 0.5)`, 최소 1 |
| 방문 인증 반경 | 200m |
| 여행자 매칭 칸 | 동시에 진행 중인 매칭 5개 (무료) |
| 메이트 정원 | 동시에 진행 중인 매칭 10개 |
| 가입 나이 | 만 18세 이상 |
| 자동 종료 | 매일 00:10 (KST). 종료일이 지난 매칭은 인증 수를 채웠으면 완료, 아니면 만료 |

정책 값은 `server/src/main/resources/application.yaml`의 `seoulmate.policy`에 모여 있습니다.

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 앱 | Expo SDK 58 · React Native 0.88 · Expo Router · TypeScript |
| 지도 | 네이버 지도 SDK (`@mj-studio/react-native-naver-map`) |
| 서버 | Java 21 · Spring Boot 4.1 · Spring Security (OAuth2 Resource Server) · Spring Data JPA · Flyway · springdoc (Swagger) |
| DB · 인증 · 파일 | Supabase — PostgreSQL 17 · Auth · Storage (서울 리전) |
| 외부 API | OpenAI (번역, 기본 `gpt-5.4-nano`) · 네이버 지역 검색 (장소 검색) |
| 배포 | 서버: Docker → Render (main 자동 배포) · 앱: EAS Build (Android APK · iOS TestFlight) |
| CI | GitHub Actions — PR마다 `./gradlew test` (H2 메모리 DB) |

---

## 시스템 구조

```
[앱] ──① 가입·로그인 (JWT)────────────────▶ [Supabase Auth]
  │ ──② 사진 업로드 (자기 uid 폴더만) ───────▶ [Supabase Storage]
  │
  └──③ HTTPS REST /api/v1 + Bearer JWT ──▶ [Spring Boot · Render]
                                              ├─④ JWKS 공개키로 토큰 검증 ─▶ [Supabase Auth]
                                              ├─⑤ JDBC ──────────────────▶ [Supabase PostgreSQL]
                                              ├─⑥ 번역 (커밋 뒤 비동기) ──▶ [OpenAI]
                                              └─⑦ 장소 검색 ──────────────▶ [네이버 지역 검색]
```

- **DB는 서버만 접근합니다.** 17개 테이블 모두 RLS를 켜고 허용 정책을 두지 않았습니다. 앱은 공개 키로 DB를 읽을 수 없습니다.
- **역할은 매 요청 DB에서 확인합니다.** 토큰은 JWKS 공개키로 서명 · 만료 · 발급자 · 대상(`aud=authenticated`)을 검증하고, 사용자와 역할은 DB에서 다시 읽습니다.
- **번역은 글 저장이 커밋된 뒤 별도 스레드에서 합니다.** 번역이 실패하거나 늦어도 요청은 성공하고, 앱은 원문을 보여 줍니다.
- **동시성:** 매칭은 두 사용자 행을 정해진 순서로 잠가 정원 초과를 막고, 방문 · 채팅 · 완료는 매칭 행을 잠가 서로 겹치지 않게 합니다.
- **알림 · 쪽지는 폴링입니다.** 안 읽은 알림 수는 30초, 쪽지는 8초마다 확인합니다.

---

## 폴더 구조

```
.
├── app/                     # Expo 앱
│   ├── app/                 #   화면 라우트 (Expo Router)
│   └── src/features/        #   기능별 모듈 (api · mockApi · types · strings · errors)
├── server/                  # Spring Boot 서버
│   └── src/main/java/server/
│       ├── global/          #   보안 · 에러 · 설정 · 공통
│       ├── user/ tag/ trip/                 # 회원 · 취향 · 여행 일정
│       ├── map/ place/                      # 비밀지도 · 스팟 · 지도 고르기 · 장소 검색
│       ├── match/                           # 매칭 · 코스 · 자동 종료 배치
│       ├── visit/ chat/ album/              # 방문 인증 · 쪽지 · 앨범
│       ├── safety/ notification/            # 신고 · 차단 · 알림
│       ├── translation/                     # AI 번역
│       └── demo/                            # 시연 데이터
├── docs/                    # 요구사항 · ERD · API 명세 · 사용자 흐름 · 결정 사항
└── .github/                 # PR 템플릿 · server-ci
```

---

## 실행 방법

### 서버

```bash
cd server
cp .env.example .env     # 값은 DM으로 받기 (커밋 금지)
./gradlew bootRun        # Windows: .\gradlew bootRun
./gradlew test           # H2 메모리 DB, Supabase 없이 실행
```

- 준비물: JDK 21
- 처음 실행하면 Flyway가 `db/migration`의 V1~V7을 적용합니다.
- Swagger: `http://localhost:8080/swagger-ui.html` → **Authorize**에 Supabase access token
- 자세히: [server/README.md](server/README.md)

### 앱

```bash
cd app
cp .env.example .env     # EXPO_PUBLIC_* 공개 값만
npm ci
npx expo start
npm run typecheck
```

- 준비물: Node.js 24
- 네이버 지도는 Expo Go에서 동작하지 않으므로 dev client 빌드(`eas build --profile development`)가 필요합니다.
- 자세히: [app/README.md](app/README.md)

### 환경변수 (이름만)

| 위치 | 이름 |
|---|---|
| 서버 | `DB_URL` `DB_USERNAME` `DB_PASSWORD` `SUPABASE_JWT_ISSUER` `SUPABASE_JWKS_URL` `LLM_API_KEY` `NAVER_SEARCH_CLIENT_ID` `NAVER_SEARCH_CLIENT_SECRET` `DEMO_MODE` `DEMO_SEED` |
| 앱 | `EXPO_PUBLIC_API_BASE_URL` `EXPO_PUBLIC_SUPABASE_URL` `EXPO_PUBLIC_SUPABASE_ANON_KEY` `EXPO_PUBLIC_NAVER_MAP_CLIENT_ID` |

- `LLM_API_KEY`가 비면 번역을 건너뛰고, 네이버 검색 키가 비면 장소 검색이 `503 PLACE_SEARCH_UNAVAILABLE`을 돌려줍니다.
- `DEMO_MODE=true`: 방문 인증 거리 확인을 건너뛰고 `/dev` API(자동 종료 배치 즉시 실행)가 열립니다. **운영에서는 false.**
- `DEMO_SEED=true`: 한 번 켜서 띄우면 시연용 메이트 · 공개 지도를 넣습니다(이미 있으면 건너뜀).

---

## 배포

| 대상 | 방법 |
|---|---|
| 서버 | `main`에 merge → Render가 `server/Dockerfile`로 빌드 · 배포 (1단계 JDK로 bootJar, 2단계 JRE · root 아닌 사용자로 실행). 비밀 값은 Render 환경변수 |
| DB 스키마 | 서버 기동 때 Flyway가 새 마이그레이션 적용 (`ddl-auto=validate`) |
| 앱 | EAS Build — `preview` = Android APK(내부 배포), `production` = iOS TestFlight |

> Render 무료 플랜은 한동안 요청이 없으면 잠듭니다. 시연 전에 `{서버 주소}/swagger-ui.html`을 한 번 열어 깨워 두세요.

---

## 문서

| 문서 | 위치 |
|---|---|
| 요구사항 정의서 | [docs/01-requirements.md](docs/01-requirements.md) |
| ERD | [docs/02-erd.md](docs/02-erd.md) · [그림](docs/02-erd.png) |
| API 명세서 (에러 코드 포함) | [docs/03-api-spec.md](docs/03-api-spec.md) · 실행 중인 서버의 Swagger |
| 사용자 흐름 | [docs/04-user-flow.png](docs/04-user-flow.png) |
| 서버 연동 안내 (앱 팀용) | [docs/05-server-guide.md](docs/05-server-guide.md) |
| 시스템 아키텍처 | [docs/06-architecture.png](docs/06-architecture.png) |
| Supabase Storage 정책 | [docs/supabase/storage-images-policy.sql](docs/supabase/storage-images-policy.sql) |
| 회의 결정 사항 | [docs/decisions/](docs/decisions/) |

- 화면 디자인은 디자이너의 개발 전달 패키지(노션)를 기준으로 합니다. 화면 번호(T- 여행자 · M- 메이트 · C- 공통)와 기능 ID(F-, MAP-07 등)는 모든 문서에서 같습니다.
- 기능 명세서, 권한 매트릭스, 시퀀스 다이어그램, 트러블 슈팅, 컨벤션 최종본은 팀 노션에 있습니다.
- 문서는 파일 이름을 바꾸지 않고 덮어써서 갱신하며, 각 문서 맨 위에 버전과 변경 내용이 있습니다.

---

## 팀

| 영역 | 이름 | 맡은 일 |
|---|---|---|
| 서버 A | 장진용 | 서버 골격(JWT · 공통 에러 · 마이그레이션 · CI), 온보딩 API, 매칭 · 채팅, 자동 종료 · 완료 배치, 알림, 신고 · 차단, 활동 요약 |
| 서버 B | 정선우 | 시드 데이터, 비밀지도 · 스팟, 지도 고르기 · 미리보기, 장소 검색, 방문 인증, 방문 기록 · 리액션 · 댓글, AI 번역, 앨범, 배포 빌드 |
| 앱 A | 류우진 | 앱 뼈대(Expo · 라우팅 · 다국어 · 로그인), 온보딩, 지도 고르기 · 여행자 홈, 코스 지도, 채팅, 여행 완료, 마이페이지, 앱 배포 |
| 앱 B | 최병찬 | 지도 SDK, 메이트 홈 · 지도 만들기 · 스팟 등록, 방문 인증 화면, 방문 기록 · 리액션, 알림 목록, 번역 표시, 앨범 |

---

## 협업 규칙

### 브랜치

- `main`: 항상 실행되는 상태. **직접 push 금지, PR로만 merge.** merge되면 서버가 자동 배포됩니다.
- 작업 브랜치: `feature/영역-기능` (예: `feature/sb-core-logic`, `feature/cb-visit-verify`)
  - 영역: `sa` 서버 A · `sb` 서버 B · `ca` 앱 A · `cb` 앱 B
- 버그 `fix/영역-내용` · 문서 `docs/내용` · CI `ci/내용`

### 커밋 메시지 (Conventional Commits, 영어)

```
feat: add preview photos to map browse cards
fix: read place search responses sent as text/plain
docs: update API spec to v1.7 for screen spec v9
refactor: align A-B integration points with part B proposal
chore: add Dockerfile and app integration guide for the server
```

### PR

- PR 템플릿(무엇을 했나요 · 관련 ID · 확인 방법 · 체크)을 채웁니다.
- **server-ci 통과 + 다른 팀원 1명 승인** 후 merge합니다.
- merge는 **Create a merge commit**만 씁니다 (squash 금지: 쌓인 PR 브랜치가 꼬임). 쌓인 PR은 아래 PR부터 merge합니다.
- API · DB를 바꾸면 API 명세서 · ERD도 같은 PR에서 고칩니다.
- 다른 사람의 브랜치는 지우지 않습니다.

### 비밀 값

- `.env`는 절대 커밋하지 않습니다. 각 폴더의 `.env.example`을 복사해서 씁니다.
- 키 · DB 비밀번호 · 테스트 계정 비밀번호는 **DM으로만** 공유합니다. 채널 · 이슈 · PR · 노션에 붙여 넣지 않습니다.
- 앱 `.env`에는 공개해도 되는 값만 넣습니다 (`EXPO_PUBLIC_*` 값은 앱 파일에 그대로 들어갑니다).
- 운영 DB를 직접 바꿀 때는 SQL을 먼저 공유하고 승인받은 뒤 실행합니다.
