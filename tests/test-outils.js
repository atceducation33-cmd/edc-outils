// Tests des outils taux d'usure, capacité HCSF et catastrophes naturelles : node tests/test-outils.js
const assert = require('assert');
const F = require('../src/finance.js');
const C = require('../src/catnat-core.js');
const U = require('../data/usure.json');
let n = 0; const t = (name, fn) => { fn(); n++; console.log('ok -', name); };
const near = (a, b, eps, msg) => assert.ok(Math.abs(a - b) <= eps, `${msg || ''} ${a} ≠ ${b} (±${eps})`);

// Mathématiques financières
t('mensualité 200 000 € à 3 % sur 20 ans', () => near(F.mensualite(200000, 3, 240), 1109.20, 0.01));
t('capital pour une mensualité (inverse)', () => near(F.capitalPourMensualite(F.mensualite(150000, 3.4, 300), 3.4, 300), 150000, 0.01));
t('taux nul', () => near(F.mensualite(12000, 0, 120), 100, 1e-9));
t('TAEG sans frais ni assurance = taux actuariel équivalent', () => {
  const e = F.echeancier({ capital: 200000, taux: 3, assurance: 0, dureeMois: 240 });
  near(F.taeg(200000, e.flux), (Math.pow(1.0025, 12) - 1) * 100, 1e-6);
});
t('les frais et l\'assurance augmentent le TAEG', () => {
  const e = F.echeancier({ capital: 200000, taux: 3, assurance: 0.3, dureeMois: 240 });
  const sans = F.taeg(200000, F.echeancier({ capital: 200000, taux: 3, assurance: 0, dureeMois: 240 }).flux);
  assert.ok(F.taeg(197000, e.flux) > F.taeg(200000, e.flux)); assert.ok(F.taeg(200000, e.flux) > sans);
});
t('différé partiel : intérêts + assurance puis amortissement', () => {
  const e = F.echeancier({ capital: 100000, taux: 3.6, assurance: 0.24, dureeMois: 324, differeMois: 24 });
  assert.equal(e.flux.length, 324); near(e.flux[0], 100000 * 0.003 + 20, 1e-9); near(e.flux[24], e.mensualiteTotale, 1e-9);
});

// Catégories et verdicts
t('catégories par durée', () => {
  assert.equal(F.categoriePretParticulier(119, 'fixe'), 'dci_fixe_10'); assert.equal(F.categoriePretParticulier(120, 'fixe'), 'dci_fixe_20');
  assert.equal(F.categoriePretParticulier(239, 'fixe'), 'dci_fixe_20'); assert.equal(F.categoriePretParticulier(240, 'fixe'), 'dci_fixe_20plus');
  assert.equal(F.categoriePretParticulier(300, 'variable'), 'dci_variable');
});
t('catégories conso par montant', () => { assert.equal(F.categorieConso(3000), 'conso_3000'); assert.equal(F.categorieConso(3001), 'conso_6000'); assert.equal(F.categorieConso(6001), 'conso_plus6000'); });
t('verdict à la marge', () => { const v = F.verdictUsure(5.39, 5.40); assert.ok(v.conforme); near(v.ecart, 0.01, 1e-9); assert.ok(!F.verdictUsure(5.41, 5.40).conforme); });

