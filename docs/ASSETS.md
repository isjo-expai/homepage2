# 엑스파이 홈페이지 자산

## 콘텐츠 기준

- 회사소개 3.17 공개본의 본문과 부록을 기준으로 작성했습니다. 연구 개발 알고리즘과 현재 서비스 기능은 구분해 설명합니다.
- 제품 시연은 공장기술, 공장관리, CS 정비 화면을 재구성한 합성 데이터 예시입니다. 그래프는 상대적 변화를 보여줍니다. 승인 동작은 실제 설비나 업무 시스템에 연결되지 않습니다.
- Episode Mining은 회사소개 3.17 공개본 6쪽의 포장 검사 가상 사례입니다. 기존 ind_semi.jpg에서 트레이 부분을 확대한 정지 화면을 현장 영상의 예시로 사용합니다. 표시 상자와 시각, 알람, 조작·검사 로그, 지시서와 보고서는 설명용으로 재구성했습니다. 재검사 결과는 미확인입니다.
- 같은 자료의 3~5쪽 비교표와 현장 데이터 계층, 지식 그래프와 사건 흐름은 HTML, CSS, SVG로 구성했습니다. 히어로의 데이터 흐름은 캔버스에서 그립니다.
- 기사는 제목·매체·게재일·원문 주소만 표시합니다. content/news.json의 items에 title, outlet, date(YYYY-MM-DD), url(HTTPS), publish(true)를 추가하면 홈은 최신 3건, 언론 보도는 전체를 표시합니다.
- 지역별 거점과 전북대학교 연구 협력 위치는 개략적인 약도입니다. 홈페이지의 작업 장면과 산업 사진은 업무 이해를 돕는 예시입니다.

## 출처와 범위

| 파일 | 내용 |
| --- | --- |
| images_html/expai_logo_dark.png | 기존 EXPAI 그래픽 로고 원본. 홈페이지와 언론 보도에 사용 |
| assets/share.jpg | 언론 목록 공유용 제품 화면 |
| images_html/v/veteran_v2.jpg | 기존 전문가 사진을 첫 화면과 현장 문제 설명에 사용 |
| images_html/v/ind_power.jpg, ind_semi.jpg, ind_agri.jpg, ind_ship.jpg | 산업별 예시 이미지. 전력기기 이미지는 왼쪽 작업자 중심으로 표시 |
| images_html/v/rf_3d.jpg | 공장기술 시연의 3D 포인트클라우드 화면 |
| media/act_hmi.mp4, judge_tablet.mp4, act_valve.mp4 | 기존 설비 조작, 현장 확인, 조치 영상 및 정지 화면 |
| media/reflex_demo.mp4, cortex_demo.mp4 | 공장기술·공장관리 시연 영상과 포스터. 기존 시연의 설명과 수치를 공개본에 맞게 편집 |
| assets/overview.mp4, media/expai_intro_poster.jpg | 엑스파이 소개 필름 일부와 현장 영상 및 두 시연을 편집한 무음 소개 영상과 포스터 |
| media/bench_compare.mp4, media/bench_compare_poster.jpg | 익명 처리한 기존 비교 영상에 회사소개 3쪽의 기능과 조건을 표시한 편집본 및 포스터 |
| assets/comparison.mp4 | 기존 주소에서 제공하는 비교표 설명 영상 |
| assets/locations.svg | 회사소개 15쪽의 위치를 표시하는 약도 |
| assets/expai-450.woff2, assets/expai-680.woff2 | [Pretendard Variable 1.3.9](https://github.com/orioncactus/pretendard/tree/v1.3.9) · 길형진 · SIL Open Font License 1.1. 필요한 글자를 추출하여 Expai Sans로 이름 변경. 전문은 assets/OFL.txt에 수록 |

회사의 기존 로고, 자료와 영상의 권리는 해당 권리자에게 있습니다.
