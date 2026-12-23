crew console official의 폐기 프로젝트.

---

# CON

CON은 웹·앱 개발, 마인크래프트 플러그인·스크립트, 영상 편집, 모션그래픽 분야의 외주 플랫폼을 보여주는 **React + Vite 프론트엔드 데모**입니다.

모든 화면은 하드코딩된 예시 데이터를 사용합니다. API, 데이터베이스, 서버 인증, 결제 연동 없이 브라우저에서 동작하며 환경변수 설정이 필요하지 않습니다.

## 실행

Node.js `22.13.0` 이상이 필요합니다.

```bash
npm install
npm run dev
```

개발 서버 기본 주소는 `http://localhost:3000`입니다.

## 프론트엔드 페이지 안내

백엔드 개발자와 디자이너가 화면을 빠짐없이 확인할 수 있도록, 현재 구현된 화면과 예시 데이터의 주소를 정리했습니다. 위 실행 명령으로 서버를 켠 뒤 아래 링크를 열면 됩니다. 모든 페이지는 별도 로그인 없이 직접 접근할 수 있습니다.

메시지 경로는 **`/messages/room_001`**입니다. `/message/room_001`은 등록된 경로가 아닙니다. 다른 포트로 실행했다면 링크의 `3000`을 실제 실행 포트로 바꿔주세요.

### 메인·탐색·프로젝트 등록

