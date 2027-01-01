#!/usr/bin/env node
/* measure-point.mjs —— 新点测量编排（2026-11-11 · add-point 的上游第一版）
 * 只做四件事：跑 A/B × multi/long 四张 exam4、跑 ruler-measure、拼 readings/display、调用 add-point。
 * 跑 feas(allLong/allMulti) + proj-tsne 整表重投影；新点不写 H5/F/rank（H5 是冻结旧尺，页面按 C·R 重算名次）。
 * 用法：
 *   node champion-map/pipeline/measure-point.mjs --pack=<权重> --id=<id> --ver=2.0 [--rounds=100]
 *     [--parent=<id>] [--reuse] [--from-staging] [--readings=<tsv>] [--display=<tsv>]
 *     [--audit] [--no-add] [--bake] [--dry] [--skip-long] [--skip-b] [--skip-feas] [--skip-proj]
 */
import { readFileSync, writeFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { resolve, join, basename } from 'node:path';
import { execFileSync, execFile } from 'node:child_process';
import { cpus } from 'node:os';
import { promisify } from 'node:util';
import vm from 'node:vm';
import { readTable, writeTable } from '../map-table.mjs';
import { VERSION_PROJ_COLS } from './build-view.mjs';
import { createSigAcc, mergeSigAcc, sigHeader, summarizeSig } from '../../tools/behavior-signature-lib.mjs';
import { widOf } from '../pack-id.mjs';

const execFileP = promisify(execFile);
const arg = (k, d) => { const a = process.argv.find((x) => x.indexOf('--' + k + '=') === 0); return a ? a.slice(('--' + k + '=').length) : d; };
const DRY = process.argv.includes('--dry');
const NO_ADD = process.argv.includes('--no-add');
const FROM_STAGING = process.argv.includes('--from-staging');
const REUSE = process.argv.includes('--reuse');
const BAKE = process.argv.includes('--bake');
const SKIP_LONG = process.argv.includes('--skip-long');
const SKIP_B = process.argv.includes('--skip-b');
const SKIP_MX = process.argv.includes('--skip-mx');
const SKIP_FEAS = process.argv.includes('--skip-feas');
const SKIP_PROJ = process.argv.includes('--skip-proj');
const AUDIT = process.argv.includes('--audit');
const JOBS = Math.max(1, Number(arg('jobs', Math.min(10, cpus().length))) || 1);
const ROOT = resolve(process.cwd());
const HERE = join(ROOT, 'champion-map');
const PACK = resolve(arg('pack', ''));
const ID = String(arg('id', '')).trim();
const VER = String(arg('ver', '2.0')).trim();
const ROUNDS = String(arg('rounds', '100'));   /* 11-14：与全库重测口径对齐（100/77000）；旧缺省 12 是 exam-4n-full 时代的 */
const FAM = String(arg('fam', '')).trim();
const FAMLAB = String(arg('fam-label', '')).trim();
const PARENT = String(arg('parent', '')).trim();
const EXT_READINGS = arg('readings', '') ? resolve(arg('readings', '')) : '';
const EXT_DISPLAY = arg('display', '') ? resolve(arg('display', '')) : '';
if (!PACK || !ID) { console.error('⛔ 需要 --pack= 和 --id='); process.exit(2); }
if (!existsSync(PACK)) { console.error('⛔ pack 不在：' + PACK); process.exit(2); }
if (EXT_READINGS && !existsSync(EXT_READINGS)) { console.error('⛔ --readings 不在：' + EXT_READINGS); process.exit(2); }
if (EXT_DISPLAY && !existsSync(EXT_DISPLAY)) { console.error('⛔ --display 不在：' + EXT_DISPLAY); process.exit(2); }
/* 12-23：同名重跑的早退/幂等。此前 measure-point 先跑完整测量，最后才被 add-point 的
 * `batch 已存在：measure-<ID>` / `registry 已有 <ID>` 拒掉；timeout 重试或 --from-staging 先行后
 * 都可能撞上，白等一整轮还在最后报「重名」。在花测量钱之前就核身份：
 *  - 已在册且权重 wid 相同 ⇒ 同一件已成功入图，直接幂等成功（不重测、不重复追加任何表）；
 *  - 只有 ID 或 batch 半边、或同 ID 不同权重 ⇒ 立刻 fail-fast（exit 2），不测量不写表；
 *  - --no-add 是只测量模式，不应用本 guard。
 * 这与 add-point 的防重复写入护栏同向：它继续拒绝重复追加；measure-point 不再在花完测量后才撞它。 */
if (!NO_ADD) {
  const gr = readTable(join(HERE, 'data/registry.tsv'));
  const gb = readTable(join(HERE, 'data/batches.tsv'));
  const row = gr.rows.find((r) => r[gr.ix.pack_id] === ID);
  const hasBatch = gb.rows.some((r) => r[gb.ix.batch_id] === 'measure-' + ID);
  if (row || hasBatch) {
    const rowWid = row ? String(row[gr.ix.wid] || '') : '';
    const ownWid = String(widOf(readFileSync(PACK, 'utf8')) || '');
    const sameWid = Boolean(rowWid && ownWid && (rowWid === ownWid || rowWid.startsWith(ownWid) || ownWid.startsWith(rowWid)));
    if (row && hasBatch && sameWid) {
      console.log('ℹ ' + ID + ' 已在册且 wid=' + ownWid + '：跳过重复测量/add-point（幂等；没有写任何表）');
      process.exit(0);
    }
    console.error('⛔ 早退：' + ID + ' 已有同名/同 batch 的残缺或冲突记录（registry=' + (row ? 1 : 0) + ' batch=' + (hasBatch ? 1 : 0) + ' 同权重=' + (sameWid ? '是' : '否') + '）⇒ 本次不测量、未写表。先核对既有 registry/batches 行；权重重测请换唯一 ID 或先走正式退点/更新流程。');
    process.exit(2);
  }
}
const hasFile = (p) => existsSync(p) && statSync(p).size > 0;
const ST = join(HERE, 'staging');
if (!DRY) mkdirSync(ST, { recursive: true });
const rul = readTable(join(HERE, 'data/rulers.tsv'));
const curRuler = (axis) => {
  const r = rul.rows.find((r) => r[rul.ix.axis] === axis && r[rul.ix.status] === 'current');
  if (!r) { console.error('⛔ 没有 current ' + axis + ' 尺'); process.exit(2); }
  return String(r[rul.ix.ruler_id]);
};
/* 11-14 白班（ZCode）：尺 id 从 rulers.tsv 现役行取——旧硬编码 a-v2-page-1109/b-f2-page-1111 已冻结，
 *   add-point 对 frozen 尺拒写；换尺后这里就是唯一要跟的地方。 */
const RID_A = curRuler('A'), RID_B = curRuler('B');
const ARENA_EPOCH = (/(\d{4})$/.exec(RID_B) || ['', '1118'])[1];
const RID_AX = RID_A.replace('-page-', '-exam-');
const RID_BX = RID_B.replace(/^b-arena6-page-/, 'b-arena-pl-').replace('-page-', '-pl-');
const _xrow = rul.rows.find((r) => r[rul.ix.axis] === 'X' && r[rul.ix.status] === 'current');
const RID_X = _xrow ? String(_xrow[rul.ix.ruler_id]) : '';   /* X 轴退役后为空 ⇒ 不跑 x 复测 */
const bRow = rul.rows.find((r) => r[rul.ix.axis] === 'B' && r[rul.ix.status] === 'current');
const F2 = bRow[rul.ix.fixture];
const F2ARG = F2.replace(/x\d+$/, '').split('+').join(',');
const BP_WALLS = /bp1118/.test(RID_B) ? {
  EXTA: 'MSB11-R2S306293884,MX6-GD-TF15,MX8-TN25-KL,MSB15R-HITMIX,OBS6-LH6P',
  EXTB: 'MSB14-railgun-R1S175656469,MX3-GDEQ-GD,MX8-R6B-KL,OBS6-SHAPEDIST-V3S2,OBS6P4-S4000',
  EXTC: 'MSB11-R2S306293884,MSB14-railgun-R1S175656469,MSB15R-HITMIX,MX6-GD-TF15,OBS6-LH6P',
  EXTD: 'MSB15R-HITMIX,WSEL9-200,OBS6-LH6P,MX8-TN25-KL,MX1-GD-EQ',
  EXTE: 'DEF-s16,EQ-S4-GD6ATEACH,MX3-GDEQ-GD,MX8-TN25-KL,MX5-GD-T2STR',
} : null;
const ARENA_B = /arena/.test(RID_B);
const rel = PACK.replace(ROOT + '\\', '').replace(/\\/g, '/');
const extra = join(ST, ID + '-extra.tsv'), only = join(ST, ID + '-only.txt');
if (!DRY) {
  writeFileSync(extra, 'arm\tproductRel\n' + ID + '\t' + rel + '\n', 'utf8');
  writeFileSync(only, ID + '\n', 'utf8');
}
const runs = [];
const addRun = (tag, exam, mode, dose, args, behavFile = '') => runs.push({ tag, exam, mode, dose, args, behavFile });
/* 11-14 白班（ZCode）：考卷口径与全库重测对齐（rerun-1114 同款）——exam-4n.mjs 位置参数 100/77000，
 *   A 轴带 --coop=v3（原轮 + 配合剧本追加局），B 轴带 F5 champ 墙；eps0（dose=exam，Δε 配对半边）补跑，
 *   读数落 readings（display 无 eps0 列）。rounds 缺省 12→100。 */
const behavPath = (mode) => join(ST, ID + '-behav-' + mode + '.json');
const ex = (tag, mode, axis, dose, extraArgs) => {
  const args = ['tools/exam-4n.mjs', ROUNDS, '77000', rel, '--dose=' + dose, '--mode=' + mode, '--exam=' + axis].concat(extraArgs || []);
  const bFile = (!NO_ADD && (tag === 'a-multi' || tag === 'a-long')) ? behavPath(mode) : '';
  if (bFile) args.push('--behavior-out=' + bFile.replace(ROOT + '\\', '').replace(/\\/g, '/'));
  addRun(tag, axis, mode, dose, args, bFile);
};
ex('a-multi', 'multi', 'A', 'page', ['--coop=v3']);
ex('ax-multi', 'multi', 'A', 'exam', ['--coop=v3']);
if (!SKIP_LONG) {
  ex('a-long', 'long', 'A', 'page', ['--coop=v3']);
  ex('ax-long', 'long', 'A', 'exam', ['--coop=v3']);
}
if (!SKIP_B) {
  if (!ARENA_B) {
    ex('b-multi', 'multi', 'B', 'page', ['--champ=' + F2ARG, '--champn=1']);
    if (!SKIP_LONG && !BP_WALLS) ex('b-long', 'long', 'B', 'page', ['--champ=' + F2ARG, '--champn=1']);
  }
  if (!ARENA_B && RID_X) ex('x-multi', 'multi', 'B', 'exam', ['--champ=' + F2ARG, '--champn=1']);
  if (!ARENA_B && RID_X && !SKIP_LONG) ex('x-long', 'long', 'B', 'exam', ['--champ=' + F2ARG, '--champn=1']);
}
const featOut = join(ST, ID + '-ruler.tsv');
const RULER_ARGS = ['champion-map/ruler-measure.mjs', '--extra=' + extra.replace(HERE + '\\', '').replace(/\\/g, '/'),
  '--ids=' + ID, '--out=' + featOut.replace(HERE + '\\', '').replace(/\\/g, '/'), '--exam=120', '--self=40', '--seat=100', '--probe=40'];
for (const r of runs) console.log('[measure] ' + r.tag + '：node ' + r.args.join(' '));
console.log('[measure] ruler：node ' + RULER_ARGS.join(' '));
if (DRY) { console.log('--dry：未跑任何测量'); process.exit(0); }
/* exam-4n 吐的是 `[冠军4N]` 摘要行（rerun-1114 同款抽法）——落成 staging TSV 供下面的读数拼装读 */
const EXHEAD = ['id', 'h2', 'h3', 'h5', 'h8', 'x2', 'x3', 'x5', 'x8', 'n2', 'n3', 'n5', 'n8', 'seed', 'rounds', 'mode', 'dose', 'exam', 'pool', 'champ', 'sec'];
const auditOut = join(ST, ID + '-audit.json');
const feasLongOut = join(ST, ID + '-feas-long.tsv');
const feasShortOut = join(ST, ID + '-feas-short.tsv');
const runPool = async (items, limit, fn) => {
  let idx = 0;
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, async () => {
    while (idx < items.length) {
      const i = idx++;
      await fn(items[i]);
    }
  }));
};
if (!FROM_STAGING) {
  const tasks = [];
  if (!EXT_READINGS) {
    for (const r of runs) {
      const out = join(ST, ID + '-' + r.tag + '.tsv');
      if (REUSE && hasFile(out) && (!r.behavFile || hasFile(r.behavFile))) { console.log('↷ 复用已测：' + basename(out)); continue; }
      tasks.push(async () => {
        try {
          const { stdout } = await execFileP('node', r.args, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
          const line = stdout.split('\n').find((l) => l.startsWith(r.exam === 'B' ? '[冠军4N-B]' : '[冠军4N]'));
          if (!line) throw new Error('考卷摘要行缺失');
          const get = (k) => { const m = line.match(new RegExp('[ hnxpkc]' + k + '=([^ ]+)')); return m ? m[1] : ''; };
          const row = [ID, get('h2'), get('h3'), get('h5'), get('h8'), get('x2'), get('x3'), get('x5'), get('x8'),
            get('n2'), get('n3'), get('n5'), get('n8'), '77000', ROUNDS, r.mode, r.dose, r.exam, get('pool'), get('champ'), get('sec')];
          writeFileSync(out, [EXHEAD.join('\t'), row.join('\t')].join('\n') + '\n', 'utf8');
          console.log('—— ' + r.tag + ' —— ' + line.trim());
        } catch (e) {
          console.error('⛔ ' + r.tag + ' 失败：' + String(e.message || e).slice(0, 300));
          process.exit(2);
        }
      });
    }
    if (!SKIP_B && !SKIP_LONG && BP_WALLS && (!REUSE || !hasFile(join(ST, ID + '-b-long.tsv')))) {
      const bpRows = [];
      for (const [fn, champs] of Object.entries(BP_WALLS)) {
        for (const sd of ['77000', '77001']) {
          tasks.push(async () => {
            const { stdout } = await execFileP('node', ['tools/exam-4n.mjs', '6', sd, rel, '--exam=B', '--mode=long', '--champ=' + champs], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
            const line = stdout.split('\n').filter((l) => l.startsWith('[冠军4N-B]')).pop();
            if (!line) throw new Error('bp1118 无 B 行：' + fn + '/' + sd);
            const get = (k) => { const m = line.match(new RegExp('[ hnxpkc]' + k + '=([^ ]+)')); return m ? Number(m[1]) : NaN; };
            bpRows.push({ wall: fn, seed: sd, x2: get('x2'), x3: get('x3'), x5: get('x5'), x8: get('x8'), n2: get('n2'), n3: get('n3'), n5: get('n5'), n8: get('n8') });
          });
        }
      }
      /* 任务池跑完后在下方按 5 墙均值落 b-long.tsv */
      var _bpRows = bpRows;
    }
    const arMissing = !NO_ADD && ARENA_B && (() => {
      const f1 = join(HERE, 'data/exam4n-arena-page-' + ARENA_EPOCH + '.tsv');
      const f2 = join(HERE, 'data/exam4n-arena-' + ARENA_EPOCH + '.tsv');
      const hasId = (f) => existsSync(f) && readFileSync(f, 'utf8').split(/\r?\n/).some((l) => l.startsWith(ID + '\t'));
      return !hasId(f1) || !hasId(f2);
    })();
    if (!SKIP_B && ARENA_B && (!REUSE || !hasFile(join(ST, ID + '-b-multi.tsv')) || !hasFile(join(ST, ID + '-b-long.tsv')) || arMissing)) {
      if (REUSE && arMissing) console.log('⚠ --reuse：exam4n-arena{,-page}-' + ARENA_EPOCH + '.tsv 缺少 ' + ID + ' ⇒ 补跑 arena-eval');
      tasks.push(async () => {
        /* Arena 分两半测——页面剂量（B 轴）+ 贪心（X 半边），同赛程同种子（默认 3 块 = 528 局/包） */
        const runArena = async (dose) => {
          const { stdout } = await execFileP('node', ['tools/arena-eval.mjs', '--pack=' + rel, '--id=' + ID, '--dose=' + dose, '--epoch=' + ARENA_EPOCH], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
          const jsonLine = stdout.trim().split('\n').reverse().find((l) => l.trim().startsWith('{'));
          return JSON.parse(jsonLine || stdout.trim().split('\n').pop());
        };
        const [ar, arX] = await Promise.all([runArena('page'), runArena('exam')]);
        for (const [tag, mode, obj, doseTag, axis, fix] of [
          ['b-multi', 'multi', ar.short, 'page', 'B', 'ARENA24-PL-' + ARENA_EPOCH + '-PAGE'],
          ['b-long', 'long', ar.long, 'page', 'B', 'ARENA24-PL-' + ARENA_EPOCH + '-PAGE'],
          ['x-multi', 'multi', arX.short, 'exam', 'x', 'ARENA24-PL-' + ARENA_EPOCH],
          ['x-long', 'long', arX.long, 'exam', 'x', 'ARENA24-PL-' + ARENA_EPOCH],
        ]) {
          const c = obj.cells;
          const row = [ID, '', '', '', '', c[2].x.toFixed(4), c[3].x.toFixed(4), c[5].x.toFixed(4), c[8].x.toFixed(4),
            c[2].n, c[3].n, c[5].n, c[8].n, '82200', '1', mode, doseTag, axis, 'arena24', fix, '0'];
          writeFileSync(join(ST, ID + '-' + tag + '.tsv'), [EXHEAD.join('\t'), row.join('\t')].join('\n') + '\n', 'utf8');
        }
        const metaAr = { arS: ar.short.x4.toFixed(4), arL: ar.long.x4.toFixed(4), arR: ar.rAll.toFixed(4) };
        writeFileSync(join(ST, ID + '-bp.json'), JSON.stringify(metaAr) + '\n', 'utf8');
        for (const [arObj, suffix] of [[ar, '-page'], [arX, '']]) {
          const rowLine = [ID, arObj.short.cells[2].x.toFixed(4), arObj.short.cells[3].x.toFixed(4), arObj.short.cells[5].x.toFixed(4), arObj.short.cells[8].x.toFixed(4), arObj.short.x4.toFixed(4),
            arObj.long.cells[2].x.toFixed(4), arObj.long.cells[3].x.toFixed(4), arObj.long.cells[5].x.toFixed(4), arObj.long.cells[8].x.toFixed(4), arObj.long.x4.toFixed(4),
            arObj.rAll.toFixed(4), arObj.short.r.toFixed(4), arObj.long.r.toFixed(4)].join('\t');
          writeFileSync(join(ST, ID + '-arena-row' + suffix + '.tsv'), rowLine + '\n', 'utf8');
          if (!NO_ADD) {
            const arFile = join(HERE, 'data/exam4n-arena' + suffix + '-' + ARENA_EPOCH + '.tsv');
            const prev = existsSync(arFile) ? readFileSync(arFile, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n').filter((l) => l && !l.startsWith(ID + '\t')) : [];
            writeFileSync(arFile, prev.concat([rowLine]).join('\n') + '\n', 'utf8');
          }
        }
        console.log('—— arena-b —— arS=' + metaAr.arS + ' arL=' + metaAr.arL + ' arR=' + metaAr.arR);
      });
    }
    if (!SKIP_MX && (!REUSE || !hasFile(join(ST, ID + '-mx.json')))) {
      tasks.push(async () => {
        const mxChamp = 'MSB15R-HITMIX,GD6a-TILT,Q-s47,OBS6E9,OBS6P4-S4000';
        const mxChampLabel = 'MSB15R-HITMIX+GD6a-TILT+Q-s47+OBS6E9+OBS6P4-S4000x1';
        const modes = SKIP_LONG ? ['multi'] : ['multi', 'long'];
        const mxOut = {};
        const mxRows = {};
        await Promise.all(modes.map(async (mode) => {
          const { stdout } = await execFileP('node', ['tools/exam-4n.mjs', '6', '77000', rel, '--exam=both', '--mode=' + mode, '--dose=exam', '--champ=' + mxChamp, '--champn=1'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
          const line = stdout.split('\n').filter((l) => l.startsWith('[冠军4N-v2]')).pop();
          if (!line) throw new Error('mixedfix 无 [冠军4N-v2] 行：' + mode);
          const get = (k) => { const m = line.match(new RegExp('(?:^|\\s)' + k + '=([^\\s]+)')); return m ? m[1] : ''; };
          const xs = ['x2', 'x3', 'x5', 'x8'].map((k) => Number(get(k)));
          const cMean = xs.every(Number.isFinite) ? (xs.reduce((a, b) => a + b, 0) / 4).toFixed(4) : '';
          const skU = get('skU'), skE = get('skE');
          mxOut[mode] = { C: cMean, skU, skE };
          mxRows[mode] = [ID, get('h2'), get('h3'), get('h5'), get('h8'), get('x2'), get('x3'), get('x5'), get('x8'),
            get('n2'), get('n3'), get('n5'), get('n8'), '77000', '6', mode, 'exam', 'both(v2)', '', mxChampLabel, get('sec'), skU, skE].join('\t');
          writeFileSync(join(ST, ID + '-mx-row-' + mode + '.tsv'), mxRows[mode] + '\n', 'utf8');
          if (!NO_ADD) {
            const mf = join(HERE, 'data/exam4n-mixedfix-1116-' + mode + '.tsv');
            if (existsSync(mf)) {
              const rawMf = readFileSync(mf, 'utf8');
              const crlf = rawMf.includes('\r\n');
              const linesMf = rawMf.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n').filter((l) => l && !l.startsWith(ID + '\t'));
              writeFileSync(mf, linesMf.concat([mxRows[mode]]).join(crlf ? '\r\n' : '\n') + (crlf ? '\r\n' : '\n'), 'utf8');
            }
          }
        }));
        const m = mxOut.multi, g = mxOut.long;
        const maxStr = (a, b) => (a || b) ? String(Math.max(Number(a || 0), Number(b || 0))) : '';
        const mxSummary = { MxC: m ? m.C : '', MxCL: g ? g.C : '', MxSkU: maxStr(m && m.skU, g && g.skU), MxSkE: maxStr(m && m.skE, g && g.skE) };
        writeFileSync(join(ST, ID + '-mx.json'), JSON.stringify(mxSummary) + '\n', 'utf8');
        console.log('—— mixedfix —— MxC=' + mxSummary.MxC + ' MxCL=' + mxSummary.MxCL + ' MxSkU=' + mxSummary.MxSkU + ' MxSkE=' + mxSummary.MxSkE);
      });
    }
  } else console.log('↷ 复用外部 readings：' + basename(EXT_READINGS));
  if (!EXT_DISPLAY) {
    if (REUSE && hasFile(featOut)) console.log('↷ 复用已测：' + basename(featOut));
    else tasks.push(async () => {
      try {
        const { stdout } = await execFileP('node', RULER_ARGS, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
        console.log('—— ruler ——\n' + stdout.trim().split('\n').slice(-2).join('\n'));
      } catch (e) {
        console.error('⛔ ruler 失败：' + String(e.message || e).slice(0, 300));
        process.exit(2);
      }
    });
    if (!SKIP_FEAS) {
      const fIn = join(ST, ID + '-feas-input.tsv');
      let wroteFin = false;
      for (const [flag, out] of [['--allLong=1', feasLongOut], ['--allMulti=1', feasShortOut]]) {
        if (REUSE && hasFile(out)) { console.log('↷ 复用已测：' + basename(out)); continue; }
        if (!wroteFin) {
          const bg = readTable(join(HERE, 'archive/2026-11-11-legacy-data/coords-gen3-1105.tsv'));
          const row = new Array(bg.header.length).fill('');
          row[bg.ix.id] = ID; row[bg.ix.path] = rel;
          writeTable(fIn, { header: bg.header, rows: bg.rows.concat([row]) }, { backup: false });
          wroteFin = true;
        }
        tasks.push(async () => {
          await execFileP('node', [join(HERE, 'feas.mjs'), '--table=' + fIn, '--ids=' + ID, '--out=' + out, flag], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
        });
      }
    }
  } else console.log('↷ 复用外部 display：' + basename(EXT_DISPLAY));
  if (AUDIT) {
    if (REUSE && hasFile(auditOut)) console.log('↷ 复用已测：' + basename(auditOut));
    else tasks.push(async () => {
      let pr = '';
      try {
        ({ stdout: pr } = await execFileP('node', ['tools/promote-champion.mjs', rel, '--dry', '--games=10', '--exam-games=20', '--json'],
          { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 }));
      } catch (e) {
        if (e && typeof e.stdout === 'string' && e.stdout.indexOf('EPIRUS_JSON ') >= 0) pr = e.stdout;
        else throw e;
      }
      const line = String(pr).split('\n').filter((x) => x.indexOf('EPIRUS_JSON ') === 0).pop();
      if (!line) { console.error('⛔ --audit：promote 没有吐 EPIRUS_JSON'); process.exit(2); }
      writeFileSync(auditOut, line.slice('EPIRUS_JSON '.length) + '\n', 'utf8');
    });
  }
  await runPool(tasks, JOBS, (fn) => fn());
  if (typeof _bpRows !== 'undefined' && _bpRows.length) {
    const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
    const walls = Object.keys(BP_WALLS);
    const byCell = {};
    const nSum = { 2: 0, 3: 0, 5: 0, 8: 0 };
    for (const r of _bpRows) for (const c of [2, 3, 5, 8]) nSum[c] += r['n' + c];
    for (const c of [2, 3, 5, 8]) {
      byCell['x' + c] = mean(walls.map((w) => mean(_bpRows.filter((r) => r.wall === w).map((r) => r['x' + c])))).toFixed(4);
    }
    const xbWall = {};
    for (const w of walls) {
      const wr = _bpRows.filter((r) => r.wall === w);
      xbWall['bp' + w.slice(3)] = mean(wr.map((r) => 0.15 * r.x2 + 0.25 * r.x3 + 0.45 * r.x5 + 0.15 * r.x8)).toFixed(4);
    }
    xbWall.bpM = mean(walls.map((w) => Number(xbWall['bp' + w.slice(3)]))).toFixed(4);
    const row = [ID, '', '', '', '', byCell.x2, byCell.x3, byCell.x5, byCell.x8, nSum[2], nSum[3], nSum[5], nSum[8], '77000+77001', '6', 'long', 'exam', 'B', 'v2', 'EXTA..EXTE', '0'];
    writeFileSync(join(ST, ID + '-b-long.tsv'), [EXHEAD.join('\t'), row.join('\t')].join('\n') + '\n', 'utf8');
    writeFileSync(join(ST, ID + '-bp.json'), JSON.stringify(xbWall) + '\n', 'utf8');
    if (!NO_ADD) {
      const bpFile = join(HERE, 'data/exam4n-bp-1118.tsv');
      const prev = existsSync(bpFile) ? readFileSync(bpFile, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n').filter((l) => l && !l.startsWith(ID + '\t')) : [];
      const addLines = _bpRows.map((r) => [ID, r.wall, r.seed, r.x2, r.x3, r.x5, r.x8, (0.15 * r.x2 + 0.25 * r.x3 + 0.45 * r.x5 + 0.15 * r.x8).toFixed(4)].join('\t'));
      writeFileSync(bpFile, prev.concat(addLines).join('\n') + '\n', 'utf8');
    }
    console.log('—— b-long(bp1118) —— bpM=' + xbWall.bpM + ' (' + walls.map((w) => w + ':' + xbWall['bp' + w.slice(3)]).join(' ') + ')');
  }
}
const cell = [2, 3, 5, 8];
const rdFile = EXT_READINGS || join(ST, ID + '-readings.tsv');
const rd = [['ruler_id', 'cell', 'horizon', 'value', 'n']];
const vals = {};
if (EXT_READINGS) {
  const RT = readTable(EXT_READINGS);
  for (const r of RT.rows) {
    const rid = r[RT.ix.ruler_id], c = r[RT.ix.cell], hor = r[RT.ix.horizon], v = r[RT.ix.value];
    const axis = rid === RID_A ? 'a' : rid === RID_B ? 'b' : '';
    if (axis) vals[axis + c + (hor === 'short' ? '' : 'L')] = v;
  }
} else {
  for (const tag of ['a-multi', 'a-long', 'ax-multi', 'ax-long', 'b-multi', 'b-long', 'x-multi', 'x-long']) {
    const f = join(ST, ID + '-' + tag + '.tsv');
    if (!existsSync(f)) continue;
    const t = readTable(f); const row = t.rows[0]; if (!row) continue;
    const [axis, horizon] = tag.split('-');
    for (const c of cell) {
      const x = row[t.ix['x' + c]], n = row[t.ix['n' + c]];
      if (x === undefined || x === '') continue;
      const rid = axis === 'a' ? RID_A : axis === 'ax' ? RID_AX : axis === 'b' ? RID_B : (ARENA_B ? RID_BX : RID_X);
      if (!rid) continue;
      const hor = horizon === 'multi' ? 'short' : 'long';
      rd.push([rid, String(c), hor, x, n]);
      if (axis !== 'x' && axis !== 'ax') vals[axis + c + (horizon === 'multi' ? '' : 'L')] = x;
    }
  }
  writeFileSync(rdFile, rd.map((r) => r.join('\t')).join('\n') + '\n', 'utf8');
}
const dispHead = readTable(join(HERE, 'data/unified.tsv')).header;
let D;
const setD = (c, v) => { const i = dispHead.indexOf(c); if (i >= 0 && v !== undefined && v !== null) D[i] = String(v); };
let g2Meas = '';
if (EXT_DISPLAY) {
  const DT = readTable(EXT_DISPLAY);
  if (DT.header.join('\t') !== dispHead.join('\t')) { console.error('⛔ --display 表头与 data/unified.tsv 不一致'); process.exit(2); }
  if (DT.rows.length !== 1) { console.error('⛔ --display 必须恰好 1 行'); process.exit(2); }
  D = DT.rows[0].slice();
} else {
  D = new Array(dispHead.length).fill('');
  setD('id', ID); setD('path', rel); setD('ver', VER); setD('lineage', 'new');
  const ft = readTable(featOut); const fr = ft.rows[0];
  if (!fr) { console.error('⛔ ruler-measure 没产出 ' + ID); process.exit(2); }
  for (const c of ['S', 'Geff', 'rounds', 'dmg', 'heavy', 'holo', 'drawRate', 'zeroRate', 'seatSpread', 'distinctKeys', 'charges', 'waste', 'noThreatStance', 'fieldAAtk', 'rwDmg']) {
    if (ft.ix[c] !== undefined) setD(c, fr[ft.ix[c]]);
  }
  for (const c of cell) {
    if (vals['a' + c] !== undefined) setD('P' + c, vals['a' + c]);
    if (vals['a' + c + 'L'] !== undefined) setD('P' + c + 'L', vals['a' + c + 'L']);
    if (vals['b' + c] !== undefined) setD('P' + c + 'R', vals['b' + c]);
    if (vals['b' + c + 'L'] !== undefined) setD('P' + c + 'RL', vals['b' + c + 'L']);
    if (vals['a' + c] !== undefined && vals['b' + c] !== undefined) setD('C' + c + 'R', (Number(vals['a' + c]) + Number(vals['b' + c])) / 2);
    if (vals['a' + c + 'L'] !== undefined && vals['b' + c + 'L'] !== undefined) setD('C' + c + 'RL', (Number(vals['a' + c + 'L']) + Number(vals['b' + c + 'L'])) / 2);
  }
  setD('examG', fr[ft.ix.examG] || '120');
  const bpJson = join(ST, ID + '-bp.json');
  if (hasFile(bpJson)) {
    const bpObj = JSON.parse(readFileSync(bpJson, 'utf8'));
    for (const [k, v] of Object.entries(bpObj)) setD(k, v);
  }
  const mxJson = join(ST, ID + '-mx.json');
  if (hasFile(mxJson)) {
    const mxObj = JSON.parse(readFileSync(mxJson, 'utf8'));
    for (const [k, v] of Object.entries(mxObj)) setD(k, v);
  }
  /* 新点不写 H5/F/rank：H5 是冻结旧尺，F/rank 是旧尺出厂账；
   *   当前页面名次由 viewer 按 C·R 重算，新点没有“旧尺出厂名次”。旧 926 行保留历史值。 */
  /* feas：新点临时表 + allLong/allMulti 两次；拿 okLong/okShort 及长程 g2 */
  if (!SKIP_FEAS) {
    for (const [flag, okCol, failCol, out] of [['--allLong=1', 'okLong', 'failsLong', feasLongOut], ['--allMulti=1', 'okShort', 'failsShort', feasShortOut]]) {
      const FT = readTable(out); const rr = FT.rows.find((x) => x[FT.ix.id] === ID);
      if (rr) {
        setD(okCol, rr[FT.ix.ok]); setD(failCol, rr[FT.ix.fails]);
        if (flag === '--allLong=1' && FT.ix.G !== undefined && rr[FT.ix.G] !== '') g2Meas = String(rr[FT.ix.G]);
      }
    }
  }
}
/* 若此前并发 --no-add 跑过测量，--from-staging 入册时在此处串行刷盘 arena / mixedfix 行（零重测、零竞态） */
if (!NO_ADD && FROM_STAGING) {
  for (const suffix of ['-page', '']) {
    const sf = join(ST, ID + '-arena-row' + suffix + '.tsv');
    if (!hasFile(sf)) continue;
    const rowLine = readFileSync(sf, 'utf8').trim();
    const arFile = join(HERE, 'data/exam4n-arena' + suffix + '-' + ARENA_EPOCH + '.tsv');
    const prev = existsSync(arFile) ? readFileSync(arFile, 'utf8').replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n').filter((l) => l && !l.startsWith(ID + '\t')) : [];
    writeFileSync(arFile, prev.concat([rowLine]).join('\n') + '\n', 'utf8');
  }
  for (const mode of ['multi', 'long']) {
    const sf = join(ST, ID + '-mx-row-' + mode + '.tsv');
    if (!hasFile(sf)) continue;
    const rowLine = readFileSync(sf, 'utf8').trim();
    const mf = join(HERE, 'data/exam4n-mixedfix-1116-' + mode + '.tsv');
    if (existsSync(mf)) {
      const rawMf = readFileSync(mf, 'utf8');
      const crlf = rawMf.includes('\r\n');
      const linesMf = rawMf.replace(/\r\n/g, '\n').replace(/\n+$/, '').split('\n').filter((l) => l && !l.startsWith(ID + '\t'));
      writeFileSync(mf, linesMf.concat([rowLine]).join(crlf ? '\r\n' : '\n') + (crlf ? '\r\n' : '\n'), 'utf8');
    }
  }
}
/* 同步行为签名到 behavior-signatures.tsv，保证后续 proj-tsne 用真实 85 维向量而非未测均值回退 */
const sigFile = join(HERE, 'data/behavior-signatures.tsv');
if (!NO_ADD && (hasFile(behavPath('multi')) || hasFile(behavPath('long'))) && existsSync(sigFile)) {
  const sb = { console, Math, JSON, Object, Array, Number, String, Error, Infinity, isNaN, parseInt, parseFloat, Date, window: {} };
  sb.globalThis = sb;
  vm.runInNewContext(readFileSync(join(ROOT, 'js/core/rules.js'), 'utf8'), sb);
  const skillKeys = sb.window.EpirusRules.skills.map((s) => s.key).sort();
  const hdr = sigHeader(skillKeys).all;
  const curRaw = readFileSync(sigFile, 'utf8');
  const eol = curRaw.includes('\r\n') ? '\r\n' : '\n';
  const lines = curRaw.replace(/\r/g, '').trim().split('\n');
  if (lines[0] !== hdr.join('\t')) { console.error('⛔ behavior-signatures.tsv 表头与现行 87 维签名不一致'); process.exit(2); }
  const acc = createSigAcc();
  for (const m of ['multi', 'long']) {
    const bf = behavPath(m);
    if (!hasFile(bf)) continue;
    const data = JSON.parse(readFileSync(bf, 'utf8'));
    mergeSigAcc(acc, data.acc || data);
  }
  const s = summarizeSig(acc, skillKeys);
  const newRow = [ID, s.acts, ...hdr.slice(2).map((c) => s[c])].join('\t');
  const kept = lines.filter((l, i) => i === 0 || l.split('\t')[0] !== ID);
  writeFileSync(sigFile, kept.concat([newRow]).join(eol) + eol, 'utf8');
  console.log('—— behavior-sig —— ' + ID + ' acts=' + s.acts + ' 已写入 behavior-signatures.tsv');
}
/* 投影：把新点并入 projcols 副本，跑 proj-tsne；旧点坐标会整体重排，但只写 staging 副本。 */
if (!SKIP_PROJ) {
  if (!NO_ADD && existsSync(sigFile) && !readFileSync(sigFile, 'utf8').includes('\n' + ID + '\t')) {
    console.error('⚠ behavior-signatures.tsv 仍无 ' + ID + '（若继续投影将退回未测质心假坐标）');
  }
  const pIn = join(ST, ID + '-proj-input.tsv');
  const pj = readTable(join(HERE, 'data/unified.tsv'));
  writeTable(pIn, { header: pj.header, rows: pj.rows.concat([D]) }, { backup: false });
  execFileSync('node', [join(HERE, 'proj-tsne.mjs'), '--in=' + pIn], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  const PT = readTable(pIn); const pr = PT.rows.find((x) => x[PT.ix.id] === ID);
  if (pr) {
    for (const c of ['xt', 'yt', 'xt3', 'yt3', 'zt3']) setD(c, pr[PT.ix[c]]);
    setD('x2', pr[PT.ix.xt]); setD('y2', pr[PT.ix.yt]);
  }
}
/* 投影整表回写：proj-tsne 重排了全部坐标；把 927 行一起交给 add-point，避免新旧点混两套投影。 */
let projFile = '';
if (!SKIP_PROJ) {
  const PT = readTable(join(ST, ID + '-proj-input.tsv'));
  const curProjHdr = readTable(join(HERE, 'data/projections.tsv')).header;
  const prh = curProjHdr.concat(VERSION_PROJ_COLS.filter((c) => !curProjHdr.includes(c)));
  const prs = [prh];
  for (const r of PT.rows) {
    const id = r[PT.ix.id];
    if (!id) continue;
    prs.push(prh.map((c) => c === 'pack_id' ? id : (PT.ix[c] !== undefined ? (r[PT.ix[c]] ?? '') : '')));
  }
  projFile = join(ST, ID + '-projections.tsv');
  writeFileSync(projFile, prs.map((x) => x.join('\t')).join('\n') + '\n', 'utf8');
}
const dispFile = (EXT_DISPLAY && SKIP_PROJ) ? EXT_DISPLAY : join(ST, ID + '-display.tsv');
if (!EXT_DISPLAY || !SKIP_PROJ) writeFileSync(dispFile, [dispHead.join('\t'), D.join('\t')].join('\n') + '\n', 'utf8');
console.log('readings ' + (EXT_READINGS ? '外部' : (rd.length - 1)) + ' 条 ‖ display ' + basename(dispFile));
if (NO_ADD) { console.log('--no-add：停在 ' + rdFile); process.exit(0); }
if (AUDIT) {
  /* 自动 12 线：先把裁决写进 data/page/promote.tsv，再进 add-point --bake，保证页面 pv 着色一次带全。 */
  const J = JSON.parse(readFileSync(auditOut, 'utf8'));
  const pt = readTable(join(HERE, 'data/page/promote.tsv'));
  const row = new Array(pt.header.length).fill('');
  row[pt.ix.id] = ID; row[pt.ix.verdict] = J.blocked ? 'block' : 'pass';
  row[pt.ix.blocks] = (J.classes && J.classes.length) ? J.classes.join(',') : '—';
  writeTable(join(HERE, 'data/page/promote.tsv'), { header: pt.header, rows: pt.rows.filter((r) => r[pt.ix.id] !== ID).concat([row]), backup: false });
  console.log('audit: ' + ID + ' ⇒ ' + row[pt.ix.verdict] + ' ' + row[pt.ix.blocks]);
}
const addArgs = [join(HERE, 'pipeline/add-point.mjs'), '--id=' + ID, '--pack=' + PACK, '--ver=' + VER,
  '--readings=' + rdFile, '--display=' + dispFile, '--batch=measure-' + ID];
if (projFile) addArgs.push('--projections=' + projFile);
if (FAM) addArgs.push('--fam=' + FAM);
if (FAMLAB) addArgs.push('--fam-label=' + FAMLAB);
if (PARENT) addArgs.push('--parent=' + PARENT);
if (g2Meas) addArgs.push('--g2=' + g2Meas);
if (BAKE) addArgs.push('--bake');
const out = execFileSync('node', addArgs, { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
console.log(out.trim().split('\n').slice(-6).join('\n'));
