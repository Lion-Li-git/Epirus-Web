/* tools/placement-lib.mjs —— **池强度**口径：placeScore（名次分）+ topHalf（前一半率）
 *
 * 为什么另起一份、不叫 rankOf：
 *   `js/train/evo.js` 的 `rankOf(st,seat,seed)` 是**训练奖励**口径（最终 HP / 承伤 / 输出，不看死亡回合），
 *   量的是"这一局谁打得好"；本库量的是"这一席活到了第几"，用于**池/桌强度**（入池测试）。
 *   两者同名会混 ⇒ 这里叫 `placeScore`，不叫 rankScore/rankOf。
 *
 * 定义（2026-12-09 用户裁定：入池测试统一用这把尺）：
 *   rank：冠军强制第 1；存活者按 HP 降序；死亡者按**死亡回合**降序；并列按累计造成伤害降序。
 *   topHalf = P(rank <= ceil(N/2))
 *   placeScore = 100 × E[(N − rank) / (N − 1)] ∈ [0,100]；**50 = 公平中点**（随机坐席的期望）
 *   N=2 时 placeScore **恒等于夺冠率**（同一把尺）；N=3 时 = 100×(P1 + 0.5×P2)。
 */

/** 前一半的名次上界：8P=4、5P=3、3P=2、2P=1。 */
export function topHalfRank(n) { return Math.ceil(n / 2); }

/** 一局的名次（1..n）。marks/roundsAtMark 由 onTurn 逐回合记录（见 makePlacementTrack）。 */
export function placeRanks(st, marks, roundsAtMark) {
  const n = st.p.length;
  const dmg = new Array(n).fill(0);
  for (const e of st.events) {
    if (e.type !== 'damage') continue;
    if (e.sourceShares && e.sourceShares.length) {
      const sh = (e.amt || 0) / e.sourceShares.length;
      for (const s of e.sourceShares) if (s != null && e.to !== s) dmg[s] += sh;
      continue;
    }
    const by = e.attributedTo != null ? e.attributedTo : e.source;
    if (by != null && e.to !== by) dmg[by] += (e.amt || 0);
  }
  const deathRound = new Array(n).fill(null);
  for (let i = 0; i < st.events.length; i++) {
    const e = st.events[i];
    if (e.type !== 'death') continue;
    let k = 0;
    while (k < marks.length && marks[k] <= i) k++;
    deathRound[e.pid] = (k < roundsAtMark.length) ? roundsAtMark[k] : (st.round || 0);
  }
  const alive = [], dead = [];
  for (let i = 0; i < n; i++) {
    const p = st.p[i];
    const ok = !(p.hp <= 0 && !p.reviveNext && !p.infiniteEnergy);
    (ok ? alive : dead).push(i);
  }
  alive.sort(function (a, b) { return (st.p[b].hp - st.p[a].hp) || (dmg[b] - dmg[a]) || (a - b); });
  dead.sort(function (a, b) {
    const ra = deathRound[a] == null ? 0 : deathRound[a];
    const rb = deathRound[b] == null ? 0 : deathRound[b];
    return (rb - ra) || (dmg[b] - dmg[a]) || (a - b);
  });
  let order = alive.concat(dead);
  if (typeof st.winner === 'number') order = [st.winner].concat(order.filter(function (x) { return x !== st.winner; }));
  const rank = new Array(n);
  order.forEach(function (pid, i) { rank[pid] = i + 1; });
  return rank;
}

/** 名次分（0..1）。n=2 时 rank1=1、rank2=0 ⇒ 期望恰好等于夺冠率。 */
export function placeScoreOf(rank, n) {
  if (!(n >= 2) || !(rank >= 1) || rank > n) throw new Error('placeScoreOf: 非法 (rank=' + rank + ', n=' + n + ')');
  return (n - rank) / (n - 1);
}

