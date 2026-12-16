# 원본 선정 및 모딩 기록

검토일: 2026-12-14. 현재 빈 프로젝트 폴더에서 시작했다.

## 선정

- 저장소: https://github.com/patlov/flappy_bird_js
- 고정 커밋: `cbb97067530f13bec93adfda436a102c87c536ae`
- 코드: https://github.com/patlov/flappy_bird_js/blob/cbb97067530f13bec93adfda436a102c87c536ae/game.js
- 라이선스: https://github.com/patlov/flappy_bird_js/blob/cbb97067530f13bec93adfda436a102c87c536ae/LICENSE
- MIT License, Copyright (c) 2023 Patrick.

MIT 원문은 LICENSE와 vendor/patlov/LICENSE에 보존했다. 수정·복제·배포·상업 이용이 허용되며, 원 저작권 고지와 허가 고지를 사본 또는 상당 부분에 포함해야 한다. 무보증 조건도 원문에 유지했다. 본 설명은 확인한 저장소 라이선스의 요약이다.

## 비교

| 후보 | 확인한 특징 | 판단 |
|---|---|---|
| patlov/flappy_bird_js | JavaScript, Canvas, MIT. 작은 단일 게임 파일 | 선정. 직접 수정할 물리·충돌·점수 로직이 단순하고 구조 분리가 쉬움 |
| Seralto/flappy-bird | HTML5 Canvas / JS, MIT 표기, 별도 sprite/audio 자산 | 가능하지만 이 프로젝트는 모든 그래픽을 교체하므로 자산 기반 구조의 이점이 작음 |
| sourabhv/FlapPyBird | Python/Pygame, MIT 표기, pygbag 웹 빌드 | PC 브라우저용 네이티브 JS 모딩보다 변환 도구가 추가되므로 제외 |

비교 출처: https://github.com/Seralto/flappy-bird / https://github.com/sourabhv/FlapPyBird

## 실제 수정 대응

단순 참조 목록만 붙인 신규 게임이 되지 않도록 원본 game.js를 vendor/patlov/game.js에 변경 없이 보존하고, 해당 구현을 읽고 수정·분리했다.

| 원본 | 현재 수정 |
|---|---|
| collisionCheck(): birdBox, topPipeBox, bottomPipeBox와 겹침 검사 | src/physics.js collisionCheck(). 원본 비교식을 수정·재사용, 중앙 기준 새 좌표와 다중 장애물에 맞춤. 원본의 상단 파이프 높이/좌표 불일치 수정 |
| increaseScore(): 통과 확인 및 scored 플래그 | src/physics.js increaseScore(). 장애물별 플래그, 새 전체가 지나면 정확히 한 번 득점. 원본의 불필요한 y 조건 제거 |
| birdVelocity += birdAcceleration; birdY += birdVelocity; FLAP_SPEED | src/bird.js. 동일한 중력·날갯짓 모델을 초 단위와 고정 시간 스텝으로 수정 |
| pipeX 이동, 화면 이탈 시 재생성 | src/obstacles.js. 복수 기둥과 반복 가능한 높이 순서로 확장 |
| resetGame / loop / endGame | src/game.js 및 src/main.js의 상태·루프·입력으로 분리 |
| 이미지 렌더링 및 검은 파이프 | src/renderer.js의 직접 제작한 벡터 새와 빨강·하양 기하학 모듈로 교체 |

원본의 `assets/flappy_dunk.png` 등 이미지는 복사·사용하지 않았다. 원작 Flappy Bird의 이미지·소리도 포함하지 않았다. 그래픽은 직접 작성한 Canvas 도형, 효과음은 Web Audio 합성이다. 배포 시 LICENSE, SOURCE.md 및 vendor의 원본 고지를 함께 유지한다.
