# FRAMEBIRD

알고리즘 필터 버블의 경계를 넘어 다양한 데이터 세계를 발견하는 2D 웹 게임이다.

## 작품과 설명서

- [제품설명서](./제품설명서.md) · 제작 의도, 플레이 방법, 제작 과정
- [오프라인 게임 파일](./FRAMEBIRD-offline.html) · 내려받아 Chrome에서 열기
- [게임 소스](./src/) · [진입 파일](./index.html)

웹에서 바로 플레이하려면 저장소 상단 **About**의 GitHub Pages 주소를 연다.

## 조작

| 입력 | 동작 |
|---|---|
| Space / 클릭 | 날갯짓, 원형 구간에서 연타해 동기화 |
| ← → | 바깥 세계에서 방향 조절 |
| ↑ ↓ | 바깥 세계에서 높이 조절 |
| P / R | 일시정지·계속 / 다시 시작 |

## 로컬 실행

Node.js가 설치된 환경에서 프로젝트 폴더를 열고 실행한다.

```bash
npm start
```

브라우저에서 `http://localhost:4173`에 접속한다. 테스트와 오프라인 파일 재생성은 각각 `npm test`, `npm run build:offline`으로 실행한다.

## GitHub Pages 배포

이 폴더의 **내용 전체**를 저장소 루트에 올린다. 루트에 `index.html`, `style.css`, `src/`가 있어야 한다.

1. 저장소의 **Settings → Pages**로 이동한다.
2. **Build and deployment → Source**에서 **Deploy from a branch**를 선택한다.
3. 브랜치를 `main`, 폴더를 `/(root)`로 선택하고 **Save**를 누른다. 다른 브랜치를 사용했다면 해당 브랜치를 선택한다.
4. 배포가 끝나면 Pages 화면의 **Visit site**로 게임이 열리는지 확인한다.
5. 저장소의 **About → Website**에 Pages 주소를 등록한다. 제출할 때는 저장소 링크와 Pages 주소를 함께 전달한다.

Pages 배포는 작품을 인터넷에 공개할 수 있다. 업로드 전에 공개 범위를 확인한다.

## 출처와 라이선스

원본은 [patlov/flappy_bird_js](https://github.com/patlov/flappy_bird_js)의 MIT 라이선스 코드를 기반으로 수정했다. [수정 내역](./SOURCE.md), [LICENSE](./LICENSE), [원본 고지](./vendor/patlov/LICENSE)를 참고한다.
