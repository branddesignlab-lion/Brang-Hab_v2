/* 브랜드허브 메뉴·자산 데이터 — 메뉴 구조는 여기 한 곳에서 관리합니다. */
window.BRAND = {
  "name": "BRAND HUB",
  "tagline": "PRESS ANY KEY TO EXPLORE OUR BRAND",
  "groups": {
    "guide": "Brand Guide",
    "library": "Library",
    "projects": "Projects",
    "features": "Features"
  },
  "categories": [
    {
      "no": 1,
      "id": "conventions",
      "title": "Conventions",
      "ko": "표기 규정",
      "group": "guide",
      "desc": "브랜드명을 국문과 영문으로 일관되게 표기하기 위한 기준입니다.",
      "emoji": "🔤",
      "keycap": "assets/keys/conventions.png",
      "href": "pages/conventions.html",
      "icon": "conventions",
      "key": {
        "bg": "#F4F3F0",
        "dark": "#D9D6CF",
        "ink": "#2B4FE0"
      },
      "items": [
        {
          "id": "korean",
          "title": "국문 표기 규정"
        },
        {
          "id": "english",
          "title": "영문 표기 규정"
        }
      ]
    },
    {
      "no": 2,
      "id": "logo-system",
      "title": "Logo",
      "ko": "로고",
      "group": "guide",
      "desc": "심볼과 워드마크, 시그니처의 구성과 올바른 사용 방법을 안내합니다.",
      "emoji": "💎",
      "keycap": "assets/keys/logo-system.png",
      "href": "pages/logo-system.html",
      "icon": "logo",
      "key": {
        "bg": "#F3D8D2",
        "dark": "#D8B5AC",
        "ink": "#1a1a1a"
      },
      "items": [
        {
          "id": "symbol",
          "title": "심볼"
        },
        {
          "id": "wordmark",
          "title": "워드마크"
        },
        {
          "id": "signature",
          "title": "시그니처"
        },
        {
          "id": "family",
          "title": "패밀리 브랜드"
        },
        {
          "id": "clearspace",
          "title": "최소 여백"
        },
        {
          "id": "min-size",
          "title": "최소 사용 크기"
        },
        {
          "id": "misuse",
          "title": "사용 금지 규정"
        },
        {
          "id": "partnership",
          "title": "파트너십 병기 규정"
        }
      ]
    },
    {
      "no": 3,
      "id": "slogan",
      "title": "Slogan",
      "ko": "슬로건",
      "group": "guide",
      "desc": "브랜드 슬로건의 타입별 구성과 적용 기준입니다.",
      "emoji": "💬",
      "keycap": "assets/keys/slogan.png",
      "href": "pages/slogan.html",
      "icon": "slogan",
      "key": {
        "bg": "#E8CBEE",
        "dark": "#C6A2CF",
        "ink": "#1a1a1a"
      },
      "items": [
        {
          "id": "horizontal",
          "title": "가로타입"
        },
        {
          "id": "vertical",
          "title": "세로타입"
        },
        {
          "id": "applied",
          "title": "응용타입"
        }
      ]
    },
    {
      "no": 4,
      "id": "color-system",
      "title": "Color",
      "ko": "컬러",
      "group": "guide",
      "desc": "브랜드를 대표하는 컬러와 보조 컬러의 값, 사용 비율을 정의합니다.",
      "emoji": "🎨",
      "keycap": "assets/keys/color-system.png",
      "href": "pages/color-system.html",
      "icon": "color",
      "key": {
        "bg": "#0B6BEF",
        "dark": "#0A4FB8",
        "ink": "#ffffff"
      },
      "items": [
        {
          "id": "primary",
          "title": "프라이머리 컬러"
        },
        {
          "id": "secondary",
          "title": "세컨더리 컬러"
        }
      ]
    },
    {
      "no": 5,
      "id": "typography",
      "title": "Typography",
      "ko": "타이포그래피",
      "group": "guide",
      "desc": "국문과 영문 커뮤니케이션에 사용하는 전용 서체 규정입니다.",
      "emoji": "🖋️",
      "keycap": "assets/keys/typography.png",
      "href": "pages/typography.html",
      "icon": "type",
      "key": {
        "bg": "#F5E40A",
        "dark": "#CDBB00",
        "ink": "#1a1a1a"
      },
      "items": [
        {
          "id": "ko-main",
          "title": "국문 메인 서체"
        },
        {
          "id": "ko-sub",
          "title": "국문 서브 서체"
        },
        {
          "id": "en",
          "title": "영문 서체"
        }
      ]
    },
    {
      "no": 6,
      "id": "library",
      "title": "Library",
      "ko": "라이브러리",
      "group": "library",
      "desc": "브랜드 사진과 그래픽 자산을 모아 바로 내려받을 수 있습니다.",
      "emoji": "🖼️",
      "keycap": "assets/keys/library.png",
      "href": "pages/library.html",
      "icon": "library",
      "key": {
        "bg": "#F2F1EE",
        "dark": "#D6D3CB",
        "ink": "#E5322D"
      },
      "items": [
        {
          "id": "photo",
          "title": "포토 라이브러리"
        },
        {
          "id": "graphic",
          "title": "그래픽 라이브러리"
        }
      ]
    },
    {
      "no": 7,
      "id": "projects",
      "title": "Projects",
      "ko": "프로젝트",
      "group": "projects",
      "desc": "브랜드 가이드가 실제로 적용된 프로젝트 사례입니다.",
      "emoji": "🚀",
      "keycap": "assets/keys/projects.png",
      "href": "pages/projects.html",
      "icon": "projects",
      "key": {
        "bg": "#11C23C",
        "dark": "#0B8E2B",
        "ink": "#F5E40A"
      },
      "items": [
        {
          "id": "campaign",
          "title": "브랜드 캠페인"
        },
        {
          "id": "hackathon",
          "title": "해커톤 애니멀리그"
        },
        {
          "id": "detail-module",
          "title": "상세페이지 모듈로"
        }
      ]
    },
    {
      "no": 8,
      "id": "features",
      "title": "Features",
      "ko": "브랜드 자산 검색",
      "group": "features",
      "desc": "로고, 컬러, 서체, 이미지 등 모든 브랜드 자산을 한 번에 찾아보세요.",
      "emoji": "🔍",
      "keycap": "assets/keys/features.png",
      "href": "pages/features.html",
      "icon": "search",
      "key": {
        "bg": "#F6CEB2",
        "dark": "#D9A783",
        "ink": "#1a1a1a"
      },
      "items": [
        {
          "id": "search",
          "title": "브랜드 자산의 검색 기능"
        }
      ]
    },
    {
      "no": 9,
      "id": "feedback",
      "title": "Feedback",
      "ko": "건의사항",
      "group": "features",
      "desc": "브랜드허브에 대한 오류 제보, 자산 요청, 개선 아이디어를 보내 주세요.",
      "emoji": "💡",
      "keycap": "assets/keys/feedback.png",
      "href": "pages/feedback.html",
      "icon": "feedback",
      "key": {
        "bg": "#F08A78",
        "dark": "#C9654F",
        "ink": "#1a1a1a"
      },
      "items": [
        {
          "id": "form",
          "title": "건의하기"
        }
      ]
    }
  ],
  "assets": [
    {
      "title": "심볼 기본형 (SVG)",
      "type": "로고",
      "page": "logo-system",
      "anchor": "symbol",
      "tags": [
        "symbol",
        "심볼",
        "svg",
        "logo"
      ]
    },
    {
      "title": "워드마크 국문/영문 (AI, PNG)",
      "type": "로고",
      "page": "logo-system",
      "anchor": "wordmark",
      "tags": [
        "wordmark",
        "워드마크"
      ]
    },
    {
      "title": "시그니처 가로·세로 조합",
      "type": "로고",
      "page": "logo-system",
      "anchor": "signature",
      "tags": [
        "signature",
        "시그니처",
        "lockup"
      ]
    },
    {
      "title": "슬로건 가로타입",
      "type": "슬로건",
      "page": "slogan",
      "anchor": "horizontal",
      "tags": [
        "slogan",
        "가로"
      ]
    },
    {
      "title": "Vibrant Orange #FF6000",
      "type": "컬러",
      "page": "color-system",
      "anchor": "primary",
      "tags": [
        "primary",
        "프라이머리",
        "오렌지",
        "orange",
        "주황",
        "ff6000",
        "021"
      ]
    },
    {
      "title": "Layer White #F9F9F9",
      "type": "컬러",
      "page": "color-system",
      "anchor": "secondary",
      "tags": [
        "secondary",
        "세컨더리",
        "화이트",
        "white",
        "f9f9f9"
      ]
    },
    {
      "title": "Lion Black #1C1C1C",
      "type": "컬러",
      "page": "color-system",
      "anchor": "secondary",
      "tags": [
        "secondary",
        "세컨더리",
        "블랙",
        "black",
        "1c1c1c"
      ]
    },
    {
      "title": "Base Grey #F2EDE6",
      "type": "컬러",
      "page": "color-system",
      "anchor": "secondary",
      "tags": [
        "secondary",
        "세컨더리",
        "그레이",
        "grey",
        "gray",
        "f2ede6"
      ]
    },
    {
      "title": "Utility Yellow #FFE066",
      "type": "컬러",
      "page": "color-system",
      "anchor": "secondary",
      "tags": [
        "secondary",
        "세컨더리",
        "옐로우",
        "노랑",
        "yellow",
        "ffe066"
      ]
    },
    {
      "title": "국문 메인 서체 패키지",
      "type": "서체",
      "page": "typography",
      "anchor": "ko-main",
      "tags": [
        "font",
        "서체",
        "폰트",
        "typeface"
      ]
    },
    {
      "title": "브랜드 포토 — 오피스",
      "type": "사진",
      "page": "library",
      "anchor": "photo",
      "tags": [
        "photo",
        "사진",
        "이미지",
        "office"
      ]
    },
    {
      "title": "그래픽 모티프 패턴",
      "type": "그래픽",
      "page": "library",
      "anchor": "graphic",
      "tags": [
        "graphic",
        "pattern",
        "패턴",
        "모티프"
      ]
    },
    {
      "title": "브랜드 캠페인 키비주얼",
      "type": "프로젝트",
      "page": "projects",
      "anchor": "campaign",
      "tags": [
        "campaign",
        "캠페인",
        "kv"
      ]
    }
  ],
  "feedback": {
    "email": ""
  },
  "icons": {
    "conventions": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M17 9 h22 l10 10 v32 a4 4 0 0 1-4 4 h-28 a4 4 0 0 1-4-4 v-38 a4 4 0 0 1 4-4z\" fill=\"#1C1C1C\"/><path d=\"M39 9 v6 a4 4 0 0 0 4 4 h6 z\" fill=\"#5A544C\"/><path d=\"M20 28 l2.6 2.6 l4.4-5\" fill=\"none\" stroke=\"#FF6000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"31\" y=\"26\" width=\"12\" height=\"3\" rx=\"1.5\" fill=\"#FFFFFF\"/><path d=\"M20 40 l2.6 2.6 l4.4-5\" fill=\"none\" stroke=\"#FF6000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/><rect x=\"31\" y=\"38\" width=\"12\" height=\"3\" rx=\"1.5\" fill=\"#FFFFFF\"/></svg>",
    "logo": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"7\" y=\"15\" width=\"50\" height=\"34\" rx=\"3\" fill=\"none\" stroke=\"#1C1C1C\" stroke-width=\"1.8\" stroke-dasharray=\"3.4 2.8\"/><g transform=\"translate(-10.4 -10.6) scale(0.0782)\"><path fill=\"#FF6000\" d=\"M 673.617188 380.640625 L 858.71875 380.640625 L 673.617188 496.503906 Z M 443.753906 624.621094 L 673.609375 624.621094 L 673.609375 699.355469 L 406.386719 699.355469 L 406.386719 496.503906 L 221.28125 380.640625 L 443.753906 380.640625 Z\"/></g><rect x=\"4\" y=\"12\" width=\"6\" height=\"6\" rx=\"1.2\" fill=\"#FFFFFF\" stroke=\"#1C1C1C\" stroke-width=\"1.8\"/><rect x=\"54\" y=\"12\" width=\"6\" height=\"6\" rx=\"1.2\" fill=\"#FFFFFF\" stroke=\"#1C1C1C\" stroke-width=\"1.8\"/><rect x=\"4\" y=\"46\" width=\"6\" height=\"6\" rx=\"1.2\" fill=\"#FFFFFF\" stroke=\"#1C1C1C\" stroke-width=\"1.8\"/><rect x=\"54\" y=\"46\" width=\"6\" height=\"6\" rx=\"1.2\" fill=\"#FFFFFF\" stroke=\"#1C1C1C\" stroke-width=\"1.8\"/></svg>",
    "slogan": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><g transform=\"rotate(-12 32 32)\"><path d=\"M19 37 l4 11 a3 3 0 0 0 5.6-2 L26 38\" fill=\"#1C1C1C\"/><path d=\"M10 25.5 h8 l22-11 v35 l-22-11 h-8 a4 4 0 0 1-4-4 v-5 a4 4 0 0 1 4-4z\" fill=\"#FF6000\"/><ellipse cx=\"40\" cy=\"32\" rx=\"5\" ry=\"17.5\" fill=\"#FFE066\"/><path d=\"M51 24 q5 8 0 16\" fill=\"none\" stroke=\"#1C1C1C\" stroke-width=\"3.2\" stroke-linecap=\"round\"/></g></svg>",
    "color": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><g transform=\"rotate(-6 18 50)\"><rect x=\"12\" y=\"8\" width=\"13\" height=\"46\" rx=\"4\" fill=\"#1C1C1C\"/></g><g transform=\"rotate(16 18 50)\"><rect x=\"12\" y=\"8\" width=\"13\" height=\"46\" rx=\"4\" fill=\"#F2EDE6\" stroke=\"#CFC4B5\" stroke-width=\"1.4\"/></g><g transform=\"rotate(38 18 50)\"><rect x=\"12\" y=\"8\" width=\"13\" height=\"46\" rx=\"4\" fill=\"#FFE066\"/></g><g transform=\"rotate(60 18 50)\"><rect x=\"12\" y=\"8\" width=\"13\" height=\"46\" rx=\"4\" fill=\"#FF6000\"/></g><circle cx=\"18\" cy=\"50\" r=\"2.6\" fill=\"#FFFFFF\"/></svg>",
    "type": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><path fill=\"#1C1C1C\" transform=\"translate(14.51 48.84) scale(0.01660 -0.01660)\" d=\"M318 0 438 358H984L1104 0H1382L870 1448H550L40 0ZM508 568 704 1152H716L914 568Z\"/><path fill=\"#1C1C1C\" transform=\"translate(38.09 48.84) scale(0.01660 -0.01660)\" d=\"M72 306C72 92 228 -22 436 -22C606 -22 708 58 756 150H764V0H1008V726C1008 1016 770 1100 564 1100C292 1100 126 960 108 776H354C374 854 444 906 558 906C684 906 754 844 754 736V650C707 648 551 639 476 634C274 622 72 550 72 306ZM318 308C318 404 394 454 516 464L756 480V390C756 268 656 166 502 166C394 166 318 214 318 308Z\"/><path fill=\"#FF6000\" transform=\"translate(7.78 19.27) scale(0.00586 -0.00586)\" d=\"M1490 1636H1234V-180H1490V728H1748V938H1490ZM1004 1450H138V1242H744C696 836 465 546 34 330L178 134C790 434 1002 906 1004 1450Z\"/></svg>",
    "library": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><clipPath id=\"lib-c\"><rect x=\"10\" y=\"15\" width=\"44\" height=\"34\" rx=\"7\"/></clipPath><g clip-path=\"url(#lib-c)\"><rect x=\"10\" y=\"15\" width=\"44\" height=\"34\" fill=\"#8FD0FF\"/><circle cx=\"43\" cy=\"25\" r=\"4.6\" fill=\"#FFE066\"/><path d=\"M8 50 L25 31 L35 41 L42 34 L56 50 Z\" fill=\"#2DB24B\"/></g></svg>",
    "projects": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><g transform=\"translate(32 32) scale(1.12) translate(-32 -32)\"><g transform=\"rotate(40 32 32)\"><path d=\"M27.5 45 q4.5 12 4.5 12 q0 0 4.5-12 z\" fill=\"#FFE066\"/><path d=\"M23 34 l-7 9 v5 l9-4 z\" fill=\"#FF6000\"/><path d=\"M41 34 l7 9 v5 l-9-4 z\" fill=\"#FF6000\"/><path d=\"M32 5 c9 6 11 18 9 40 h-18 c-2-22 0-34 9-40z\" fill=\"#FFFFFF\"/><circle cx=\"32\" cy=\"25\" r=\"5.5\" fill=\"#2F6FE4\"/></g></g></svg>",
    "search": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M38.5 38.5 L53 53\" stroke=\"#1C1C1C\" stroke-width=\"7.5\" stroke-linecap=\"round\"/><circle cx=\"27\" cy=\"27\" r=\"15.5\" fill=\"#CDEBFF\"/><path d=\"M18 23.5 a10 10 0 0 1 9-6.5\" fill=\"none\" stroke=\"#fff\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"27\" cy=\"27\" r=\"15.5\" fill=\"none\" stroke=\"#1C1C1C\" stroke-width=\"5\"/></svg>",
    "index": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><rect x=\"13\" y=\"13\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"27\" y=\"13\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"41\" y=\"13\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"13\" y=\"27\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"27\" y=\"27\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"41\" y=\"27\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"13\" y=\"41\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"27\" y=\"41\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/><rect x=\"41\" y=\"41\" width=\"10\" height=\"10\" rx=\"3\" fill=\"#1C1C1C\"/></svg>",
    "feedback": "<svg viewBox=\"0 0 64 64\" xmlns=\"http://www.w3.org/2000/svg\"><path d=\"M32 9 a15 15 0 0 0 -9 27 c2 1.6 3 3.6 3 6 v2 h12 v-2 c0-2.4 1-4.4 3-6 a15 15 0 0 0 -9-27z\" fill=\"#FFE066\"/><rect x=\"25\" y=\"46\" width=\"14\" height=\"4\" rx=\"2\" fill=\"#1C1C1C\"/><rect x=\"27\" y=\"52\" width=\"10\" height=\"4\" rx=\"2\" fill=\"#1C1C1C\"/><path d=\"M28 33 l4-6 l4 6\" fill=\"none\" stroke=\"#FF6000\" stroke-width=\"3\" stroke-linecap=\"round\" stroke-linejoin=\"round\"/></svg>"
  }
};
