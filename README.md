# LIKELION Brand Hub (프로토타입)

빌드가 필요 없는 정적 사이트입니다. `index.html`을 브라우저로 열면 바로 동작하고, 그대로 Vercel에 올릴 수 있습니다.

## 미리보기
VS Code 터미널(`Ctrl + ~`)에서 `npm run dev` → http://localhost:3000 이 열립니다. 저장하면 자동 새로고침, 끄려면 `Ctrl + C`.

## 배포 (VS Code → GitHub → Vercel)

**처음 한 번**
1. VS Code에서 이 폴더(`@바이브코딩`)를 엽니다.
2. 왼쪽 **소스 제어** 탭 → **Publish to GitHub** → **private** 저장소로 게시합니다.
   - `.gitignore`에 따라 `@참고 이미지`, `@일러스트`, `.DS_Store`는 올라가지 않습니다.
3. [vercel.com](https://vercel.com) → **Add New… → Project** → 방금 만든 저장소 **Import**
   - Framework Preset: **Other**
   - Build Command / Output Directory: 비워 둠 (루트의 `index.html`이 그대로 배포됨)
   - **Deploy**
4. 발급된 `https://○○○.vercel.app` 주소가 공유 링크입니다.

**수정할 때마다**
VS Code에서 변경 → 소스 제어에서 메시지 입력 후 **Commit** → **Sync/Push**. Vercel이 자동으로 다시 배포합니다(1분 내외).

## 공유 관련
- 검색엔진에 노출되지 않도록 모든 페이지에 `noindex`가 들어 있습니다. 링크를 아는 사람만 찾아올 수 있지만, 링크 자체는 누구나 열 수 있습니다.
- 링크 미리보기 이미지: `assets/og.png` (1200×630). 카카오톡·슬랙 미리보기는 절대 주소가 필요하므로, 배포 후 `index.html`의 `og:image` 값을 `https://○○○.vercel.app/assets/og.png`로 바꿔 주세요.
- 3D 키패드는 Three.js를 CDN(jsdelivr)에서 불러옵니다. 실패하거나 WebGL이 없으면 2D 키패드가 자동으로 보입니다.

## 구조
- `index.html` — 메인 3D 키패드. 키를 누르면 각 페이지가 창(iframe)으로 열립니다.
- `pages/*.html` — 카테고리별 페이지 (Conventions, Logo, Slogan, Color, Typography, Library, Projects, Features, Feedback)
- `assets/js/data.js` — 메뉴·키 컬러·아이콘·검색 대상 목록
- `assets/js/main.js`, `main3d.js` — 메인 동작 / 3D 장면
- `assets/js/page.js` — 하위 페이지 동작(탭 이동, 복사, 검색, 건의 메일)
- `assets/css/` — `base.css`(폰트·토큰), `main.css`(메인), `page.css`(하위 페이지)
- `assets/keys/` — 키캡 이미지, `assets/logo/` — 심볼 다운로드 파일
- 딥링크: 주소 뒤에 `#color-system`, `#logo-system/misuse`처럼 붙이면 해당 창·섹션이 바로 열립니다.

## 조작
- 메인: 키 클릭 / 숫자키 1–9 / 다이얼 스크롤 후 클릭
- 창 안: 상단 탭으로 섹션 이동, ← → 카테고리 이동, Esc 닫기, `/` 검색

## 아직 채울 것
- 건의사항 받는 메일 주소: `assets/js/data.js`의 `"feedback": {"email": ""}`
- 각 페이지의 빗금 박스(`.ph`)를 실제 이미지·콘텐츠로 교체
- 로고: 워드마크·시그니처 파일, 최소 여백(○%)·최소 크기(—mm/—px) 수치
