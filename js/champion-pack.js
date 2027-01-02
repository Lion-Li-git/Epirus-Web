/* 冠军包解析（v1.5.141）：把"包文本"变成 pack 对象 —— 单一来源，纯函数、不碰 DOM。
 *
 * 为什么需要：页面原本只能导入**自己导出的 JSON**（`index.html` 的「导入」按钮 ⇒ `Champ.store.importJSON`），
 *   而训练产物是 `docs/artifacts/*.bak`，形态是 **JS 外壳**：
 *     window.EPIRUS_CHAMPION_3P = { ... };            （多人槽）
 *     window.EPIRUS_CHAMPION    = { ... };            （2P 槽）
 *   ⇒ 用户想把某个候选包拿去实机试，就得先把外壳剥掉。剥壳逻辑只写这一份（本仓"同一规则两处维护"栽过四次）。
 *
 * 口径：
 *   · 能吃三种输入：① 页面导出的 JSON ② 产物 `.bak`/`.js`（含外壳，槽位由外壳名判定）
 *     ③ 兜底：从第一个 `{` 切到最后一个 `}`（给"注释 + 包"混排的文本用）。
 *   · **不校验兼容性** —— 那是 `P.checkPack` 的职责（调用方负责），本模块只管"取出来"。
 *   · 返回 `{ ok, pack, slot, source }`；失败 `{ ok:false, reason }`（reason 与 champReasonText 同族）。
 *   · 外壳按**花括号配对**取对象体（跳过字符串与转义），不再用非贪婪 `\{[\s\S]*?\}`：
 *     JSON 字符串值里可以合法出现 `};`。
 */
(function (global) {
  'use strict';

  function _ok(pack, source, slot) {
    if (!pack || typeof pack !== 'object') return { ok: false, reason: 'parse-error' };
    return { ok: true, pack: pack, source: source, slot: slot || null };
  }

  /* 从 start 处的 `{` 取到与之配对的最外层 `}`；字符串内的花括号/转义不参与配对。 */
  function _balancedObject(s, start) {
    let depth = 0, inStr = false, esc = false;
    for (let i = start; i < s.length; i++) {
      const c = s.charAt(i);
      if (inStr) {
        if (esc) esc = false;
        else if (c === '\\') esc = true;
        else if (c === '"') inStr = false;
        continue;
      }
      if (c === '"') { inStr = true; continue; }
      if (c === '{') depth++;
      else if (c === '}') {
        depth--;
        if (depth === 0) return s.slice(start, i + 1);
      }
    }
    return null;
  }

  /* 从任意文本里取出 pack。slot ∈ '2p' | '3p' | null（判定不出来时给 null，由调用方决定落到哪个槽）。 */
  function extract(text) {
    if (text == null) return { ok: false, reason: 'empty' };
    const s = String(text);
    const t = s.trim();
    if (!t) return { ok: false, reason: 'empty' };

    /* ① 纯 JSON（页面导出的就是这种） */
    if (t.charAt(0) === '{') {
      try { return _ok(JSON.parse(t), 'json', null); } catch (e) { /* 落到外壳分支 */ }
    }

    /* ② 产物外壳：window.EPIRUS_CHAMPION_3P = { ... }; —— 槽位由外壳名判定
     * 2027-01-02（§154 对齐 arch2.mjs:readPack2）：同一文件里出现多处非 _META 的载荷赋值必拒，
     * 避免静默只取第一块造成浏览器与训练侧身份分裂。 */
    const reShell = /EPIRUS_CHAMPION(_3P)?\s*=\s*/g;
    const shellHits = [];
    let mh;
    while ((mh = reShell.exec(s)) !== null) {
      const b = s.indexOf('{', mh.index + mh[0].length);
      if (b < 0 || /[^\s]/.test(s.slice(mh.index + mh[0].length, b))) continue;
      const body = _balancedObject(s, b);
      if (!body) continue;
      shellHits.push({ slot: mh[1] ? '3p' : '2p', body: body });
      reShell.lastIndex = b + body.length;
    }
    if (shellHits.length > 1) {
      return { ok: false, reason: 'multi-payload', got: shellHits.length, want: 1 };
    }
    if (shellHits.length === 1) {
      try { return _ok(JSON.parse(shellHits[0].body), 'bundle', shellHits[0].slot); }
      catch (e) { return { ok: false, reason: 'parse-error' }; }
    }

    /* ③ 兜底：把最外层那对花括号切出来 */
    const i = s.indexOf('{'), j = s.lastIndexOf('}');
    if (i >= 0 && j > i) {
      try { return _ok(JSON.parse(s.slice(i, j + 1)), 'sliced', null); } catch (e) { /* 放弃 */ }
    }
    return { ok: false, reason: 'parse-error' };
  }

  global.EpirusChampionPack = { extract: extract, version: 'v1.5.141' };
})(typeof window !== 'undefined' ? window : globalThis);
