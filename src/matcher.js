/* Moteur de rapprochement pour le registre national des gels (DG Trésor).
 * Utilisé par le widget (navigateur) et par les tests (Node).
 * Aucune donnée saisie ne quitte le navigateur.
 */
(function (root) {
  'use strict';

  var CYR = {
    'а': 'a', 'б': 'b', 'в': 'v', 'г': 'g', 'д': 'd', 'е': 'e', 'ё': 'e', 'ж': 'zh', 'з': 'z', 'и': 'i', 'й': 'y',
    'к': 'k', 'л': 'l', 'м': 'm', 'н': 'n', 'о': 'o', 'п': 'p', 'р': 'r', 'с': 's', 'т': 't', 'у': 'u', 'ф': 'f',
    'х': 'kh', 'ц': 'ts', 'ч': 'ch', 'ш': 'sh', 'щ': 'shch', 'ъ': '', 'ы': 'y', 'ь': '', 'э': 'e', 'ю': 'yu', 'я': 'ya',
    'і': 'i', 'ї': 'yi', 'є': 'ye', 'ґ': 'g', 'ў': 'u'
  };

  // Formes juridiques et mots vides ignorés pour comparer des dénominations.
  var STOP = new Set(['llc', 'jsc', 'pjsc', 'ojsc', 'cjsc', 'ooo', 'oao', 'zao', 'pao', 'ao', 'ltd', 'limited', 'company',
    'co', 'inc', 'corp', 'corporation', 'sa', 'sas', 'sarl', 'gmbh', 'the', 'of', 'and', 'societe', 'par', 'actions',
    'liability', 'joint', 'stock', 'obschestvo', 'aktsionernoe', 's', 'ogranichennoj', 'otvetstvennostju', 'de', 'du',
    'des', 'la', 'le', 'les', 'et', 'en', 'russe', 'autre', 'denomination']);

  function normalize(s) {
    if (!s) return '';
    s = String(s).toLowerCase();
    var out = '';
    for (var i = 0; i < s.length; i++) { var ch = s[i]; out += Object.prototype.hasOwnProperty.call(CYR, ch) ? CYR[ch] : ch; }
    out = out.normalize('NFD').replace(/[̀-ͯ]/g, '');
    out = out.replace(/[’'\x60´]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
    return out;
  }

  function tokens(s, isEntity) {
    var t = normalize(s).split(' ').filter(Boolean);
    if (isEntity) { var f = t.filter(function (x) { return !STOP.has(x); }); if (f.length) t = f; }
    return t;
  }

  function jaroWinkler(a, b) {
    if (a === b) return 1;
    var la = a.length, lb = b.length;
    if (!la || !lb) return 0;
    var range = Math.max(0, Math.floor(Math.max(la, lb) / 2) - 1);
    var am = new Array(la), bm = new Array(lb), m = 0, i, j;
    for (i = 0; i < la; i++) {
      var lo = Math.max(0, i - range), hi = Math.min(i + range + 1, lb);
      for (j = lo; j < hi; j++) { if (!bm[j] && a[i] === b[j]) { am[i] = bm[j] = true; m++; break; } }
    }
    if (!m) return 0;
    var k = 0, tr = 0;
    for (i = 0; i < la; i++) { if (am[i]) { while (!bm[k]) k++; if (a[i] !== b[k]) tr++; k++; } }
    var jaro = (m / la + m / lb + (m - tr / 2) / m) / 3;
    var p = 0; while (p < 4 && p < la && p < lb && a[p] === b[p]) p++;
    return jaro + p * 0.1 * (1 - jaro);
  }

  // Score d'une requête contre une variante de nom. Chaque mot de la variante ne peut servir
  // qu'une fois (appariement glouton du meilleur couple). L'ordre des mots ne compte pas.
  // Retourne { s: score pondéré par la longueur des mots de la requête, c: part des mots de la variante appariés }.
  function scoreTokens(q, v) {
    if (!q.length || !v.length) return { s: 0, c: 0 };
    var pairs = [];
    for (var i = 0; i < q.length; i++) for (var j = 0; j < v.length; j++) pairs.push([jaroWinkler(q[i], v[j]), i, j]);
    pairs.sort(function (a, b) { return b[0] - a[0]; });
    var bestQ = new Array(q.length).fill(0), usedQ = {}, usedV = {}, matchedV = 0;
    for (var k = 0; k < pairs.length; k++) {
      var p = pairs[k];
      if (usedQ[p[1]] || usedV[p[2]]) continue;
      usedQ[p[1]] = usedV[p[2]] = true; bestQ[p[1]] = p[0];
      if (p[0] >= 0.86) matchedV++;
    }
    var sum = 0, w = 0, min = 1;
    for (i = 0; i < q.length; i++) { var wt = Math.max(2, q[i].length); sum += bestQ[i] * wt; w += wt; if (bestQ[i] < min) min = bestQ[i]; }
    var avg = sum / w;
    // Un mot de la requête sans équivalent fait chuter le score.
    return { s: min < 0.75 ? avg * 0.85 : avg, c: matchedV / v.length };
  }

  function buildIndex(data) {
    var list = data.e.map(function (e) {
      var ent = e.t !== 'P';
      var variants = [];
      var main = (e.n || '') + ' ' + (e.p || '');
      variants.push(tokens(main, ent));
      (e.a || []).forEach(function (a) { var t = tokens(a, ent); if (t.length) variants.push(t); });
      return { e: e, v: variants, years: (e.d || []).map(function (d) { return d.slice(0, 4); }) };
    });
    // Vocabulaire : mot -> entrées qui le contiennent. Sert de pré-filtre pour ne calculer
    // le score complet que sur les entrées partageant au moins un mot proche.
    var vocab = new Map();
    list.forEach(function (it, idx) {
      it.v.forEach(function (v) { v.forEach(function (t) { var s = vocab.get(t); if (!s) vocab.set(t, s = []); if (s[s.length - 1] !== idx) s.push(idx); }); });
    });
    var byFirst = new Map();
    vocab.forEach(function (_, word) { var b = byFirst.get(word[0]); if (!b) byFirst.set(word[0], b = []); b.push(word); });
    return { version: data.v, list: list, vocab: vocab, byFirst: byFirst };
  }

  /* query = { nom, prenom, naissance (AAAA ou AAAA-MM-JJ ou JJ/MM/AAAA) }
   * options = { seuilFort: 0.93, seuilVerif: 0.90, max: 10 } */
  function search(index, query, options) {
    options = options || {};
    var fort = options.seuilFort || 0.93, verif = options.seuilVerif || 0.90, max = options.max || 10;
    var q = tokens(((query.nom || '') + ' ' + (query.prenom || '')).trim(), false);
    var qe = tokens(((query.nom || '') + ' ' + (query.prenom || '')).trim(), true);
    if (!q.length) return [];
    var year = parseYear(query.naissance);
    var cand = new Set(), seen = new Set();
    q.concat(qe).forEach(function (t) {
      if (seen.has(t)) return; seen.add(t);
      similarWords(index, t).forEach(function (word) { index.vocab.get(word).forEach(function (x) { cand.add(x); }); });
    });
    var res = [];
    var ids = Array.from(cand);
    for (var c = 0; c < ids.length; c++) {
      var it = index.list[ids[c]];
      var qq = it.e.t === 'P' ? q : qe;
      var best = 0, cov = 0;
      for (var k = 0; k < it.v.length; k++) { var r = scoreTokens(qq, it.v[k]); if (r.s > best || (r.s === best && r.c > cov)) { best = r.s; cov = r.c; } }
      if (best < verif) continue;
      var dob = 'inconnue';
      if (year && it.years.length) dob = it.years.indexOf(year) >= 0 ? 'concordante' : 'differente';
      // « Forte » exige aussi que l'essentiel du nom inscrit soit retrouvé (au moins 60 % de ses mots).
      var niveau = best >= fort && cov >= 0.6 ? 'forte' : 'a_verifier';
      if (dob === 'differente' && niveau === 'forte') niveau = 'a_verifier';
      res.push({ id: it.e.i, type: it.e.t, nom: ((it.e.n || '') + ' ' + (it.e.p || '')).replace(/\s+/g, ' ').trim(),
        regimes: it.e.r || [], naissance: it.e.d || [], pays: it.e.c || [], score: Math.round(best * 100) / 100,
        niveau: niveau, dateNaissance: dob,
        lien: 'https://gels-avoirs.dgtresor.gouv.fr/Gels/RegistreDetail?idRegistre=' + it.e.i });
    }
    res.sort(function (a, b) {
      var r = (a.niveau === b.niveau ? 0 : a.niveau === 'forte' ? -1 : 1);
      return r || b.score - a.score;
    });
    return res.slice(0, max);
  }

  // Mots du registre proches d'un mot donné (même initiale, longueur voisine, Jaro-Winkler >= 0,8).
  // Mis en cache : un fichier CSV répète souvent les mêmes prénoms.
  function similarWords(index, t) {
    if (!index.cache) index.cache = new Map();
    var hit = index.cache.get(t); if (hit) return hit;
    var out = [], bucket = index.byFirst.get(t[0]) || [];
    for (var w = 0; w < bucket.length; w++) {
      var word = bucket[w];
      if (Math.abs(word.length - t.length) <= 3 && jaroWinkler(t, word) >= 0.8) out.push(word);
    }
    index.cache.set(t, out);
    return out;
  }

  function parseYear(s) {
    if (!s) return null;
    var m = String(s).match(/(\d{4})/);
    return m ? m[1] : null;
  }

  // Lecture CSV simple (séparateur ; ou ,), première ligne = en-têtes.
  function parseCSV(text) {
    text = text.replace(/^﻿/, '');
    var lines = text.split(/\r?\n/).filter(function (l) { return l.trim(); });
    if (!lines.length) return [];
    var sep = (lines[0].match(/;/g) || []).length >= (lines[0].match(/,/g) || []).length ? ';' : ',';
    var split = function (l) {
      var out = [], cur = '', inq = false;
      for (var i = 0; i < l.length; i++) {
        var c = l[i];
        if (c === '"') { if (inq && l[i + 1] === '"') { cur += '"'; i++; } else inq = !inq; }
        else if (c === sep && !inq) { out.push(cur); cur = ''; }
        else cur += c;
      }
      out.push(cur); return out.map(function (x) { return x.trim(); });
    };
    var head = split(lines[0]).map(normalize);
    var col = function (names) { for (var i = 0; i < head.length; i++) if (names.indexOf(head[i]) >= 0) return i; return -1; };
    var iNom = col(['nom', 'name', 'nom de famille', 'denomination', 'raison sociale', 'nom ou denomination']);
    var iPre = col(['prenom', 'prenoms', 'first name', 'firstname']);
    var iNai = col(['date de naissance', 'naissance', 'date naissance', 'birth date', 'dob']);
    if (iNom < 0) iNom = 0;
    return lines.slice(1).map(function (l) {
      var c = split(l);
      return { nom: c[iNom] || '', prenom: iPre >= 0 ? c[iPre] || '' : '', naissance: iNai >= 0 ? c[iNai] || '' : '' };
    }).filter(function (r) { return r.nom; });
  }

  var api = { normalize: normalize, tokens: tokens, jaroWinkler: jaroWinkler, buildIndex: buildIndex, search: search, parseCSV: parseCSV };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EdcGelMatcher = api;
})(typeof window !== 'undefined' ? window : this);
