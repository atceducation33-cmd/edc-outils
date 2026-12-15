/* Traitements purs de l'outil « Arrêtés de catastrophe naturelle par commune » — L'École des courtiers.
 * Données : base GASPAR, API Géorisques (champ data de /api/v1/gaspar/catnat). Navigateur (window.EdcCatnatCore) et Node.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EdcCatnatCore = factory();
})(this, function () {
  'use strict';

  /* « 18/03/1988 » -> « 1988-03-18 » ; renvoie '' si la date est absente ou mal formée. */
  function isoDepuisFr(s) {
    var m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(String(s || '').trim());
    return m ? m[3] + '-' + m[2] + '-' + m[1] : '';
  }

  /* Normalise les lignes de l'API, supprime les doublons exacts, trie de l'événement le plus récent au plus ancien. */
  function normaliser(lignes) {
    var vus = {}, out = [];
    (lignes || []).forEach(function (d) {
      var a = {
        ref: d.code_national_catnat || '',
        debut: isoDepuisFr(d.date_debut_evt), fin: isoDepuisFr(d.date_fin_evt),
        arrete: isoDepuisFr(d.date_publication_arrete), jo: isoDepuisFr(d.date_publication_jo),
        nature: (d.libelle_risque_jo || 'Non précisé').trim()
      };
      var k = [a.ref, a.debut, a.fin, a.nature].join('|');
      if (vus[k]) return;
      vus[k] = 1; out.push(a);
    });
    return out.sort(function (x, y) { return (y.debut || y.jo).localeCompare(x.debut || x.jo); });
  }

  /* Synthèse : total, arrêtés publiés sur les 10 dernières années, dernier arrêté publié, répartition par nature et par année d'événement. */
  function synthese(arretes, aujourdHuiIso) {
    var limite = String(+aujourdHuiIso.slice(0, 4) - 10) + aujourdHuiIso.slice(4);
    var parNature = {}, parAnnee = {}, dernier = null, dixAns = 0;
    arretes.forEach(function (a) {
      parNature[a.nature] = (parNature[a.nature] || 0) + 1;
      var an = +(a.debut || a.jo).slice(0, 4);
      if (an) parAnnee[an] = (parAnnee[an] || 0) + 1;
      if (a.jo && a.jo >= limite) dixAns++;
      if (a.jo && (!dernier || a.jo > dernier.jo)) dernier = a;
    });
    var natures = Object.keys(parNature).map(function (k) { return { nature: k, n: parNature[k] }; })
      .sort(function (x, y) { return y.n - x.n || x.nature.localeCompare(y.nature); });
    var annees = Object.keys(parAnnee).map(Number).sort(function (a, b) { return a - b; });
    return {
      total: arretes.length, dixAns: dixAns, dernier: dernier, natures: natures, parAnnee: parAnnee,
      premiereAnnee: annees.length ? annees[0] : null, derniereAnnee: annees.length ? annees[annees.length - 1] : null
    };
  }

  /* Export CSV (séparateur ; et BOM pour Excel). */
  function versCsv(arretes, commune) {
    var q = function (v) { v = String(v == null ? '' : v); return /[;"\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var fr = function (iso) { return iso ? iso.slice(8, 10) + '/' + iso.slice(5, 7) + '/' + iso.slice(0, 4) : ''; };
    var lignes = ['Commune;Code INSEE;Début de l\'événement;Fin de l\'événement;Nature;Date de l\'arrêté;Publication au JO;Référence'];
    arretes.forEach(function (a) {
      lignes.push([commune.nom, commune.code, fr(a.debut), fr(a.fin), a.nature, fr(a.arrete), fr(a.jo), a.ref].map(q).join(';'));
    });
    return '﻿' + lignes.join('\n') + '\n';
  }


  /* Date ISO décalée de n jours. */
  function ajouterJours(iso, n) {
    var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10);
  }

  /* Délai de déclaration du sinistre : au plus tard 30 jours après la publication de l'arrêté (art. L. 125-2). */
  function delaiDeclaration(joIso, todayIso) {
    if (!joIso) return null;
    var fin = ajouterJours(joIso, 30);
    return { fin: fin, ouvert: todayIso <= fin };
  }

  /* Libellé lisible d'une nature GASPAR (« Inondations et/ou Coulées de Boue » -> « Inondations et coulées de boue »). */
  function libelleNature(n) {
    var s = String(n || '').replace(/ et\/ou /g, ' et ').toLowerCase();
    var map = { 'mouvement de terrain': 'Mouvements de terrain', "chocs mécaniques liés à l'action des vagues": 'Chocs mécaniques des vagues' };
    if (map[s]) return map[s];
    return s.charAt(0).toUpperCase() + s.slice(1);
  }

  return { isoDepuisFr: isoDepuisFr, normaliser: normaliser, synthese: synthese, versCsv: versCsv, ajouterJours: ajouterJours, delaiDeclaration: delaiDeclaration, libelleNature: libelleNature };
});
