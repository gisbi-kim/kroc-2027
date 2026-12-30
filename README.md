# KRoC 2027 Explorer

[프로그램](https://gisbi-kim.github.io/kroc-2027/) · [통계](https://gisbi-kim.github.io/kroc-2027/#view=stats) · [지도](https://gisbi-kim.github.io/kroc-2027/#view=site)

한국로봇종합학술대회 비공식 탐색기. 2026년 12월 30일 [학회 프로그램](https://kros.org/Session/SessionView.asp?cNO=105) 기준 944편, 36개 세션. 초록 본문 401편을 포함합니다. 분야는 세션명을 바탕으로 묶었으며 공식 투고 분류나 채택률을 나타내지 않습니다.

시간표에는 2026년 12월 30일 학회가 공개한 [기조강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=340) 2건, [초청강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=342) 9건, [특별강연](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=341) 1건을 함께 표시합니다. 시간표와 그랜드볼룸에서 강연을 선택하면 한국어 요약이 열립니다. 특별강연은 학회의 발표 순서안도 제공합니다. src/index.html의 talks, talkInfo, specialProgram에서 관리하며 논문 통계와 CSV에는 포함하지 않습니다.

[소노캄 3층 그랜드볼룸](https://gisbi-kim.github.io/kroc-2027/#view=map&hall=grandballroom)은 학회 안내에 따라 공식 도면의 Ⅰ·Ⅱ를 한 장소로 표시합니다. 3D 모형은 강연장과 인근 통로를 재구성했으며 좌석은 예시입니다.

2월 14~17일 시간표의 [경진대회](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260603&CpPage=378)와 [소셜 프로그램](https://kros.org/Conference/ConferenceView.asp?AC=0&CODE=CC20260604&CpPage=381)은 src/index.html의 races, social에서 관리합니다. 시각 미공개 행사는 eventNotes에서 안내합니다. 특별세션은 학회 구두발표 목록에 포함되어 별도로 집계하지 않습니다. 지도에는 배정 세션이 없는 로즈 Ⅰ도 표시합니다.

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
