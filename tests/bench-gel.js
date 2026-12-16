/* Banc d'essai du contrôle v2 sur le registre complet (docs/data/gels.json).
 * Rappel : la personne inscrite doit être retrouvée malgré les variantes de saisie.
 * Bruit : des noms français courants ne doivent presque jamais déclencher d'alerte.
 * Usage : node tests/bench-gel.js */
const M = require('../src/matcher.js');
const data = require('../docs/data/gels.json');
const idx = M.buildIndex(data);
let seed = 42; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
const pick = (arr, n) => { const a = arr.slice(), out = []; while (out.length < n && a.length) out.push(a.splice(Math.floor(rnd() * a.length), 1)[0]); return out; };
const sansAccents = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');
const premierPrenom = (p) => p.split(/\s+/).find((t) => t && !M.estPatronyme(M.normalize(t))) || p.split(/\s+/)[0];

const P = data.e.filter((e) => e.t === 'P' && e.p && e.p.trim() && /^[A-Za-zÀ-ÿ' \-]+$/.test(e.n + e.p));
const echantillon = pick(P, 300);
const variantes = {
  exacte: (e) => ({ nom: sansAccents(e.n).toLowerCase(), prenom: sansAccents(premierPrenom(e.p)) }),
  inversee: (e) => ({ nom: premierPrenom(e.p), prenom: e.n }),
  lettreEnMoins: (e) => { const n = e.n.trim(); const i = Math.max(1, Math.floor(n.length / 2)); return { nom: n.slice(0, i) + n.slice(i + 1), prenom: premierPrenom(e.p) }; },
  nomComplet: (e) => ({ nom: premierPrenom(e.p) + ' ' + e.n }),
};
const stats = {};
const ratees = {};
for (const [k, f] of Object.entries(variantes)) {
  let trouve = 0, forte = 0; ratees[k] = [];
  for (const e of echantillon) {
    const r = M.controle(idx, f(e));
    const hit = r.resultats.find((x) => x.id === e.i);
    if (hit) { trouve++; if (hit.niveau === 'forte') forte++; } else ratees[k].push(e.n + ' ' + e.p);
  }
  stats[k] = `${trouve}/${echantillon.length} retrouvées dont ${forte} fortes`;
}
// Avec la date de naissance complète : doit rester « forte ».
const avecDate = echantillon.filter((e) => e.d.some((d) => d.length === 10 && !d.endsWith('-01-01')));
let fd = 0;
for (const e of avecDate) {
  const d = e.d.find((x) => x.length === 10).split('-');
  const r = M.controle(idx, { nom: e.n, prenom: premierPrenom(e.p), naissance: `${d[2]}/${d[1]}/${d[0]}` });
  const hit = r.resultats.find((x) => x.id === e.i);
  if (hit && hit.niveau === 'forte') fd++;
}
stats.dateComplete = `${fd}/${avecDate.length} fortes`;
// Date différente : doit passer en « à vérifier », jamais disparaître.
let dd = 0;
for (const e of avecDate) {
  const r = M.controle(idx, { nom: e.n, prenom: premierPrenom(e.p), naissance: '01/06/1901' });
  const hit = r.resultats.find((x) => x.id === e.i);
  if (hit && hit.niveau === 'a_verifier') dd++;
}
stats.dateDifferente = `${dd}/${avecDate.length} en « à vérifier »`;
// Personnes inscrites sans prénom séparé (nom complet dans le champ nom).
const sansPrenom = pick(data.e.filter((e) => e.t === 'P' && !e.p.trim() && e.n.trim().split(/\s+/).length >= 2), 100);
let sp = 0;
for (const e of sansPrenom) { const r = M.controle(idx, { nom: e.n }); if (r.resultats.find((x) => x.id === e.i)) sp++; }
stats.nomCompletSansPrenom = `${sp}/${sansPrenom.length}`;
// Entités : dénomination sans forme juridique.
const ent = pick(data.e.filter((e) => e.t === 'M' && M.tokens(e.n, true).length >= 2), 150);
let en = 0, ef = 0;
for (const e of ent) { const r = M.controle(idx, { type: 'M', nom: e.n.replace(/(LLC|JSC|OOO|Limited Liability Company|Joint Stock Company)/gi, '') }); const h = r.resultats.find((x) => x.id === e.i); if (h) { en++; if (h.niveau === 'forte') ef++; } }
stats.entites = `${en}/${ent.length} retrouvées dont ${ef} fortes`;

// Bruit : noms français courants.
const NOMS = ['Martin', 'Bernard', 'Thomas', 'Petit', 'Robert', 'Richard', 'Durand', 'Dubois', 'Moreau', 'Laurent', 'Simon', 'Michel',
  'Lefebvre', 'Leroy', 'Roux', 'David', 'Bertrand', 'Morel', 'Fournier', 'Girard', 'Bonnet', 'Dupont', 'Lambert', 'Fontaine', 'Rousseau',
  'Vincent', 'Muller', 'Lefevre', 'Faure', 'Andre', 'Mercier', 'Blanc', 'Guerin', 'Boyer', 'Garnier', 'Chevalier', 'Francois', 'Legrand',
  'Gauthier', 'Garcia', 'Perrin', 'Robin', 'Clement', 'Morin', 'Nicolas', 'Henry', 'Roussel', 'Mathieu', 'Gautier', 'Masson', 'Marchand',
  'Duval', 'Denis', 'Dumont', 'Marie', 'Lemaire', 'Noel', 'Meyer', 'Dufour', 'Meunier', 'Brun', 'Blanchard', 'Giraud', 'Joly', 'Riviere',
  'Lucas', 'Brunet', 'Gaillard', 'Barbier', 'Arnaud', 'Martinez', 'Gerard', 'Roche', 'Renard', 'Schmitt', 'Roy', 'Leroux', 'Colin',
  'Vidal', 'Caron', 'Picard', 'Roger', 'Fabre', 'Aubert', 'Lemoine', 'Renaud', 'Dumas', 'Lacroix', 'Olivier', 'Philippe', 'Bourgeois',
  'Pierre', 'Benoit', 'Rey', 'Leclerc', 'Payet', 'Rolland', 'Leclercq', 'Guillaume', 'Lecomte', 'Lopez', 'Jean', 'Dupuy', 'Guillot',
  'Hubert', 'Berger', 'Carpentier', 'Sanchez', 'Dupuis', 'Moulin', 'Louis', 'Deschamps', 'Huet', 'Vasseur', 'Perez', 'Boucher', 'Fleury',
  'Royer', 'Klein', 'Jacquet', 'Adam', 'Paris', 'Poirier', 'Marty', 'Aubry', 'Guyot', 'Carre', 'Charles', 'Renault', 'Charpentier',
  'Menard', 'Maillard', 'Baron', 'Bertin', 'Bailly', 'Herve', 'Schneider', 'Fernandez', 'Le Gall', 'Collet', 'Leger', 'Bouvier', 'Julien',
  'Prevost', 'Millet', 'Perrot', 'Daniel', 'Le Roux', 'Cousin', 'Germain', 'Breton', 'Besson', 'Langlois', 'Remy', 'Le Goff', 'Pelletier',
  'Leveque', 'Perrier', 'Leblanc', 'Barre', 'Lebrun', 'Marchal', 'Weber', 'Mallet', 'Hamon', 'Boulanger', 'Jacob', 'Monnier', 'Michaud',
  'Rodriguez', 'Guichard', 'Gillet', 'Etienne', 'Grondin', 'Poulain', 'Tessier', 'Chevallier', 'Collin', 'Chauvin', 'Da Silva', 'Bouchet',
  'Gay', 'Lemaitre', 'Benard', 'Marechal', 'Humbert', 'Reynaud', 'Antoine', 'Hoarau', 'Perret', 'Barthelemy', 'Cordier', 'Pichon',
  'Lejeune', 'Gilbert', 'Lamy', 'Delaunay', 'Pasquier', 'Carlier', 'Laporte'];
const PRENOMS = ['Marie', 'Jean', 'Pierre', 'Michel', 'Philippe', 'Nathalie', 'Isabelle', 'Sylvie', 'Catherine', 'Françoise', 'Alain',
  'Nicolas', 'Christophe', 'Patrick', 'Sophie', 'Sandrine', 'Stéphane', 'Laurent', 'Valérie', 'Christine', 'David', 'Julien', 'Thomas',
  'Camille', 'Léa', 'Manon', 'Emma', 'Lucas', 'Hugo', 'Louis', 'Chloé', 'Inès', 'Sarah', 'Mohamed', 'Karim', 'Fatima', 'Yasmine',
  'Olivier', 'Frédéric', 'Céline', 'Aurélie', 'Julie', 'Anne', 'Paul', 'Antoine', 'Maxime', 'Alexandre', 'Sébastien', 'Vincent', 'Éric'];
const noms = []; for (const n of NOMS) for (const p of PRENOMS) noms.push({ nom: n, prenom: p });
const tirage = pick(noms, 300);
let bf = 0, bv = 0, bp = 0; const alertes = [];
for (const q of tirage) {
  const r = M.controle(idx, q);
  if (r.niveau === 'forte') { bf++; alertes.push(`forte : ${q.nom} ${q.prenom} → ${r.resultats[0].nom}`); }
  else if (r.niveau === 'a_verifier') { bv++; alertes.push(`à vérifier : ${q.nom} ${q.prenom} → ${r.resultats[0].nom} (${r.resultats[0].motif})`); }
  if (r.proches.length) bp++;
}
stats.bruit = `${bf} fortes, ${bv} « à vérifier », ${bp} avec des noms proches, sur ${tirage.length} noms français`;
// Bruit sur des dénominations françaises courantes.
const SOC = ['Cabinet Martin Assurances', 'Alpha Conseil', 'Crédit Agricole', 'Groupe Bernard', 'Axa France', 'Allianz Courtage', 'Société Générale',
  'Banque Populaire', 'Atlantique Patrimoine', 'Horizon Courtage', 'Nord Finance', 'Sud Assurances', 'Garage Dupont', 'Boulangerie Petit',
  'SCI Les Tilleuls', 'SARL Durand et Fils', 'Association Sportive de Lyon', 'Transports Moreau', 'Immobilière du Centre', 'Pharmacie Centrale'];
let sf = 0, sv = 0;
for (const nom of SOC) { const r = M.controle(idx, { type: 'M', nom }); if (r.niveau === 'forte') { sf++; alertes.push(`société forte : ${nom} → ${r.resultats[0].nom}`); } else if (r.niveau === 'a_verifier') { sv++; alertes.push(`société à vérifier : ${nom} → ${r.resultats[0].nom}`); } }
stats.bruitSocietes = `${sf} fortes, ${sv} « à vérifier » sur ${SOC.length} dénominations`;

const t = Date.now(); for (const q of tirage.slice(0, 200)) M.controle(idx, q);
stats.vitesse = `${((Date.now() - t) / 200).toFixed(1)} ms par nom`;
console.log(JSON.stringify(stats, null, 1));
if (process.argv.includes('-v')) { console.log(alertes.join('\n')); for (const k in ratees) if (ratees[k].length) console.log(k, ratees[k].slice(0, 15)); }
