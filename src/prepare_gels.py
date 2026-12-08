#!/usr/bin/env python3
"""Télécharge le registre national des gels (DG Trésor) et produit le JSON allégé lu par le widget.

Usage : python3 prepare_gels.py sortie/gels.json
Sources : https://gels-avoirs.dgtresor.gouv.fr (Licence Ouverte 2.0)
Le script échoue (code 1) si le fichier semble anormal, pour ne jamais publier un registre vide.
"""
import json, os, re, sys, urllib.request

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


def main(out):
    req = urllib.request.Request(URL, headers={"User-Agent": "edc-outils/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        data = json.load(r)
    pub = data["Publications"]
    entries = [slim(e) for e in pub["PublicationDetail"]]
    if len(entries) < MIN_ENTRIES:
        sys.exit(f"Registre anormal : {len(entries)} entrées seulement")
    payload = {"v": pub["DatePublication"], "e": entries}
    os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
    with open(out, "w", encoding="utf-8") as f:
        json.dump(payload, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(entries)} entrées, version {pub['DatePublication']} -> {out}")


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "gels.json")