// Fichier des seuils
t('5 trimestres, du plus récent au plus ancien, sans trou', () => {
  assert.equal(U.trimestres.length, 5);
  for (let i = 1; i < U.trimestres.length; i++) {
    const d = new Date(U.trimestres[i].fin + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + 1);
    assert.equal(d.toISOString().slice(0, 10), U.trimestres[i - 1].debut, 'continuité ' + U.trimestres[i].id);
  }
});
t('chaque seuil = taux effectif moyen + un tiers (arrondi BdF)', () => {
  U.trimestres.forEach(tr => Object.keys(tr.seuils).forEach(k => near(tr.seuils[k], tr.tem[k] * 4 / 3, 0.011, `${tr.id} ${k}`)));
});
t('toutes les catégories sont renseignées (LOA à partir du T4 2026)', () => {
  U.trimestres.forEach(tr => U.categories.forEach(c => { if (c.id !== 'conso_loa' || tr.debut >= '2026-10-01') assert.ok(typeof tr.seuils[c.id] === 'number', `${tr.id} ${c.id}`); }));
});
t('trimestre en vigueur à une date', () => {
  assert.equal(F.trimestrePourDate(U.trimestres, '2026-12-15').id, '2026T4'); assert.equal(F.trimestrePourDate(U.trimestres, '2026-07-01').id, '2026T3');
  assert.equal(F.trimestrePourDate(U.trimestres, '2026-12-31').id, '2026T4'); assert.equal(F.trimestrePourDate(U.trimestres, '2027-01-01').id, '2027T1');
  assert.equal(F.trimestrePourDate(U.trimestres, '2025-01-01'), null);
});
t('date d\'effet propre (LOA au 20 novembre 2026)', () => {
  const tr = U.trimestres.find(x => x.id === '2026T4'); assert.equal(F.seuil(tr, 'conso_loa', '2026-11-19'), null); assert.equal(F.seuil(tr, 'conso_loa', '2026-11-20'), 10.99);
});

// Simulateur HCSF
t('capacité : taux d\'effort atteint sans dépasser 35 %', () => {
  const r = F.simulerHcsf({ revenus: 4500, charges: 0, taux: 3.4, assurance: 0.3, frais: 3000, dureeMois: 300, typeTaux: 'fixe' });
  assert.ok(r.tauxEffort <= 35 && r.tauxEffort > 34.9, r.tauxEffort); assert.equal(r.capital % 100, 0); assert.equal(r.categorie, 'dci_fixe_20plus');
});
t('crédits en cours déduits', () => {
  const a = F.simulerHcsf({ revenus: 4500, charges: 0, taux: 3.4, assurance: 0.3, dureeMois: 300 });
  const b = F.simulerHcsf({ revenus: 4500, charges: 400, taux: 3.4, assurance: 0.3, dureeMois: 300 });
  assert.ok(b.capital < a.capital);
});
t('pas de capacité si les crédits en cours dépassent 35 %', () => assert.deepEqual(F.simulerHcsf({ revenus: 3000, charges: 1100, taux: 3, dureeMois: 240 }).erreurs, ['charges']));
t('durée : 25 ans, ou 27 ans avec 24 mois de différé', () => {
  const base = { revenus: 4500, charges: 0, taux: 3.4, assurance: 0.3 };
  assert.ok(F.simulerHcsf(Object.assign({ dureeMois: 300 }, base)).dureeConforme);
  assert.ok(!F.simulerHcsf(Object.assign({ dureeMois: 324 }, base)).dureeConforme);
  assert.ok(F.simulerHcsf(Object.assign({ dureeMois: 324, differeMois: 24 }, base)).dureeConforme);
  assert.ok(!F.simulerHcsf(Object.assign({ dureeMois: 336, differeMois: 24 }, base)).dureeConforme);
});
t('mode vérifier : taux d\'effort d\'un montant donné', () => {
  const r = F.simulerHcsf({ revenus: 4000, charges: 200, taux: 3.2, assurance: 0.25, dureeMois: 240, capital: 200000 });
  const m = F.mensualite(200000, 3.2, 240) + 200000 * 0.0025 / 12;
  near(r.tauxEffort, (m + 200) / 4000 * 100, 1e-9); assert.equal(r.capital, 200000);
});