| 페이지 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 메인 | [localhost:3000/](http://localhost:3000/) | 히어로, 인기 검색어, 분야별 탐색, 전문가·서비스 카드, 거래 과정 안내 |
| 프리랜서 검색 | [localhost:3000/freelancers](http://localhost:3000/freelancers) | 검색, 분야·작업 가능 여부·평점 필터, 정렬, 전문가 목록 |
| 서비스 검색 | [localhost:3000/services](http://localhost:3000/services) | 검색, 분야 탭, 정렬, 서비스 목록 |
| 프로젝트 등록 | [localhost:3000/projects/new](http://localhost:3000/projects/new) | 기본 정보 → 상세 내용 → 예산·일정 → 최종 확인 |

### 프리랜서 상세 — 예시 데이터 전체

| 전문가 | 바로가기 | 전문 분야 |
| --- | --- | --- |
| 김도윤 | [localhost:3000/freelancers/freelancer_001](http://localhost:3000/freelancers/freelancer_001) | 웹 개발 |
| 이수아 | [localhost:3000/freelancers/freelancer_002](http://localhost:3000/freelancers/freelancer_002) | 영상 편집 |
| 박준호 | [localhost:3000/freelancers/freelancer_003](http://localhost:3000/freelancers/freelancer_003) | 마크 플러그인 개발 · 일정 조율 중 |
| 정하린 | [localhost:3000/freelancers/freelancer_004](http://localhost:3000/freelancers/freelancer_004) | 모션그래픽 |
| 최민재 | [localhost:3000/freelancers/freelancer_005](http://localhost:3000/freelancers/freelancer_005) | 애플리케이션 개발 · 본인인증 미완료 예시 |
| 오세진 | [localhost:3000/freelancers/freelancer_006](http://localhost:3000/freelancers/freelancer_006) | 마크 스크립트 개발 |

각 상세 화면에서 소개, 기술, 거래 후기, 작업 가능 여부, 문의 영역을 확인할 수 있습니다. 판매 중인 서비스는 해당 전문가의 예시 서비스가 있을 때 표시됩니다.

### 서비스 상세 — 예시 데이터 전체

| 서비스 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 브랜드 웹사이트 개발 | [localhost:3000/services/service_001](http://localhost:3000/services/service_001) | 서비스 설명, 작업 과정, BASIC·STANDARD·PREMIUM 패키지 |
| 유튜브 영상 편집 | [localhost:3000/services/service_002](http://localhost:3000/services/service_002) | 영상 편집 서비스 설명과 가격 패키지 |
| Paper 서버 플러그인 개발 | [localhost:3000/services/service_003](http://localhost:3000/services/service_003) | 플러그인 개발 서비스 설명과 가격 패키지 |
| 제품 소개 모션그래픽 | [localhost:3000/services/service_004](http://localhost:3000/services/service_004) | 모션그래픽 서비스 설명과 가격 패키지 |

### 로그인·회원가입

| 페이지 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 간편 로그인 | [localhost:3000/auth/login](http://localhost:3000/auth/login) | 카카오·네이버·Google 버튼, 최근 사용 표시, 회원가입 체험 진입 |
| 약관 동의 | [localhost:3000/auth/signup/terms](http://localhost:3000/auth/signup/terms) | 전체 동의, 필수·선택 동의, 다음 단계 버튼 활성화 |
| 가입 프로필 | [localhost:3000/auth/signup/profile](http://localhost:3000/auth/signup/profile) | 닉네임 입력, 의뢰·작업 목적 선택 |
| 본인인증 안내 | [localhost:3000/auth/signup/verify](http://localhost:3000/auth/signup/verify) | PASS 안내, 인증 버튼, 다음에 인증하기 |
| 가입 완료 | [localhost:3000/auth/signup/complete](http://localhost:3000/auth/signup/complete) | 환영 화면, 전문가 탐색·프리랜서 시작·대시보드 진입 |

### 의뢰인 대시보드·주문·메시지

| 페이지 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 의뢰인 대시보드 | [localhost:3000/dashboard](http://localhost:3000/dashboard) | 거래·메시지·지갑·쿠폰 요약, 작업 진행률 |
| 주문 목록 | [localhost:3000/orders](http://localhost:3000/orders) | 작업 중·납품 확인·거래 완료 주문 카드 |
| 거래 워크스페이스 | [localhost:3000/orders/order_001](http://localhost:3000/orders/order_001) | 브랜드 웹사이트 구축, 에스크로 단계, 작업 현황, 최근 활동, 거래 정보 |
| 메시지 기본 화면 | [localhost:3000/messages](http://localhost:3000/messages) | 대화방 목록과 기본 대화방 `room_001` |
| 김도윤 대화방 | [localhost:3000/messages/room_001](http://localhost:3000/messages/room_001) | 브랜드 웹사이트 구축 상담 |
| 정하린 대화방 | [localhost:3000/messages/room_002](http://localhost:3000/messages/room_002) | 제품 소개 모션그래픽 상담 |
| 박준호 대화방 | [localhost:3000/messages/room_003](http://localhost:3000/messages/room_003) | Paper 플러그인 상담 |

메시지 버튼은 별도 창/탭을 엽니다. 직접 주소로 열어도 동일한 화면을 확인할 수 있습니다. 주문 상세는 `order_001` 예시 한 건으로 구성되어 있습니다.

### 마이페이지·지갑

| 페이지 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 내 프로필 | [localhost:3000/my/profile](http://localhost:3000/my/profile) | 프로필 이미지, 닉네임, 소개, 연결 계정, 본인인증 상태 |
| 계정 설정 | [localhost:3000/my/account](http://localhost:3000/my/account) | 제목은 계정 설정이며, 본문은 내 프로필과 같은 폼 사용 |
| 보유 쿠폰 | [localhost:3000/my/coupons](http://localhost:3000/my/coupons) | 쿠폰 요약, 코드 입력, 쿠폰 카드와 만료 표시 |
| CON 지갑 | [localhost:3000/my/wallet](http://localhost:3000/my/wallet) | 사용 가능 코인, 에스크로 금액, 거래 내역 |
| 코인 충전 | [localhost:3000/my/wallet/charge](http://localhost:3000/my/wallet/charge) | 충전 금액 선택, 결제 수단, 충전 요약 |
| 출금 신청 | [localhost:3000/my/wallet/withdraw](http://localhost:3000/my/wallet/withdraw) | 출금 금액, 예시 계좌, 본인인증 안내, 출금 요약 |
| 후기 관리 | [localhost:3000/my/reviews](http://localhost:3000/my/reviews) | 후기 상태 탭, 작성 가능한 거래 카드, 후기 작성 버튼 |

### 프리랜서·판매자 화면

| 페이지 | 바로가기 | 확인할 화면 |
| --- | --- | --- |
| 프리랜서 홈 | [localhost:3000/seller/onboarding](http://localhost:3000/seller/onboarding) | 활동 준비율, 준비 항목, 수익·요청·작업·조회 요약 |
| 전문가 프로필 편집 | [localhost:3000/seller/profile](http://localhost:3000/seller/profile) | 대표 직무, 소개, 전문 분야, 기술 태그 |
| 서비스 관리 | [localhost:3000/seller/services](http://localhost:3000/seller/services) | 판매 중·임시 저장 서비스 카드, 새 서비스·관리 버튼 |
| 새 서비스 등록 | [localhost:3000/seller/services/new](http://localhost:3000/seller/services/new) | 기본 정보 → 가격 패키지 → 상세 설명 → 미리보기 |
| 판매 중 서비스 편집 | [localhost:3000/seller/services/service_001/edit](http://localhost:3000/seller/services/service_001/edit) | 서비스 관리의 `관리` 버튼으로 진입하는 편집 폼 |
| 임시 저장 서비스 이어 쓰기 | [localhost:3000/seller/services/service_002/edit](http://localhost:3000/seller/services/service_002/edit) | 서비스 관리의 `계속 작성` 버튼으로 진입하는 편집 폼 |
| 받은 요청 | [localhost:3000/seller/requests](http://localhost:3000/seller/requests) | 신규·검토 중 요청, 예산, 응답 기한, 상담·견적 버튼 |
| 진행 작업 | [localhost:3000/seller/jobs](http://localhost:3000/seller/jobs) | 작업 중·납품 대기 거래 목록 |
| 수익·정산 | [localhost:3000/seller/earnings](http://localhost:3000/seller/earnings) | 출금 가능 금액, 정산 예정·누적 수익, 월별 수익 차트 |

서비스 등록과 두 편집 주소는 현재 같은 `ServiceEditor` 화면과 웹사이트 예시 기본값을 사용합니다. `service_002/edit`도 임시 저장 앱의 데이터가 따로 채워지는 구조는 아닙니다.

### 빈 안내 화면·오류 화면·기본 경로

| 구분 | 바로가기 | 현재 표시 내용 |
| --- | --- | --- |
| 알림 설정 자리 | [localhost:3000/my/notifications](http://localhost:3000/my/notifications) | 제목과 `준비된 항목이 없습니다` 안내만 표시. 별도 설정 폼 없음 |
| 마이페이지 주문 자리 | [localhost:3000/my/orders](http://localhost:3000/my/orders) | 제목과 빈 안내만 표시. 구현된 주문 목록은 `/orders`에서 확인 |
| 404 화면 예시 | [localhost:3000/not-found](http://localhost:3000/not-found) | 등록되지 않은 주소로 접근할 때의 페이지 없음 화면 |
| 마이페이지 기본 경로 | [localhost:3000/my/](http://localhost:3000/my/) | `/my/profile`과 같은 화면 |
| 판매자 기본 경로 | [localhost:3000/seller/](http://localhost:3000/seller/) | `/seller/onboarding`과 같은 화면 |

### 검색 조건·빈 검색 결과 확인용 주소

아래 주소는 별도 페이지가 아니라 검색 화면의 상태별 예시입니다.

| 확인할 상태 | 바로가기 |
| --- | --- |
| React 전문가 검색 | [localhost:3000/freelancers?keyword=React](http://localhost:3000/freelancers?keyword=React) |
| 웹 개발 전문가 | [localhost:3000/freelancers?category=WEB_DEVELOPMENT](http://localhost:3000/freelancers?category=WEB_DEVELOPMENT) |
| 작업 가능·평점 4.8 이상·거래 많은순 | [localhost:3000/freelancers?available=true&minRating=4.8&sort=MOST_ORDERS](http://localhost:3000/freelancers?available=true&minRating=4.8&sort=MOST_ORDERS) |
| 전문가 검색 결과 없음 | [localhost:3000/freelancers?keyword=NO_MATCH_DEMO](http://localhost:3000/freelancers?keyword=NO_MATCH_DEMO) |
| 영상 편집 서비스·낮은 가격순 | [localhost:3000/services?category=VIDEO_EDITING&sort=LOWEST_PRICE](http://localhost:3000/services?category=VIDEO_EDITING&sort=LOWEST_PRICE) |
| 서비스 최신 등록순 | [localhost:3000/services?sort=NEWEST](http://localhost:3000/services?sort=NEWEST) |
| 서비스 검색 결과 없음 | [localhost:3000/services?keyword=NO_MATCH_DEMO](http://localhost:3000/services?keyword=NO_MATCH_DEMO) |

`category`에는 `WEB_DEVELOPMENT`, `APP_DEVELOPMENT`, `MINECRAFT_PLUGIN`, `MINECRAFT_SCRIPT`, `VIDEO_EDITING`, `MOTION_GRAPHICS`를 사용할 수 있습니다. 서비스 예시가 없는 앱·스크립트 분야는 서비스 검색에서 빈 결과로 표시됩니다.

### 같은 주소 안에서 추가로 확인할 화면

| 시작 페이지 | 확인 방법 |
| --- | --- |
| `/projects/new` | 제목을 입력하고 `다음 단계`를 눌러 4단계를 확인. 단계별 별도 URL은 없음 |
| `/seller/services/new` 및 편집 주소 | 상단 탭 또는 `다음` 버튼으로 기본 정보·가격 패키지·상세 설명·미리보기 확인 |
| `/services/service_001` 등 서비스 상세 | BASIC·STANDARD·PREMIUM 탭을 눌러 가격·작업일·수정 횟수·제공 항목 확인 |
| `/auth/signup/terms` | 필수 동의 전후의 다음 버튼 상태 확인 |
| `/messages/room_001` 등 대화방 | 메시지를 입력하고 보내면 현재 화면에 말풍선 추가 |
| 프로필·프로젝트·서비스·충전·출금 화면 | 저장·등록·결제 버튼을 눌러 안내 토스트 확인. 실제 저장·결제는 발생하지 않음 |

후기 작성, 견적 작성, 파일 첨부 등은 현재 버튼이나 안내만 있으며 별도 완성 화면은 없습니다. 관리자·고객지원·신고·분쟁 처리 화면도 현재 구현 범위에 포함되지 않습니다.

화면 분기는 [app/site-app.tsx](app/site-app.tsx)의 `SiteApp`, `MyPage`, `SellerPage`에서, 상세 화면의 예시 ID는 [data/marketplace.ts](data/marketplace.ts)에서 확인할 수 있습니다. 새 페이지나 예시 데이터를 추가할 때 이 목록도 함께 갱신해주세요.

## 확인

```bash
npm run build
npm run lint
npm test
```

## 프로젝트 구조

- `index.html`: 앱 진입점과 메타데이터
- `app/`: 화면, 브라우저 라우팅과 스타일
- `data/marketplace.ts`: 전문가, 서비스, 주문, 메시지 등의 예시 데이터
- `data/search.ts`: 예시 데이터의 검색·필터·정렬
- `types/`: 화면 데이터 타입
- `public/fonts/paperlogy/`: 로컬 Paperlogy 폰트

## 데모 동작

- 카카오·네이버·Google 버튼은 외부 인증 없이 예시 계정의 대시보드로 이동합니다.
- 로그인 화면의 `회원가입 체험하기`에서 약관·프로필·인증 안내 화면을 확인할 수 있습니다.
- 검색·필터·정렬은 예시 데이터를 사용하며 검색 조건은 URL에 반영됩니다.
- 메시지 입력과 폼 조작은 화면 안에서만 동작하며 이동하거나 새로고침하면 초기화됩니다.
- 최근 선택한 로그인 버튼만 브라우저의 `localStorage`에 기억합니다.
- 등록·결제·출금·본인인증 화면은 체험용이며 실제 처리나 영구 저장은 발생하지 않습니다.

## 정적 빌드와 라우팅

`npm run build` 결과는 `dist/`에 HTML·CSS·JavaScript와 정적 자산으로 생성됩니다. `npm start`로 빌드 결과를 로컬에서 확인할 수 있습니다.

`/freelancers`, `/services`, `/dashboard`, `/messages`, `/orders`, `/projects/new`, `/my/*`, `/seller/*`, `/auth/*` 경로를 제공합니다. 정적 호스팅에서는 파일이 아닌 경로를 `/index.html`로 연결하는 SPA fallback 설정이 필요합니다. 로컬 Vite 개발·미리보기에서는 자동으로 처리됩니다.
