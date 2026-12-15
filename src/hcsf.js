/* Outil « Capacité d'emprunt selon les règles du HCSF » — L'École des courtiers.
 * Points de montage :
 *   <div id="edc-hcsf" data-src=".../usure.json"></div>   simulateur (deux modes : capacité maximale, vérification d'un dossier)
 *   <div id="edc-hcsf-calcul"></div>                     facultatif : détail du calcul, mis à jour en direct
 * Règles : décision D-HCSF-2021-7 modifiée (taux d'effort de 35 % au plus, assurance comprise ; 25 ans, 27 ans avec un différé
 * de 24 mois au plus en cas d'entrée en jouissance décalée). Le TAEG estimé est comparé au seuil de l'usure du trimestre.
 * Dépend de finance.js (window.EdcFinance).
 */
(function () {
  'use strict';
  var F = window.EdcFinance;
  var root = document.getElementById('edc-hcsf');
  if (!root || !F) return;
  var mCalc = document.getElementById('edc-hcsf-calcul');
  var SRC = root.getAttribute('data-src') || 'data/usure.json';
  var U = null, trackT;
  var q = new URLSearchParams(location.search);
  var st = {
    mode: q.get('mode') === 'verifier' ? 'verifier' : 'capacite',
    revenus: q.get('revenus') || '4500', charges: q.get('charges') || '0', capital: q.get('capital') || '250000',
    duree: ['15', '20', '25', '27'].indexOf(q.get('duree')) > -1 ? q.get('duree') : '25', decale: q.get('decale') === '1',
    taux: (q.get('taux') || '3.40').replace('.', ','), ass: (q.get('ass') || '0.30').replace('.', ','), frais: q.get('frais') || '3000'
  };
  if (st.duree === '27' && !st.decale) st.duree = '25';

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(String(v == null ? '' : v).replace(/\s/g, '').replace(',', '.')); return isNaN(n) ? NaN : n; }
  function eur(v) { return isNaN(v) ? '—' : Math.round(v).toLocaleString('fr-FR') + ' €'; }
  function pct(v, d) { return v == null || isNaN(v) ? '—' : v.toFixed(d == null ? 2 : d).replace('.', ',') + ' %'; }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function track(name, params) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params || {})); } catch (e) {} }
  function ic(ok) {
    return ok ? '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8.5" fill="#1D7A46"/><path d="M5 9.3 L7.8 12 L13 6.3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>'
      : '<svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><circle cx="9" cy="9" r="8.5" fill="#B42318"/><path d="M6 6 L12 12 M12 6 L6 12" stroke="#fff" stroke-width="2" stroke-linecap="round"/></svg>';
  }

  root.classList.add('edct');
  root.innerHTML = '<div class="edct-msg">Chargement…</div>';
  fetch(SRC).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) { U = d; render(); })
    .catch(function () { U = null; render(); });

  function render() {
    root.innerHTML = '<div class="edct-tool"><div class="edct-in">' +
      '<div class="edct-modes" role="tablist" aria-label="Mode">' +
      '<button type="button" role="tab" data-mode="capacite" aria-selected="' + (st.mode === 'capacite') + '">Combien emprunter ?</button>' +
      '<button type="button" role="tab" data-mode="verifier" aria-selected="' + (st.mode === 'verifier') + '">Vérifier un dossier</button></div>' +
      '<div class="edct-grid2">' +
      '<label class="edct-f">Revenus nets mensuels avant impôt (€)<input inputmode="decimal" data-s="revenus" value="' + esc(st.revenus) + '"><small>Emprunteur et co-emprunteurs</small></label>' +
      '<label class="edct-f">Mensualités des crédits en cours (€)<input inputmode="decimal" data-s="charges" value="' + esc(st.charges) + '"><small>Assurance comprise, 0 si aucun</small></label>' +
      '<label class="edct-f" data-only="verifier"' + (st.mode === 'verifier' ? '' : ' hidden') + '>Montant emprunté (€)<input inputmode="decimal" data-s="capital" value="' + esc(st.capital) + '"></label>' +
      '</div>' +
      '<div class="edct-f">Durée du prêt<div class="edct-pills" role="group" aria-label="Durée du prêt">' +
      ['15', '20', '25'].map(function (n) { return '<button type="button" class="edct-chip" data-duree="' + n + '" aria-pressed="' + (st.duree === n) + '">' + n + ' ans</button>'; }).join('') +
      '<button type="button" class="edct-chip" data-duree="27" aria-pressed="' + (st.duree === '27') + '"' + (st.decale ? '' : ' disabled') + '>27 ans avec différé</button></div></div>' +
      '<label class="edct-check"><input type="checkbox" data-s="decale"' + (st.decale ? ' checked' : '') + '>Entrée en jouissance décalée : vente en l\'état futur d\'achèvement, construction, contrat de promotion, ou ancien avec travaux d\'au moins 10 % du coût total</label>' +
      '<div class="edct-hyp"><div class="edct-grid3">' +
      '<label class="edct-f">Taux nominal (%)<input inputmode="decimal" data-s="taux" value="' + esc(st.taux) + '"></label>' +
      '<label class="edct-f">Assurance par an (%)<input inputmode="decimal" data-s="ass" value="' + esc(st.ass) + '"></label>' +
      '<label class="edct-f">Frais à l\'octroi (€)<input inputmode="decimal" data-s="frais" value="' + esc(st.frais) + '"></label>' +
      '</div></div></div><div class="edct-out" data-k="res" aria-live="polite"></div></div>' +
      '<p class="edct-note">Simulation indicative à taux fixe. Les établissements peuvent déroger à ces critères dans la limite de 20 % de leur production trimestrielle. Sont hors du champ de la norme : les crédits relais, les renégociations, les rachats de crédit externes et les regroupements de crédits.</p>';
    root.querySelectorAll('[data-mode]').forEach(function (b) {
      b.addEventListener('click', function () {
        st.mode = b.getAttribute('data-mode');
        root.querySelectorAll('[data-mode]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
        root.querySelector('[data-only=verifier]').hidden = st.mode !== 'verifier'; calc();
      });
    });
    root.querySelectorAll('[data-duree]').forEach(function (b) {
      b.addEventListener('click', function () { if (b.disabled) return; st.duree = b.getAttribute('data-duree'); syncDurees(); calc(); });
    });
    root.querySelectorAll('[data-s]').forEach(function (i) {
      i.addEventListener(i.type === 'checkbox' ? 'change' : 'input', function () {
        st[i.getAttribute('data-s')] = i.type === 'checkbox' ? i.checked : i.value;
        if (i.getAttribute('data-s') === 'decale') { if (!st.decale && st.duree === '27') st.duree = '25'; if (st.decale) st.duree = '27'; syncDurees(); }
        calc();
      });
    });
    calc();
  }

  function syncDurees() {
    root.querySelectorAll('[data-duree]').forEach(function (x) {
      x.setAttribute('aria-pressed', x.getAttribute('data-duree') === st.duree);
      if (x.getAttribute('data-duree') === '27') x.disabled = !st.decale;
    });
  }

  function params(dureeAns, capital) {
    var d27 = dureeAns === 27;
    return { revenus: num(st.revenus), charges: num(st.charges) || 0, taux: num(st.taux), assurance: num(st.ass) || 0, frais: num(st.frais) || 0,
      dureeMois: dureeAns * 12, differeMois: d27 ? 24 : 0, typeTaux: 'fixe', capital: capital };
  }
  function seuilPour(cat) {
    if (!U) return null;
    var t = F.trimestrePourDate(U.trimestres, today()) || U.trimestres[0];
    return { v: F.seuil(t, cat, today()), tri: t };
  }
  function lien() {
    var p = new URLSearchParams({ mode: st.mode, revenus: num(st.revenus), charges: num(st.charges) || 0, duree: st.duree, taux: num(st.taux), ass: num(st.ass) || 0, frais: num(st.frais) || 0 });
    if (st.mode === 'verifier') p.set('capital', num(st.capital));
    if (st.decale) p.set('decale', '1');
    return location.origin + location.pathname + '?' + p.toString();
  }

  function calc() {
    var out = root.querySelector('[data-k=res]'), ans = +st.duree, verif = st.mode === 'verifier';
    var o = params(ans, verif ? num(st.capital) : null);
    if (!(o.revenus > 0) || isNaN(o.taux) || (verif && !(o.capital > 0))) {
      out.innerHTML = '<div class="edct-res"><div class="edct-muted">Renseignez les revenus, le taux' + (verif ? ' et le montant emprunté' : '') + '.</div></div>'; calcul(null); return;
    }
    var r = F.simulerHcsf(o);
    if (r.erreurs.length) {
      out.innerHTML = '<div class="edct-res ko"><div class="edct-vt" style="color:#A3361F">' + ic(false) + 'Aucune capacité d\'emprunt</div><div class="edct-muted">Les crédits en cours dépassent déjà 35 % des revenus (' + eur(o.revenus * 0.35) + ' par mois).</div></div>'; calcul(null); return;
    }
    var s = seuilPour(r.categorie), sv = s && s.v, usureOk = sv != null ? r.taeg <= sv : null;
    var ok = r.tauxEffortConforme && r.dureeConforme && usureOk !== false;
    var tete = verif
      ? '<div class="edct-muted" style="font-size:15px">Taux d\'effort du dossier</div><div class="edct-cap"' + (r.tauxEffortConforme ? '' : ' style="color:#A3361F"') + '>' + pct(r.tauxEffort, 1) + '</div><div style="font-size:15px">Pour ' + eur(r.capital) + ' sur ' + ans + ' ans</div>'
      : '<div class="edct-muted" style="font-size:15px">Capacité d\'emprunt estimée</div><div class="edct-cap">' + eur(r.capital) + '</div>';
    var lignes = [15, 20, 25].map(function (n) {
      var x = F.simulerHcsf(params(n, verif ? o.capital : null));
      if (x.erreurs.length) return '';
      return '<tr><th scope="row" style="font-weight:' + (n === ans ? 700 : 500) + '">' + n + ' ans</th>' + (verif
        ? '<td class="num">' + eur(x.echeancier.mensualiteTotale) + '</td><td class="num"' + (x.tauxEffortConforme ? '' : ' style="color:#A3361F"') + '>' + pct(x.tauxEffort, 1) + '</td>'
        : '<td class="num">' + eur(x.capital) + '</td><td class="num">' + eur(x.coutTotal) + '</td>') + '</tr>';
    }).join('');
    out.innerHTML = '<div class="edct-res' + (ok ? '' : ' ko') + '">' + tete +
      '<div style="font-size:15px">Mensualité <strong>' + eur(r.echeancier.mensualiteTotale) + '</strong>, assurance comprise' + (o.differeMois ? ' (' + eur(r.echeancier.mensualiteDiffere) + ' pendant les 24 mois de différé)' : '') + '</div>' +
      '<div><div style="display:flex;justify-content:space-between;font-size:13px;color:#3D4752;margin-bottom:6px"><span>Taux d\'effort</span><span><strong style="color:#111E35">' + pct(r.tauxEffort, 1) + '</strong> sur 35 % autorisés</span></div>' +
      '<div class="edct-gauge" aria-hidden="true"><i style="width:' + Math.min(100, r.tauxEffort / 35 * 100).toFixed(1) + '%"></i></div></div>' +
      '<ul class="edct-checks">' +
      '<li>' + ic(r.tauxEffortConforme) + (r.tauxEffortConforme ? 'Taux d\'effort dans la limite de 35 %' : 'Taux d\'effort au-dessus de 35 % : le dossier relève de la marge de flexibilité de la banque') + '</li>' +
      '<li>' + ic(r.dureeConforme) + (r.dureeConforme ? 'Durée de ' + ans + ' ans conforme' + (o.differeMois ? ', dont 24 mois de différé' : '') : 'Durée au-delà de 25 ans sans différé admis') + '</li>' +
      (sv != null ? '<li>' + ic(usureOk) + 'TAEG de ' + pct(r.taeg) + (usureOk ? ' sous' : ' au-dessus du') + ' seuil de l\'usure de ' + pct(sv) + '</li>' : '') +
      '</ul>' +
      '<div style="border-top:1px solid #CFE0E3;padding-top:12px"><div style="font-size:13px;font-weight:700;color:#3D4752;margin-bottom:4px">Selon la durée, au même taux</div>' +
      '<table class="edct-mini"><thead><tr><th scope="col" style="width:34%">Durée</th>' + (verif ? '<th scope="col" class="num" style="width:33%">Mensualité</th><th scope="col" class="num" style="width:33%">Taux d\'effort</th>' : '<th scope="col" class="num" style="width:33%">Capacité</th><th scope="col" class="num" style="width:33%">Coût total</th>') + '</tr></thead><tbody>' + lignes + '</tbody></table></div>' +
      '<div class="edct-links"><button type="button" data-k="copy">Copier le lien de la simulation</button><button type="button" data-k="print">Imprimer</button></div></div>';
    out.querySelector('[data-k=copy]').addEventListener('click', function (ev) {
      var u = lien(), b = ev.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Lien copié'; }, function () { window.prompt('Lien de la simulation :', u); });
      track('outil_export', { outil: 'capacite_hcsf', format: 'lien' });
    });
    out.querySelector('[data-k=print]').addEventListener('click', function () { track('outil_export', { outil: 'capacite_hcsf', format: 'impression' }); window.print(); });
    calcul(o);
    clearTimeout(trackT);
    trackT = setTimeout(function () { track('outil_utilise', { outil: 'capacite_hcsf', mode: st.mode, conforme: ok }); }, 1200);
  }

  /* Détail du calcul (bloc facultatif) : revenus × 35 % − crédits en cours = mensualité maximale -> capital. */
  function calcul(o) {
    if (!mCalc) return;
    mCalc.classList.add('edct');
    if (!o) { mCalc.innerHTML = ''; return; }
    var max = o.revenus * 0.35, m = max - o.charges, cap = F.simulerHcsf(Object.assign({}, o, { capital: null }));
    mCalc.innerHTML = '<div class="edct-calc">' +
      '<div class="c"><div class="l">Revenus × 35 %</div><div class="v">' + eur(max) + '</div><div class="l">' + eur(o.revenus) + ' × 35 %</div></div><div class="op" aria-hidden="true">−</div>' +
      '<div class="c"><div class="l">Crédits en cours</div><div class="v">' + eur(o.charges) + '</div><div class="l">Assurance comprise</div></div><div class="op" aria-hidden="true">=</div>' +
      '<div class="c"><div class="l">Mensualité maximale</div><div class="v">' + eur(Math.max(0, m)) + '</div><div class="l">Intérêts et assurance</div></div><div class="op" aria-hidden="true">→</div>' +
      '<div class="c end"><div class="l">Capital empruntable</div><div class="v">' + (cap.erreurs.length ? '0 €' : eur(cap.capital)) + '</div><div class="l">' + (o.dureeMois / 12) + ' ans à ' + pct(o.taux) + ', assurance ' + pct(o.assurance) + '</div></div></div>';
  }
})();
