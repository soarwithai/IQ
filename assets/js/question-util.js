/* 题目构造工具：统一题目字段，方便后续扩充题库 */
(function (global) {
  'use strict';

  var CATS = {
    math: { name: '数理推理', short: '数理', desc: '数量关系、比例、工程与生活计算' },
    seq: { name: '找规律', short: '规律', desc: '数字与字母序列中的变化规则' },
    analogy: { name: '类比推理', short: '类比', desc: '词语之间的关系识别与迁移' },
    spatial: { name: '空间推理', short: '空间', desc: '图形旋转、折叠、视图与截面' },
    figure: { name: '图形推理', short: '图形', desc: '图形序列、叠加与九宫格规律' }
  };

  var LEVEL_NAME = { 1: '基础', 2: '进阶', 3: '挑战' };
  var POINTS = { 1: 1, 2: 2, 3: 3 };

  function Q(cat, level, stem, options, answer, explain, tip, stemFig) {
    return {
      cat: cat,
      level: level,
      stem: stem,
      options: options,
      answer: answer,
      explain: explain,
      tip: tip || '',
      stemFig: stemFig || null,
      points: POINTS[level]
    };
  }

  global.QC = { CATS: CATS, LEVEL_NAME: LEVEL_NAME, POINTS: POINTS };
  global.Q = Q;
})(window);
