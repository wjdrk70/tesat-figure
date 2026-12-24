# 테셋 경제 시각 노트

테셋(TESAT) 경제 개념을 그래프와 도식으로 정리한 학습 노트입니다. 슬라이더로 수요·공급, 탄력성, 세금의 변화를 직접 확인할 수 있습니다.

https://wjdrk70.github.io/tesat-figure/

## 개발

```sh
npm install
npm run dev      # 개발 서버
npm run build    # 타입 검사 후 dist/index.html 생성
npm run format   # 코드 정리
```

빌드 결과는 HTML 한 파일이라 `dist/index.html`을 더블클릭해도 인터넷 없이 열립니다.

## 구조

- `index.html`: 헤더, 사이드바 등 페이지 틀
- `src/content/`: 단원별 본문. `index.html`의 `@include` 주석 자리에 들어갑니다.
- `src/charts/`: 그래프. `static.ts`는 고정 그래프, `interactive.ts`는 슬라이더 그래프입니다.
- `src/navigation.ts`: 검색과 사이드바
- `src/style.css`: 스타일

`main`에 푸시하면 GitHub Actions가 GitHub Pages에 배포합니다.
