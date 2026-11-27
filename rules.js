/* 평가기준일별 규칙표. 엑셀 평가 워크북 9_규칙표와 같은 표에서 자동 생성한다. 직접 고치지 않는다. */
(function (root) {
  var RULES = [
   {
    "start": "2005-01-01",
    "end": "2017-03-31",
    "floor": 0,
    "premLe50": 0.2,
    "premGt50": 0.3,
    "smeExcluded": true,
    "midExcluded": false,
    "proviso": false,
    "caprate": 0.1,
    "note": "하한 없음. 중소기업 할증 배제는 조특법 §101(2005~2019 한시). 2018.2.13 전에는 구 §54④4호(3년 계속 결손 시 순자산가치) 등 옛 규정이 달라 이 템플릿 범위 밖(점검 시트 경고)."
   },
   {
    "start": "2017-04-01",
    "end": "2018-03-31",
    "floor": 0.7,
    "premLe50": 0.2,
    "premGt50": 0.3,
    "smeExcluded": true,
    "midExcluded": false,
    "proviso": false,
    "caprate": 0.1,
    "note": "상증령 §54① 단서 신설: 가중평균액이 순자산가치의 70%보다 낮으면 70%(2017.4.1 이후 상속·증여분)."
   },
   {
    "start": "2018-04-01",
    "end": "2019-12-31",
    "floor": 0.8,
    "premLe50": 0.2,
    "premGt50": 0.3,
    "smeExcluded": true,
    "midExcluded": false,
    "proviso": false,
    "caprate": 0.1,
    "note": "하한 80%(2018.4.1 이후). 할증은 최대주주등 지분 50% 초과 30%, 그 외 20%."
   },
   {
    "start": "2020-01-01",
    "end": "2022-12-31",
    "floor": 0.8,
    "premLe50": 0.2,
    "premGt50": 0.2,
    "smeExcluded": true,
    "midExcluded": false,
    "proviso": false,
    "caprate": 0.1,
    "note": "상증법 §63③(2019.12.31 개정): 지분율과 관계없이 20%, 중소기업(중소기업기본법 §2) 배제."
   },
   {
    "start": "2023-01-01",
    "end": "2026-02-26",
    "floor": 0.8,
    "premLe50": 0.2,
    "premGt50": 0.2,
    "smeExcluded": true,
    "midExcluded": true,
    "proviso": false,
    "caprate": 0.1,
    "note": "상증법 §63③(2022.12.31 개정)·상증령 §53⑦: 직전 3개 사업연도 평균 매출 5천억원 미만 중견기업도 배제."
   },
   {
    "start": "2026-02-27",
    "end": "9999-12-31",
    "floor": 0.8,
    "premLe50": 0.2,
    "premGt50": 0.2,
    "smeExcluded": true,
    "midExcluded": true,
    "proviso": true,
    "caprate": 0.1,
    "note": "상증령 §54④ 단서 신설(대통령령 제36131호, 부칙 §11: 시행 이후 평가하는 경우부터): 3호(부동산 80%)·5호(주식 80%)는 가중평균액이 1주당 순자산가치보다 낮을 때만 순자산가치로 평가."
   }
  ];
  if (typeof module !== "undefined" && module.exports) module.exports = RULES;
  else root.USV_RULES = RULES;
})(this);
