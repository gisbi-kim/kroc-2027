# KRoC 2027 Explorer

[프로그램](https://gisbi-kim.github.io/kroc-2027/) · [논문 맵](https://gisbi-kim.github.io/kroc-2027/#view=atlas) · [통계](https://gisbi-kim.github.io/kroc-2027/#view=stats) · [지도](https://gisbi-kim.github.io/kroc-2027/#view=site)

한국로봇종합학술대회 비공식 탐색기. 2026년 12월 30일 [학회 프로그램](https://kros.org/Session/SessionView.asp?cNO=105) 기준 944편, 36개 세션. 총 586편의 초록 원문(영어 404편, 한국어 182편), 반대 언어로 옮긴 AI 번역과 한국어 요약을 제공합니다. 356편은 학회 사이트의 요청 차단으로 원문을 확보하지 못했고, 2편은 공란 또는 한 단어만 확인됐습니다. 이 358편은 제목을 바탕으로 연구 주제와 번역 제목을 표시합니다. 기계 번역과 요약에는 오류가 있을 수 있으므로 인용하거나 수치를 해석할 때 학회 원문을 확인하세요. 분야는 세션명을 바탕으로 묶었으며 공식 투고 분류나 채택률을 나타내지 않습니다.

시간표에는 2026년 12월 30일 학회가 공개한 [기조강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=340) 2건, [초청강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=342) 9건, [특별강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=341) 1건을 함께 표시합니다. 시간표와 그랜드볼룸에서 강연을 선택하면 한국어 요약이 열립니다. 특별강연은 학회의 발표 순서안도 제공합니다. src/index.html의 talks, talkInfo, specialProgram에서 관리하며 논문 통계와 CSV에는 포함하지 않습니다.

[소노캄 3층 그랜드볼룸](https://gisbi-kim.github.io/kroc-2027/#view=map&hall=grandballroom)은 학회 안내에 따라 공식 도면의 Ⅰ·Ⅱ를 한 장소로 표시합니다. 3D 모형은 강연장과 인근 통로를 재구성했으며 좌석은 예시입니다.

2월 14~17일 시간표의 [경진대회](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260603&CpPage=378)와 [소셜 프로그램](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=381)은 src/index.html의 races, social에서 관리합니다. 시각 미공개 행사는 eventNotes에서 안내합니다. 특별세션은 학회 구두발표 목록에 포함되어 별도로 집계하지 않습니다. 지도에는 배정 세션이 없는 로즈 Ⅰ도 표시합니다.

## 논문 맵과 탐색

논문 목록의 날짜 제목을 누르면 해당 날짜 시간표로 이동합니다. 논문 상세창과 상단 논문 맵 탭에서 유사한 논문과 저자를 각각 5개씩 확인할 수 있습니다. 제목과 학회 초록 원문을 줄바꿈으로 연결하고, 원문이 부족한 358편에는 제목만 사용했습니다. 저자명, AI 번역과 요약은 임베딩에 포함하지 않습니다. 수록된 텍스트는 단일 HTML에서 검색하며 방문자의 검색어나 선택을 추론 서버에 보내지 않습니다.

- [Qwen3-Embedding-0.6B Q8_0](https://huggingface.co/Qwen/Qwen3-Embedding-0.6B-GGUF)로 계산한 1,024차원 단위 벡터를 사용합니다. 코사인 유사도 순으로 본인을 제외한 5편을 표시합니다. 같은 점수는 원래 수록 순서로 정렬합니다.
- 관련 저자는 선택 논문의 저자명을 제외하고 이름별 최고 유사도 논문을 기준으로 선정합니다. 동명이인과 표기 차이를 구분하는 식별자는 없습니다.
- 2D 좌표는 전체 임베딩의 t-SNE 초기 배치에서 시작합니다. layout.py에서 논문별 코사인 유사도 상위 12편으로 그래프를 만들고 Leiden으로 13개 군집을 찾았습니다. 군집 간 코사인 거리에 1.18을 곱한 뒤 제곱근을 취해 t-SNE(perplexity 17, seed 27)를 적용하고 화면에서 점이 덜 겹치도록 간격을 조정합니다. 이 보정은 순위에 영향을 주지 않습니다. 화면에서의 거리는 유사도 순위와 다를 수 있습니다. 색은 통계 화면과 같은 세션 분류를 사용합니다. 원은 포스터, 삼각형은 일반 구두, 마름모는 우수논문 후보 구두 발표입니다. 지도 위 도형 범례를 누르면 해당 유형을 강조하고 오른쪽(모바일은 지도 아래)에 논문 목록을 표시합니다. 분야와 검색어로 범위를 좁히고, 제목으로 지도 위치를 확인하거나 목록에서 초록과 유사 논문을 열 수 있습니다. 같은 범례를 다시 누르면 유형 선택이 해제됩니다. 이 필터는 추천 순위에 영향을 주지 않습니다.
- src/atlas.js와 src/atlas.css가 인터랙션과 표시를 담당합니다. src/neighbors.json에 좌표와 추천 결과를 저장해 일반 빌드 시 모델이 필요하지 않습니다.
- 논문 ID, 순서, 제목, 초록 또는 저자가 바뀌면 embed.py를 먼저 실행해 결과를 갱신하세요. 논문 데이터의 abs는 학회 원문, lang은 원문 언어, translation은 반대 언어로 옮긴 초록, brief는 요약 또는 제목 기반 설명, titleAlt는 번역 제목입니다. 초록과 번역이 모두 있는 경우만 초록을 벡터에 반영합니다.

~~~sh
python -m pip install numpy requests scikit-learn==1.8.0 threadpoolctl scipy igraph==1.0.0
llama-server -m Qwen3-Embedding-0.6B-Q8_0.gguf --host 127.0.0.1 --port 18744 --embedding --pooling last -np 1 -c 8192 -b 8192 -ub 8192
~~~

모델을 실행한 상태에서 다른 터미널로 python embed.py 를 실행합니다. KROC_EXPORT 환경 변수에 .npz 경로를 지정하면 논문 번호, 벡터, 좌표, 군집 번호, 이웃 번호와 유사도, 초록 사용 여부도 저장합니다.

## 편집과 배포

Python 3.10 이상에서 추가 패키지 없이 빌드할 수 있습니다.

~~~sh
git clone https://github.com/gisbi-kim/kroc-2027.git
cd kroc-2027
python build.py
python -m http.server 8000 --directory docs
~~~

http://localhost:8000 에서 확인하세요. 편집 후 python build.py 를 다시 실행하고 소스와 docs/index.html을 함께 main에 푸시하면 GitHub Pages가 갱신됩니다.

- src/index.html 에 화면과 동작, buildStats 함수에 분야별 세션 분류가 있습니다.
- src/papers.json 에 프로그램 데이터, src/base.css 와 src/icons.js 에 공통 스타일과 아이콘이 있습니다.
- assets/art 에 세션별 SVG, assets 에 방 사진과 도면, AI 조감도가 있습니다.
- docs/index.html 은 오프라인에서도 열 수 있는 단일 파일입니다.

[소노호텔앤리조트](https://mice.sonohotelsresorts.com/SCPPR.SCPPR000.dp/dmparse.dm?localCode=1&resortCode=1)의 행사장 사진·도면과 [단지 지도](https://www.sonohotelsresorts.com/complex_vp/guidemap)를 참고했습니다. 조감도 및 실내 모형은 위치 안내용으로 재구성했습니다. 논문과 사진 등 원자료의 권리는 원저작자에게 있습니다. Three.js 라이선스는 vendor/LICENSE에 있습니다.
