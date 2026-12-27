# 한국 기업 슬라이드 스타일

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-설치하기-FFBC00?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/%ED%95%9C%EA%B5%AD-%EA%B8%B0%EC%97%85-%EC%8A%AC%EB%9D%BC%EC%9D%B4%EB%93%9C-%EC%8A%A4%ED%83%80%EC%9D%BC/lggomafojfhlcdebcaogemejmeibdked)
[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![Privacy Policy](https://img.shields.io/badge/Privacy-Policy-F38530)](https://bongwoochoi.github.io/kr-slide-style/privacy-policy/)

> **⚠️ 비공식 서드파티 도구 · Unofficial 3rd-party tool**
> 본 확장은 언급된 어떠한 기업과도 제휴, 승인, 후원 관계가 없습니다.
> 기업명과 스타일 설명은 오직 **식별 목적(nominative use)**으로만 사용됩니다.

제미나이 노트북(구 NotebookLM)에서 한국 기업의 디자인을 참고한 스타일 지침을 입력하는 비공식 Chrome/Edge 확장 프로그램입니다.

👉 **[Chrome 웹 스토어에서 설치하기](https://chromewebstore.google.com/detail/%ED%95%9C%EA%B5%AD-%EA%B8%B0%EC%97%85-%EC%8A%AC%EB%9D%BC%EC%9D%B4%EB%93%9C-%EC%8A%A4%ED%83%80%EC%9D%BC/lggomafojfhlcdebcaogemejmeibdked)**

## 주요 기능

- 슬라이드·인포그래픽·만화·동영상은 시각적 지침을, 보고서·퀴즈·플래시카드는 문체와 구성 지침을 적용합니다.
- 만화 맞춤설정에서는 선택한 색상과 함께 컷 구성, 말풍선 배치, 등장인물의 일관성에 관한 지침을 추가합니다.
- 기존 요청을 보존하며 스타일만 교체하거나 되돌릴 수 있습니다. 직접 수정한 스타일 지침이 있으면 덮어쓰기를 중단합니다.
- 툴바에서 콘텐츠 유형별 지침을 미리 보고 복사할 수 있습니다. 즐겨찾기와 최근 사용 목록은 현재 브라우저에 저장됩니다.

## 지원 스타일 (15종)

삼성 · SK · LG · 현대자동차 · 네이버 · KB금융 · 신한금융 · 카카오 · 하나금융 · 우리금융 · 롯데 · 신세계 · 배민 · 당근마켓 · 토스

## 설치 방법

### 1. Chrome 웹 스토어 (권장) ⭐

[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-설치하기-FFBC00?logo=google-chrome&logoColor=white)](https://chromewebstore.google.com/detail/%ED%95%9C%EA%B5%AD-%EA%B8%B0%EC%97%85-%EC%8A%AC%EB%9D%BC%EC%9D%B4%EB%93%9C-%EC%8A%A4%ED%83%80%EC%9D%BC/lggomafojfhlcdebcaogemejmeibdked)

한 번의 클릭으로 설치 → "Chrome에 추가" 버튼 누르기

### 2. 개발자 모드로 로드 (로컬 개발자용)
1. 본 저장소 clone 또는 ZIP 다운로드
2. Chrome/Edge에서 `chrome://extensions` 접속
3. "개발자 모드" 켜기
4. "압축해제된 확장 프로그램을 로드합니다" → `extension/` 폴더 선택

## 사용 방법

[홈페이지](https://bongwoochoi.github.io/kr-slide-style/)에서 [슬라이드 디자인](https://bongwoochoi.github.io/kr-slide-style/notebooklm-slide-design/), [인포그래픽](https://bongwoochoi.github.io/kr-slide-style/notebooklm-infographic/), [만화](https://bongwoochoi.github.io/kr-slide-style/notebooklm-comic/), [보고용 PPT 프롬프트](https://bongwoochoi.github.io/kr-slide-style/notebooklm-ppt-prompt/), [스타일 비교와 생성 예시](https://bongwoochoi.github.io/kr-slide-style/examples/)를 확인할 수 있습니다.

1. 노트북의 스튜디오에서 만들 콘텐츠의 맞춤설정 창을 엽니다. 보고서는 템플릿의 맞춤설정을 선택합니다.
2. 입력란 위의 **🎨 한국 기업 스타일**을 누르고 원하는 스타일을 선택합니다. 별표로 즐겨찾기를 지정할 수 있습니다.
3. 내용을 확인한 후 생성합니다. 다른 스타일로 바꾸려면 같은 버튼을 누르고, 추가한 지침을 지우려면 **되돌리기**를 선택합니다.

## 프로젝트 구조

```
├── extension/           Chrome/Edge 확장 프로그램 본체
│   ├── manifest.json
│   ├── styles.js        기업 스타일 데이터
│   ├── picker.js        공통 선택기와 콘텐츠별 지침
│   ├── popup.*          툴바 팝업 UI
│   ├── content.*        NotebookLM 페이지 주입 스크립트
│   └── icons/
├── index.html           GitHub Pages 홈페이지
├── assets/              홈페이지와 가이드의 공통 CSS, 스크립트, 디자인 시안
├── notebooklm-*/        콘텐츠별 사용 가이드
├── examples/            비교 시안과 실제 생성 예시
├── screenshot/store/    스토어 등록용 1280×800 PNG (01~05 순서)
├── sitemap.xml          홈페이지와 공개 문서의 URL 목록
└── privacy-policy/      개인정보 처리방침 페이지
```

## 개인정보 처리방침

https://bongwoochoi.github.io/kr-slide-style/privacy-policy/

## 면책 조항 (Disclaimer)

본 확장 프로그램은 **Google LLC 및 언급된 모든 기업·서비스 운영사와 어떠한 제휴·승인·후원 관계도 없는 비공식 서드파티 도구**입니다.

- 각 기업명은 해당 기업의 슬라이드 스타일을 식별하기 위한 **참고적 사용(nominative use)**으로만 표기됩니다.
- 어떠한 기업의 공식 로고 이미지도 본 확장에 포함하지 않습니다.
- 색상, 서체, 레이아웃은 디자인을 참고해 구성한 비공식 제안이며, 생성된 결과물은 해당 기업의 공식 자료가 아닙니다.
- 본 확장으로 생성된 자료를 외부에 공식 자료처럼 배포하는 행위는 사용자의 책임입니다.

## 상표 및 저작권 안내 (Trademark & Copyright Notice)

언급된 모든 상표·서비스마크·상호는 해당 소유자의 등록 상표입니다.
This tool uses third-party company names strictly under the doctrine of nominative fair use. All trademarks, service marks, and trade names mentioned are the property of their respective owners.

### 삭제 요청 (Takedown Policy)

상표권자 또는 정당한 권리자가 특정 항목의 삭제를 요청할 경우, 접수 후 **48시간 이내**에 해당 기업 관련 스타일을 본 확장 프로그램에서 제거하고 업데이트를 배포합니다.

- 연락처: **bongwoo2219@gmail.com**
- 요청 시 포함: 권리자 확인 정보, 문제가 되는 구체적 항목, 연락처

## 라이선스

MIT License
