# 엑스파이 홈페이지 사용 자산

2026년 12월 리뉴얼 공개본에 연결된 파일 기준입니다. 외부 폰트, 스톡 사진, 아이콘 CDN이나 영상 플레이어를 불러오지 않습니다.

| 공개 파일 | 출처 및 사용 범위 |
| --- | --- |
| `assets/logo.webp`, `favicon_32.png`, `favicon_circle.png` | 기존 EXPAI 브랜드 파일. `images_html/expai_logo_large.png`를 WebP로 압축했습니다. 파비콘 두 개는 원본을 유지합니다. |
| `assets/factory.webp`, `assets/factory-sm.webp` | 이 사이트용으로 내장 ImageGen으로 만든 무인 제조 라인 이미지입니다. 아래 프롬프트를 사용했습니다. 별도 스톡 구매나 인물 촬영은 없습니다. |
| `assets/share.jpg` | 첫 화면의 자체 사진, 로고, 글꼴과 제목으로 만든 1200×630 링크 미리보기입니다. |
| `assets/brain*.webp`, `assets/line.webp`, `assets/signal.webp` | EXPAI 회사소개 3.17 공개본의 `content/assets/photos/cover_visual.png`, `closing_bg.png`, `cover_bg.jpg`를 WebP로 변환했습니다. |
| `assets/tech*.webp`, `assets/management*.webp`, `assets/service*.webp` | 같은 공개본의 `content/assets/screens/factory_tech_agent.png`, `factory_mgmt_agent.png`, `cs_episode_brain.png`에서 만든 반응형 시연 화면입니다. 합성 데이터임을 명시합니다. |
| `assets/power*.webp`, `assets/machining*.webp`, `assets/agri*.webp`, `assets/ship*.webp` | 기존 EXPAI 사이트의 업종별 설명 이미지 `images_html/v/ind_power.jpg`, `ind_semi.jpg`, `ind_agri.jpg`, `ind_ship.jpg`를 사용합니다. 특정 거래처의 사진으로 소개하지 않습니다. |
| `assets/overview.mp4`, `assets/comparison.mp4` | 자체 제작한 무음 MP4입니다. 공개본 문구와 합성 화면, 위 이미지, 기존 EXPAI `media/act_hmi.mp4`와 `media/act_valve.mp4`의 작업 장면을 사용했습니다. 별도 음악과 음성은 없습니다. |
| `assets/locations.svg` 및 HTML의 선 아이콘 | 이 사이트에 맞춰 작성한 SVG입니다. 위치는 공개본 14장과 인계된 거점 목록을 참조한 약도입니다. 지점 주소를 특정하는 좌표를 사용하지 않습니다. |
| `assets/expai-450.woff2`, `assets/expai-680.woff2`, `assets/OFL.txt` | [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9) · 길형진 · SIL Open Font License 1.1. 상업 이용과 수정, 배포가 허용됩니다. 사이트에 필요한 글자를 두 굵기로 추출하고 수정본 이름은 Expai Sans로 변경했습니다. 저작권 및 라이선스 전문을 함께 제공합니다. |
| `content/news.json` | 인계된 기사 6건 모두 승인됐습니다. 기사 제목, 매체, 날짜, 원문 링크만 표시하며 기사 사진이나 본문은 복제하지 않습니다. |

회사 제공 자료와 기존 홈페이지 자산은 EXPAI가 자사 사이트에서 계속 사용할 권리가 있다는 전제로 사용했습니다. 기존 업종 사진과 짧은 작업 영상의 개별 최초 취득 증빙은 저장소에 포함되어 있지 않습니다. 외부에 별도로 배포할 수 있는 라이선스를 부여하지 않습니다. 신규 외부 의존 자산은 위 OFL 글꼴뿐입니다.

## 이미지 생성 기록

내장 ImageGen을 사용했습니다. 최종 프롬프트는 아래와 같습니다.

```text
Use case: ads-marketing. Asset type: cinematic full bleed wide 2:1 homepage background photograph, edge to edge, NO TEXT OR UI.
Industrial intelligence, precision and beauty. At RIGHT a single massive modern silver-white articulated industrial robot arm in a dark state-of-the-art automotive factory. An extraordinarily beautiful high-end product campaign, true photographic realism with a subtle digital twin effect. Close three quarter view, detailed joints, real cable looms, graphite motors, satin pearl white cast metal covers, steel bolts, confident bold silhouette. The arm rises from bottom right, folds over at upper right and reaches diagonally down toward left with its precision metal end effector poised over a dark machined steel part at x=61%, y=67%, a small brilliant cyan light at the contact. A brilliant fine blue-white 3D point cloud and thin cyan scanning wireframe contours hug SOME of the robotic arm and tool like its digital twin, blending real to virtual along its edges. Delicate luminous blue particles and several hair-thin tracking lines drifting off the effector across the work surface. No hologram screens. Atmospheric real deep midnight navy factory hall, distant blurred rows of machines, skylight strips, bokeh, rich near-black shadows, volumetric haze, cool blue rim light outlining metal with stunning highlights. Controlled palette of ink navy, steel, ice white and vivid electric blue. Shot with a cinema camera; tactile clarity, elegant focused art direction. Asymmetric composition is essential: keep ALL of the large clearly visible sharp hero robot on the RIGHT HALF, filling from x=55% to x=96%, from 16% down to 90% height. Left half is dark, softly out of focus navy atmospheric factory negative space, no bright lights there, reserved for copy that will be added later. Cinematic landscape. No humans, no faces, no text, no letters or numbers, no watermarks, no logos or branding, no signs, no red, no orange, no typography, no graphics or borders.
```

## 업데이트

- 언론 보도는 `content/news.json`의 `items`에 `date`(YYYY-MM-DD), `title`, `outlet`, `url`(HTTPS 원문 주소), `publish`(true)를 추가하면 됩니다. 메인은 최신 3건, `press.html`은 전체 목록을 날짜 내림차순으로 보여 줍니다. 별도 변환이나 빌드가 필요 없습니다. 이 파일 자체가 공개되므로 내부 검토 메모는 넣지 않습니다.
- 새 글자가 서브셋에 없으면 시스템 한글 글꼴이 표시됩니다. 갱신 도구와 검증 자료는 로컬 `_review/tools/`에 있습니다.
- `_config.yml`은 GitHub Pages 기본 Jekyll 게시에서 기존 페이지, 이전 미디어, 검토 자료, 인계 원본 중 기사 목록 이외의 파일을 제외합니다. 정적 배포에 필요한 대상은 `index.html`, `press.html`, `content/news.json`, `assets/`, 파비콘 두 개, `CNAME`입니다. 저장소 자체의 열람 범위는 Pages 게시 설정과 별개입니다.
