/* Outil « Contrôle gel des avoirs » (version 2) — L'École des courtiers.
 * Montage : <div id="edc-gel" data-src="URL du registre allégé (gels.json)" data-bandeau="sélecteur facultatif"></div>
 * puis matcher.js et ce script. data-bandeau désigne l'élément du haut de page qui reçoit l'état du registre
 * (sinon l'état s'affiche en tête de l'outil).
 * Tout se passe dans le navigateur : aucune saisie ni aucun fichier client n'est envoyé.
 */
(function () {
  'use strict';
  var M = window.EdcGelMatcher;
  var root = document.getElementById('edc-gel');
  if (!root || !M || !M.controle) return;

  var SRC = root.getAttribute('data-src');
  var STATUT = root.getAttribute('data-statut') || SRC.replace(/[^\/]*$/, 'gels-statut.json');
  var NB = ' ';
  var LIENS = {
    ue: 'https://www.sanctionsmap.eu/',
    onu: 'https://scsanctions.un.org/search',
    dgt: 'https://www.tresor.economie.gouv.fr/services-aux-entreprises/sanctions-economiques',
    registre: 'https://gels-avoirs.dgtresor.gouv.fr/',
    lignes: 'https://acpr.banque-france.fr/system/files/2026-03/20260318_lignes_directrices_gel_des_avoirs.pdf'
  };
  var REGIMES = { UE: 'Union européenne', ONU: 'Nations unies', FR: 'Mesure nationale' };
  var TYPES = { P: 'Personne physique', M: 'Personne morale', N: 'Navire' };
  var DECISIONS = { confirmee: 'Correspondance confirmée', homonyme: 'Homonyme écarté', instruire: 'À instruire' };
  var NIVEAUX = { forte: 'Correspondance forte', a_verifier: 'À vérifier', aucune: 'Aucune correspondance' };

  var index = null, version = null, panne = null, nbEntrees = 0;
  var etat = { unitaire: null, fichier: null };

  /* ---------- Utilitaires ---------- */
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function dateLongue(iso) { var d = new Date(iso); return isNaN(d) ? String(iso) : d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' }).replace(/^1 /, '1er '); }
  function heure(d) {
    d = new Date(d); if (isNaN(d)) return '';
    var p = {}; new Intl.DateTimeFormat('fr-FR', { hour: 'numeric', minute: '2-digit', timeZone: 'Europe/Paris' }).formatToParts(d).forEach(function (x) { p[x.type] = x.value; });
    return String(+p.hour) + NB + 'h' + NB + p.minute;
  }
  function horodatage(d) { return dateLongue(d).replace(/ /g, NB) + ' à ' + heure(d); }
  function grouper(n) { return Number(n).toLocaleString('fr-FR').replace(/\s/g, NB); }
  function track(nom, params) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: nom, outil: 'gel_des_avoirs' }, params || {})); } catch (e) {} }
  function capitale(s) {
    var minus = String(s || '').toLowerCase();
    return minus.replace(/(^|[\s\-\/(])(\S)/g, function (m, a, b, i) {
      var mot = minus.slice(i + a.length).split(/[\s\-\/)]/)[0];
      var garder = i > 0 && a === ' ' && /^(du|de|des|la|le|les|et|d|l|arabe|arabes|unis|unie|démocratique|centrafricaine|populaire|islamique|saoudite|syrienne|équatoriale|fédérale)$/.test(mot);
      return a + (garder ? b : b.toUpperCase());
    });
  }
  function libellePays(liste) { return (liste || []).map(capitale).join(', '); }
  function dateSaisie(s) { var d = M.parseDate(s); return d ? M.formatDate(d) : s; }
  function datesRegistre(liste) { return (liste || []).map(function (x) { return M.formatDate(M.dateRegistre(x)); }).filter(Boolean); }

  var ICO = {
    alerte: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 2.5 20h19L12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v4.5M12 17.2v.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    loupe: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="m16 16 4.5 4.5" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    bouclier: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.4 3.1 8.2 7.5 9.5 4.4-1.3 7.5-5.1 7.5-9.5V6L12 3Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="m8.5 12 2.5 2.5 4.5-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    horloge: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 7v5l3 2" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    info: '<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 11v5.5M12 7.6v.3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    cadenas: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2"/></svg>',
    ok: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ko: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7 7 17" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    partiel: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 4a8 8 0 0 1 0 16Z" fill="currentColor"/></svg>',
    tiret: '<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 12h10" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>',
    ext: '<svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chevron: '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="m9 6 6 6-6 6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    fichier: '<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><path d="M14 3H6a1 1 0 0 0-1 1v16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V8l-5-5Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M14 3v5h5M8.5 13h7M8.5 17h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>'
  };
  function lienExt(href, texte) { return '<a href="' + esc(href) + '" target="_blank" rel="noopener">' + texte + ICO.ext + '</a>'; }

  /* ---------- Structure ---------- */
  root.classList.add('edcgel');
  root.setAttribute('aria-label', 'Contrôle gel des avoirs');
  root.innerHTML =
    '<div class="eg-tete">' +
      '<div class="eg-seg" role="tablist" aria-label="Type de contrôle">' +
        '<button type="button" role="tab" id="eg-tab-un" aria-controls="eg-un" aria-selected="true">Un client</button>' +
        '<button type="button" role="tab" id="eg-tab-fichier" aria-controls="eg-fichier" aria-selected="false" tabindex="-1">Un fichier clients (CSV ou Excel)</button>' +
      '</div>' +
      '<p class="eg-confid">' + ICO.cadenas + '<span>Contrôle fait dans votre navigateur' + NB + ': aucune donnée n\'est envoyée.</span></p>' +
    '</div>' +
    '<section class="eg-panneau" id="eg-un" role="tabpanel" aria-labelledby="eg-tab-un">' +
      '<form class="eg-form" novalidate>' +
        '<fieldset class="eg-type"><legend>Le client est</legend>' +
          '<label class="eg-pastille"><input type="radio" name="type" value="P" checked><span>une personne</span></label>' +
          '<label class="eg-pastille"><input type="radio" name="type" value="M"><span>une société ou une association</span></label>' +
        '</fieldset>' +
        '<div class="eg-champs">' +
          '<label class="eg-champ"><span class="eg-lib-nom">Nom</span><input name="nom" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label>' +
          '<label class="eg-champ eg-p"><span>Prénom(s)</span><input name="prenom" autocomplete="off" spellcheck="false"></label>' +
          '<label class="eg-champ eg-court eg-p"><span>Date de naissance <em>(facultatif)</em></span><input name="naissance" inputmode="numeric" placeholder="JJ/MM/AAAA" autocomplete="off"></label>' +
          '<label class="eg-champ eg-court"><span><span class="eg-lib-pays">Nationalité</span> <em>(facultatif)</em></span><input name="nationalite" list="eg-liste-pays" placeholder="Non renseignée" autocomplete="off"></label>' +
          '<button type="submit" class="eg-btn eg-btn--corail" disabled>Vérifier</button>' +
        '</div>' +
        '<datalist id="eg-liste-pays"></datalist>' +
        '<p class="eg-aide">La date de naissance et la nationalité écartent les homonymes. L\'outil reconnaît les accents, l\'ordre des mots, les translittérations (Poutine, Putin) et les alias du registre.</p>' +
        '<p class="eg-erreur" role="alert" hidden></p>' +
      '</form>' +
      '<div class="eg-resultat" aria-live="polite"></div>' +
    '</section>' +
    '<section class="eg-panneau" id="eg-fichier" role="tabpanel" aria-labelledby="eg-tab-fichier" hidden>' +
      '<div class="eg-depot">' +
        '<div class="eg-depot-info">' + ICO.fichier + '<div><p class="eg-depot-titre">Choisissez ou déposez votre fichier clients</p>' +
        '<p class="eg-depot-sous">CSV ou Excel (.xlsx), une ligne par client. Colonnes reconnues' + NB + ': nom, prénom, date de naissance, nationalité.</p></div></div>' +
        '<div class="eg-depot-actions"><label class="eg-btn eg-btn--ligne" tabindex="0" role="button">Choisir un fichier<input type="file" class="eg-input-fichier" accept=".csv,.txt,.xlsx,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" hidden></label>' +
        '<a href="#" class="eg-modele">Télécharger un modèle</a></div>' +
      '</div>' +
      '<div class="eg-fichier-res" aria-live="polite"></div>' +
    '</section>' +
    '<p class="eg-pied"></p>';

  var q = function (s) { return root.querySelector(s); };
  var form = q('.eg-form'), btn = form.querySelector('button[type=submit]'), erreur = q('.eg-erreur');
  var zoneUn = q('.eg-resultat'), zoneFichier = q('.eg-fichier-res'), pied = q('.eg-pied');
  var inputFichier = q('.eg-input-fichier'), depot = q('.eg-depot');

  /* ---------- État du registre ---------- */
  var cibleBandeau = null;
  try { var sel = root.getAttribute('data-bandeau'); if (sel) cibleBandeau = document.querySelector(sel); } catch (e) {}
  var bandeau = document.createElement('div');
  bandeau.className = 'eg-statut eg-statut--chargement' + (cibleBandeau ? ' eg-statut--hero' : '');
  bandeau.setAttribute('role', 'status');
  bandeau.innerHTML = ICO.horloge + '<p>Chargement du registre national des gels…</p>';
  if (cibleBandeau) cibleBandeau.appendChild(bandeau); else root.insertBefore(bandeau, root.firstChild);

  function afficherStatut(mode) {
    var v = version ? horodatage(version) : '';
    if (mode === 'panne') {
      bandeau.className = bandeau.className.replace(/eg-statut--\w+(?=\s|$)/, 'eg-statut--panne');
      bandeau.innerHTML = ICO.horloge + '<p><strong>Le registre de la DG Trésor est hors ligne depuis le ' + dateLongue(panne).replace(/ /g, NB) + '.</strong> ' +
        'Les contrôles portent sur sa version du ' + v + ' (' + grouper(nbEntrees) + ' personnes, entités et navires)' + NB + ': les mesures publiées depuis n\'y figurent pas. ' +
        'Vérifiez aussi la <a href="' + LIENS.ue + '" target="_blank" rel="noopener">liste de l\'Union européenne</a> et la ' +
        '<a href="' + LIENS.onu + '" target="_blank" rel="noopener">liste du Conseil de sécurité de l\'ONU</a>.</p>';
    } else if (mode === 'ok') {
      bandeau.className = bandeau.className.replace(/eg-statut--\w+(?=\s|$)/, 'eg-statut--ok');
      bandeau.innerHTML = ICO.bouclier.replace('width="22" height="22"', 'width="20" height="20"') + '<p><strong>Registre national des gels du ' + v + '' + NB + ':</strong> ' +
        grouper(nbEntrees) + ' personnes, entités et navires. Nouvelle version recherchée trois fois par jour.</p>';
    } else {
      bandeau.className = bandeau.className.replace(/eg-statut--\w+(?=\s|$)/, 'eg-statut--erreur');
      bandeau.innerHTML = ICO.alerte.replace('width="22" height="22"', 'width="20" height="20"') + '<p><strong>Le registre n\'a pas pu être chargé.</strong> Rechargez la page dans un instant ou consultez directement le ' +
        '<a href="' + LIENS.registre + '" target="_blank" rel="noopener">registre de la DG Trésor</a>.</p>';
    }
  }

  Promise.all([
    fetch(SRC, { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }),
    fetch(STATUT, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : null; }).catch(function () { return null; })
  ]).then(function (res) {
    var data = res[0], st = res[1];
    index = M.buildIndex(data);
    version = data.v; nbEntrees = data.e.length;
    panne = st && st.echec_depuis ? st.echec_depuis : null;
    afficherStatut(panne ? 'panne' : 'ok');
    remplirPays('P');
    btn.disabled = false;
    piedDePage();
    // Préparation de l'index des variantes en tâche de fond, pour un premier contrôle immédiat.
    setTimeout(function () { try { M.controle(index, { nom: 'a' }); } catch (e) {} }, 50);
  }).catch(function () {
    afficherStatut('erreur');
    btn.disabled = true; btn.textContent = 'Registre indisponible';
  });

  function remplirPays(type) {
    if (!index) return;
    var liste = M.listePays(index, type === 'M' ? 'M' : 'P').map(capitale).sort(function (a, b) { return a.localeCompare(b, 'fr'); });
    q('#eg-liste-pays').innerHTML = liste.map(function (p) { return '<option value="' + esc(p) + '">'; }).join('');
  }
  function methode() {
    return 'Nom, prénoms et date de naissance comparés séparément, alias et translittérations compris.';
  }
  function piedDePage(controle) {
    pied.innerHTML = (version ? 'Registre du ' + horodatage(version) : '') + (controle ? ' · Contrôle du ' + horodatage(controle) : '') +
      ' · ' + methode() + ' Ce résultat est une aide au contrôle' + NB + ': la décision vous appartient.';
  }

  /* ---------- Onglets ---------- */
  var onglets = Array.prototype.slice.call(root.querySelectorAll('[role=tab]'));
  function activer(b, focus) {
    onglets.forEach(function (x) {
      var actif = x === b;
      x.setAttribute('aria-selected', actif); x.tabIndex = actif ? 0 : -1;
      q('#' + x.getAttribute('aria-controls')).hidden = !actif;
    });
    if (focus) b.focus();
  }
  onglets.forEach(function (b, i) {
    b.addEventListener('click', function () { activer(b); });
    b.addEventListener('keydown', function (ev) {
      if (ev.key === 'ArrowRight' || ev.key === 'ArrowLeft') { ev.preventDefault(); activer(onglets[(i + (ev.key === 'ArrowRight' ? 1 : onglets.length - 1)) % onglets.length], true); }
    });
  });

  /* ---------- Un client ---------- */
  function typeChoisi() { return form.querySelector('input[name=type]:checked').value; }
  form.querySelectorAll('input[name=type]').forEach(function (r) {
    r.addEventListener('change', function () {
      var m = typeChoisi() === 'M';
      root.querySelectorAll('.eg-p').forEach(function (x) { x.hidden = m; });
      q('.eg-lib-nom').textContent = m ? 'Dénomination' : 'Nom';
      q('.eg-lib-pays').textContent = m ? 'Pays' : 'Nationalité';
      remplirPays(m ? 'M' : 'P');
    });
  });

  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!index) return;
    var type = typeChoisi();
    var query = { type: type, nom: form.nom.value.trim(), prenom: type === 'P' ? form.prenom.value.trim() : '',
      naissance: type === 'P' ? form.naissance.value.trim() : '', nationalite: form.nationalite.value.trim() };
    var msg = '';
    if (M.normalize(query.nom).replace(/ /g, '').length < 2) msg = type === 'M' ? 'Saisissez la dénomination du client.' : 'Saisissez au moins le nom du client.';
    else if (query.naissance && !M.parseDate(query.naissance)) msg = 'Date de naissance non reconnue' + NB + ': utilisez le format JJ/MM/AAAA (ou l\'année seule).';
    erreur.hidden = !msg; erreur.textContent = msg;
    if (msg) { (msg.indexOf('Date') === 0 ? form.naissance : form.nom).focus(); return; }
    var res = M.controle(index, query);
    etat.unitaire = { at: new Date(), query: query, res: res, decisions: {} };
    afficherUnitaire();
    track('outil_utilise', { mode: 'unitaire', resultat: res.niveau });
  });

  function titreVerdict(res, query) {
    var n = res.resultats.length;
    if (res.niveau === 'forte') return 'Correspondance forte' + NB + ': ne réalisez aucune opération';
    if (res.niveau === 'a_verifier') return 'À vérifier' + NB + ': ' + (n > 1 ? n + ' noms proches figurent' : 'un nom proche figure') + ' au registre';
    return 'Aucune correspondance dans le registre';
  }
  function regimesTexte(r) {
    var l = r.regimes.map(function (x) { return x === 'UE' ? 'de l\'Union européenne' : x === 'ONU' ? 'des Nations unies' : 'nationale'; });
    return l.length > 1 ? l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1] : l[0] || '';
  }
  function sousVerdict(res, query) {
    var r = res.resultats[0];
    var qui = query.type === 'M' ? (query.nom) : [query.prenom, query.nom].filter(Boolean).join(' ');
    if (res.niveau === 'aucune') {
      return 'Aucun nom proche de «' + NB + esc(qui) + NB + '» dans la version du registre du ' + horodatage(version) + '. Conservez le rapport comme preuve du contrôle.';
    }
    var cible = r.type === 'P' ? 'une personne visée' : r.type === 'N' ? 'un navire visé' : 'une entité visée';
    var mesure = ' par une mesure de gel ' + regimesTexte(r);
    if (res.niveau === 'forte') {
      var el = r.type === 'P' ? (r.comparaison.naissance.etat === 'identique' ? 'Le nom, le prénom et la date de naissance concordent' : 'Le nom et le prénom concordent')
        : 'La dénomination concorde';
      return el + ' avec ' + cible + mesure + '.';
    }
    return esc(r.motif) + '' + NB + ': comparez avec la fiche officielle avant toute opération, puis notez votre décision.';
  }

  function conc(etatC, texte) {
    var cls = { ok: 'ok', part: 'part', ko: 'ko', na: 'na' }[etatC];
    var ico = etatC === 'ok' ? ICO.ok : etatC === 'ko' ? ICO.ko : etatC === 'part' ? ICO.partiel : ICO.tiret;
    return '<span class="eg-conc eg-conc--' + cls + '">' + ico + texte + '</span>';
  }
  function lignesComparaison(r, query) {
    var c = r.comparaison, rows = [];
    if (r.type === 'P') {
      rows.push(['Nom', esc(query.nom), r.alias ? esc(r.nomRegistre || r.nom) + '<br><small>par l\'alias «' + NB + esc(r.alias) + NB + '»</small>' : esc(r.nomRegistre || r.nom),
        c.nom === 'identique' ? conc('ok', 'Identique') : c.nom === 'proche' ? conc('ok', 'Orthographe proche') : conc('part', 'En partie')]);
      rows.push(['Prénom(s)', query.prenom ? esc(query.prenom) : 'Non renseigné', r.prenomsRegistre ? esc(r.prenomsRegistre) : 'Non publié',
        c.prenoms === 'concordant' ? conc('ok', 'Concordant') : c.prenoms === 'partiel' ? conc('part', 'En partie') : c.prenoms === 'different' ? conc('ko', 'Différent') : conc('na', 'Non comparé')]);
      var dr = datesRegistre(r.naissance);
      rows.push(['Date de naissance', query.naissance ? esc(dateSaisie(query.naissance)) : 'Non renseignée', dr.length ? esc(dr.join(' ou ')) : 'Non publiée',
        c.naissance.etat === 'identique' ? conc('ok', 'Identique') : c.naissance.etat === 'compatible' ? conc('part', c.naissance.niveau === 'mois' ? 'Même mois' : 'Même année')
          : c.naissance.etat === 'differente' ? conc('ko', 'Différente') : conc('na', 'Non comparée')]);
      rows.push(['Nationalité', query.nationalite ? esc(query.nationalite) : 'Non renseignée', r.pays.length ? esc(libellePays(r.pays)) : 'Non publiée',
        c.nationalite.etat === 'identique' ? conc('ok', 'Identique') : c.nationalite.etat === 'differente' ? conc('ko', 'Différente') : conc('na', 'Non comparée')]);
    } else {
      rows.push(['Dénomination', esc(query.nom), esc(r.nom) + (r.alias ? '<br><small>par l\'alias «' + NB + esc(r.alias) + NB + '»</small>' : ''),
        c.nom === 'identique' ? conc('ok', 'Identique') : conc('ok', 'Proche')]);
      rows.push(['Pays', query.nationalite ? esc(query.nationalite) : 'Non renseigné', r.pays.length ? esc(libellePays(r.pays)) : 'Non publié',
        c.nationalite.etat === 'identique' ? conc('ok', 'Identique') : c.nationalite.etat === 'differente' ? conc('ko', 'Différent') : conc('na', 'Non comparé')]);
    }
    return rows;
  }
  function tableComparaison(r, query) {
    return '<table class="eg-table"><thead><tr><th scope="col" style="width:22%">Élément</th><th scope="col" style="width:22%">Votre saisie</th>' +
      '<th scope="col" style="width:30%">Registre</th><th scope="col" style="width:26%">Concordance</th></tr></thead><tbody>' +
      lignesComparaison(r, query).map(function (l) {
        return '<tr><th scope="row">' + l[0] + '</th><td data-l="Votre saisie">' + l[1] + '</td><td data-l="Registre">' + l[2] + '</td><td class="eg-pleine" data-l="Concordance">' + l[3] + '</td></tr>';
      }).join('') + '</tbody></table>';
  }
  function chips(r) {
    var out = ['<span class="eg-chip eg-chip--' + r.niveau + '">' + NIVEAUX[r.niveau] + '</span>', '<span class="eg-chip">' + TYPES[r.type] + '</span>'];
    r.regimes.forEach(function (x) { out.push('<span class="eg-chip">' + (REGIMES[x] || esc(x)) + '</span>'); });
    var dr = datesRegistre(r.naissance);
    if (dr.length) out.push('<span class="eg-chip">Naissance' + NB + ': ' + esc(dr.join(' ou ')) + '</span>');
    if (r.pays.length && r.type === 'P') out.push('<span class="eg-chip">' + esc(libellePays(r.pays)) + '</span>');
    return out.join('');
  }
  function carte(r, query, i) {
    var dec = etat.unitaire.decisions[r.id] || {};
    var nom = 'eg-dec-' + r.id;
    return '<article class="eg-carte" data-id="' + r.id + '">' +
      '<div class="eg-carte-tete"><div><p class="eg-surtitre">' + (r.type === 'P' ? 'Personne inscrite au registre' : r.type === 'N' ? 'Navire inscrit au registre' : 'Entité inscrite au registre') + '</p>' +
      '<h3 class="eg-nom">' + esc(r.nom) + '</h3><div class="eg-chips">' + chips(r) + '</div></div>' +
      '<span class="eg-fiche">' + lienExt(r.lien, 'Fiche officielle DG Trésor') + '</span></div>' +
      '<p class="eg-motif">' + esc(r.motif) + '.</p>' +
      tableComparaison(r, query) +
      '<fieldset class="eg-decision"><legend>Votre décision, reprise dans le rapport</legend><div class="eg-choix">' +
      Object.keys(DECISIONS).map(function (k) {
        return '<label class="eg-pastille"><input type="radio" name="' + nom + '" value="' + k + '"' + (dec.choix === k ? ' checked' : '') + '><span>' + DECISIONS[k] + '</span></label>';
      }).join('') + '</div>' +
      '<label class="eg-champ-com"><span>Commentaire <em>(facultatif)</em></span><textarea rows="2" data-com="' + r.id + '" maxlength="500" placeholder="Ex.' + NB + ': pièce d\'identité demandée au client">' + esc(dec.commentaire || '') + '</textarea></label>' +
      '</fieldset></article>';
  }
  function aFaire(niveau) {
    var etapes;
    if (niveau === 'forte') etapes = [
      '<strong>Ne réalisez aucune opération</strong> et ne mettez aucun fonds à disposition du client, même indirectement.',
      '<strong>Vérifiez l\'identité</strong> sur la fiche officielle' + NB + ': date et lieu de naissance, nationalité, pièce d\'identité.',
      '<strong>Correspondance confirmée' + NB + ':</strong> gelez sans délai et déclarez le gel à la DG Trésor.',
      '<strong>Homonyme' + NB + ':</strong> conservez votre analyse. Si le doute persiste, interrogez la DG Trésor.'];
    else if (niveau === 'a_verifier') etapes = [
      '<strong>Suspendez l\'opération</strong> tant que le doute n\'est pas levé.',
      '<strong>Comparez</strong> la fiche officielle avec les pièces du client' + NB + ': date et lieu de naissance, nationalité.',
      '<strong>Homonyme' + NB + ':</strong> notez «' + NB + 'homonyme écarté' + NB + '» et conservez le rapport au dossier.',
      '<strong>Doute persistant' + NB + ':</strong> adressez une déclaration d\'homonymie à la DG Trésor.'];
    else etapes = [
      '<strong>Conservez le rapport</strong> dans le dossier du client' + NB + ': il prouve le contrôle.',
      '<strong>Contrôlez aussi</strong> les bénéficiaires effectifs et les mandataires du client.',
      '<strong>Refaites le contrôle</strong> avant toute nouvelle opération et après chaque mise à jour du registre.'];
    if (panne && niveau === 'aucune') etapes.push('<strong>Registre hors ligne' + NB + ':</strong> vérifiez aussi les <a href="' + LIENS.ue + '" target="_blank" rel="noopener">listes de l\'UE</a> et de l\'<a href="' + LIENS.onu + '" target="_blank" rel="noopener">ONU</a>.');
    var liens = '<div class="eg-liens">' +
      (niveau !== 'aucune' && panne ? '<p class="eg-hors-ligne">Le site de la DG Trésor étant hors ligne, comparez aussi avec la <a href="' + LIENS.ue + '" target="_blank" rel="noopener">carte des sanctions de l\'UE</a> ou la <a href="' + LIENS.onu + '" target="_blank" rel="noopener">liste de l\'ONU</a>.</p>' : '') +
      (niveau !== 'aucune' ? '<p>' + lienExt(LIENS.dgt, 'Formulaires de déclaration (gel, homonymie)') + '</p>' +
        '<ul><li><a href="mailto:sanctions-gel-avoirs@dgtresor.gouv.fr">sanctions-gel-avoirs@dgtresor.gouv.fr</a><br>régimes UE et ONU, hors terrorisme</li>' +
        '<li><a href="mailto:liste-nationale@dgtresor.gouv.fr">liste-nationale@dgtresor.gouv.fr</a><br>mesures nationales et terrorisme</li></ul>' : '') +
      '<p>' + lienExt(LIENS.lignes, 'Lignes directrices ACPR et DG Trésor (16' + NB + 'mars 2026)') + '</p></div>';
    return '<aside class="eg-afaire"><h3>Ce que vous devez faire</h3><ol>' + etapes.map(function (e) { return '<li>' + e + '</li>'; }).join('') + '</ol>' + liens + '</aside>';
  }
  function blocProches(proches, query) {
    if (!proches.length) return '';
    var n = proches.length;
    return '<details class="eg-proches"><summary>' + ICO.chevron + '<span><span class="eg-proches-titre">' + n + ' autre' + (n > 1 ? 's' : '') + ' nom' + (n > 1 ? 's' : '') +
      ' proche' + (n > 1 ? 's' : '') + ', sans rapport probable</span><span class="eg-proches-sous">Seule une partie du nom concorde, ou le prénom diffère. ' + (n > 1 ? 'Ils figurent' : 'Il figure') + ' aussi dans le rapport.</span></span></summary><ul>' +
      proches.map(function (p) {
        return '<li><strong>' + esc(p.nom) + '</strong><span>' + TYPES[p.type] + (datesRegistre(p.naissance).length ? ' · ' + esc(datesRegistre(p.naissance).join(' ou ')) : '') + '</span><span>' + esc(p.motif) + '</span>' +
          '<span>' + lienExt(p.lien, 'Fiche') + '</span></li>';
      }).join('') + '</ul></details>';
  }

  var MAX_CARTES = 5;
  function afficherUnitaire(tout) {
    var u = etat.unitaire, res = u.res, query = u.query;
    var cartes = res.resultats.slice(0, tout ? res.resultats.length : MAX_CARTES);
    var reste = res.resultats.length - cartes.length;
    zoneUn.innerHTML =
      '<hr class="eg-sep">' +
      '<div class="eg-verdict eg-verdict--' + res.niveau + '" tabindex="-1"><div class="eg-verdict-texte">' +
        (res.niveau === 'aucune' ? ICO.bouclier : res.niveau === 'forte' ? ICO.alerte : ICO.loupe) +
        '<div><p class="eg-verdict-titre">' + titreVerdict(res, query) + '</p><p class="eg-verdict-sous">' + sousVerdict(res, query) + '</p></div></div>' +
        '<div class="eg-actions"><button type="button" class="eg-btn eg-btn--rouge eg-pdf">Exporter le rapport (PDF)</button>' +
        '<button type="button" class="eg-btn eg-btn--texte eg-nouveau">Nouveau contrôle</button></div></div>' +
      (res.resultats.length ? '<div class="eg-grille"><div class="eg-cartes">' + cartes.map(function (r, i) { return carte(r, query, i); }).join('') +
        (reste > 0 ? '<button type="button" class="eg-btn eg-btn--ligne eg-plus-res">Voir ' + reste + ' autre' + (reste > 1 ? 's' : '') + ' correspondance' + (reste > 1 ? 's' : '') + '</button>' : '') +
        '</div>' + aFaire(res.niveau) + '</div>' : '<div class="eg-grille">' + aFaire('aucune') + '</div>') +
      blocProches(res.proches, query);
    piedDePage(u.at);
    zoneUn.querySelector('.eg-pdf').addEventListener('click', function () { rapportUnitaire(); });
    zoneUn.querySelector('.eg-nouveau').addEventListener('click', function () {
      form.reset(); form.querySelector('input[value=P]').dispatchEvent(new Event('change'));
      zoneUn.innerHTML = ''; etat.unitaire = null; piedDePage(); form.nom.focus();
    });
    var plus = zoneUn.querySelector('.eg-plus-res');
    if (plus) plus.addEventListener('click', function () { afficherUnitaire(true); });
    zoneUn.querySelectorAll('.eg-carte input[type=radio]').forEach(function (r) {
      r.addEventListener('change', function () {
        var id = r.closest('.eg-carte').getAttribute('data-id');
        var d = u.decisions[id] = u.decisions[id] || {};
        d.choix = r.value; d.date = new Date();
      });
    });
    zoneUn.querySelectorAll('.eg-carte textarea').forEach(function (t) {
      t.addEventListener('input', function () {
        var id = t.getAttribute('data-com');
        var d = u.decisions[id] = u.decisions[id] || {};
        d.commentaire = t.value;
      });
    });
    if (!tout) zoneUn.querySelector('.eg-verdict').focus({ preventScroll: true });
    var v = zoneUn.querySelector('.eg-verdict');
    if (!tout && v.getBoundingClientRect().top > window.innerHeight * 0.7) v.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* ---------- Fichier clients ---------- */
  q('.eg-modele').addEventListener('click', function (ev) {
    ev.preventDefault();
    telecharger('﻿nom;prénom;date de naissance;nationalité\nDUPONT;Marie;14/03/1985;France\nMARTIN;Jean-Pierre;1962;\nSARL EXEMPLE;;;France\n',
      'modele-controle-gel-des-avoirs.csv', 'text/csv;charset=utf-8');
  });
  var labelFichier = q('.eg-depot-actions label');
  labelFichier.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); inputFichier.click(); } });
  inputFichier.addEventListener('change', function () { if (inputFichier.files[0]) lireFichier(inputFichier.files[0]); inputFichier.value = ''; });
  ['dragenter', 'dragover'].forEach(function (t) { depot.addEventListener(t, function (ev) { ev.preventDefault(); depot.classList.add('eg-survol'); }); });
  ['dragleave', 'drop'].forEach(function (t) { depot.addEventListener(t, function (ev) { ev.preventDefault(); depot.classList.remove('eg-survol'); }); });
  depot.addEventListener('drop', function (ev) { var f = ev.dataTransfer && ev.dataTransfer.files[0]; if (f) lireFichier(f); });

  function messageFichier(texte) { zoneFichier.innerHTML = '<div class="eg-verdict eg-verdict--a_verifier"><div class="eg-verdict-texte">' + ICO.info + '<div><p class="eg-verdict-sous" style="margin:0">' + texte + '</p></div></div></div>'; }

  function lireFichier(f) {
    if (!index) { messageFichier('Le registre est encore en cours de chargement. Réessayez dans un instant.'); return; }
    var nom = f.name || 'fichier';
    if (/\.xls$/i.test(nom)) { messageFichier('Le format .xls n\'est pas pris en charge' + NB + ': enregistrez le fichier au format .xlsx ou CSV, puis recommencez.'); return; }
    if (f.size > 25 * 1024 * 1024) { messageFichier('Fichier trop volumineux (plus de 25' + NB + 'Mo). Découpez-le en plusieurs fichiers.'); return; }
    var lecteur = new FileReader();
    lecteur.onerror = function () { messageFichier('Le fichier n\'a pas pu être lu.'); };
    lecteur.onload = function () {
      var buf = lecteur.result;
      var excel = /\.xlsx$/i.test(nom) || (new Uint8Array(buf.slice(0, 2))[0] === 0x50 && new Uint8Array(buf.slice(0, 2))[1] === 0x4b);
      var p = excel ? M.lireXlsx(buf) : Promise.resolve(M.tableauCSV(M.decoderTexte(buf)));
      p.then(function (rows) { traiterTableau(rows, nom); }).catch(function () {
        messageFichier(excel ? 'Le classeur Excel n\'a pas pu être lu. Enregistrez-le au format CSV, puis recommencez.' : 'Le fichier n\'a pas pu être lu.');
      });
    };
    lecteur.readAsArrayBuffer(f);
  }

  function traiterTableau(rows, nomFichier) {
    var t = M.lignesDepuisTableau(rows);
    if (!t.lignes.length) { messageFichier('Aucune ligne lisible. Vérifiez que le fichier contient une colonne «' + NB + 'nom' + NB + '».'); return; }
    if (t.lignes.length > 50000) { messageFichier('Le fichier compte plus de 50' + NB + '000 lignes. Découpez-le en plusieurs fichiers.'); return; }
    var F = etat.fichier = { at: new Date(), nom: nomFichier, colonnes: t.colonnes, parPosition: t.parPosition, lignes: t.lignes, fait: 0, decisions: {},
      filtre: 'alertes', cherche: '', limite: 100 };
    afficherFichier();
    var i = 0, debut = Date.now();
    (function etape() {
      var fin = Math.min(i + 60, F.lignes.length);
      for (; i < fin; i++) {
        var l = F.lignes[i];
        l.res = M.controle(index, { type: l.type, nom: l.nom, prenom: l.prenom, naissance: l.naissance, nationalite: l.nationalite }, { max: 5 });
      }
      F.fait = i;
      if (etat.fichier !== F) return;
      if (i < F.lignes.length) { majProgression(); setTimeout(etape, 0); }
      else {
        F.at = new Date();
        F.filtre = compter(F).alertes ? 'alertes' : 'tous';
        afficherFichier();
        var c = compter(F);
        track('outil_utilise', { mode: 'fichier', lignes: F.lignes.length, alertes: c.alertes, duree_ms: Date.now() - debut });
      }
    })();
  }
  function compter(F) {
    var c = { total: F.lignes.length, forte: 0, a_verifier: 0, aucune: 0, alertes: 0, aDecider: 0 };
    F.lignes.forEach(function (l, i) {
      if (!l.res) return;
      c[l.res.niveau]++;
      if (l.res.niveau !== 'aucune') { c.alertes++; if (!F.decisions[i]) c.aDecider++; }
    });
    return c;
  }
  function majProgression() {
    var F = etat.fichier, b = zoneFichier.querySelector('.eg-barre span'), t = zoneFichier.querySelector('.eg-progres-texte');
    if (b) b.style.width = Math.round(F.fait / F.lignes.length * 100) + '%';
    if (t) t.textContent = 'Contrôle en cours' + NB + ': ' + grouper(F.fait) + ' / ' + grouper(F.lignes.length) + ' clients';
  }
  function colonnesTexte(F) {
    if (F.parPosition) return 'pas d\'en-tête reconnu' + NB + ': lecture par position (nom, prénom, date de naissance)';
    var noms = { nom: 'nom', prenom: 'prénom', naissance: 'date de naissance', nationalite: 'nationalité', type: 'type' };
    return 'colonnes reconnues' + NB + ': ' + Object.keys(noms).filter(function (k) { return F.colonnes[k] != null; }).map(function (k) { return noms[k]; }).join(', ');
  }
  function enTeteFichier(F) {
    return '<div class="eg-depot">' +
      '<div class="eg-depot-info">' + ICO.fichier + '<div><p class="eg-depot-titre">' + esc(F.nom) + '</p><p class="eg-depot-sous">' + grouper(F.lignes.length) + NB + 'client' + (F.lignes.length > 1 ? 's' : '') + ' · ' + colonnesTexte(F) + '</p></div></div>' +
      '<div class="eg-depot-actions"><button type="button" class="eg-btn eg-btn--ligne eg-changer">Changer de fichier</button><a href="#" class="eg-modele2">Télécharger un modèle</a></div></div>';
  }
  function afficherFichier() {
    var F = etat.fichier;
    depot.hidden = true;
    if (F.fait < F.lignes.length) {
      zoneFichier.innerHTML = enTeteFichier(F) + '<div class="eg-progres"><span class="eg-progres-texte"></span><div class="eg-barre"><span></span></div></div>';
      majProgression(); brancherEnTete(); return;
    }
    var c = compter(F);
    var verdict = c.forte ? 'forte' : c.a_verifier ? 'a_verifier' : 'aucune';
    var titre = c.forte ? c.forte + ' correspondance' + (c.forte > 1 ? 's' : '') + ' forte' + (c.forte > 1 ? 's' : '') + NB + ': ne réalisez aucune opération avec ' + (c.forte > 1 ? 'ces clients' : 'ce client') + ' avant vérification'
      : c.a_verifier ? c.a_verifier + ' client' + (c.a_verifier > 1 ? 's' : '') + ' à vérifier' : 'Aucune correspondance sur ' + grouper(c.total) + ' client' + (c.total > 1 ? 's' : '');
    zoneFichier.innerHTML = enTeteFichier(F) +
      '<div class="eg-verdict eg-verdict--' + verdict + '" tabindex="-1"><div class="eg-verdict-texte">' + (verdict === 'aucune' ? ICO.bouclier : verdict === 'forte' ? ICO.alerte : ICO.loupe) +
      '<div><p class="eg-verdict-titre">' + titre + '</p><p class="eg-verdict-sous">' + (c.alertes ? 'Pour chaque alerte, comparez la fiche officielle puis confirmez ou écartez la correspondance' + NB + ': vos décisions figurent dans le rapport.' :
        'Contrôle fait sur la version du registre du ' + horodatage(version) + '. Conservez le rapport comme preuve du contrôle.') + '</p></div></div></div>' +
      '<div class="eg-tuiles">' + tuile('total', c.total, 'client' + (c.total > 1 ? 's' : '') + ' contrôlé' + (c.total > 1 ? 's' : '')) + tuile('aucune', c.aucune, 'sans correspondance') +
      tuile('a_verifier', c.a_verifier, 'à vérifier') + tuile('forte', c.forte, 'correspondance' + (c.forte > 1 ? 's' : '') + ' forte' + (c.forte > 1 ? 's' : '')) + '</div>' +
      '<div class="eg-barre-outils"><div class="eg-filtres" role="group" aria-label="Filtrer les clients">' +
      filtre('alertes', 'Alertes (' + grouper(c.alertes) + ')') + filtre('a_decider', 'Décisions à prendre (' + grouper(c.aDecider) + ')') + filtre('tous', 'Tous les clients (' + grouper(c.total) + ')') +
      '</div><label class="eg-cherche">Rechercher<input type="search" class="eg-recherche" placeholder="Nom du client" value="' + esc(F.cherche) + '"></label></div>' +
      '<div class="eg-liste"></div>' +
      '<div class="eg-exports"><p>Le rapport reprend la version du registre, la date du contrôle, les ' + grouper(c.total) + NB + 'clients contrôlés et vos décisions. Conservez-le avec votre dossier LCB-FT.</p>' +
      '<div><button type="button" class="eg-btn eg-btn--corail eg-pdf">Exporter le rapport (PDF)</button><button type="button" class="eg-btn eg-btn--ligne eg-csv">Exporter les résultats (CSV)</button></div></div>';
    brancherEnTete();
    zoneFichier.querySelectorAll('.eg-filtres button').forEach(function (b) {
      b.addEventListener('click', function () { F.filtre = b.getAttribute('data-f'); F.limite = 100; majFiltres(); afficherListe(); });
    });
    zoneFichier.querySelector('.eg-recherche').addEventListener('input', function (ev) { F.cherche = ev.target.value; F.limite = 100; afficherListe(); });
    zoneFichier.querySelector('.eg-pdf').addEventListener('click', rapportFichier);
    zoneFichier.querySelector('.eg-csv').addEventListener('click', exporterCSV);
    afficherListe();
    zoneFichier.querySelector('.eg-verdict').focus({ preventScroll: true });
    piedDePage(F.at);
  }
  function brancherEnTete() {
    zoneFichier.querySelector('.eg-changer').addEventListener('click', function () { inputFichier.click(); });
    zoneFichier.querySelector('.eg-modele2').addEventListener('click', function (ev) { ev.preventDefault(); q('.eg-modele').click(); });
  }
  function tuile(k, n, lib) { return '<div class="eg-tuile eg-tuile--' + k + '"><b>' + grouper(n) + '</b><span>' + lib + '</span></div>'; }
  function filtre(k, lib) { return '<button type="button" data-f="' + k + '" aria-pressed="' + (etat.fichier.filtre === k) + '">' + lib + '</button>'; }
  function majFiltres() {
    var F = etat.fichier, c = compter(F);
    zoneFichier.querySelectorAll('.eg-filtres button').forEach(function (b) {
      var k = b.getAttribute('data-f');
      b.setAttribute('aria-pressed', F.filtre === k);
      if (k === 'a_decider') b.textContent = 'Décisions à prendre (' + grouper(c.aDecider) + ')';
    });
  }
  function chipNiveau(n) { return '<span class="eg-res-chip eg-chip--' + n + '">' + (n === 'aucune' ? 'Aucune' : NIVEAUX[n]) + '</span>'; }
  function ligneHTML(l, i) {
    var F = etat.fichier, r = l.res, best = r.resultats[0], dec = F.decisions[i];
    var client = '<th scope="row">' + esc([l.nom, l.prenom].filter(Boolean).join(' ')) + '<span style="display:block;font-weight:500;font-size:13px;color:#55606B">' +
      (r.type === 'M' ? 'Société' : 'Ligne ' + l.ligne) + '</span></th>';
    var corr = '—', decision = '—';
    if (best) {
      corr = '<div class="eg-corr"><strong>' + esc(best.nom) + '</strong><span>' + [TYPES[best.type]].concat(datesRegistre(best.naissance).length ? ['Naissance' + NB + ': ' + datesRegistre(best.naissance).join(' ou ')] : [])
        .concat(best.regimes.map(function (x) { return REGIMES[x] || x; })).map(esc).join(' · ') + '</span><small>' + esc(best.motif) + ' · ' + lienExt(best.lien, 'fiche') + '</small></div>';
      if (r.resultats.length > 1) corr += '<details class="eg-autres"><summary>+' + NB + (r.resultats.length - 1) + ' autre' + (r.resultats.length > 2 ? 's' : '') + '</summary><ul>' +
        r.resultats.slice(1).map(function (x) { return '<li>' + esc(x.nom) + ' (' + NIVEAUX[x.niveau].toLowerCase() + ', ' + esc(x.motif.toLowerCase()) + ')</li>'; }).join('') + '</ul></details>';
      decision = dec ? '<div class="eg-dec-faite"><b class="eg-conc eg-conc--' + (dec.choix === 'confirmee' ? 'ko' : 'ok') + '">' + (dec.choix === 'confirmee' ? ICO.alerte.replace(/22/g, '16') : ICO.ok) + DECISIONS[dec.choix] + '</b>' +
        '<small>' + (dec.date.toDateString() === new Date().toDateString() ? 'Aujourd\'hui' : dateLongue(dec.date)) + ' à ' + heure(dec.date) + ' · <button type="button" data-annule="' + i + '">modifier</button></small></div>'
        : '<div class="eg-dec-btns"><button type="button" class="eg-dec-confirmer" data-dec="confirmee" data-i="' + i + '">Confirmer</button><button type="button" class="eg-dec-ecarter" data-dec="homonyme" data-i="' + i + '">Écarter</button></div>';
    }
    return '<tr>' + client + '<td data-l="Né(e) le">' + (l.naissance ? esc(l.naissance) : '—') + '</td><td data-l="Résultat">' + chipNiveau(r.niveau) + '</td><td class="eg-pleine" data-l="Correspondance dans le registre">' + corr +
      '</td><td class="eg-pleine" data-l="Décision">' + decision + '</td></tr>';
  }
  function lignesFiltrees() {
    var F = etat.fichier, cherche = M.normalize(F.cherche), rang = { forte: 0, a_verifier: 1, aucune: 2 };
    var l = F.lignes.map(function (x, i) { return { l: x, i: i }; }).filter(function (o) {
      var n = o.l.res.niveau;
      if (F.filtre === 'alertes' && n === 'aucune') return false;
      if (F.filtre === 'a_decider' && (n === 'aucune' || F.decisions[o.i])) return false;
      if (cherche && M.normalize(o.l.nom + ' ' + o.l.prenom).indexOf(cherche) < 0) return false;
      return true;
    });
    return l.sort(function (a, b) { return (rang[a.l.res.niveau] - rang[b.l.res.niveau]) || a.i - b.i; });
  }
  function afficherListe() {
    var F = etat.fichier, zone = zoneFichier.querySelector('.eg-liste'), l = lignesFiltrees();
    if (!l.length) {
      zone.innerHTML = '<div class="eg-vide">' + (F.cherche ? 'Aucun client ne correspond à cette recherche.' : F.filtre === 'a_decider' ? 'Toutes les alertes ont une décision.' : F.filtre === 'alertes' ? 'Aucune alerte dans ce fichier.' : 'Aucun client.') + '</div>';
      return;
    }
    var vis = l.slice(0, F.limite);
    zone.innerHTML = '<table class="eg-table"><thead><tr><th scope="col" style="width:18%">Client</th><th scope="col" style="width:11%">Né(e) le</th><th scope="col" style="width:15%">Résultat</th>' +
      '<th scope="col" style="width:35%">Correspondance dans le registre</th><th scope="col" style="width:21%">Décision</th></tr></thead><tbody>' +
      vis.map(function (o) { return ligneHTML(o.l, o.i); }).join('') + '</tbody></table>' +
      (l.length > vis.length ? '<button type="button" class="eg-btn eg-btn--ligne eg-plus" style="margin-top:12px">Afficher ' + grouper(Math.min(100, l.length - vis.length)) + ' lignes de plus (' + grouper(l.length - vis.length) + ' restantes)</button>' : '');
    zone.querySelectorAll('[data-dec]').forEach(function (b) {
      b.addEventListener('click', function () { F.decisions[b.getAttribute('data-i')] = { choix: b.getAttribute('data-dec'), date: new Date() }; majFiltres(); afficherListe(); });
    });
    zone.querySelectorAll('[data-annule]').forEach(function (b) {
      b.addEventListener('click', function () { delete F.decisions[b.getAttribute('data-annule')]; majFiltres(); afficherListe(); });
    });
    var plus = zone.querySelector('.eg-plus');
    if (plus) plus.addEventListener('click', function () { F.limite += 100; afficherListe(); });
  }

  /* ---------- Exports ---------- */
  function telecharger(contenu, nom, type) {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([contenu], { type: type }));
    a.download = nom; document.body.appendChild(a); a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }
  function horodatageFichier(d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + '-' + p(d.getHours()) + 'h' + p(d.getMinutes()); }
  function exporterCSV() {
    var F = etat.fichier, cell = function (v) { v = String(v == null ? '' : v); return /[;"\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    var head = ['ligne', 'nom', 'prénom', 'date de naissance', 'nationalité', 'résultat', 'correspondance au registre', 'identifiant registre', 'régimes', 'motif', 'autres correspondances', 'décision', 'date de la décision'];
    var out = [head.join(';')];
    F.lignes.forEach(function (l, i) {
      var r = l.res, b = r.resultats[0], d = F.decisions[i];
      out.push([l.ligne, l.nom, l.prenom, l.naissance, l.nationalite, NIVEAUX[r.niveau], b ? b.nom : '', b ? b.id : '', b ? b.regimes.map(function (x) { return REGIMES[x] || x; }).join(', ') : '',
        b ? b.motif : '', r.resultats.slice(1).map(function (x) { return x.nom; }).join(' | '), d ? DECISIONS[d.choix] : '', d ? d.date.toLocaleString('fr-FR') : ''].map(cell).join(';'));
    });
    telecharger('﻿' + out.join('\r\n') + '\r\n', 'controle-gel-des-avoirs-' + horodatageFichier(F.at) + '.csv', 'text/csv;charset=utf-8');
    track('outil_export', { format: 'csv' });
  }

  var STYLE_RAPPORT = '@page{size:A4;margin:16mm 14mm}*{box-sizing:border-box}body{font:11.5px/1.45 "Plus Jakarta Sans",Arial,sans-serif;color:#1F2A37;margin:0;' +
    '-webkit-print-color-adjust:exact;print-color-adjust:exact}table{font-size:inherit}' +
    'h1{font-size:19px;margin:0 0 4px;color:#111E35}h2{font-size:14px;margin:18px 0 8px;color:#111E35}h3{font-size:13px;margin:12px 0 6px;color:#111E35}' +
    '.meta{border:1px solid #E6DED2;border-radius:8px;padding:10px 12px;margin:12px 0}.meta p{margin:2px 0}' +
    '.alerte{background:#FFF4E5;border:1px solid #F5D3A3;color:#5C3200;border-radius:8px;padding:8px 12px;margin:8px 0}' +
    '.v{font-weight:800;font-size:14px;border-radius:8px;padding:8px 12px;margin:10px 0}.v-forte{background:#FDECEA;color:#8A1C14}.v-a_verifier{background:#FFF1DD;color:#7A4200}.v-aucune{background:#E8F5EC;color:#1D6B3A}' +
    'table{border-collapse:collapse;width:100%;margin:6px 0 10px}th,td{border:1px solid #D9D2C6;padding:5px 7px;text-align:left;vertical-align:top}thead th{background:#F4EEE4}' +
    'tr{page-break-inside:avoid}.dec{border:1px solid #E6DED2;border-radius:8px;padding:8px 12px;margin:6px 0 14px}.small{font-size:10px;color:#55606B}.sign{margin-top:24px;display:flex;gap:40px}.sign div{flex:1;border-top:1px solid #999;padding-top:4px}';
  function enTeteRapport(at, extra) {
    return '<h1>Rapport de contrôle' + NB + ': registre national des gels des avoirs</h1>' +
      '<div class="meta"><p><strong>Date du contrôle' + NB + ':</strong> ' + horodatage(at) + '</p>' +
      '<p><strong>Version du registre (DG Trésor)' + NB + ':</strong> ' + horodatage(version) + ', ' + grouper(nbEntrees) + ' personnes, entités et navires</p>' + (extra || '') + '</div>' +
      (panne ? '<div class="alerte"><strong>Registre de la DG Trésor hors ligne depuis le ' + dateLongue(panne) + '.</strong> Les mesures publiées depuis la version ci-dessus ne sont pas couvertes par ce contrôle' + NB + ': vérifiez aussi la liste de l\'Union européenne (sanctionsmap.eu) et celle du Conseil de sécurité de l\'ONU (scsanctions.un.org).</div>' : '');
  }
  var PIED_RAPPORT = '<h2>Méthode</h2><p>Rapprochement approché sur le registre national des gels (mesures de l\'Union européenne, des Nations unies et nationales)' + NB + ': accents, casse et ordre des mots ignorés, ' +
    'translittérations et alias du registre pris en compte. Le nom de famille doit concorder' + NB + '; les prénoms, la date de naissance complète et la nationalité sont comparés séparément. ' +
    '«' + NB + 'Correspondance forte' + NB + '»' + NB + ': nom et prénom concordants, sans élément contraire. «' + NB + 'À vérifier' + NB + '»' + NB + ': nom concordant avec un prénom, une date ou une nationalité qui diffère ou manque. ' +
    'Une correspondance n\'est pas une preuve' + NB + ': comparez la fiche officielle et les pièces d\'identité du client.</p>' +
    '<div class="sign"><div>Contrôle réalisé par (nom, fonction)</div><div>Visa du responsable LCB-FT</div></div>' +
    '<p class="small" style="margin-top:18px">Outil gratuit de L\'École des courtiers (ecoledescourtiers.fr). Données' + NB + ': registre national des gels, direction générale du Trésor, Licence Ouverte 2.0. ' +
    'Aide au filtrage' + NB + ': ne remplace pas le dispositif de contrôle interne de l\'organisme (lignes directrices conjointes ACPR et DG Trésor du 16 mars 2026).</p>';
  function tableRapport(r, query) {
    return '<table><thead><tr><th>Élément</th><th>Saisie</th><th>Registre</th><th>Concordance</th></tr></thead><tbody>' +
      lignesComparaison(r, query).map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + l[1] + '</td><td>' + l[2] + '</td><td>' + l[3].replace(/<svg[\s\S]*?<\/svg>/g, '') + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function rapportUnitaire() {
    var u = etat.unitaire, res = u.res, query = u.query;
    var saisie = query.type === 'M' ? 'Société ou association' + NB + ': ' + esc(query.nom) + (query.nationalite ? ', pays' + NB + ': ' + esc(query.nationalite) : '')
      : 'Personne' + NB + ': ' + esc([query.nom, query.prenom].filter(Boolean).join(' ')) + (query.naissance ? ', date de naissance' + NB + ': ' + esc(dateSaisie(query.naissance)) : '') + (query.nationalite ? ', nationalité' + NB + ': ' + esc(query.nationalite) : '');
    var html = enTeteRapport(u.at, '<p><strong>Client contrôlé' + NB + ':</strong> ' + saisie + '</p>') +
      '<div class="v v-' + res.niveau + '">' + titreVerdict(res, query) + '</div>';
    if (res.resultats.length) {
      html += '<h2>Correspondances (' + res.resultats.length + ')</h2>' + res.resultats.map(function (r) {
        var d = u.decisions[r.id] || {};
        return '<h3>' + esc(r.nom) + ' · ' + NIVEAUX[r.niveau] + '</h3><p>' + TYPES[r.type] + ' · ' + r.regimes.map(function (x) { return REGIMES[x] || x; }).join(', ') + ' · identifiant registre ' + r.id + ' · ' + esc(r.motif) + '</p>' +
          tableRapport(r, query) + '<div class="dec"><strong>Décision' + NB + ':</strong> ' + (d.choix ? DECISIONS[d.choix] + ' (' + horodatage(d.date) + ')' : 'non renseignée') +
          '<br><strong>Commentaire' + NB + ':</strong> ' + (d.commentaire ? esc(d.commentaire) : '—') + '</div>';
      }).join('');
    }
    if (res.proches.length) html += '<h2>Noms proches, sans rapport probable (' + res.proches.length + ')</h2><table><thead><tr><th>Nom au registre</th><th>Type</th><th>Naissance</th><th>Motif</th></tr></thead><tbody>' +
      res.proches.map(function (p) { return '<tr><td>' + esc(p.nom) + '</td><td>' + TYPES[p.type] + '</td><td>' + esc(datesRegistre(p.naissance).join(' ou ') || '—') + '</td><td>' + esc(p.motif) + '</td></tr>'; }).join('') + '</tbody></table>';
    imprimer(html + PIED_RAPPORT, 'Rapport gel des avoirs ' + horodatageFichier(u.at));
    track('outil_export', { format: 'pdf', mode: 'unitaire' });
  }
  function rapportFichier() {
    var F = etat.fichier, c = compter(F);
    var html = enTeteRapport(F.at, '<p><strong>Fichier contrôlé' + NB + ':</strong> ' + esc(F.nom) + ', ' + grouper(c.total) + ' clients</p>') +
      '<div class="v v-' + (c.forte ? 'forte' : c.a_verifier ? 'a_verifier' : 'aucune') + '">' + grouper(c.forte) + ' correspondance(s) forte(s) · ' + grouper(c.a_verifier) + ' à vérifier · ' + grouper(c.aucune) + ' sans correspondance</div>';
    var alertes = F.lignes.map(function (l, i) { return { l: l, i: i }; }).filter(function (o) { return o.l.res.niveau !== 'aucune'; });
    if (alertes.length) html += '<h2>Alertes et décisions (' + alertes.length + ')</h2><table><thead><tr><th>Ligne</th><th>Client</th><th>Né(e) le</th><th>Résultat</th><th>Correspondance au registre</th><th>Décision</th></tr></thead><tbody>' +
      alertes.map(function (o) {
        var l = o.l, b = l.res.resultats[0], d = F.decisions[o.i];
        return '<tr><td>' + l.ligne + '</td><td>' + esc([l.nom, l.prenom].filter(Boolean).join(' ')) + '</td><td>' + esc(l.naissance || '—') + '</td><td>' + NIVEAUX[l.res.niveau] + '</td><td>' +
          esc(b.nom) + ' (id ' + b.id + ')<br><span class="small">' + esc(b.motif) + (l.res.resultats.length > 1 ? ' · ' + (l.res.resultats.length - 1) + ' autre(s)' : '') + '</span></td><td>' +
          (d ? DECISIONS[d.choix] + '<br><span class="small">' + horodatage(d.date) + '</span>' : 'À prendre') + '</td></tr>';
      }).join('') + '</tbody></table>';
    html += '<h2>Clients sans correspondance (' + grouper(c.aucune) + ')</h2><p>' + F.lignes.filter(function (l) { return l.res.niveau === 'aucune'; })
      .map(function (l) { return esc([l.nom, l.prenom].filter(Boolean).join(' ')); }).join(' · ') + '</p>';
    imprimer(html + PIED_RAPPORT, 'Rapport gel des avoirs ' + horodatageFichier(F.at));
    track('outil_export', { format: 'pdf', mode: 'fichier' });
  }
  // Impression dans un cadre caché : pas de fenêtre surgissante, l'utilisateur choisit « Enregistrer au format PDF ».
  function imprimer(corps, titre) {
    var anc = document.getElementById('eg-cadre-rapport'); if (anc) anc.remove();
    var f = document.createElement('iframe');
    f.id = 'eg-cadre-rapport'; f.setAttribute('aria-hidden', 'true'); f.tabIndex = -1;
    f.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0';
    document.body.appendChild(f);
    var d = f.contentWindow.document;
    d.open();
    d.write('<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>' + esc(titre) + '</title><style>' + STYLE_RAPPORT + '</style></head><body>' + corps + '</body></html>');
    d.close();
    var go = function () { try { f.contentWindow.focus(); f.contentWindow.print(); } catch (e) {} };
    if (d.readyState === 'complete') setTimeout(go, 50); else f.onload = go;
    if (root.hasAttribute('data-test')) window.EdcGelDernierRapport = corps;
  }
})();
