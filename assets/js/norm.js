/* 计分与位置换算：加权得分 → 参考指数 / 分档位置
   说明：不使用全国常模，也不声称真实人群样本。
   目前只有“本站固定参考线”一种换算：得分率均值 55%、标准差 17%。
   历史成绩只用于和“自己的过去”对比，不参与任何人群比较。 */
(function (global) {
  'use strict';

  var LS = {
    get: function (k, d) {
      try {
        var v = global.localStorage.getItem(k);
        return v ? JSON.parse(v) : d;
      } catch (e) { return d; }
    },
    set: function (k, v) {
      try { global.localStorage.setItem(k, JSON.stringify(v)); } catch (e) {}
    }
  };

  var KEY_SAMPLES = 'crt_samples_v1';
  var KEY_HISTORY = 'crt_history_v1';
  var KEY_PRACTICE = 'crt_practice_v1';
  var KEY_WRONG = 'crt_wrong_v1';

  var CONF = {
    pMean: 0.55,     // 本站参考线：加权得分率的均值
    pSd: 0.17        // 本站参考线：标准差
  };

  function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

  /* 标准正态分位函数（Acklam 近似） */
  function probit(p) {
    if (p <= 0) p = 0.0001;
    if (p >= 1) p = 0.9999;
    var a = [-3.969683028665376e+01, 2.209460984245205e+02, -2.759285104469687e+02,
      1.383577518672690e+02, -3.066479806614716e+01, 2.506628277459239e+00];
    var b = [-5.447609879822406e+01, 1.615858368580409e+02, -1.556989798598866e+02,
      6.680131188771972e+01, -1.328068155288572e+01];
    var c = [-7.784894002430293e-03, -3.223964580411365e-01, -2.400758277161838e+00,
      -2.549732539343734e+00, 4.374664141464968e+00, 2.938163982698783e+00];
    var d = [7.784695709041462e-03, 3.224671290700398e-01, 2.445134137142996e+00,
      3.754408661907416e+00];
    var pl = 0.02425, q, r;
    if (p < pl) {
      q = Math.sqrt(-2 * Math.log(p));
      return (((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    if (p > 1 - pl) {
      q = Math.sqrt(-2 * Math.log(1 - p));
      return -(((((c[0] * q + c[1]) * q + c[2]) * q + c[3]) * q + c[4]) * q + c[5]) /
        ((((d[0] * q + d[1]) * q + d[2]) * q + d[3]) * q + 1);
    }
    q = p - 0.5;
    r = q * q;
    return (((((a[0] * r + a[1]) * r + a[2]) * r + a[3]) * r + a[4]) * r + a[5]) * q /
      (((((b[0] * r + b[1]) * r + b[2]) * r + b[3]) * r + b[4]) * r + 1);
  }

  function erf(x) {
    var s = x < 0 ? -1 : 1;
    x = Math.abs(x);
    var t = 1 / (1 + 0.3275911 * x);
    var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x);
    return s * y;
  }

  function band(percentile) {
    if (percentile >= 97.5) return { key: 'top', label: '突出表现区', text: '题目完成度和难度推进都较顺利，可以到挑战关卡里试更难的题。' };
    if (percentile >= 84) return { key: 'high', label: '良好表现区', text: '多数模块表现稳定，个别模块还有明显的提升空间。' };
    if (percentile >= 50) return { key: 'mid', label: '稳定表现区', text: '常规题型基本能应对，规律识别和计算熟练度是下一步重点。' };
    if (percentile >= 16) return { key: 'base', label: '基础区间', text: '基础题型已经上手，建议从练习模式的进阶关卡开始补强。' };
    return { key: 'start', label: '起步区间', text: '建议先做基础关卡，熟悉常见规律后再挑战更高难度。' };
  }

  /* pct 为加权得分率 0—1；只按本站固定参考线换算，不做人群比较 */
  function evaluate(pct) {
    var z = (pct - CONF.pMean) / CONF.pSd;
    var percentile = clamp(50 * (1 + erf(z / Math.SQRT2)), 0.5, 99.5);
    var index = clamp(100 + 15 * z, 55, 145);
    return {
      percentile: percentile,
      index: Math.round(index),
      mode: 'ref',
      band: band(percentile)
    };
  }

  global.NORM = {
    CONF: CONF,
    evaluate: evaluate,
    band: band,
    probit: probit,
    LS: LS,
    KEY: {
      SAMPLES: KEY_SAMPLES,
      HISTORY: KEY_HISTORY,
      PRACTICE: KEY_PRACTICE,
      WRONG: KEY_WRONG
    }
  };
})(window);