/** 给 `Play.autoGameN` 的 onTurn 与赛后的名次查询；每局建一个，不要跨局复用。 */
export function makePlacementTrack() {
  const marks = [], roundsAtMark = [];
  return {
    onTurn: function (st) { marks.push(st.events.length); roundsAtMark.push(st.round); },
    ranks: function (st) { return placeRanks(st, marks, roundsAtMark); },
  };
}

/* ---- 自检：把定义钉成可执行断言（`node tools/placement-lib.mjs --selftest`） ---- */
function fakeState(hp, events, winner, round) {
  return {
    p: hp.map(function (h) { return { hp: h, reviveNext: false, infiniteEnergy: false }; }),
    events: events, winner: winner, round: round,
  };
}
export function selftest() {
  const T = [];
  function ok(c, m) { if (!c) throw new Error('placement-lib selftest: ' + m); T.push(m); }
  ok(topHalfRank(2) === 1 && topHalfRank(3) === 2 && topHalfRank(5) === 3 && topHalfRank(8) === 4, 'topHalfRank 2/3/5/8 = 1/2/3/4');
  /* 3 回合 6 人：pid0 冠军存活；死亡回合一：pid5=1、pid2=2、pid3/4/1=3（同回合按造成伤害） */
  const ev = [];
  for (let i = 0; i < 10; i++) ev.push({ type: 'damage', source: 0, to: 1, via: 'gun', amt: 1 });
  ev[9] = { type: 'death', pid: 5 };
  for (let i = 10; i < 18; i++) ev.push({ type: 'damage', source: 0, to: 1, via: 'gun', amt: 1 });
  ev[15] = { type: 'death', pid: 2 };
  for (let i = 18; i < 23; i++) ev.push({ type: 'damage', source: 0, to: 1, via: 'gun', amt: 1 });
  ev[20] = { type: 'death', pid: 3 }; ev[21] = { type: 'death', pid: 4 }; ev[22] = { type: 'death', pid: 1 };
  const st = fakeState([2, 0, 0, 0, 0, 0], ev, 0, 3);
  const marks = [10, 18, 23], rounds = [1, 2, 3];
  const rk = placeRanks(st, marks, rounds);
  ok(rk[0] === 1, '冠军强制第 1（实测 ' + rk[0] + '）');
  ok(rk[1] === 2 && rk[2] === 5 && rk[5] === 6, '死亡按回合降序：回合3 > 回合2 > 回合1（实测 ' + JSON.stringify(rk) + '）');
  ok(rk[3] === 3 && rk[4] === 4, '同回合按造成伤害降序（实测 pid3=' + rk[3] + ' pid4=' + rk[4] + '）');
  const sorted = rk.slice().sort(function (a, b) { return a - b; });
  ok(JSON.stringify(sorted) === JSON.stringify([1, 2, 3, 4, 5, 6]), '名次必须是 1..n 的排列');
  ok(Math.abs(placeScoreOf(1, 2) - 1) < 1e-12 && placeScoreOf(2, 2) === 0, '2P：rank1=1、rank2=0 ⇒ 期望=夺冠率');
  ok(placeScoreOf(2, 3) === 0.5, '3P：第 2 名 = 0.5（placeScore = P1 + 0.5·P2）');
  ok(placeScoreOf(1, 8) === 1 && placeScoreOf(8, 8) === 0, '8P：端点 1/0');
  /* 轮转冠军：N 人每人各赢一局 ⇒ placeScore 必须是 50（公平中点） */
  for (const n of [2, 3, 5, 8]) {
    let s = 0;
    for (let w = 1; w <= n; w++) s += placeScoreOf(w, n);
    ok(Math.abs(s / n - 0.5) < 1e-12, 'n=' + n + ' 轮转冠军的 placeScore = 50（实测 ' + (100 * s / n).toFixed(4) + '）');
  }
  return T;
}

if (process.argv[1] && process.argv[1].endsWith('placement-lib.mjs') && process.argv.includes('--selftest')) {
  const T = selftest();
  console.log('placement-lib selftest OK（' + T.length + ' 条）：');
  for (const t of T) console.log('  ✔ ' + t);
}
