/* Widget « Contrôle gel des avoirs » — L'École des courtiers.
 * Montage : <div id="edc-gel" data-src="URL du JSON allégé"></div> puis ce script et matcher.js.
 * Tout se passe dans le navigateur : aucune saisie ni fichier client n'est envoyé.
 */
(function () {
  'use strict';
  var M = window.EdcGelMatcher;
  var root = document.getElementById('edc-gel');
  if (!root || !M) return;
  var SRC = root.getAttribute('data-src');
  var REGIMES = { UE: 'Union européenne', ONU: 'Nations unies', FR: 'Dispositif national' };
  var TYPES = { P: 'Personne physique', M: 'Personne morale', N: 'Navire' };
  var index = null, lastRun = null;

  function el(tag, attrs, html) {
    var e = document.createElement(tag);
    for (var k in (attrs || {})) e.setAttribute(k, attrs[k]);
    if (html != null) e.innerHTML = html;
    return e;
  }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  var NB = '\u00a0';
  function dateLongue(iso) { var d = new Date(iso); return isNaN(d) ? iso : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }); }
  function heure(iso) {
    var d = new Date(iso); if (isNaN(d)) return '';
    var p = {}; new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Paris' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return String(+p.hour) + NB + 'h' + NB + p.minute;
  }
  function fmtDate(iso) { var d = new Date(iso); return isNaN(d) ? iso : dateLongue(iso) + ' à ' + heure(iso); }
  function track(name, params) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params || {})); } catch (e) {} }

  root.classList.add('edcg');
  root.innerHTML =
    '<div class="edcg-status" aria-live="polite">Chargement du registre…</div>' +
    '<div class="edcg-tabs" role="tablist">' +
    '<button role="tab" aria-selected="true" data-tab="one">Un client</button>' +
    '<button role="tab" aria-selected="false" data-tab="many">Une liste de clients (CSV)</button></div>' +
    '<form class="edcg-panel" data-panel="one" autocomplete="off">' +
    '<label>Nom ou dénomination<input name="nom" required></label>' +
    '<label>Prénom(s)<input name="prenom"></label>' +
    '<label>Date de naissance<input name="naissance" placeholder="JJ/MM/AAAA"></label>' +
    '<button type="submit" class="edcg-btn" disabled>Vérifier</button></form>' +
    '<div class="edcg-panel" data-panel="many" hidden>' +
    '<p>Colonnes reconnues : <code>nom</code>, <code>prenom</code>, <code>date de naissance</code> (séparateur ; ou ,). ' +
    'Le fichier est lu sur votre ordinateur et n\'est jamais envoyé.</p>' +
    '<input type="file" accept=".csv,text/csv" class="edcg-file" disabled>' +
    '<a href="#" class="edcg-model">Télécharger un modèle de fichier</a></div>' +
    '<div class="edcg-results" aria-live="polite"></div>';

  var status = root.querySelector('.edcg-status');
  var results = root.querySelector('.edcg-results');
  var form = root.querySelector('form');
  var file = root.querySelector('.edcg-file');

  root.querySelectorAll('[role=tab]').forEach(function (b) {
    b.addEventListener('click', function () {
      root.querySelectorAll('[role=tab]').forEach(function (x) { x.setAttribute('aria-selected', x === b); });
      root.querySelectorAll('.edcg-panel').forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== b.getAttribute('data-tab'); });
      results.innerHTML = '';
    });
  });

  root.querySelector('.edcg-model').addEventListener('click', function (ev) {
    ev.preventDefault();
    var blob = new Blob(['﻿nom;prenom;date de naissance\nDUPONT;Marie;14/03/1985\nSARL EXEMPLE;;\n'], { type: 'text/csv;charset=utf-8' });
    var a = el('a', { href: URL.createObjectURL(blob), download: 'modele-controle-gel-des-avoirs.csv' });
    document.body.appendChild(a); a.click(); a.remove();
  });

  var STATUT = root.getAttribute('data-statut') || SRC.replace(/[^\/]*$/, 'gels-statut.json');
  var panne = null;
  Promise.all([
    fetch(SRC, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch(STATUT, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ])
    .then(function (res) {
      var data = res[0], etat = res[1];
      index = M.buildIndex(data);
      var nb = data.e.length.toLocaleString('fr-FR');
      if (etat && etat.echec_depuis) {
        panne = etat.echec_depuis;
        status.classList.add('edcg-alerte');
        status.innerHTML = '<strong>Le registre de la DG Trésor ne répond plus depuis le ' + esc(dateLongue(panne)) + '.</strong> ' +
          'Les contrôles portent sur sa dernière version, publiée le ' + esc(fmtDate(data.v)) + ' (' + nb + ' personnes, entités et navires)' + NB +
          ': les mesures adoptées depuis n\'y figurent pas. Vérifiez aussi la ' +
          '<a href="https://www.sanctionsmap.eu/" target="_blank" rel="noopener">liste de l\'Union européenne</a> et la ' +
          '<a href="https://scsanctions.un.org/search" target="_blank" rel="noopener">liste du Conseil de sécurité de l\'ONU</a>.';
      } else {
        status.innerHTML = 'Registre national des gels chargé' + NB + ': <strong>' + nb +
          '</strong> personnes, entités et navires. Version publiée par la DG Trésor le <strong>' + esc(fmtDate(data.v)) + '</strong>.';
      }
      form.querySelector('button').disabled = false; file.disabled = false;
    })
    .catch(function () {
      status.innerHTML = 'Le registre n\'a pas pu être chargé. Consultez directement le ' +
        '<a href="https://gels-avoirs.dgtresor.gouv.fr/List" target="_blank" rel="noopener">registre de la DG Trésor</a>.';
    });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var q = { nom: form.nom.value, prenom: form.prenom.value, naissance: form.naissance.value };
    var r = M.search(index, q);
    lastRun = { at: new Date(), rows: [{ q: q, r: r }] };
    render();
    track('outil_utilise', { outil: 'gel_des_avoirs', mode: 'unitaire', alertes: r.length });
  });

  file.addEventListener('change', function () {
    var f = file.files[0]; if (!f) return;
    var reader = new FileReader();
    reader.onload = function () {
      var rows = M.parseCSV(String(reader.result));
      if (!rows.length) { results.innerHTML = '<p class="edcg-warn">Aucune ligne lisible. Vérifiez la colonne « nom ».</p>'; return; }
      var out = [], i = 0;
      (function step() {
        var end = Math.min(i + 25, rows.length);
        for (; i < end; i++) out.push({ q: rows[i], r: M.search(index, rows[i], { max: 5 }) });
        results.innerHTML = '<p>Contrôle en cours : ' + i + ' / ' + rows.length + '</p>';
        if (i < rows.length) setTimeout(step, 0);
        else {
          lastRun = { at: new Date(), rows: out, fichier: f.name }; render();
          track('outil_utilise', { outil: 'gel_des_avoirs', mode: 'liste', lignes: rows.length, alertes: out.filter(function (x) { return x.r.length; }).length });
        }
      })();
    };
    reader.readAsText(f, 'utf-8');
  });

  function verdict(r) {
    if (!r.length) return '<span class="edcg-ok">Aucune correspondance</span>';
    return r[0].niveau === 'forte' ? '<span class="edcg-alert">Correspondance forte</span>' : '<span class="edcg-check">À vérifier</span>';
  }

  function hitList(r) {
    return '<ul class="edcg-hits">' + r.map(function (h) {
      return '<li><a href="' + h.lien + '" target="_blank" rel="noopener">' + esc(h.nom) + '</a> · ' + TYPES[h.type] +
        ' · ' + h.regimes.map(function (x) { return REGIMES[x] || x; }).join(', ') +
        (h.naissance.length ? ' · né(e) : ' + esc(h.naissance.join(', ')) : '') +
        ' · concordance ' + Math.round(h.score * 100) + ' %' +
        (h.dateNaissance === 'differente' ? ' · <em>date de naissance différente</em>' : '') +
        (h.dateNaissance === 'concordante' ? ' · <strong>date de naissance concordante</strong>' : '') + '</li>';
    }).join('') + '</ul>';
  }

  function render() {
    var rows = lastRun.rows;
    var alerts = rows.filter(function (x) { return x.r.length; }).length;
    var html = '<div class="edcg-summary">' + rows.length + ' contrôle(s) le ' + esc(lastRun.at.toLocaleString('fr-FR')) +
      ' · <strong>' + alerts + '</strong> à examiner</div><table class="edcg-table"><thead><tr><th>Client</th><th>Résultat</th><th>Correspondances possibles</th></tr></thead><tbody>';
    rows.forEach(function (x) {
      html += '<tr><td>' + esc([x.q.nom, x.q.prenom].filter(Boolean).join(' ')) + (x.q.naissance ? '<br><small>' + esc(x.q.naissance) + '</small>' : '') +
        '</td><td>' + verdict(x.r) + '</td><td>' + (x.r.length ? hitList(x.r) : '—') + '</td></tr>';
    });
    html += '</tbody></table><button class="edcg-btn edcg-print" type="button">Exporter le rapport (PDF)</button>' +
      '<p class="edcg-note">Une correspondance n\'est pas une preuve : comparez la fiche officielle (date et lieu de naissance, nationalité). ' +
      'Si le doute persiste, ne réalisez pas l\'opération et contactez la DG Trésor. Cet outil d\'aide ne remplace pas votre dispositif de contrôle interne.</p>';
    results.innerHTML = html;
    results.querySelector('.edcg-print').addEventListener('click', printReport);
  }

  function printReport() {
    track('outil_export', { outil: 'gel_des_avoirs' });
    var rows = lastRun.rows;
    var body = '<h1>Rapport de contrôle : registre national des gels</h1>' +
      '<p>Date du contrôle : ' + esc(lastRun.at.toLocaleString('fr-FR')) + '<br>Version du registre (DG Trésor) : ' + esc(fmtDate(index.version)) +
      (panne ? '<br><strong>Registre de la DG Trésor injoignable depuis le ' + esc(dateLongue(panne)) + ' : les mesures adoptées depuis ne sont pas couvertes par ce contrôle.</strong>' : '') +
      (lastRun.fichier ? '<br>Fichier contrôlé : ' + esc(lastRun.fichier) : '') +
      '<br>Méthode : rapprochement approché (sans accents, ordre des mots indifférent, alias et translittérations), seuil « à vérifier » 90 %, « forte » 93 %.</p>' +
      '<table><thead><tr><th>Client</th><th>Résultat</th><th>Correspondances</th></tr></thead><tbody>' +
      rows.map(function (x) {
        return '<tr><td>' + esc([x.q.nom, x.q.prenom].filter(Boolean).join(' ')) + (x.q.naissance ? ' (' + esc(x.q.naissance) + ')' : '') + '</td><td>' +
          verdict(x.r).replace(/<[^>]+>/g, '') + '</td><td>' + (x.r.length ? x.r.map(function (h) { return esc(h.nom) + ' [' + h.id + '] ' + Math.round(h.score * 100) + ' %'; }).join('<br>') : '—') + '</td></tr>';
      }).join('') + '</tbody></table>' +
      '<p>Décision et commentaire du contrôleur : ______________________________________________</p>' +
      '<p><small>Outil gratuit de L\'École des courtiers (ecoledescourtiers.fr), données : registre national des gels, DG Trésor, Licence Ouverte 2.0. ' +
      'Aide au filtrage, ne remplace pas le dispositif de contrôle interne de l\'organisme.</small></p>';
    var w = window.open('', '_blank');
    if (!w) return;
    w.document.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Rapport gel des avoirs</title><style>' +
      'body{font:12px/1.45 system-ui,sans-serif;margin:24px;color:#111}h1{font-size:18px}table{border-collapse:collapse;width:100%}' +
      'th,td{border:1px solid #bbb;padding:6px;text-align:left;vertical-align:top}th{background:#eee}</style></head><body>' + body +
      '<script>window.onload=function(){window.print()}<\/script></body></html>');
    w.document.close();
  }
})();
