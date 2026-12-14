# 엑스파이 홈페이지 자산과 사용 범위

EXPAI의 자체 홈페이지와 회사소개 3.17 공개본을 바탕으로 구성했습니다. 원본을 외부에 재배포할 권리를 추가로 부여하지 않습니다.

| 파일 | 출처와 용도 |
| --- | --- |
| assets/brand.webp, assets/logo.webp, 파비콘 | 기존 홈페이지의 EXPAI 로고 원본과 아이콘입니다. |
| assets/expert.webp, assets/expert-sm.webp, assets/mentor.webp | 이 사이트용으로 내장 ImageGen에서 제작한 가상 전문가와 업무 인계 장면입니다. 실제 촬영 인물이나 고객 공장을 모델로 지정하지 않았습니다. |
| assets/experience.mp4, assets/experience-sm.mp4 | 위 전문가와 기존 EXPAI 패널 조작 장면에 직접 작성한 신호 그래프를 더한 무음 반복 영상입니다. 첫 화면에서 반응형 정지 이미지를 먼저 표시합니다. |
| assets/share.jpg, assets/overview.mp4, assets/comparison.mp4 | EXPAI 문구와 자체 로고, 가상 전문가, 기존 작업 영상, 제품 예시와 파형 배경으로 제작했습니다. |
| media/bench_compare.mp4 | 이전 EXPAI 실측 비교 영상입니다. 사례 표기를 EP-001로 통일했습니다. 원음과 비교 결과를 유지했습니다. |
| media/reflex_demo.mp4, media/reflex_loop.mp4, media/reflex_demo_poster.jpg | 공장기술 Agent 합성 데이터 시연을 사이트에서 직접 녹화했습니다. |
| media/judge_tablet.mp4와 포스터, assets/valve.webp | 기존 EXPAI 작업 영상에서 태블릿을 조작하는 손과 정비 장면을 사용합니다. |
| assets/*-sm.webp 및 업종별 이미지 | 기존 홈페이지와 EXPAI 3.17 공개본의 업종·화면 자료 및 신규 제작 장면입니다. 특정 기업의 현장 사진으로 소개하지 않습니다. |
| 기존 파일 경로의 대체 자산 | 기존 factory, brain, line, power 시리즈와 일부 과거 페이지용 이미지에도 위 전문가·교육·현장 업무 사진과 신호 그래프를 적용했습니다. 이전 설비 시뮬레이터 그림은 공장기술 Agent의 합성 데이터 화면으로, 품질 분석 장면은 기존 부품 분석 화면으로 교체했습니다. |
| assets/locations.svg, UI 아이콘 및 차트 | 직접 작성했습니다. 약도는 지역 단위로 표시합니다. |
| assets/expai-450.woff2, assets/expai-680.woff2 | [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9) · 길형진 · SIL Open Font License 1.1. 필요한 글자를 추출한 뒤 Expai Sans로 이름을 변경했습니다. assets/OFL.txt에 전문을 포함합니다. |
| content/news.json | 기사 제목·매체·날짜·원문 주소만 인용하고 본문과 사진은 복제하지 않습니다. |
| 브랜드 영상 | EXPAI 채널의 두 편을 YouTube 원문으로 연결합니다. 외부 영상이나 음원을 복제하지 않습니다. |

회사 제공 자료와 기존 사이트 파일은 EXPAI가 자사 사이트에서 사용할 권리가 있다는 전제로 사용했습니다. 개별 취득 증빙이 없는 과거 자산의 제3자 사용 허가까지 확인한 것은 아닙니다.

## 업데이트

content/news.json의 items에 date(YYYY-MM-DD), title, outlet, url(HTTPS), publish(true) 항목을 추가하면 홈은 최근 3건, 언론 페이지는 전체 목록을 날짜 내림차순으로 표시합니다. 공개 데이터에는 내부 검토 메모를 넣지 않습니다.

## 새 이미지 제작 기록

내장 ImageGen에서 다음 지시로 생성했습니다.

```text
Use case: ads-marketing. Photo only, ultra wide 2:1 cinematic film still for the background of a premium Korean industrial intelligence website. The very human face of manufacturing expertise. Right-weighted composition, on the right a fictional mature Korean master factory engineer age 58 with short windswept salt and pepper hair and a wonderfully distinct weathered face, seen in striking left-facing profile concentrating calmly, clear protective glasses catching subtle electric blue light, dark indigo plain high-collar canvas work jacket with beautiful stitching and no insignia. Medium close-up, his head centered at 74% width and 39% height, hair begins at 16% height, shoulder extending to right edge. His gaze points left slightly downward to a slim industrial tablet at the bottom edge of the frame. Detailed authentic tactile photography. A subtle trace of his AI counterpart emerges from the back of his head and shoulder, thousands of exquisite fine luminous icy blue particles trailing off to the right, lightly conforming to his silhouette, like a dimensional point cloud, restrained. His face remains human. Background a moody high-end manufacturing hall in deep midnight navy with defocused blue bokeh, distant metallic machine tools and cool practical lights, rich blacks, very soft atmospheric haze. Dramatic cyan edge light emphasizes hair against dark background with realistic warm light on face and richly graded color. The LEFT 52% must be very dark out of focus atmospheric factory negative space with no subject, a seamless extension of the scene. Premium photorealism, anamorphic cinema lens. No graphics, no lettering, no words, no numbers, no logos, no labels, no badge, no watermark, no robots, no other people, do not depict or resemble a real or famous person.

Use case: ads-marketing. A single premium documentary industrial photograph, wide landscape 3:2 composition. Two fictional Korean factory technicians working together in a beautiful precision manufacturing workshop, candid at work seen over their shoulders from the back three-quarter angle. On left a silver haired experienced master with clear safety glasses, gloved hand pointing to a specific button on a brushed steel physical control panel. On right a young female colleague with a tucked ponytail is carefully recording his advice on a dark tablet. Faces turned away, attention on their hands and the panel. Neat unmarked dark navy blue work jackets, lit in soft cool daylight and delicate warm rim light, cobalt blue practical bokeh. Visceral sense of mentorship, believable authentic details, cinematic depth of field and tactile realism. A tight composition of shoulders and hands and instrument panel, as in high-end editorial photography. Minimal dark readouts with unlabelled line graphs, tiny unlabelled switches, no legible text anywhere. No branding, no logos, no patches, no company names, no words, no numbers, no signage, no robots, no robot arms, no likeness of any real or famous person.
```
