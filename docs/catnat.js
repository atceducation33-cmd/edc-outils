/* Outil « Arrêtés de catastrophe naturelle par commune » — L'École des courtiers.
 * Points de montage :
 *   <div id="edc-catnat-search" data-exemples="Bordeaux,Nîmes,Nice"></div>  facultatif : recherche (dans le bandeau de la page)
 *   <div id="edc-catnat"></div>                                              résultats (et recherche si le bloc précédent est absent)
 * Données lues en direct depuis le navigateur : API Découpage administratif (geo.api.gouv.fr) et API Géorisques (base GASPAR).
 * Dépend de catnat-core.js (window.EdcCatnatCore).
 */
(function () {
  'use strict';
  var C = window.EdcCatnatCore;
  var res = document.getElementById('edc-catnat');
  if (!res || !C) return;
  var sMount = document.getElementById('edc-catnat-search') || res;
  var API_GEO = res.getAttribute('data-api-geo') || 'https://geo.api.gouv.fr';
  var API_CATNAT = res.getAttribute('data-api-catnat') || 'https://georisques.gouv.fr/api/v1/gaspar/catnat';
  var exemples = (sMount.getAttribute('data-exemples') || 'Bordeaux,Nîmes,Nice').split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  var courant = null, arretes = [], filtre = 'tous', tout = false, timer = null, choix = [], actif = -1;
  var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juill.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function today() { var d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function dCourt(iso) { if (!iso) return '—'; var p = iso.split('-'); return p[2] + '/' + p[1] + '/' + p[0]; }
  function jour(iso) { return +iso.slice(8) === 1 ? '1er' : String(+iso.slice(8)); }
  function dLong(iso) { if (!iso) return '—'; return jour(iso) + ' ' + MOIS[+iso.slice(5, 7) - 1] + ' ' + iso.slice(0, 4); }
  function periode(a) {
    if (!a.fin || a.fin === a.debut) return dLong(a.debut);
    var memeAn = a.debut.slice(0, 4) === a.fin.slice(0, 4), memeMois = memeAn && a.debut.slice(5, 7) === a.fin.slice(5, 7);
    if (memeMois) return jour(a.debut) + ' au ' + dLong(a.fin);
    if (memeAn) return jour(a.debut) + ' ' + MOIS[+a.debut.slice(5, 7) - 1] + ' au ' + dLong(a.fin);
    return dLong(a.debut) + ' au ' + dLong(a.fin);
  }
  function court(n) { var l = C.libelleNature(n); return /^Inondations/.test(l) ? 'Inondations' : l; }
  function track(name, params) { try { (window.dataLayer = window.dataLayer || []).push(Object.assign({ event: name }, params || {})); } catch (e) {} }

  /* ---------- Recherche ---------- */
  var box = document.createElement('div');
  box.className = 'edct';
  box.innerHTML = '<form class="edct-search" role="search" autocomplete="off">' +
    '<label class="edct-f" for="edct-cn-q">Commune ou code postal<input id="edct-cn-q" role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="edct-cn-list" placeholder="ex. Nîmes ou 30000"></label>' +
    '<button type="submit" class="edct-btn">Rechercher</button>' +
    '<ul id="edct-cn-list" class="edct-sug" role="listbox" hidden></ul></form>' +
    '<p class="edct-ex">Exemples : ' + exemples.map(function (e) { return '<button type="button" data-ex="' + esc(e) + '">' + esc(e) + '</button>'; }).join(' · ') + '</p>';
  if (sMount === res) { res.parentNode.insertBefore(box, res); }
  else { if (sMount.getAttribute('data-fond') !== 'clair') box.classList.add('on-dark'); sMount.appendChild(box); }
  res.classList.add('edct');
  var input = box.querySelector('input'), list = box.querySelector('ul'), form = box.querySelector('form');

  input.addEventListener('input', function () {
    clearTimeout(timer);
    var v = input.value.trim();
    if (v.length < 2) { fermer(); return; }
    timer = setTimeout(function () { chercher(v).then(montrer); }, 220);
  });
  input.addEventListener('keydown', function (ev) {
    if (list.hidden || !choix.length) return;
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); actif = (actif + (ev.key === 'ArrowDown' ? 1 : -1) + choix.length) % choix.length; marquer(); }
    else if (ev.key === 'Escape') fermer();
  });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (!list.hidden && choix.length) { selectionner(choix[actif >= 0 ? actif : 0]); return; }
    var v = input.value.trim();
    if (v.length >= 2) chercher(v).then(function (r) { if (r.length) selectionner(r[0]); else afficherMsg('Aucune commune trouvée pour « ' + esc(v) + ' ».'); });
  });
  box.querySelectorAll('[data-ex]').forEach(function (b) {
    b.addEventListener('click', function () { var v = b.getAttribute('data-ex'); input.value = v; chercher(v).then(function (r) { if (r.length) selectionner(r[0]); }); });
  });
  document.addEventListener('click', function (ev) { if (!box.contains(ev.target)) fermer(); });

  function chercher(v) {
    var p = /^\d{5}$/.test(v) ? 'codePostal=' + v : 'nom=' + encodeURIComponent(v) + '&boost=population&limit=8';
    return fetch(API_GEO + '/communes?' + p + '&fields=nom,code,codesPostaux,departement')
      .then(function (r) { return r.json(); }).then(function (r) { return (r || []).slice(0, 8); })
      .catch(function () { afficherMsg('La recherche de communes est momentanément indisponible.'); return []; });
  }
  function montrer(r) {
    choix = r; actif = -1;
    list.innerHTML = r.length ? r.map(function (c, i) {
      return '<li role="option" id="edct-cn-o' + i + '" data-i="' + i + '">' + esc(c.nom) + ' <small>(' + esc(c.departement ? c.departement.nom + ', ' + c.departement.code : c.code.slice(0, 2)) + (c.codesPostaux && c.codesPostaux[0] ? ' · ' + esc(c.codesPostaux[0]) : '') + ')</small></li>';
    }).join('') : '<li aria-disabled="true">Aucune commune trouvée</li>';
    list.hidden = false; input.setAttribute('aria-expanded', 'true');
    list.querySelectorAll('li[data-i]').forEach(function (li) { li.addEventListener('mousedown', function (ev) { ev.preventDefault(); selectionner(choix[+li.getAttribute('data-i')]); }); });
  }
  function marquer() {
    list.querySelectorAll('li[data-i]').forEach(function (li, i) { li.setAttribute('aria-selected', i === actif); });
    input.setAttribute('aria-activedescendant', actif >= 0 ? 'edct-cn-o' + actif : '');
  }
  function fermer() { list.hidden = true; input.setAttribute('aria-expanded', 'false'); }
  function afficherMsg(h) { res.innerHTML = '<div class="edct-msg warn">' + h + '</div>'; }

  /* ---------- Chargement des arrêtés ---------- */
  function selectionner(c) {
    fermer(); input.value = c.nom;
    courant = { nom: c.nom, code: c.code, dep: c.departement ? c.departement.code : c.code.slice(0, 2), depNom: c.departement ? c.departement.nom : '' };
    filtre = 'tous'; tout = false;
    res.innerHTML = '<div class="edct-msg">Recherche des arrêtés pour ' + esc(c.nom) + '…</div>';
    pages(c.code, 1, []).then(function (lignes) {
      arretes = C.normaliser(lignes); afficher();
      track('outil_utilise', { outil: 'catnat', departement: courant.dep, arretes: arretes.length });
    }).catch(function () {
      afficherMsg('La base GASPAR n\'a pas répondu. Réessayez dans un instant ou consultez <a href="https://www.georisques.gouv.fr" target="_blank" rel="noopener">georisques.gouv.fr</a>.');
    });
  }
  function pages(code, page, acc) {
    return fetch(API_CATNAT + '?code_insee=' + encodeURIComponent(code) + '&page=' + page + '&page_size=100')
      .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function (j) { acc = acc.concat(j.data || []); return page < (j.total_pages || 1) && page < 20 ? pages(code, page + 1, acc) : acc; });
  }

  /* ---------- Résultats ---------- */
  function afficher() {
    var t = today(), titre = esc(courant.nom) + ' (' + (courant.depNom ? esc(courant.depNom) + ', ' : '') + esc(courant.dep) + ')';
    if (!arretes.length) {
      res.innerHTML = '<div class="edct-card"><h2 style="font-size:26px">' + titre + '</h2><p style="margin:8px 0 0">Aucun arrêté de catastrophe naturelle n\'est enregistré pour cette commune dans la base GASPAR. Cela ne prouve pas l\'absence de risque. Pour une commune nouvelle, recherchez aussi les anciennes communes fusionnées.</p></div>';
      return;
    }
    var s = C.synthese(arretes, t), an1 = +t.slice(0, 4), an0 = s.premiereAnnee, max = 1, y;
    for (y = an0; y <= an1; y++) max = Math.max(max, s.parAnnee[y] || 0);
    var dl = C.delaiDeclaration(s.dernier && s.dernier.jo, t);
    var hist = '';
    for (y = an0; y <= an1; y++) { var n = s.parAnnee[y] || 0; hist += '<i' + (y > an1 - 10 ? ' class="hot"' : '') + ' style="height:' + (n ? Math.max(4, n / max * 100) : 0) + '%" title="' + y + ' : ' + n + ' arrêté' + (n > 1 ? 's' : '') + '"></i>'; }
    var axe = [0, 0.25, 0.5, 0.75, 1].map(function (f) { return '<span>' + Math.round(an0 + (an1 - an0) * f) + '</span>'; }).join('');
    var top = s.natures[0], nmax = top.n;
    var groupes = s.natures.slice(0, 2).map(function (x) { return { id: x.nature, lib: court(x.nature), n: x.n }; });
    var autres = s.total - groupes.reduce(function (a, g) { return a + g.n; }, 0);
    res.innerHTML = '<div class="edct-panel">' +
      '<div class="edct-head"><div><h2 style="font-size:26px">' + titre + '</h2><p style="margin:6px 0 0;font-size:16px;color:#3D4752"><strong style="color:#111E35">' + s.total + ' arrêté' + (s.total > 1 ? 's' : '') + '</strong> de catastrophe naturelle depuis ' + an0 + '</p></div>' +
      '<div class="edct-actions"><button type="button" class="edct-btn2" data-act="csv">Exporter en CSV</button><button type="button" class="edct-btn2" data-act="print">Imprimer</button><button type="button" class="edct-btn2" data-act="lien">Copier le lien</button></div></div>' +
      '<div class="edct-kpis">' +
      '<div class="edct-k"><div class="l">Publiés depuis 10 ans</div><div class="v" style="font-size:30px">' + s.dixAns + '</div><div class="s">arrêté' + (s.dixAns > 1 ? 's' : '') + '</div></div>' +
      '<div class="edct-k"><div class="l">Dernier arrêté au JO</div><div class="v">' + dLong(s.dernier.jo) + '</div><div class="s">' + esc(C.libelleNature(s.dernier.nature)) + '</div></div>' +
      '<div class="edct-k"><div class="l">Phénomène le plus fréquent</div><div class="v">' + esc(court(top.nature)) + '</div><div class="s">' + nmax + ' arrêté' + (nmax > 1 ? 's' : '') + ' sur ' + s.total + '</div></div>' +
      '<div class="edct-k ' + (dl.ouvert ? 'open' : 'closed') + '"><div class="l">Déclaration du sinistre</div><div class="v" style="font-size:18px">' + (dl.ouvert ? 'Jusqu\'au ' + dLong(dl.fin) : 'Délai clos le ' + dLong(dl.fin)) + '</div><div class="s">30 jours après la publication au JO</div></div>' +
      '</div>' +
      '<div class="edct-row"><div class="edct-box"><h3>Par phénomène</h3><div class="edct-nat">' + s.natures.map(function (x) {
        return '<div><span>' + esc(C.libelleNature(x.nature)) + '</span><em><i style="width:' + Math.max(4, x.n / nmax * 100).toFixed(0) + '%"></i></em><strong>' + x.n + '</strong></div>';
      }).join('') + '</div></div>' +
      '<div class="edct-box" style="flex:1.4 1 420px"><div class="edct-head" style="margin-bottom:14px"><h3 style="margin:0">Par année de l\'événement</h3><span style="display:flex;align-items:center;gap:6px;font-size:13px;color:#3D4752"><i style="width:12px;height:12px;background:#D9623F;border-radius:3px;display:inline-block"></i>10 dernières années</span></div>' +
      '<div class="edct-hist" role="img" aria-label="Nombre d\'arrêtés par année de ' + an0 + ' à ' + an1 + '">' + hist + '</div><div class="edct-axis">' + axe + '</div></div></div>' +
      '<div><div class="edct-head" style="align-items:center;margin-bottom:12px"><h3 style="font-size:16px">Liste des arrêtés, du plus récent au plus ancien</h3>' +
      '<div class="edct-pills" role="group" aria-label="Filtrer par phénomène">' +
      '<button type="button" class="edct-pill dark" data-f="tous" aria-pressed="' + (filtre === 'tous') + '" style="font-size:13px;padding:8px 12px">Tous (' + s.total + ')</button>' +
      groupes.map(function (g) { return '<button type="button" class="edct-pill dark" data-f="' + esc(g.id) + '" aria-pressed="' + (filtre === g.id) + '" style="font-size:13px;padding:8px 12px">' + esc(g.lib) + ' (' + g.n + ')</button>'; }).join('') +
      (autres > 0 ? '<button type="button" class="edct-pill dark" data-f="autres" aria-pressed="' + (filtre === 'autres') + '" style="font-size:13px;padding:8px 12px">Autres (' + autres + ')</button>' : '') +
      '</div></div><div data-k="liste"></div></div>' +
      '<p class="edct-note" style="margin:0">Données : base GASPAR du ministère de la Transition écologique, via l\'API Géorisques, consultées le ' + dCourt(t) + '. Pour une commune nouvelle, vérifiez aussi les anciennes communes fusionnées. La publication de l\'arrêté au Journal officiel fait courir le délai de déclaration de 30 jours (article L. 125-2 du Code des assurances).</p></div>';
    res.querySelectorAll('[data-f]').forEach(function (b) {
      b.addEventListener('click', function () { filtre = b.getAttribute('data-f'); tout = false; res.querySelectorAll('[data-f]').forEach(function (x) { x.setAttribute('aria-pressed', x === b); }); liste(groupes); });
    });
    res.querySelector('[data-act=csv]').addEventListener('click', exporter);
    res.querySelector('[data-act=print]').addEventListener('click', function () { track('outil_export', { outil: 'catnat', format: 'impression' }); window.print(); });
    res.querySelector('[data-act=lien]').addEventListener('click', function (ev) {
      var u = location.origin + location.pathname + '?commune=' + courant.code, b = ev.currentTarget;
      (navigator.clipboard ? navigator.clipboard.writeText(u) : Promise.reject()).then(function () { b.textContent = 'Lien copié'; }, function () { window.prompt('Lien du résultat :', u); });
      track('outil_export', { outil: 'catnat', format: 'lien' });
    });
    liste(groupes);
  }

  function liste(groupes) {
    var ids = groupes.map(function (g) { return g.id; });
    var l = arretes.filter(function (a) { return filtre === 'tous' || (filtre === 'autres' ? ids.indexOf(a.nature) < 0 : a.nature === filtre); });
    var vis = tout ? l : l.slice(0, 5);
    var el = res.querySelector('[data-k=liste]');
    el.innerHTML = '<div class="edct-scroll"><table class="edct-t stack"><thead><tr><th scope="col" style="width:24%">Événement</th><th scope="col" style="width:28%">Phénomène</th><th scope="col" style="width:15%">Arrêté du</th><th scope="col" style="width:15%">Publié au JO</th><th scope="col" style="width:18%">Référence</th></tr></thead><tbody>' +
      vis.map(function (a) { return '<tr><td data-l="Événement">' + periode(a) + '</td><td data-l="Phénomène">' + esc(C.libelleNature(a.nature)) + '</td><td data-l="Arrêté du">' + dCourt(a.arrete) + '</td><td data-l="Publié au JO">' + dCourt(a.jo) + '</td><td data-l="Référence" style="color:#55606B">' + esc(a.ref) + '</td></tr>'; }).join('') +
      '</tbody></table></div>' + (l.length > vis.length ? '<button type="button" class="edct-more" data-k="plus">Afficher les ' + (l.length - vis.length) + ' autres arrêtés</button>' : '');
    var p = el.querySelector('[data-k=plus]');
    if (p) p.addEventListener('click', function () { tout = true; liste(groupes); });
  }

  function exporter() {
    var blob = new Blob([C.versCsv(arretes, courant)], { type: 'text/csv;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'arretes-catnat-' + courant.code + '.csv';
    document.body.appendChild(a); a.click(); a.remove();
    track('outil_export', { outil: 'catnat', format: 'csv' });
  }

  /* Lien partagé : ?commune=<code INSEE> */
  var code = new URLSearchParams(location.search).get('commune');
  if (code && /^[0-9AB]{5}$/i.test(code)) {
    fetch(API_GEO + '/communes/' + encodeURIComponent(code) + '?fields=nom,code,codesPostaux,departement')
      .then(function (r) { return r.json(); }).then(function (c) { if (c && c.code) selectionner(c); }).catch(function () {});
  }
})();
