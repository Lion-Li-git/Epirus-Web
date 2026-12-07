/* gen-family-plan.cjs —— 生成 reclassify-family 的 --plan 表（列：id / fam / fam_label）
 *
 * 为什么每族要"整族全列"：`champion-map/pipeline/reclassify-family.mjs:38-40` 会检查
 *   「同族里没被迁移的成员，标签必须与计划一致」⇒ 只要改一个族的标签，那个族的全部行都得进计划，
 *   否则它拿旧标签的新成员当冲突直接抛（12-07 白天改 fam29 标签时 24 行全列，就是这个先例）。
 *
 * 挪动集合（全部有证据，见同目录 FINDING-2026-12-08-family-merges.md）：
 *   ① fam15 的六枚 V7*（ver=1.8 的 v7 面 GA 对照）→ fam11        —— 用户点名
 *   ② fam15 余部 25 枚 → fam14                                  —— 19/25 的父边就在 fam14
 *   ③ fam12 全部 13 枚 → fam11                                  —— 同日 10-08、目录 e521-out 重叠、fam11 标签早已点名 COUNTER_OPPS
 *   ④ fam22 全部 13 枚 → fam21                                  —— 同目录 obs6-coldstart（12/13 对 5/8）
 *   ⑤ fam28 的六枚 PFSP-* → fam29                               —— fam29 标签主语就是「PFSP/齐刷」
 *   ⛔ fam20 → fam19 不做：目录完全不同、父边 0 条指向 fam19（只有"共享 KDO5 阻断账"这种行政关联）
 * 净效果：fam 12 / 15 / 22 三个号退役不复用 ⇒ 家族数 30 → 27
 */
const fs = require('fs');
const reg = fs.readFileSync('champion-map/data/registry.tsv', 'utf8').replace(/\r/g, '').split('\n').filter(x => x.trim());
const h = reg[0].split('\t'), ix = Object.fromEntries(h.map((c, i) => [c, i]));
const rows = reg.slice(1).map(l => l.split('\t'));
const byFam = {};
for (const c of rows) (byFam[c[ix.fam]] = byFam[c[ix.fam]] || []).push(c[ix.pack_id]);

const L11 = '臂线·env 实验（COUNTER_OPPS / 纯续训 + T8/snipe 小臂 + E1/E2 研究臂 + guardSpam 子批(10-08) + v7 面 GA 对照臂(11-03，自 T8-s114 热启动)） ‖ 70 枚 ‖ 10-08→11-03';
const L14 = '2.0 蒸馏根与 L5/CB/D 产线 + gen-3 裸 GA 形状实验臂（11-01–05：冷热/桌形/宽度剂量，25 枚里 19 枚父边在本线） ‖ 50 枚 ‖ 11-01→11-05';
const L21 = '2.0 obs6 冷启动与 v7 蒸馏底座（11-14–18，同目录 docs/artifacts/obs6-coldstart） ‖ 21 枚';
const L28 = '2.0 obs6 Clipped PPO 产线（Net2WiderNet 换代；起批九枚仍 hid2=24 ⇒ 换代前后都在这条线；PFSP 首批六枚已归 fam29） ‖ 45 枚 ‖ 12-01→12-06';
const L29 = '2.0 obs6 PFSP/齐刷 + wastePen 条件回收与多技补全线（12-06–07，含 PFSP 首批六枚） ‖ 30 枚';

const V7 = ['V7C-s13', 'V7C-s41', 'V7M-s13', 'V7M-s41', 'V7L-s13', 'V7L-s41'];
const PFSP = byFam['28'].filter(id => /^PFSP-/.test(id));
const plan = [];
const put = (ids, fam, label) => ids.forEach(id => plan.push([id, fam, label]));

put(byFam['11'], '11', L11);
put(byFam['12'], '11', L11);
put(V7, '11', L11);
put(byFam['14'], '14', L14);
put(byFam['15'].filter(id => V7.indexOf(id) < 0), '14', L14);
put(byFam['21'], '21', L21);
put(byFam['22'], '21', L21);
put(byFam['28'].filter(id => PFSP.indexOf(id) < 0), '28', L28);
put(PFSP, '29', L29);
put(byFam['29'], '29', L29);

/* 自检：fam 15 / 12 / 22 必须清空；其余族里凡标签要改的，成员必须全在计划内 */
const seen = new Set(plan.map(p => p[0]));
const leftovers = ['12', '15', '22'].map(f => f + ':' + byFam[f].filter(id => !seen.has(id)).length).join(' ');
const touched = { '11': byFam['11'], '14': byFam['14'], '21': byFam['21'], '28': byFam['28'], '29': byFam['29'] };
const missing = Object.entries(touched).flatMap(([f, ids]) => ids.filter(id => !seen.has(id)).map(id => f + '/' + id));
console.log('计划行数 ' + plan.length + ' ‖ 三个退役号未进计划的剩余：' + leftovers + ' ‖ 被改标签族里漏掉的成员：' + (missing.length ? missing.join(' ') : '无'));
if (missing.length) { console.error('⛔ 有成员没进计划，reclassify 会按标签冲突抛'); process.exit(2); }

const out = ['id\tfam\tfam_label'].concat(plan.map(p => p.join('\t'))).join('\n') + '\n';
fs.writeFileSync('docs/research/evidence-2026-12-08-families/family-plan.tsv', out, 'utf8');
console.log('已写 docs/research/evidence-2026-12-08-families/family-plan.tsv');
