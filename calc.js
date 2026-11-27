/* 비상장주식 보충적 평가(상증법 §63①1호나목, 상증령 §54~§56) 간이 계산 엔진.
 * 엑셀 평가 워크북과 같은 규칙: 규칙표는 rules.js(워크북 9_규칙표와 같은 표), 계산 순서도 워크북과 같다.
 * 입력은 이미 상증법으로 평가한 요약 금액(영업권 가산 전 순자산가액, 3개 사업연도 순손익액, 환산주식수)이다.
 * 브라우저와 Node 양쪽에서 쓴다. 계산은 이 파일 안에서만 하며 어디로도 보내지 않는다.
 */
(function (root) {
  "use strict";
  var RULES = (typeof module !== "undefined" && module.exports) ? require("./rules.js") : root.USV_RULES;

  // 원 단위 끝수: 소수 9자리에서 한 번 정리한 뒤 절사(0 쪽으로) 또는 반올림(0에서 먼 쪽으로). Excel ROUNDDOWN/ROUND와 같다.
  function rnd(x, mode) {
    var y = Number(x.toFixed(9));
    if (mode === "반올림") return (y < 0 ? -1 : 1) * Math.floor(Math.abs(y) + 0.5);
    return Math.trunc(y);
  }

  function ruleFor(dateStr) {
    var chosen = RULES[0];
    for (var i = 0; i < RULES.length; i++) if (dateStr >= RULES[i].start) chosen = RULES[i];
    return chosen;
  }

  function yn(v) { return v === "Y" || v === "N" ? v : null; }

  /* inp: {valDate:"YYYY-MM-DD", shares, naPre, ni:[1년 전,2년 전,3년 전], shY:[...], reRatio(0~1|null), stRatio(0~1|null),
   *       na1,na2,na6:bool, na3, na5:"Y"|"N"|null(자동), reHeavy:"Y"|"N"|null(자동), gwExc2, gwEx3:bool, gwBought,
   *       gwRate(0.1), gwYears(5), size:"중소기업"|"중견기업(평균매출 5천억 미만)"|"일반기업", isMajor:bool, excAny:bool,
   *       majorPct(0~1), roundMode:"절사"|"반올림", proviso:"자동"|"적용"|"미적용"} */
  function evaluate(inp) {
    var mode = inp.roundMode || "절사";
    var rule = ruleFor(inp.valDate);
    var cap = rule.caprate, shares = inp.shares;
    var steps = [];

    // 순손익가치 (상증령 §54①, §56①)
    var eps = [0, 1, 2].map(function (k) { return inp.shY[k] ? rnd(inp.ni[k] / inp.shY[k], mode) : 0; });
    var wavgEps = rnd((eps[0] * 3 + eps[1] * 2 + eps[2]) / 6, mode);
    var niValue = rnd(Math.max(0, wavgEps) / cap, mode);

    // 순자산가치만 평가 사유 (상증령 §54④): 3·5호는 비율 80% 이상(입력이 있으면 입력)
    var auto3 = inp.reRatio == null ? null : (inp.reRatio >= 0.8 ? "Y" : "N");
    var auto5 = inp.stRatio == null ? null : (inp.stRatio >= 0.8 ? "Y" : "N");
    var na3 = yn(inp.na3) || auto3 || "N", na5 = yn(inp.na5) || auto5 || "N";
    var na1 = inp.na1 ? "Y" : "N", na2 = inp.na2 ? "Y" : "N", na6 = inp.na6 ? "Y" : "N";
    var autoRe = inp.reRatio == null ? null : (inp.reRatio >= 0.5 ? "Y" : "N");
    var reHeavy = na3 === "Y" ? "Y" : (yn(inp.reHeavy) || autoRe || "N");

    // 영업권 (상증령 §59②, §55③)
    var gwRate = inp.gwRate == null ? 0.1 : inp.gwRate, gwYears = inp.gwYears == null ? 5 : inp.gwYears;
    var gwExcluded = na1 === "Y" || na3 === "Y" || (na2 === "Y" && !inp.gwExc2) || !!inp.gwEx3;
    var w = rnd((inp.ni[0] * 3 + inp.ni[1] * 2 + inp.ni[2]) / 6, mode);
    var half = rnd(w * 0.5, mode), normal = rnd(Math.max(0, inp.naPre) * gwRate, mode);  // 자기자본이 음수면 0(재삼46014-2549)
    var annuity = 0;
    for (var n = 1; n <= gwYears; n++) annuity += 1 / Math.pow(1 + gwRate, n);
    var gwCalc = Math.max(0, rnd((half - normal) * annuity, mode));
    var gw = gwExcluded ? 0 : Math.max(0, gwCalc - (inp.gwBought || 0));
    var netAsset = Math.max(0, inp.naPre + gw);

    // 1주당 순자산가치, 가중평균, 하한 (상증령 §54①②)
    var navPs = shares ? rnd(netAsset / shares, mode) : 0;
    var wavg = reHeavy === "Y" ? rnd((navPs * 3 + niValue * 2) / 5, mode) : rnd((navPs * 2 + niValue * 3) / 5, mode);
    var floor = rnd(navPs * rule.floor, mode);
    var pv = inp.proviso || "자동";
    var proviso = pv === "자동" ? rule.proviso : (pv === "적용");
    var onlyNa;
    if (na1 === "Y" || na2 === "Y" || na6 === "Y") onlyNa = "Y";
    else if (na3 === "Y" || na5 === "Y") onlyNa = proviso ? (wavg < navPs ? "Y" : "N") : "Y";
    else onlyNa = "N";
    var valPre = onlyNa === "Y" ? navPs : Math.max(wavg, floor);

    // 최대주주등 할증 (상증법 §63③, 상증령 §53⑥⑦⑧)
    var sizeEx = (inp.size === "중소기업" && rule.smeExcluded) || (inp.size === "중견기업(평균매출 5천억 미만)" && rule.midExcluded);
    var pct = inp.majorPct || 0;
    var premRate = (inp.excAny || sizeEx) ? 0 : (pct > 0.5 ? rule.premGt50 : rule.premLe50);
    var valMajor = valPre + rnd(valPre * premRate, mode);
    var valFinal = inp.isMajor ? valMajor : valPre;

    return {
      rule: rule, EPS: eps, WAVG_EPS: wavgEps, NI_VALUE: niValue, GW_CALC: gwCalc, GW_FINAL: gw, GW_EXCLUDED: gwExcluded,
      NET_ASSET: netAsset, NAV_PS: navPs, WAVG: wavg, FLOOR: floor, ONLY_NA: onlyNa, NA: {1: na1, 2: na2, 3: na3, 5: na5, 6: na6},
      PROVISO: proviso, RE_HEAVY: reHeavy, VAL_PRE: valPre, PREM_RATE: premRate, VAL_MAJOR: valMajor, VAL_FINAL: valFinal,
      SIZE_EX: sizeEx, W: w, HALF: half, NORMAL: normal, ANNUITY: annuity
    };
  }

  var api = { evaluate: evaluate, ruleFor: ruleFor, rnd: rnd, RULES: RULES };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.UsvCalc = api;
})(this);
