/* Calculs partagés par les outils « Taux d'usure » et « Capacité d'emprunt HCSF » — L'École des courtiers.
 * Aucune dépendance. Utilisable dans le navigateur (window.EdcFinance) et dans Node (tests).
 * Taux saisis en % annuels. Durées en mois. Montants en euros.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.EdcFinance = factory();
})(this, function () {
  'use strict';

  /* Mensualité d'un prêt amortissable à échéances constantes (hors assurance). */
  function mensualite(capital, tauxAnnuel, nMois) {
    if (!(nMois > 0)) return NaN;
    var r = tauxAnnuel / 100 / 12;
    if (r === 0) return capital / nMois;
    return capital * r / (1 - Math.pow(1 + r, -nMois));
  }

  /* Capital remboursable avec une mensualité donnée (hors assurance). */
  function capitalPourMensualite(m, tauxAnnuel, nMois) {
    if (!(nMois > 0)) return NaN;
    var r = tauxAnnuel / 100 / 12;
    if (r === 0) return m * nMois;
    return m * (1 - Math.pow(1 + r, -nMois)) / r;
  }

  /* Échéancier mensuel : différé partiel (intérêts + assurance), puis amortissement à échéances constantes.
   * o = { capital, taux, assurance (% annuel du capital initial), dureeMois (durée totale), differeMois } */
  function echeancier(o) {
    var d = Math.max(0, Math.round(o.differeMois || 0));
    var na = Math.round(o.dureeMois) - d;
    var r = o.taux / 100 / 12;
    var ass = o.capital * (o.assurance || 0) / 100 / 12;
    var m = mensualite(o.capital, o.taux, na);
    var flux = [], i;
    for (i = 0; i < d; i++) flux.push(o.capital * r + ass);
    for (i = 0; i < na; i++) flux.push(m + ass);
    return {
      flux: flux,
      mensualiteCredit: m,
      mensualiteAssurance: ass,
      mensualiteTotale: m + ass,
      mensualiteDiffere: d ? o.capital * r + ass : 0,
      interets: m * na + o.capital * r * d - o.capital,
      assuranceTotale: ass * (d + na)
    };
  }

  /* TAEG actuariel (méthode de l'équivalence, mois standard = 1/12 d'année) :
   * on cherche le taux mensuel i tel que montantNet = somme des flux actualisés, puis TAEG = (1 + i)^12 - 1.
   * montantNet = capital versé - frais payés à l'octroi (dossier, garantie, courtage). Résultat en %. */
  function taeg(montantNet, flux) {
    if (!(montantNet > 0) || !flux.length) return NaN;
    function ecart(i) {
      var s = 0, v = 1;
      for (var k = 0; k < flux.length; k++) { v /= (1 + i); s += flux[k] * v; }
      return s - montantNet;
    }
    if (ecart(0) <= 0) return 0;
    var lo = 0, hi = 0.1;
    while (ecart(hi) > 0 && hi < 10) hi *= 2;
    for (var it = 0; it < 200; it++) {
      var mid = (lo + hi) / 2;
      if (ecart(mid) > 0) lo = mid; else hi = mid;
    }
    return (Math.pow(1 + (lo + hi) / 2, 12) - 1) * 100;
  }

  /* Catégorie d'usure d'un prêt aux particuliers relevant de l'article L. 313-1 du Code de la consommation. */
  function categoriePretParticulier(dureeMois, typeTaux) {
    if (typeTaux === 'variable') return 'dci_variable';
    if (dureeMois < 120) return 'dci_fixe_10';
    if (dureeMois < 240) return 'dci_fixe_20';
    return 'dci_fixe_20plus';
  }

  /* Catégorie d'usure d'un crédit à la consommation selon son montant. */
  function categorieConso(montant) {
    if (montant <= 3000) return 'conso_3000';
    if (montant <= 6000) return 'conso_6000';
    return 'conso_plus6000';
  }

  /* Compare un TAEG au seuil. Écart en points de pourcentage, arrondi au centième. */
  function verdictUsure(taegPct, seuilPct) {
    var ecart = Math.round((seuilPct - taegPct) * 100) / 100;
    return { conforme: taegPct <= seuilPct, ecart: ecart };
  }

  /* Trimestre en vigueur à une date (AAAA-MM-JJ) parmi ceux du fichier de seuils. */
  function trimestrePourDate(trimestres, dateIso) {
    for (var i = 0; i < trimestres.length; i++) {
      var t = trimestres[i];
      if (dateIso >= t.debut && dateIso <= t.fin) return t;
    }
    return null;
  }

  /* Seuil applicable à une catégorie pour un trimestre, en tenant compte d'une date d'effet propre (ex. LOA). */
  function seuil(trimestre, categorie, dateIso) {
    var v = trimestre.seuils[categorie];
    if (v == null) return null;
    var effet = trimestre.effet && trimestre.effet[categorie];
    if (effet && dateIso && dateIso < effet) return null;
    return v;
  }


  /* Jeu data.gouv.fr « Seuils de l'usure » (crédit à la consommation depuis 2005) :
   * { "AAAA-MM-JJ": { lien_jo, seuils: [{ min, max, taux, categorie? }] } } -> entrées triées par date d'effet. */
  function normaliserDatagouv(j) {
    return Object.keys(j || {}).sort().map(function (d) {
      var e = j[d] || {};
      return {
        date: d,
        lienJo: e.lien_jo || null,
        seuils: (e.seuils || []).map(function (s) {
          return { min: +s.min, max: +s.max, taux: +s.taux, categorie: s.categorie || null };
        }).sort(function (a, b) { return a.min - b.min || String(a.categorie).localeCompare(String(b.categorie)); })
      };
    });
  }

  /* Entrée en vigueur à une date : la dernière dont la date d'effet est antérieure ou égale. */
  function entreeDatagouv(entrees, dateIso) {
    var r = null;
    for (var i = 0; i < entrees.length; i++) { if (entrees[i].date <= dateIso) r = entrees[i]; else break; }
    return r;
  }

  /* Avis au Journal officiel : celui du trimestre, sinon celui de data.gouv.fr s'il n'est pas d'un trimestre antérieur. */
  function lienJo(trimestre, entree) {
    if (trimestre && trimestre.jo) return trimestre.jo;
    if (!entree || !entree.lienJo || (trimestre && entree.date < trimestre.debut)) return null;
    return entree.lienJo;
  }

  /* Plafond du crédit à la consommation pour l'usure : 75 000 €, puis 100 000 € à compter du 20 novembre 2026. */
  function plafondConso(dateIso) { return dateIso >= '2026-11-20' ? 100000 : 75000; }

  /* Seuil du barème par montant (en vigueur depuis le 1er avril 2013) pour un montant donné.
   * null avant avril 2013 (catégories « classique » et « autres ») ou au-delà du plafond. */
  function seuilConsoDatagouv(entree, montant, plafond) {
    if (!entree || !entree.seuils.length || entree.seuils.some(function (s) { return s.categorie; })) return null;
    if (!(montant > 0) || montant > (plafond || 75000)) return null;
    var t = entree.seuils;
    for (var i = 0; i < t.length; i++) if (montant <= t[i].max || i === t.length - 1) return t[i];
    return null;
  }

  /* Simulation HCSF.
   * o = { revenus (net mensuel avant impôt), charges (mensualités de crédits en cours, assurance comprise),
   *       taux, assurance, frais, dureeMois, differeMois, typeTaux, capital (facultatif : mode « vérifier ») }
   * Taux d'effort maximal 35 % ; durée maximale 25 ans, ou 27 ans avec un différé de 24 mois au plus. */
  var TAUX_EFFORT_MAX = 35;
  function simulerHcsf(o) {
    var dureeMois = Math.round(o.dureeMois), differe = Math.round(o.differeMois || 0);
    var amort = dureeMois - differe;
    var erreurs = [];
    if (!(o.revenus > 0)) erreurs.push('revenus');
    if (!(amort > 0)) erreurs.push('duree');
    if (erreurs.length) return { erreurs: erreurs };
    var mensualiteMax = o.revenus * TAUX_EFFORT_MAX / 100 - (o.charges || 0);
    var capital = o.capital;
    if (capital == null) {
      if (mensualiteMax <= 0) return { erreurs: ['charges'], mensualiteMax: mensualiteMax };
      var r = o.taux / 100 / 12;
      var facteur = (r === 0 ? 1 / amort : r / (1 - Math.pow(1 + r, -amort))) + (o.assurance || 0) / 100 / 12;
      capital = Math.floor(mensualiteMax / facteur / 100) * 100;
    }
    var e = echeancier({ capital: capital, taux: o.taux, assurance: o.assurance, dureeMois: dureeMois, differeMois: differe });
    var tauxEffort = (e.mensualiteTotale + (o.charges || 0)) / o.revenus * 100;
    var t = taeg(capital - (o.frais || 0), e.flux);
    return {
      erreurs: [],
      capital: capital,
      mensualiteMax: mensualiteMax,
      echeancier: e,
      tauxEffort: tauxEffort,
      tauxEffortConforme: tauxEffort <= TAUX_EFFORT_MAX + 1e-9,
      dureeConforme: dureeMois <= 300 || (dureeMois <= 324 && differe > 0 && differe <= 24 && amort <= 300),
      taeg: t,
      coutTotal: e.interets + e.assuranceTotale + (o.frais || 0),
      categorie: categoriePretParticulier(dureeMois, o.typeTaux)
    };
  }

  return {
    mensualite: mensualite,
    capitalPourMensualite: capitalPourMensualite,
    echeancier: echeancier,
    taeg: taeg,
    categoriePretParticulier: categoriePretParticulier,
    categorieConso: categorieConso,
    verdictUsure: verdictUsure,
    trimestrePourDate: trimestrePourDate,
    seuil: seuil,
    simulerHcsf: simulerHcsf,
    normaliserDatagouv: normaliserDatagouv,
    entreeDatagouv: entreeDatagouv,
    lienJo: lienJo,
    plafondConso: plafondConso,
    seuilConsoDatagouv: seuilConsoDatagouv,
    TAUX_EFFORT_MAX: TAUX_EFFORT_MAX
  };
});
