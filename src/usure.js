/* Outil « Taux d'usure et vérificateur de TAEG » — L'École des courtiers.
 * Points de montage (chacun facultatif) :
 *   <div id="edc-usure" data-src=".../usure.json" data-datagouv="..."></div>  bloc de vérification
 *   <div id="edc-usure-seuils"></div>   tableau des seuils du trimestre (onglets par type de prêt)
 *   <div id="edc-usure-histo"></div>    évolution depuis 2013 et historique complet depuis 2005
 *   <span data-edc-seuil="dci_fixe_20plus">5,40 %</span>, <span data-edc-periode></span>, <span data-edc-trimestre></span> : valeurs du trimestre mises à jour
 * Données : usure.json (tableaux de la Banque de France, toutes catégories, 5 trimestres) et, en direct,
 * le jeu data.gouv.fr « Seuils de l'usure » (crédit à la consommation depuis 2005, lien vers chaque avis au Journal officiel).
 * Dépend de finance.js (window.EdcFinance).
 */
(function () {
  'use strict';
  var F = window.EdcFinance;
  if (!F) return;
  var root = document.getElementById('edc-usure');
  var mSeuils = document.getElementById('edc-usure-seuils');
  var mHisto = document.getElementById('edc-usure-histo');
  var cfg = root || mSeuils || mHisto;
  if (!cfg) return;
  var SRC = cfg.getAttribute('data-src') || 'data/usure.json';
  var DG = cfg.getAttribute('data-datagouv') || 'https://www.data.gouv.fr/api/1/datasets/r/ecc6bec3-94af-4cca-bf3d-604d3cd5c875';
  var DG_PAGE = 'https://www.data.gouv.fr/datasets/seuils-de-lusure';
  var U = null, DGE = [], cats = {}, st, trackT;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; }
  function pct(v, d) { return v == null || isNaN(v) ? '—' : v.toFixed(d == null ? 2 : d).replace('.', ',') + ' %'; }
  function pts(v) { return Math.abs(v).toFixed(2).replace('.', ',') + (Math.abs(v) >= 2 ? ' points' : ' point'); }
  function eur(v) { return isNaN(v) ? '—' : Math.round(v).toLocaleString('fr-FR') + ' €'; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  function dateLong(iso) { if (!iso) return ''; var p = iso.split('-'); return (+p[2] === 1 ? '1er' : +p[2]) + ' ' + MOIS[+p[1] - 1] + ' ' + p[0]; }
  function track(name, params) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params || {})); } catch (e) {} }
  function okIcon() { return '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#1D7A46"/><path d="M7.5 13.5 L11.5 17.5 L18.5 9.5" fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>'; }
  function koIcon() { return '<svg width="26" height="26" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="12" fill="#B42318"/><path d="M9 9 L17 17 M17 9 L9 17" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/></svg>'; }

  /* État initial, éventuellement repris de l'adresse (lien partagé). */
  var q = new URLSearchParams(location.search);
  st = {
    type: ['dci', 'conso', 'pro'].indexOf(q.get('type')) > -1 ? q.get('type') : 'dci',
    duree: q.get('duree') || '20', taux: ['fixe', 'variable', 'relais'].indexOf(q.get('taux')) > -1 ? q.get('taux') : 'fixe',
    montant: q.get('montant') || '8000', loa: q.get('loa') === '1', cat: q.get('cat') || 'pm_fixe_2_10',
    date: /^\d{4}-\d{2}-\d{2}$/.test(q.get('date') || '') ? q.get('date') : today(), taeg: q.get('taeg') ? String(q.get('taeg')).replace('.', ',') : ''
  };

  if (root) { root.classList.add('edct'); root.innerHTML = '<div class="edct-msg">Chargement des seuils de l\'usure…</div>'; }
  Promise.all([
    fetch(SRC).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch(DG).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    U = res[0]; DGE = res[1] ? F.normaliserDatagouv(res[1]) : [];
    U.categories.forEach(function (c) { cats[c.id] = c; });
    hydrate();
    if (root) renderTool();
    if (mSeuils) renderSeuils();
    if (mHisto) renderHisto();
  }).catch(function () {
    if (root) root.innerHTML = '<div class="edct-msg warn">Les seuils n\'ont pas pu être chargés. Consultez les tableaux de la <a href="https://www.banque-france.fr/fr/statistiques/taux-et-cours" target="_blank" rel="noopener">Banque de France</a>.</div>';
  });

  function courant() { return F.trimestrePourDate(U.trimestres, today()) || U.trimestres[0]; }
  function periode(t) { return 'du ' + dateLong(t.debut) + ' au ' + dateLong(t.fin); }
  function hydrate() {
    var t = courant();
    document.querySelectorAll('[data-edc-seuil]').forEach(function (el) { var v = t.seuils[el.getAttribute('data-edc-seuil')]; if (v != null) el.textContent = pct(v); });
    document.querySelectorAll('[data-edc-periode]').forEach(function (el) { el.textContent = periode(t); });
    document.querySelectorAll('[data-edc-trimestre]').forEach(function (el) { el.textContent = t.libelle; });
  }

  /* ---------- Bloc de vérification ---------- */
  function renderTool() {
    root.innerHTML =
      '<div class="edct-tool"><div class="edct-in">' +
      '<h2 class="edct-h">Vérifier un TAEG</h2>' +
      '<div class="edct-pills" role="group" aria-label="Type de prêt">' +
      ['dci:Prêt DCI', 'conso:Crédit à la consommation', 'pro:Professionnels et sociétés'].map(function (x) {
        var p = x.split(':'); return '<button type="button" class="edct-pill" data-type="' + p[0] + '" aria-pressed="' + (st.type === p[0]) + '">' + p[1] + '</button>';
      }).join('') + '</div>' +
      '<div class="edct-grid2" data-k="champs"></div>' +
      '<details data-k="est"><summary>+ Vous n\'avez pas le TAEG ? Estimez-le à partir de l\'offre</summary><div class="edct-est">' +
      '<div class="edct-grid3">' +
      '<label class="edct-f">Capital emprunté (€)<input inputmode="decimal" data-e="capital" value="250000"></label>' +
      '<label class="edct-f">Durée (années)<input inputmode="decimal" data-e="duree" value="25"></label>' +
      '<label class="edct-f">Taux nominal (%)<input inputmode="decimal" data-e="taux" value="3,60"></label>' +
      '<label class="edct-f">Assurance (% par an)<input inputmode="decimal" data-e="ass" value="0,30"></label>' +
      '<label class="edct-f">Frais à l\'octroi (€)<small>dossier, garantie, courtage</small><input inputmode="decimal" data-e="frais" value="3000"></label>' +
      '</div><div class="edct-muted" data-k="estout"></div></div></details>' +
      '</div><div class="edct-out" data-k="verdict" aria-live="polite"></div></div>';
    root.querySelectorAll('[data-type]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.type = b.getAttribute('data-type');
        root.querySelectorAll('[data-type]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); });
        renderChamps(); calc();
      });
    });
    root.querySelectorAll('[data-e]').forEach(function (i) { i.addEventListener('input', estimer); });
    renderChamps(); estimer(); calc();
  }

  function champDate() { return '<label class="edct-f">Date de l\'offre<input type="date" data-s="date" value="' + esc(st.date) + '"></label>'; }
  function champTaeg() { return '<label class="edct-f">TAEG de l\'offre (%)<input inputmode="decimal" data-s="taeg" placeholder="ex. 5,05" value="' + esc(st.taeg) + '"></label>'; }
  function renderChamps() {
    var h = '';
    if (st.type === 'dci') {
      h = '<label class="edct-f">Durée du prêt (années)<input inputmode="decimal" data-s="duree" value="' + esc(st.duree) + '"></label>' +
        '<div class="edct-f">Type de taux<div class="edct-seg" role="group" aria-label="Type de taux">' +
        ['fixe:Fixe', 'variable:Variable', 'relais:Prêt relais'].map(function (x) { var p = x.split(':'); return '<button type="button" data-taux="' + p[0] + '" aria-pressed="' + (st.taux === p[0]) + '">' + p[1] + '</button>'; }).join('') +
        '</div></div>' + champDate() + champTaeg();
    } else if (st.type === 'conso') {
      h = '<label class="edct-f">Montant emprunté (€)<input inputmode="decimal" data-s="montant" value="' + esc(st.montant) + '"></label>' +
        '<label class="edct-check" style="align-self:end;min-height:48px;align-items:center"><input type="checkbox" data-s="loa"' + (st.loa ? ' checked' : '') + '>Location avec option d\'achat</label>' +
        champDate() + champTaeg();
    } else {
      var opts = U.categories.filter(function (c) { return c.groupe === 'pm' || c.groupe === 'pro'; }).map(function (c) {
        return '<option value="' + c.id + '"' + (st.cat === c.id ? ' selected' : '') + '>' + (c.groupe === 'pro' ? 'Professionnels : ' : 'Personnes morales : ') + esc(c.libelle.toLowerCase()) + '</option>';
      }).join('');
      h = '<label class="edct-f" style="grid-column:1/-1">Catégorie de prêt<select data-s="cat">' + opts + '</select></label>' + champDate() + champTaeg();
    }
    var box = root.querySelector('[data-k=champs]');
    box.innerHTML = h;
    box.querySelectorAll('[data-s]').forEach(function (i) {
      i.addEventListener(i.type === 'checkbox' || i.tagName === 'SELECT' ? 'change' : 'input', function () {
        st[i.getAttribute('data-s')] = i.type === 'checkbox' ? i.checked : i.value; calc();
      });
    });
    box.querySelectorAll('[data-taux]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.taux = b.getAttribute('data-taux');
        box.querySelectorAll('[data-taux]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); calc();
      });
    });
  }

  function estimer() {
    var g = function (k) { return num(root.querySelector('[data-e=' + k + ']').value); };
    var cap = g('capital'), n = Math.round(g('duree') * 12), out = root.querySelector('[data-k=estout]');
    if (!(cap > 0) || !(n > 0) || isNaN(g('taux'))) { out.textContent = 'Renseignez le capital, la durée et le taux.'; return; }
    var e = F.echeancier({ capital: cap, taux: g('taux'), assurance: g('ass') || 0, dureeMois: n });
    var t = F.taeg(cap - (g('frais') || 0), e.flux);
    out.innerHTML = 'TAEG estimé : <strong>' + pct(t) + '</strong> · mensualité ' + eur(e.mensualiteTotale) + ', assurance comprise. <button type="button" class="edct-more" style="margin:0 0 0 6px" data-k="use">Utiliser ce TAEG</button>';
    out.querySelector('[data-k=use]').addEventListener('click', function () {
      st.taeg = t.toFixed(2).replace('.', ',');
      if (st.type === 'dci') st.duree = String(g('duree'));
      renderChamps(); calc();
      var i = root.querySelector('[data-s=taeg]'); if (i) i.focus();
    });
  }

  /* Seuil applicable selon le type de prêt, la catégorie et la date de l'offre. */
  function seuilApplicable() {
    var d = st.date || today(), tri = F.trimestrePourDate(U.trimestres, d), entree = F.entreeDatagouv(DGE, d), cat, v = null, src = 'bdf';
    if (st.type === 'dci') {
      cat = st.taux === 'relais' ? 'dci_relais' : F.categoriePretParticulier(Math.round(num(st.duree) * 12), st.taux);
      if (!(num(st.duree) > 0) && st.taux !== 'relais') return { erreur: 'Indiquez la durée du prêt.' };
    } else if (st.type === 'conso') {
      var m = num(st.montant);
      if (!(m > 0)) return { erreur: 'Indiquez le montant emprunté.' };
      if (st.loa) cat = 'conso_loa';
      else {
        var plafond = F.plafondConso(d);
        if (m > plafond) return { erreur: 'Au-delà de ' + eur(plafond) + ', un prêt pour travaux suit les seuils des prêts DCI : choisissez « Prêt DCI ».' };
        cat = F.categorieConso(m);
        var tr = F.seuilConsoDatagouv(entree, m, plafond);
        /* data.gouv.fr peut être mis à jour après le changement de trimestre : ne pas garder un ancien seuil. */
        if (tr && (!tri || entree.date >= tri.debut)) { v = tr.taux; src = 'datagouv'; }
      }
    } else cat = st.cat;
    if (v == null) {
      if (!tri) return { erreur: 'Pour cette catégorie, l\'outil couvre les offres émises du ' + dateLong(U.trimestres[U.trimestres.length - 1].debut) + ' au ' + dateLong(U.trimestres[0].fin) + '.', cat: cat };
      v = F.seuil(tri, cat, d);
      if (v == null) return { erreur: 'Aucun seuil publié pour cette catégorie à cette date.', cat: cat };
    }
    return { cat: cat, seuil: v, tri: tri, src: src, lienJo: F.lienJo(tri, entree), date: d, entree: entree };
  }

  function lienResultat() {
    var p = new URLSearchParams({ type: st.type, date: st.date });
    if (st.type === 'dci') { p.set('duree', st.duree); p.set('taux', st.taux); }
    if (st.type === 'conso') { p.set('montant', st.montant); if (st.loa) p.set('loa', '1'); }
    if (st.type === 'pro') p.set('cat', st.cat);
    if (st.taeg) p.set('taeg', String(num(st.taeg)));
    return location.origin + location.pathname + '?' + p.toString();
  }

  function calc() {
    var out = root.querySelector('[data-k=verdict]'), s = seuilApplicable();
    if (s.erreur) { out.innerHTML = '<div class="edct-v warn"><div class="edct-vt">Vérification impossible</div><div class="edct-muted">' + esc(s.erreur) + '</div></div>'; return; }
    var libCat = esc((cats[s.cat] ? cats[s.cat].libelle : '').toLowerCase());
    var groupe = { dci: 'prêt DCI', conso: 'crédit à la consommation', pm: 'personnes morales', pro: 'professionnels' }[(cats[s.cat] || {}).groupe] || '';
    var periodeTxt = s.src === 'datagouv' ? 'seuil en vigueur depuis le ' + dateLong(s.entree.date) : 'seuil du ' + s.tri.libelle;
    var t = num(st.taeg), links = '<div class="edct-links">' +
      (s.lienJo ? '<a href="' + esc(s.lienJo) + '" target="_blank" rel="noopener">Avis au Journal officiel</a>' : '') +
      '<button type="button" data-k="copy">Copier le lien du résultat</button><button type="button" data-k="print">Imprimer</button></div>';
    var cible = '<div class="edct-muted">Catégorie retenue : ' + groupe + ', ' + libCat + ' (' + periodeTxt + ').</div>';
    if (isNaN(t)) {
      out.innerHTML = '<div class="edct-v"><div class="edct-vt">Seuil applicable</div><div class="edct-big">' + pct(s.seuil) + '</div>' + cible +
        '<div class="edct-muted">Saisissez le TAEG de l\'offre pour savoir s\'il respecte ce seuil.</div>' + links + '</div>';
    } else {
      var v = F.verdictUsure(t, s.seuil), max = s.seuil * 1.3;
      out.innerHTML = '<div class="edct-v ' + (v.conforme ? 'ok' : 'ko') + '">' +
        '<div class="edct-vt">' + (v.conforme ? okIcon() + 'Sous le seuil de l\'usure' : koIcon() + 'Au-dessus du seuil de l\'usure') + '</div>' +
        '<div class="edct-big">' + pct(t) + ' <small>pour un seuil de <strong>' + pct(s.seuil) + '</strong></small></div>' +
        '<div class="edct-bar" aria-hidden="true"><i style="width:' + Math.min(100, t / max * 100).toFixed(1) + '%"></i><b style="left:' + (s.seuil / max * 100).toFixed(1) + '%"></b></div>' +
        '<div>' + (v.conforme ? 'Marge : <strong>' + pts(v.ecart) + '</strong>' : 'Dépassement : <strong>' + pts(v.ecart) + '</strong>. À ce TAEG, le prêt serait usuraire s\'il était consenti à cette date (article L. 314-6 du Code de la consommation).') + '</div>' +
        cible + links + '</div>';
      clearTimeout(trackT);
      trackT = setTimeout(function () { track('outil_utilise', { outil: 'taux_usure', categorie: s.cat, resultat: v.conforme ? 'conforme' : 'usuraire' }); }, 1200);
    }
    out.querySelector('[data-k=copy]').addEventListener('click', function (ev) {
      var u = lienResultat(), b = ev.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Lien copié'; }, function () { window.prompt('Lien du résultat :', u); });
      track('outil_export', { outil: 'taux_usure', format: 'lien' });
    });
    out.querySelector('[data-k=print]').addEventListener('click', function () { track('outil_export', { outil: 'taux_usure', format: 'impression' }); window.print(); });
  }

  /* ---------- Tableau des seuils du trimestre ---------- */
  function renderSeuils() {
    var t = courant(), i = U.trimestres.indexOf(t), prev = U.trimestres[i + 1], g = 'dci';
    mSeuils.classList.add('edct');
    function draw() {
      var grp = U.groupes.filter(function (x) { return x.id === g; })[0];
      var rows = U.categories.filter(function (c) { return c.groupe === g; }).map(function (c) {
        var v = F.seuil(t, c.id), a = prev ? prev.seuils[c.id] : null, d = v != null && a != null ? Math.round((v - a) * 100) / 100 : null;
        var varTxt = d == null ? 'nouvelle catégorie' : d === 0 ? 'stable' : (d > 0 ? '+' : '−') + pts(d);
        return '<tr' + (c.id === 'dci_fixe_20plus' ? ' class="hi"' : '') + '><th scope="row" style="font-weight:500">' + esc(c.libelle) + '</th>' +
          '<td class="num" data-l="Seuil" style="font-weight:700">' + pct(t.seuils[c.id]) + '</td>' +
          '<td class="num" data-l="Taux effectif moyen">' + pct(t.tem ? t.tem[c.id] : null) + '</td>' +
          '<td class="num ' + (d > 0 ? 'edct-up' : d < 0 ? 'edct-down' : '') + '" data-l="Sur un trimestre">' + varTxt + '</td></tr>';
      }).join('');
      var jo = F.lienJo(t, F.entreeDatagouv(DGE, t.debut));
      mSeuils.innerHTML = '<div class="edct-tabs" role="group" aria-label="Type de prêt">' + U.groupes.map(function (x) {
        return '<button type="button" class="edct-pill dark" data-g="' + x.id + '" aria-pressed="' + (x.id === g) + '">' + esc({ dci: 'Prêts DCI aux particuliers', conso: 'Crédit à la consommation', pm: 'Personnes morales', pro: 'Professionnels' }[x.id] || x.libelle) + '</button>';
      }).join('') + '</div><div class="edct-scroll"><table class="edct-t stack"><caption style="text-align:left;font-weight:700;color:#111E35;padding:0 0 10px">' + esc(grp.libelle) + ' : ' + esc(t.libelle) + '</caption>' +
        '<thead><tr><th scope="col" style="width:46%">Catégorie</th><th scope="col" class="num" style="width:18%">Seuil de l\'usure</th><th scope="col" class="num" style="width:18%">Taux effectif moyen</th><th scope="col" class="num" style="width:18%">Sur un trimestre</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
        '<p class="edct-note">' + esc(grp.note || '') + ' ' + (t.note ? esc(t.note) + ' ' : '') + 'Sources : ' +
        (jo ? '<a href="' + esc(jo) + '" target="_blank" rel="noopener">avis au Journal officiel</a>, ' : 'avis au Journal officiel, ') +
        '<a href="' + esc(t.source) + '" target="_blank" rel="noopener">Banque de France</a> et <a href="' + DG_PAGE + '" target="_blank" rel="noopener">data.gouv.fr</a>.</p>';
      mSeuils.querySelectorAll('[data-g]').forEach(function (b) { b.addEventListener('click', function () { g = b.getAttribute('data-g'); draw(); }); });
    }
    draw();
  }

  /* ---------- Évolution et historique (data.gouv.fr) ---------- */
  function libTranche(s, all) {
    var last = s.max >= 75000, lib = s.min === 0 ? 'Jusqu\'à ' + s.max.toLocaleString('fr-FR') + ' €' : last ? 'Plus de ' + s.min.toLocaleString('fr-FR') + ' €' : 'De ' + s.min.toLocaleString('fr-FR') + ' à ' + s.max.toLocaleString('fr-FR') + ' €';
    var dup = all.filter(function (x) { return x.min === s.min; });
    if (s.categorie && !(dup.length === 2 && dup[0].taux === dup[1].taux)) lib += ' (' + s.categorie + ')';
    return lib;
  }
  function renderHisto() {
    mHisto.classList.add('edct');
    if (!DGE.length) { mHisto.innerHTML = '<div class="edct-msg">L\'historique est momentanément indisponible. Il est publié sur <a href="' + DG_PAGE + '" target="_blank" rel="noopener">data.gouv.fr</a>.</div>'; return; }
    var serie = DGE.filter(function (e) { return e.date >= '2013-04-01' && /-(01|04|07|10)-01$/.test(e.date) && e.seuils.length === 3; });
    var W = 760, H = 240, X0 = 44, Y0 = 20, n = serie.length, ymax = 25;
    var x = function (i) { return X0 + i * W / (n - 1); }, y = function (v) { return Y0 + H - v / ymax * H; };
    var cols = ['#C2502F', '#5FA3AC', '#0E4B5A'], noms = ['3 000 € au plus', 'De 3 000 à 6 000 €', 'Plus de 6 000 €'], lab = ['#A3361F', '#2F6F78', '#0E4B5A'];
    var grid = '', lines = '', ticks = '', ends = '';
    for (var g = 0; g <= ymax; g += 5) grid += '<line x1="' + X0 + '" y1="' + y(g) + '" x2="' + (X0 + W) + '" y2="' + y(g) + '" stroke="#EFE8DC"/><text x="0" y="' + (y(g) + 4) + '" font-size="12" fill="#55606B">' + g + ' %</text>';
    serie.forEach(function (e, i) { if (/-01-01$/.test(e.date) && +e.date.slice(0, 4) % 2 === 0) ticks += '<text x="' + (x(i) - 14) + '" y="' + (Y0 + H + 22) + '" font-size="12" fill="#55606B">' + e.date.slice(0, 4) + '</text>'; });
    [0, 1, 2].forEach(function (k) {
      lines += '<polyline fill="none" stroke="' + cols[k] + '" stroke-width="' + (k === 2 ? 3 : 2.5) + '" points="' + serie.map(function (e, i) { return x(i).toFixed(1) + ',' + y(e.seuils[k].taux).toFixed(1); }).join(' ') + '"/>';
      var last = serie[n - 1].seuils[k].taux;
      ends += '<text x="' + (X0 + W + 4) + '" y="' + (y(last) + 4) + '" font-size="12" font-weight="700" fill="' + lab[k] + '">' + last.toFixed(2).replace('.', ',') + '</text>';
    });
    var rows = DGE.slice().reverse().map(function (e) {
      return '<tr><td data-l="En vigueur le" style="white-space:nowrap">' + dateLong(e.date) + '</td><td data-l="Seuils">' + e.seuils.filter(function (s, i, a) {
        return !(s.categorie === 'autres' && a.some(function (o) { return o.min === s.min && o.categorie === 'classique' && o.taux === s.taux; }));
      }).map(function (s) { return libTranche(s, e.seuils) + ' : <strong>' + pct(s.taux) + '</strong>'; }).join(' · ') + '</td><td data-l="Avis">' + (e.lienJo ? '<a href="' + esc(e.lienJo) + '" target="_blank" rel="noopener">Journal officiel</a>' : '—') + '</td></tr>';
    }).join('');
    mHisto.innerHTML = '<div class="edct-card"><div class="edct-head" style="align-items:flex-end;margin-bottom:14px"><div><h3 style="font-size:22px;font-weight:600;margin:0 0 6px">Évolution des seuils par tranche de montant</h3><p class="edct-muted" style="margin:0">Crédit à la consommation, seuils trimestriels d\'avril 2013 à ' + dateLong(serie[n - 1].date).replace(/^1er /, '') + '</p></div>' +
      '<div class="edct-legend">' + noms.map(function (nm, k) { return '<span><i style="background:' + cols[k] + '"></i>' + nm + '</span>'; }).join('') + '</div></div>' +
      '<svg class="edct-chart" viewBox="0 0 852 290" role="img" aria-label="Évolution des seuils de l\'usure du crédit à la consommation depuis avril 2013">' + grid + ticks + lines + ends + '</svg>' +
      '<p class="edct-note">Source : <a href="' + DG_PAGE + '" target="_blank" rel="noopener">data.gouv.fr, jeu « Seuils de l\'usure »</a>, ' + DGE.length + ' dates depuis le ' + dateLong(DGE[0].date) + ', chacune reliée à son avis au Journal officiel. De février à décembre 2023, les seuils étaient révisés chaque mois.</p>' +
      '<details style="margin-top:16px"><summary>Voir l\'historique complet depuis 2005 (' + DGE.length + ' dates)</summary><div class="edct-scroll" style="margin-top:14px"><table class="edct-t stack"><thead><tr><th scope="col" style="width:20%">En vigueur le</th><th scope="col" style="width:62%">Seuils du crédit à la consommation</th><th scope="col" style="width:18%">Avis</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="edct-note">Avant avril 2013, les seuils dépendaient du montant et de la nature du crédit (catégories « classique » et « autres » du jeu de données).</p></details></div>';
  }
})();
