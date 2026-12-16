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

  /* ====================================================================================
   * Contrôle v2 (outil refondu) : le nom de famille sert d'ancre, les prénoms sont comparés
   * à part (un patronyme ne vaut pas prénom), la date de naissance complète et la nationalité
   * écartent les homonymes. search() ci-dessus reste inchangée pour l'ancien widget.
   * ==================================================================================== */

  var PARTICULES = new Set(['al', 'el', 'ben', 'bin', 'ibn', 'abu', 'abou', 'ould', 'bent', 'bint', 'de', 'del', 'della',
    'di', 'da', 'van', 'von', 'der', 'den', 'le', 'la', 'du', 'des']);
  // Patronymes russes, ukrainiens, biélorusses et turciques : Vladimirovich, Sergeevna, Ilyich, Aliyev ogly…
  function estPatronyme(t) { return t.length >= 6 && /(vich|vych|ovna|evna|avna|ivna|ichna|ich|ogly|oglu|kyzy|qizi)$/.test(t); }

  // Forme canonique : rapproche les translittérations française et anglaise (Poutine / Putin,
  // Alexandre / Aleksandr, Dmitri / Dmitriy, Tchernov / Chernov).
  function canon(t) {
    return t.replace(/ou/g, 'u').replace(/tch/g, 'ch').replace(/sch/g, 'sh').replace(/kh/g, 'h').replace(/ph/g, 'f')
      .replace(/th/g, 't').replace(/zh/g, 'j').replace(/dj/g, 'j').replace(/x/g, 'ks').replace(/w/g, 'v').replace(/y/g, 'i')
      .replace(/(.)\1+/g, '$1').replace(/^(.{4,})e$/, '$1');
  }

  // Distance d'édition (substitution, insertion, suppression, inversion de deux lettres voisines).
  function osa(a, b) {
    var la = a.length, lb = b.length, i, j;
    if (!la) return lb; if (!lb) return la;
    var d = [];
    for (i = 0; i <= la; i++) { d[i] = [i]; }
    for (j = 1; j <= lb; j++) d[0][j] = j;
    for (i = 1; i <= la; i++) for (j = 1; j <= lb; j++) {
      var c = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + c);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
    return d[la][lb];
  }

  var simCache = new Map();
  function sim(a, b) {
    if (a === b) return 1;
    var k = a < b ? a + '|' + b : b + '|' + a;
    var c = simCache.get(k); if (c !== undefined) return c;
    var ca = canon(a), cb = canon(b), s;
    if (a.length <= 3 || b.length <= 3) s = ca === cb ? 0.97 : 0;  // mots très courts : égalité exigée
    else {
      s = jaroWinkler(a, b);
      if (ca === cb) s = Math.max(s, 0.97); else s = Math.max(s, jaroWinkler(ca, cb) - 0.02);
      // Un nom tronqué n'est pas le même nom : KOVAL / KOVALENKO.
      if (Math.abs(a.length - b.length) >= 2 && (a.indexOf(b) === 0 || b.indexOf(a) === 0)) s = Math.min(s, 0.84);
      // Jaro-Winkler favorise les débuts communs (MARTIN / MARDINI, ANDRE / ANDRYEUSKI) : on borne le nombre
      // de lettres différentes, 1 jusqu'à 7 lettres, 2 au-delà.
      if (s >= 0.85 && ca !== cb) {
        var L = Math.max(ca.length, cb.length), permises = L <= 7 ? 1 : 2;
        if (Math.min(osa(a, b), osa(ca, cb)) > permises) s = Math.min(s, 0.85);
      }
    }
    if (simCache.size > 300000) simCache.clear();
    simCache.set(k, s);
    return s;
  }

  function motsBruts(s) {
    return String(s || '').replace(/[’'`´]/g, '').split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  }
  function estMajuscule(w) { return w.length >= 2 && w === w.toUpperCase() && w !== w.toLowerCase(); }

  // Découpe un nom en mots typés : S (nom de famille), G1 (premier prénom), G (autre prénom),
  // PT (patronyme), X (rôle inconnu). Les particules (al, ben, de…) sont ignorées.
  function typer(mots, roles) {
    var out = [], g1 = false;
    for (var i = 0; i < mots.length; i++) {
      var t = normalize(mots[i]).replace(/ /g, '');
      if (!t || PARTICULES.has(t)) continue;
      var r = roles[i];
      if (r === 'G') { if (estPatronyme(t)) r = 'PT'; else if (!g1) { r = 'G1'; g1 = true; } }
      else if (r === 'X' && estPatronyme(t)) r = 'PT';
      out.push({ t: t, r: r });
    }
    if (!out.length) mots.forEach(function (m) { var t = normalize(m).replace(/ /g, ''); if (t) out.push({ t: t, r: 'X' }); });
    return out;
  }
  function varianteNom(nom, prenoms) {
    var mn = motsBruts(nom), mp = motsBruts(prenoms);
    if (mp.length) return typer(mn.concat(mp), mn.map(function () { return 'S'; }).concat(mp.map(function () { return 'G'; })));
    return varianteLibre(nom);
  }
  // Nom complet sans structure (alias, ou nom saisi d'un bloc) : les mots en capitales sont le nom de famille
  // quand l'écriture mélange capitales et minuscules (convention du registre : Dmitry Evgenievich SHEVCHENKO).
  function varianteLibre(texte) {
    var m = motsBruts(texte);
    var maj = m.filter(estMajuscule).length;
    var mixte = maj > 0 && maj < m.length;
    return typer(m, m.map(function (w) { return mixte ? (estMajuscule(w) ? 'S' : 'G') : 'X'; }));
  }

  function construireV2(index) {
    if (index.v2) return index.v2;
    index.v2 = index.list.map(function (it) {
      var e = it.e;
      if (e.t !== 'P') {
        var ent = [{ v: tokens(e.n, true).map(function (t) { return { t: t, r: 'X' }; }), alias: null }];
        (e.a || []).forEach(function (a) { var t = tokens(a, true); if (t.length) ent.push({ v: t.map(function (x) { return { t: x, r: 'X' }; }), alias: a }); });
        return ent;
      }
      var vs = [{ v: varianteNom(e.n, e.p), alias: null }];
      (e.a || []).forEach(function (a) { var v = varianteLibre(a); if (v.length) vs.push({ v: v, alias: a }); });
      return vs;
    });
    return index.v2;
  }

  // Appariement glouton : chaque mot du registre ne sert qu'une fois.
  function permis(q, v) {
    if (v.r === 'PT' && !estPatronyme(q.t)) return false;   // « Sergei » ne vaut pas « Sergeevich »
    if (q.r === 'S') return v.r === 'S' || v.r === 'X';
    if (q.r === 'G') return v.r !== 'S';
    return true;
  }
  function apparier(q, v) {
    var pairs = [];
    for (var i = 0; i < q.length; i++) for (var j = 0; j < v.length; j++) {
      if (!permis(q[i], v[j])) continue;
      var s = sim(q[i].t, v[j].t);
      if (s >= 0.8) pairs.push([s, i, j]);
    }
    pairs.sort(function (a, b) { return b[0] - a[0]; });
    var bq = new Array(q.length).fill(0), aq = new Array(q.length).fill(-1), uv = {};
    for (var k = 0; k < pairs.length; k++) {
      var p = pairs[k];
      if (aq[p[1]] >= 0 || uv[p[2]]) continue;
      aq[p[1]] = p[2]; bq[p[1]] = p[0]; uv[p[2]] = true;
    }
    return { s: bq, a: aq };
  }
  function moyenne(q, s, filtre) {
    var sum = 0, w = 0;
    for (var i = 0; i < q.length; i++) { if (filtre && !filtre(q[i])) continue; var wt = Math.max(2, q[i].t.length); sum += s[i] * wt; w += wt; }
    return w ? sum / w : 0;
  }

  // Évalue une requête de personne contre une variante (nom principal ou alias).
  var SEUIL = 0.88;
  function evaluerPersonne(q, v) {
    var m = apparier(q, v), s = m.s, a = m.a;
    var hasS = v.some(function (x) { return x.r === 'S'; });
    var hasG1 = v.some(function (x) { return x.r === 'G1'; });
    var qS = [], qG = [];
    q.forEach(function (x, i) { if (x.r === 'S') qS.push(i); else if (x.r === 'G') qG.push(i); });
    var ancre;
    if (qS.length) ancre = qS.every(function (i) { return s[i] >= SEUIL; });
    else ancre = q.some(function (x, i) { return s[i] >= 0.9 && a[i] >= 0 && (v[a[i]].r === 'S' || (!hasS && v[a[i]].r === 'X')); });
    if (!ancre) return null;
    var idxNom = qS.length ? qS : q.map(function (x, i) { return i; }).filter(function (i) { return a[i] >= 0 && (v[a[i]].r === 'S' || v[a[i]].r === 'X'); });
    var sNom = idxNom.length ? idxNom.reduce(function (acc, i) { return acc + s[i]; }, 0) / idxNom.length : 0;
    var vS = v.map(function (x, j) { return j; }).filter(function (j) { return v[j].r === 'S'; });
    var nomComplet = !hasS || vS.every(function (j) { return a.indexOf(j) >= 0; });
    // Prénoms : en saisie structurée, les mots G ; sinon les mots non rattachés au nom de famille.
    var idxPre = qS.length ? qG : q.map(function (x, i) { return i; }).filter(function (i) { return idxNom.indexOf(i) < 0; });
    var prenom, sPre = 0;
    if (!idxPre.length) prenom = 'absent';
    else {
      var ok = idxPre.filter(function (i) { return s[i] >= 0.9; }).length, part = idxPre.filter(function (i) { return s[i] >= SEUIL; }).length;
      sPre = idxPre.reduce(function (acc, i) { return acc + s[i]; }, 0) / idxPre.length;
      prenom = ok === idxPre.length ? 'ok' : part ? 'partiel' : 'different';
    }
    var g1 = idxPre.some(function (i) { return s[i] >= SEUIL && a[i] >= 0 && v[a[i]].r === 'G1'; });
    var utiles = v.filter(function (x) { return x.r !== 'PT'; }).length || 1;
    var couverts = a.filter(function (j) { return j >= 0 && v[j].r !== 'PT'; }).length;
    return { score: moyenne(q, s), sNom: sNom, nomComplet: nomComplet, prenom: prenom, sPre: sPre, g1: g1, hasG1: hasG1,
      couverture: couverts / utiles, sMin: Math.min.apply(null, s) };
  }
  function niveauPersonne(r) {
    if (r.prenom === 'different') return 'proche';
    var structureOk = r.hasG1 ? r.g1 : r.couverture >= 0.6;
    if (r.prenom === 'ok' && r.sNom >= 0.93 && r.sPre >= 0.93 && r.nomComplet && structureOk) return 'forte';
    return 'a_verifier';
  }

  function evaluerEntite(q, v) {
    var m = apparier(q, v), s = m.s.map(function (x) { return x >= 0.85 ? x : 0; });
    var couverts = s.filter(function (x) { return x >= SEUIL; }).length;
    return { score: moyenne(q, s), couverture: couverts / v.length, sMin: Math.min.apply(null, s) };
  }
  function niveauEntite(r) {
    if (r.score >= 0.93 && r.couverture >= 0.6) return 'forte';
    if (r.score >= 0.9) return r.couverture >= 0.34 ? 'a_verifier' : 'proche';
    return null;
  }

  /* ---------- Dates ---------- */
  var MOIS = ['janvier', 'fevrier', 'mars', 'avril', 'mai', 'juin', 'juillet', 'aout', 'septembre', 'octobre', 'novembre', 'decembre'];
  function dateValide(y, m, d) {
    var an = new Date().getFullYear();
    if (!(y >= 1880 && y <= an)) return null;
    if (m != null && !(m >= 1 && m <= 12)) return null;
    if (d != null && !(d >= 1 && d <= 31)) return null;
    return { y: y, m: m == null ? null : m, d: d == null ? null : d };
  }
  // Accepte JJ/MM/AAAA, J/M/AAAA, JJ.MM.AAAA, AAAA-MM-JJ, MM/AAAA, AAAA, JJMMAAAA, « 7 octobre 1952 »,
  // un objet Date ou un numéro de série Excel.
  function parseDate(x) {
    if (x == null || x === '') return null;
    if (x instanceof Date) return isNaN(x) ? null : dateValide(x.getFullYear(), x.getMonth() + 1, x.getDate());
    if (typeof x === 'number') {
      // Une année saisie seule (1985) prime sur un numéro de série Excel, qui donnerait une date de 1905.
      if (x >= 1880 && x <= 2100 && Math.round(x) === x) return dateValide(x, null, null);
      if (x > 59 && x < 80000) { var dt = new Date(Date.UTC(1899, 11, 30) + Math.round(x) * 86400000); return dateValide(dt.getUTCFullYear(), dt.getUTCMonth() + 1, dt.getUTCDate()); }
      return null;
    }
    var s = String(x).trim(), m;
    if ((m = s.match(/^(\d{1,2})\s*[\/.\- ]\s*(\d{1,2})\s*[\/.\- ]\s*(\d{4})$/))) return dateValide(+m[3], +m[2], +m[1]);
    if ((m = s.match(/^(\d{4})[\/.\-](\d{1,2})[\/.\-](\d{1,2})(?:[T ].*)?$/))) return dateValide(+m[1], +m[2], +m[3]);
    if ((m = s.match(/^(\d{1,2})[\/.\-](\d{4})$/))) return dateValide(+m[2], +m[1], null);
    if ((m = s.match(/^(\d{4})[\/.\-](\d{1,2})$/))) return dateValide(+m[1], +m[2], null);
    if ((m = s.match(/^(\d{4})$/))) return dateValide(+m[1], null, null);
    if ((m = s.match(/^(\d{2})(\d{2})(\d{4})$/))) return dateValide(+m[3], +m[2], +m[1]);
    var n = normalize(s).replace(/\b1er\b/, '1');
    if ((m = n.match(/^(\d{1,2}) ([a-z]+) (\d{4})$/))) { var mi = MOIS.indexOf(m[2]); return mi >= 0 ? dateValide(+m[3], mi + 1, +m[1]) : null; }
    if ((m = n.match(/^([a-z]+) (\d{4})$/))) { var mj = MOIS.indexOf(m[1]); return mj >= 0 ? dateValide(+m[2], mj + 1, null) : null; }
    return null;
  }
  // Dates du registre : AAAA-MM-JJ, AAAA-M-J, AAAA-MM ou AAAA.
  function dateRegistre(s) {
    var p = String(s || '').split('-').map(Number);
    if (!p[0]) return null;
    return { y: p[0], m: p[1] || null, d: p[2] || null };
  }
  // Un 1er janvier tient souvent lieu de date inconnue (lignes directrices ACPR et DG Trésor) : seule l'année compte.
  function precision(x) { if (x.m === 1 && x.d === 1) return { y: x.y, m: null, d: null }; return x; }
  function comparerDates(saisie, liste) {
    var q = parseDate(saisie);
    var regs = (liste || []).map(dateRegistre).filter(Boolean);
    if (!q || !regs.length) return { etat: 'non_comparee' };
    var qp = precision(q), best = 'differente', niv = null;
    for (var i = 0; i < regs.length; i++) {
      var r = precision(regs[i]);
      if (r.y !== qp.y) continue;
      if (r.m != null && qp.m != null && r.m !== qp.m) continue;
      if (r.d != null && qp.d != null && r.d !== qp.d) continue;
      if (r.m != null && qp.m != null && r.d != null && qp.d != null) return { etat: 'identique' };
      best = 'compatible'; niv = (r.m != null && qp.m != null) ? 'mois' : 'annee';
    }
    return best === 'compatible' ? { etat: 'compatible', niveau: niv } : { etat: 'differente' };
  }
  function formatDate(x) {
    if (!x) return '';
    if (x.d) return (x.d === 1 ? '1er' : x.d) + ' ' + MOIS_AFF[x.m - 1] + ' ' + x.y;
    if (x.m) return MOIS_AFF[x.m - 1] + ' ' + x.y;
    return String(x.y);
  }
  var MOIS_AFF = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

  /* ---------- Nationalité et pays ---------- */
  var ADJ = { francais: 'france', francaise: 'france', russe: 'russie', ukrainien: 'ukraine', ukrainienne: 'ukraine',
    bielorusse: 'bielorussie', belarus: 'bielorussie', iranien: 'iran', iranienne: 'iran', syrien: 'syrie', syrienne: 'syrie',
    irakien: 'irak', irakienne: 'irak', afghan: 'afghanistan', afghane: 'afghanistan', chinois: 'chine', chinoise: 'chine',
    tunisien: 'tunisie', tunisienne: 'tunisie', algerien: 'algerie', algerienne: 'algerie', marocain: 'maroc', marocaine: 'maroc',
    libyen: 'libye', libyenne: 'libye', egyptien: 'egypte', egyptienne: 'egypte', turc: 'turquie', turque: 'turquie',
    pakistanais: 'pakistan', pakistanaise: 'pakistan', soudanais: 'soudan', soudanaise: 'soudan', yemenite: 'yemen',
    haitien: 'haiti', haitienne: 'haiti', rwandais: 'rwanda', rwandaise: 'rwanda', britannique: 'royaume uni',
    emirien: 'emirats arabes unis', emirienne: 'emirats arabes unis', birman: 'birmanie myanmar', birmane: 'birmanie myanmar',
    myanmar: 'birmanie myanmar', birmanie: 'birmanie myanmar', moldave: 'moldavie', libanais: 'liban', libanaise: 'liban',
    somalien: 'somalie', somalienne: 'somalie', malien: 'mali', malienne: 'mali', nigerian: 'nigeria', nigeriane: 'nigeria',
    venezuelien: 'venezuela', venezuelienne: 'venezuela', nicaraguayen: 'nicaragua', nicaraguayenne: 'nicaragua',
    armenien: 'armenie', armenienne: 'armenie', georgien: 'georgie', georgienne: 'georgie', kazakh: 'kazakhstan',
    ouzbek: 'ouzbekistan', tadjik: 'tadjikistan', azerbaidjanais: 'azerbaidjan', azerbaidjanaise: 'azerbaidjan',
    allemand: 'allemagne', allemande: 'allemagne', italien: 'italie', italienne: 'italie', espagnol: 'espagne', espagnole: 'espagne',
    belge: 'belgique', americain: 'etats unis', americaine: 'etats unis', israelien: 'israel', israelienne: 'israel',
    palestinien: 'palestine', palestinienne: 'palestine', saoudien: 'arabie saoudite', saoudienne: 'arabie saoudite',
    indonesien: 'indonesie', indonesienne: 'indonesie', indien: 'inde', indienne: 'inde', 'nord coreen': 'coree du nord',
    'nord coreenne': 'coree du nord', rdc: 'republique democratique du congo', fr: 'france', ru: 'russie' };
  function normPays(s) {
    var n = normalize(s);
    if (!n) return '';
    if (ADJ[n]) return ADJ[n];
    return n;
  }
  // Pays connus du registre (personnes ou entités), pour la liste de saisie.
  function listePays(index, type) {
    var set = new Map();
    index.list.forEach(function (it) {
      if (type && (type === 'P') !== (it.e.t === 'P')) return;
      (it.e.c || []).forEach(function (c) { var k = normPays(c); if (k && !set.has(k)) set.set(k, c); });
    });
    return Array.from(set.values());
  }
  function comparerPays(saisie, liste) {
    var q = normPays(saisie);
    if (!q || !(liste || []).length) return { etat: 'non_comparee' };
    var regs = liste.map(normPays);
    for (var i = 0; i < regs.length; i++) {
      if (regs[i] === q || regs[i].split(' ').indexOf(q) >= 0 && q.length > 4 || jaroWinkler(regs[i], q) >= 0.93) return { etat: 'identique' };
    }
    return { etat: 'differente' };
  }

  /* ---------- Recherche v2 ---------- */
  var FORMES = new Set(['sarl', 'sas', 'sasu', 'sa', 'eurl', 'sci', 'snc', 'scp', 'scm', 'selarl', 'selas', 'gie', 'association',
    'fondation', 'llc', 'ltd', 'limited', 'gmbh', 'inc', 'corp', 'corporation', 'bank', 'banque', 'holding', 'group', 'groupe',
    'company', 'societe', 'jsc', 'pjsc', 'ojsc', 'cjsc', 'ooo', 'oao', 'zao', 'pao', 'plc', 'bv', 'nv', 'ag', 'spa', 'srl']);
  function semblesSociete(nom) { return normalize(nom).split(' ').some(function (t) { return FORMES.has(t); }); }

  /* query = { type: 'P' | 'M' | '' (inconnu), nom, prenom, naissance, nationalite }
   * Retourne { niveau: 'forte' | 'a_verifier' | 'aucune', resultats: [...], proches: [...] } */
  function controle(index, query, options) {
    options = options || {};
    var max = options.max || 10;
    var V = construireV2(index);
    var type = query.type || '';
    if (!type) type = query.prenom ? 'P' : semblesSociete(query.nom) ? 'M' : '';
    var out = [];
    if (type !== 'M') out = out.concat(controlePersonne(index, V, query));
    if (type !== 'P') out = out.concat(controleEntite(index, V, query).filter(function (r) { return type === 'M' || r.score >= 0.93; }));
    var rang = { forte: 0, a_verifier: 1, proche: 2 };
    out.sort(function (a, b) { return (rang[a.niveau] - rang[b.niveau]) || (b.score - a.score); });
    var res = out.filter(function (r) { return r.niveau !== 'proche'; }).slice(0, max);
    var proches = out.filter(function (r) { return r.niveau === 'proche'; }).slice(0, max);
    return { niveau: res.length ? res[0].niveau : 'aucune', resultats: res, proches: proches, type: type };
  }

  function candidats(index, mots) {
    var cand = new Set(), seen = new Set();
    mots.forEach(function (t) {
      if (seen.has(t) || t.length < 2) return; seen.add(t);
      similarWords(index, t).forEach(function (word) { index.vocab.get(word).forEach(function (x) { cand.add(x); }); });
      var c = canon(t);
      if (c !== t && index.vocab.has(c)) index.vocab.get(c).forEach(function (x) { cand.add(x); });
    });
    return cand;
  }

  function requetePersonne(query) {
    var mn = motsBruts(query.nom), mp = motsBruts(query.prenom);
    var q = typer(mn.concat(mp), mn.map(function () { return mp.length || mn.length < 2 ? 'S' : 'X'; }).concat(mp.map(function () { return 'G'; })));
    return q.map(function (x) { return { t: x.t, r: x.r === 'X' || (x.r === 'PT' && !mp.length) ? '?' : (x.r === 'S' ? 'S' : 'G') }; });
  }

  function controlePersonne(index, V, query) {
    var q = requetePersonne(query);
    if (!q.length) return [];
    var structure = q.some(function (x) { return x.r === 'G'; });
    var inv = structure ? q.map(function (x) { return { t: x.t, r: x.r === 'S' ? 'G' : 'S' }; }) : null;
    var ancres = q.filter(function (x) { return x.r !== 'G'; }).map(function (x) { return x.t; });
    var cand = candidats(index, structure ? q.map(function (x) { return x.t; }) : ancres);
    var res = [];
    cand.forEach(function (idx) {
      var it = index.list[idx];
      if (it.e.t !== 'P') return;
      var best = null;
      V[idx].forEach(function (variante) {
        [[q, false], [inv, true]].forEach(function (essai) {
          if (!essai[0]) return;
          var r = evaluerPersonne(essai[0], variante.v);
          if (!r) return;
          r.niveau = niveauPersonne(r); r.alias = variante.alias; r.inverse = essai[1];
          if (r.inverse && r.niveau === 'proche') return;
          if (r.inverse) r.score -= 0.01;
          var rang = { forte: 0, a_verifier: 1, proche: 2 };
          if (!best || rang[r.niveau] < rang[best.niveau] ||
            (r.niveau === best.niveau && r.score > best.score + (r.alias && !best.alias ? 0.02 : 0))) best = r;
        });
      });
      if (best) res.push(finaliser(it.e, best, query, 'P'));
    });
    return res;
  }

  function controleEntite(index, V, query) {
    var q = tokens(query.nom, true);
    if (!q.length) return [];
    var qq = q.map(function (t) { return { t: t, r: 'X' }; });
    var res = [];
    candidats(index, q).forEach(function (idx) {
      var it = index.list[idx];
      if (it.e.t === 'P') return;
      var best = null;
      V[idx].forEach(function (variante) {
        var r = evaluerEntite(qq, variante.v);
        r.niveau = niveauEntite(r); r.alias = variante.alias;
        if (!r.niveau) return;
        if (!best || r.score > best.score || (r.score === best.score && r.couverture > best.couverture)) best = r;
      });
      if (best) res.push(finaliser(it.e, best, query, 'M'));
    });
    return res;
  }

  function finaliser(e, r, query, mode) {
    var naissance = mode === 'P' ? comparerDates(query.naissance, e.d) : { etat: 'non_comparee' };
    var pays = comparerPays(query.nationalite, e.c);
    var niveau = r.niveau, motif;
    var nomIdentique = mode === 'P' ? r.sNom >= 0.999 : r.score >= 0.999;
    if (mode === 'P') {
      if (niveau === 'proche' && naissance.etat === 'identique') niveau = 'a_verifier';
      if (niveau === 'forte' && (naissance.etat === 'differente' || pays.etat === 'differente')) niveau = 'a_verifier';
      if (niveau === 'forte') motif = naissance.etat === 'identique' ? 'Nom, prénom et date de naissance identiques' : 'Nom et prénom concordants';
      else if (niveau === 'proche') motif = (nomIdentique ? 'Même nom' : 'Nom proche') + ', prénom différent';
      else if (naissance.etat === 'differente') motif = (nomIdentique ? 'Même nom' : 'Nom proche') + ', date de naissance différente';
      else if (pays.etat === 'differente') motif = 'Nom et prénom concordants, nationalité différente';
      else if (r.prenom === 'absent') motif = 'Seul le nom a été saisi';
      else if (r.prenom === 'different') motif = (nomIdentique ? 'Même nom' : 'Nom proche') + ' et même date de naissance, prénom différent';
      else if (r.prenom === 'partiel') motif = 'Prénom en partie concordant';
      else if (!r.nomComplet) motif = 'Une partie du nom composé concorde';
      else motif = 'Orthographe proche';
      if (r.inverse) motif += ' (nom et prénom inversés)';
    } else {
      if (niveau === 'forte' && pays.etat === 'differente') niveau = 'a_verifier';
      motif = niveau === 'forte' ? (nomIdentique ? 'Dénomination identique' : 'Dénomination très proche')
        : niveau === 'proche' ? 'Un seul mot de la dénomination concorde'
        : pays.etat === 'differente' ? 'Dénomination proche, pays différent' : 'Dénomination proche';
    }
    return {
      id: e.i, type: e.t, nom: ((e.n || '') + ' ' + (e.p || '')).replace(/\s+/g, ' ').trim(),
      nomRegistre: (e.n || '').trim(), prenomsRegistre: (e.p || '').trim(), alias: r.alias || null,
      regimes: e.r || [], naissance: e.d || [], pays: e.c || [],
      niveau: niveau, score: Math.round(r.score * 1000) / 1000, motif: motif, inverse: !!r.inverse,
      comparaison: {
        nom: mode === 'P' ? (nomIdentique ? 'identique' : r.nomComplet ? 'proche' : 'partiel') : (nomIdentique ? 'identique' : 'proche'),
        prenoms: mode === 'P' ? ({ ok: 'concordant', partiel: 'partiel', different: 'different', absent: 'non_compare' }[r.prenom]) : null,
        naissance: naissance, nationalite: pays
      },
      lien: 'https://gels-avoirs.dgtresor.gouv.fr/Gels/RegistreDetail?idRegistre=' + e.i
    };
  }

  /* ---------- Fichiers : CSV et Excel (.xlsx), lus dans le navigateur ---------- */
  function decoderTexte(buf) {
    var bytes = buf instanceof Uint8Array ? buf : new Uint8Array(buf);
    try { return new TextDecoder('utf-8', { fatal: true }).decode(bytes).replace(/^﻿/, ''); }
    catch (e) { return new TextDecoder('windows-1252').decode(bytes); }
  }
  function tableauCSV(text) {
    text = String(text).replace(/^﻿/, '');
    var lignes = [], cur = [], champ = '', inq = false, i, c;
    var premiere = text.slice(0, text.indexOf('\n') >= 0 ? text.indexOf('\n') : text.length);
    var nb = function (ch) { return premiere.split(ch).length - 1; };
    var sep = [';', ',', '\t'].sort(function (a, b) { return nb(b) - nb(a); })[0];
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (inq) { if (c === '"') { if (text[i + 1] === '"') { champ += '"'; i++; } else inq = false; } else champ += c; continue; }
      if (c === '"') inq = true;
      else if (c === sep) { cur.push(champ.trim()); champ = ''; }
      else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; cur.push(champ.trim()); champ = ''; if (cur.some(Boolean)) lignes.push(cur); cur = []; }
      else champ += c;
    }
    cur.push(champ.trim()); if (cur.some(Boolean)) lignes.push(cur);
    return lignes;
  }

  var ENTETES = {
    nom: ['nom', 'name', 'nom de famille', 'nom ou denomination', 'denomination', 'raison sociale', 'nom client', 'nom du client',
      'nom complet', 'client', 'societe', 'entreprise', 'last name', 'lastname', 'surname', 'family name', 'nom d usage', 'nom de naissance'],
    prenom: ['prenom', 'prenoms', 'prenom s', 'first name', 'firstname', 'given name', 'given names'],
    naissance: ['date de naissance', 'naissance', 'date naissance', 'ne le', 'nee le', 'ne e le', 'birth date', 'birthdate',
      'date of birth', 'dob', 'date de naissance jj mm aaaa'],
    nationalite: ['nationalite', 'nationalites', 'nationalite s', 'pays', 'pays de nationalite', 'nationality', 'country',
      'pays du siege', 'pays siege'],
    type: ['type', 'type de client', 'nature', 'personne', 'categorie', 'type de personne']
  };
  function colonnes(entete) {
    var h = entete.map(function (x) { return normalize(x); }), res = {};
    Object.keys(ENTETES).forEach(function (k) {
      for (var n = 0; n < ENTETES[k].length && res[k] == null; n++) { var i = h.indexOf(ENTETES[k][n]); if (i >= 0 && !Object.values(res).includes(i)) res[k] = i; }
    });
    return res;
  }
  function typeLigne(v) {
    var n = normalize(v);
    if (!n) return '';
    if (/^(p|pp|personne|personne physique|physique|particulier)$/.test(n)) return 'P';
    if (/^(m|pm|personne morale|morale|societe|entreprise|association|entite)$/.test(n)) return 'M';
    return '';
  }
  // rows : tableau de lignes (tableaux de cellules). Retourne { lignes, colonnes, parPosition }.
  function lignesDepuisTableau(rows) {
    if (!rows.length) return { lignes: [], colonnes: {}, parPosition: false };
    var col = colonnes(rows[0].map(function (x) { return x == null ? '' : String(x); }));
    var parPosition = col.nom == null;
    var corps = rows;
    if (parPosition) col = { nom: 0, prenom: 1, naissance: 2 }; else corps = rows.slice(1);
    var val = function (r, k) { var i = col[k]; if (i == null) return ''; var x = r[i]; return x == null ? '' : x; };
    var lignes = [];
    corps.forEach(function (r, n) {
      var nom = String(val(r, 'nom')).trim();
      if (!nom) return;
      var nai = val(r, 'naissance');
      var d = parseDate(nai);
      lignes.push({ ligne: n + (parPosition ? 1 : 2), nom: nom, prenom: String(val(r, 'prenom')).trim(),
        naissance: d ? (d.d ? pad(d.d) + '/' + pad(d.m) + '/' + d.y : d.m ? pad(d.m) + '/' + d.y : String(d.y)) : String(nai).trim(),
        nationalite: String(val(r, 'nationalite')).trim(), type: typeLigne(val(r, 'type')) });
    });
    return { lignes: lignes, colonnes: col, parPosition: parPosition };
  }
  function pad(n) { return (n < 10 ? '0' : '') + n; }

  // Lecture minimale d'un classeur .xlsx (première feuille) sans bibliothèque externe.
  function lireXlsx(buffer) {
    var u8 = new Uint8Array(buffer), dv = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    var eocd = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 70000); i--) { if (dv.getUint32(i, true) === 0x06054b50) { eocd = i; break; } }
    if (eocd < 0) return Promise.reject(new Error('xlsx'));
    var n = dv.getUint16(eocd + 10, true), off = dv.getUint32(eocd + 16, true), fichiers = {};
    for (var k = 0; k < n; k++) {
      if (dv.getUint32(off, true) !== 0x02014b50) break;
      var meth = dv.getUint16(off + 10, true), csize = dv.getUint32(off + 20, true);
      var nl = dv.getUint16(off + 28, true), el = dv.getUint16(off + 30, true), cl = dv.getUint16(off + 32, true);
      var loc = dv.getUint32(off + 42, true);
      var nom = new TextDecoder().decode(u8.subarray(off + 46, off + 46 + nl));
      fichiers[nom] = { meth: meth, csize: csize, loc: loc };
      off += 46 + nl + el + cl;
    }
    function lire(nom) {
      var f = fichiers[nom]; if (!f) return Promise.resolve(null);
      var lnl = dv.getUint16(f.loc + 26, true), lel = dv.getUint16(f.loc + 28, true);
      var data = u8.subarray(f.loc + 30 + lnl + lel, f.loc + 30 + lnl + lel + f.csize);
      if (f.meth === 0) return Promise.resolve(new TextDecoder().decode(data));
      if (f.meth !== 8) return Promise.reject(new Error('compression'));
      var flux = new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'));
      return new Response(flux).arrayBuffer().then(function (b) { return new TextDecoder().decode(b); });
    }
    function attr(tag, nom) { var m = tag.match(new RegExp('\\s' + nom + '="([^"]*)"')); return m ? m[1] : null; }
    function texteXml(s) {
      return s.replace(/&(lt|gt|amp|quot|apos|#\d+|#x[0-9a-f]+);/gi, function (_, e) {
        var t = e.toLowerCase();
        return t === 'lt' ? '<' : t === 'gt' ? '>' : t === 'amp' ? '&' : t === 'quot' ? '"' : t === 'apos' ? "'"
          : String.fromCodePoint(t[1] === 'x' ? parseInt(t.slice(2), 16) : parseInt(t.slice(1), 10));
      });
    }
    function textes(xml) { var out = '', re = /<(?:\w+:)?t(?:\s[^>]*)?>([\s\S]*?)<\/(?:\w+:)?t>/g, m; while ((m = re.exec(xml))) out += m[1]; return texteXml(out); }
    return Promise.all([lire('xl/workbook.xml'), lire('xl/_rels/workbook.xml.rels'), lire('xl/sharedStrings.xml')]).then(function (r) {
      var wb = r[0] || '', rels = r[1] || '', ss = r[2] || '';
      var feuille = (wb.match(/<(?:\w+:)?sheet\s[^>]*>/) || [''])[0];
      var rid = attr(feuille, 'r:id');
      var cible = 'worksheets/sheet1.xml';
      if (rid) { var rel = (rels.match(new RegExp('<Relationship\\s[^>]*Id="' + rid + '"[^>]*>')) || [''])[0]; cible = attr(rel, 'Target') || cible; }
      cible = cible.replace(/^\//, '').replace(/^xl\//, '');
      var partages = [], re = /<(?:\w+:)?si>([\s\S]*?)<\/(?:\w+:)?si>/g, m;
      while ((m = re.exec(ss))) partages.push(textes(m[1]));
      return lire('xl/' + cible).then(function (xml) {
        if (!xml) throw new Error('feuille');
        var rows = [], reR = /<(?:\w+:)?row[^>]*>([\s\S]*?)<\/(?:\w+:)?row>/g, mr;
        while ((mr = reR.exec(xml))) {
          var row = [], reC = /<(?:\w+:)?c(\s[^>]*)?(?:\/>|>([\s\S]*?)<\/(?:\w+:)?c>)/g, mc;
          while ((mc = reC.exec(mr[1]))) {
            var a = mc[1] || '', corps = mc[2] || '', ref = attr(a, 'r'), t = attr(a, 't');
            var colIdx = row.length;
            if (ref) { var lettres = ref.replace(/\d+/g, ''); colIdx = 0; for (var q = 0; q < lettres.length; q++) colIdx = colIdx * 26 + lettres.charCodeAt(q) - 64; colIdx--; }
            var vm = corps.match(/<(?:\w+:)?v>([\s\S]*?)<\/(?:\w+:)?v>/), v = null;
            if (t === 's') v = vm ? partages[+vm[1]] : '';
            else if (t === 'inlineStr') v = textes(corps);
            else if (t === 'str' || t === 'e') v = vm ? texteXml(vm[1]) : '';
            else if (t === 'b') v = vm ? vm[1] === '1' : '';
            else v = vm ? Number(vm[1]) : '';
            while (row.length < colIdx) row.push('');
            row[colIdx] = v;
          }
          if (row.some(function (x) { return x !== '' && x != null; })) rows.push(row);
        }
        return rows;
      });
    });
  }

  var api = { normalize: normalize, tokens: tokens, jaroWinkler: jaroWinkler, buildIndex: buildIndex, search: search, parseCSV: parseCSV,
    controle: controle, parseDate: parseDate, comparerDates: comparerDates, formatDate: formatDate, dateRegistre: dateRegistre,
    comparerPays: comparerPays, listePays: listePays, normPays: normPays, canon: canon, sim: sim, estPatronyme: estPatronyme,
    decoderTexte: decoderTexte, tableauCSV: tableauCSV, lignesDepuisTableau: lignesDepuisTableau, lireXlsx: lireXlsx,
    semblesSociete: semblesSociete };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.EdcGelMatcher = api;
})(typeof window !== 'undefined' ? window : this);
