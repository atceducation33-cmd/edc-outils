#!/usr/bin/env python3
"""Télécharge le registre national des gels (DG Trésor) et produit le JSON allégé lu par le widget.

Usage : python3 prepare_gels.py sortie/gels.json
Sources : https://gels-avoirs.dgtresor.gouv.fr (Licence Ouverte 2.0)
Le script échoue (code 1) si le fichier semble anormal, pour ne jamais publier un registre vide.
"""
import datetime, json, os, re, sys, urllib.request

URL = "https://gels-avoirs.dgtresor.gouv.fr/ApiPublic/api/v1/publication/derniere-publication-fichier-json"
NATURE = {"Personne physique": "P", "Personne morale": "M", "Navire": "N"}
MIN_ENTRIES = 5000  # le registre compte ~8 400 entrées au 07/12/2026


def values(detail, champ):
    return [v for r in detail if r.get("TypeChamp") == champ for v in (r.get("Valeur") or [])]


def regime(label):
    if re.search(r"Dispositif national", label, re.I):
        return "FR"
    if re.match(r"^\((UE|CE)\)", label):
        return "UE"
    return "ONU"


def slim(entry):
    d = entry.get("RegistreDetail") or []
    regs = {regime(v.get("FondementJuridiqueLabel") or "") for v in values(d, "FONDEMENT_JURIDIQUE")}
    if values(d, "REFERENCE_ONU"):
        regs.add("ONU")
    pays = [v.get("Pays") for v in values(d, "NATIONALITE") + values(d, "ADRESSE_PM") if v.get("Pays")]
    return {
        "i": entry["IdRegistre"],
        "t": NATURE.get(entry.get("Nature"), "?"),
        "n": entry.get("Nom") or "",
        "p": " ".join(v.get("Prenom", "") for v in values(d, "PRENOM")).strip(),
        "a": [v["Alias"] for v in values(d, "ALIAS") if v.get("Alias")],
        "d": ["-".join(x for x in (v.get("Annee"), v.get("Mois"), v.get("Jour")) if x) for v in values(d, "DATE_DE_NAISSANCE")],
        "c": sorted(set(pays)),
        "r": sorted(regs),
    }


def statut(out, erreur):
    """Fichier d'état lu par le widget : date du premier échec de téléchargement (null si tout va bien).
    Il ne change qu'au début et à la fin d'une panne, pour ne pas créer un commit à chaque passage."""
    chemin = os.path.join(os.path.dirname(out) or ".", "gels-statut.json")
    try:
        with open(chemin, encoding="utf-8") as f:
            etat = json.load(f)
    except (OSError, ValueError):
        etat = {}
    if erreur:
        if not etat.get("echec_depuis"):  # début de panne : on note la date et la cause, une seule fois
            etat = {"echec_depuis": datetime.datetime.now(datetime.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
                    "derniere_erreur": str(erreur)[:200]}
    else:
        etat = {"echec_depuis": None, "derniere_erreur": None}
    with open(chemin, "w", encoding="utf-8") as f:
        json.dump(etat, f, ensure_ascii=False)


def main(out):
    try:
        req = urllib.request.Request(URL, headers={"User-Agent": "edc-outils/1.0"})
        with urllib.request.urlopen(req, timeout=120) as r:
            data = json.load(r)
        pub = data["Publications"]
        entries = [slim(e) for e in pub["PublicationDetail"]]
        if len(entries) < MIN_ENTRIES:
            raise ValueError(f"Registre anormal : {len(entries)} entrées seulement")
    except Exception as e:  # registre injoignable ou anormal : on garde la version précédente
        statut(out, e)
        print(f"Échec du téléchargement, registre précédent conservé : {e}")
        return
    statut(out, None)
    payload = {"v": pub["DatePublication"], "e": entries}
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(entries)} entrées, version {pub['DatePublication']} -> {out}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "gels.json")