// Catastrophes naturelles
const fx = require('./fixture-catnat.json');
t('dates françaises', () => { assert.equal(C.isoDepuisFr('18/03/1988'), '1988-03-18'); assert.equal(C.isoDepuisFr(''), ''); });
t('normalisation : doublons exacts retirés, tri du plus récent au plus ancien', () => {
  const a = C.normaliser(fx.data); assert.equal(a.length, fx.data.length - 1); assert.equal(a[0].debut, '2025-01-01'); assert.equal(a[a.length - 1].debut, '1982-11-06');
});
t('synthèse : total, 10 ans, dernier arrêté, natures', () => {
  const s = C.synthese(C.normaliser(fx.data), '2026-12-15');
  assert.equal(s.total, 6); assert.equal(s.dixAns, 2); assert.equal(s.dernier.jo, '2026-04-14');
  assert.equal(s.natures[0].nature, 'Sécheresse'); assert.equal(s.premiereAnnee, 1982);
});
t('export CSV', () => {
  const csv = C.versCsv(C.normaliser(fx.data), { nom: 'Bordeaux', code: '33063' });
  assert.ok(csv.startsWith('﻿Commune;Code INSEE')); assert.equal(csv.trim().split('\n').length, 7); assert.ok(csv.includes('Bordeaux;33063;01/01/2025;31/12/2025;Sécheresse;03/04/2026;14/04/2026;INTE2609024A'));
});
// Jeu data.gouv.fr « Seuils de l'usure » (copie du 15 décembre 2026, sans les liens)
const DG = F.normaliserDatagouv(require('./fixture-datagouv-usure.json'));
t('data.gouv : 96 dates de 2005 à octobre 2026, triées', () => { assert.equal(DG.length, 96); assert.equal(DG[0].date, '2005-01-01'); assert.equal(DG[95].date, '2026-10-01'); });
t('data.gouv : date d\'effet applicable', () => { assert.equal(F.entreeDatagouv(DG, '2019-06-15').date, '2019-04-01'); assert.equal(F.entreeDatagouv(DG, '2004-12-31'), null); assert.equal(F.entreeDatagouv(DG, '2023-05-20').date, '2023-05-01'); });
t('data.gouv : seuil par montant', () => {
  assert.equal(F.seuilConsoDatagouv(F.entreeDatagouv(DG, '2019-06-15'), 5000).taux, 12.6);
  assert.equal(F.seuilConsoDatagouv(F.entreeDatagouv(DG, '2026-12-15'), 3000, 100000).taux, 23.6);
  assert.equal(F.seuilConsoDatagouv(F.entreeDatagouv(DG, '2026-12-15'), 90000, F.plafondConso('2026-12-15')).taux, 8.56);
  assert.equal(F.seuilConsoDatagouv(F.entreeDatagouv(DG, '2026-11-01'), 90000, F.plafondConso('2026-11-01')), null);
  assert.equal(F.seuilConsoDatagouv(F.entreeDatagouv(DG, '2010-06-15'), 5000), null);
});
t('avis au Journal officiel : jamais celui d\'un trimestre antérieur', () => {
  const t1 = U.trimestres.find(x => x.id === '2027T1'), t4 = U.trimestres.find(x => x.id === '2026T4'), e = { date: '2026-10-01', lienJo: 'jo-octobre' };
  assert.equal(F.lienJo(t1, e), t1.jo); assert.equal(F.lienJo(t4, e), 'jo-octobre'); assert.equal(F.lienJo({ debut: '2027-04-01' }, e), null); assert.equal(F.lienJo(null, e), 'jo-octobre'); assert.equal(F.lienJo(t4, null), null);
});
t('data.gouv et Banque de France concordent au 4e trimestre 2026', () => {
  const e = F.entreeDatagouv(DG, '2026-10-01'), tr = U.trimestres.find(x => x.id === '2026T4');
  assert.deepEqual(e.seuils.map(s => s.taux), [tr.seuils.conso_3000, tr.seuils.conso_6000, tr.seuils.conso_plus6000]);
});
t('catastrophes naturelles : délai de déclaration de 30 jours', () => {
  assert.deepEqual(C.delaiDeclaration('2026-10-29', '2026-12-15'), { fin: '2026-11-28', ouvert: false });
  assert.deepEqual(C.delaiDeclaration('2026-12-01', '2026-12-15'), { fin: '2026-12-31', ouvert: true });
  assert.equal(C.ajouterJours('2024-02-15', 30), '2024-03-16');
});
t('catastrophes naturelles : libellés lisibles', () => {
  assert.equal(C.libelleNature('Inondations et/ou Coulées de Boue'), 'Inondations et coulées de boue');
  assert.equal(C.libelleNature('Mouvement de Terrain'), 'Mouvements de terrain');
  assert.equal(C.libelleNature('Sécheresse'), 'Sécheresse');
});
console.log(`${n} tests OK`);
