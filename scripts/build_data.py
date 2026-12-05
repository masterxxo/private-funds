#!/usr/bin/env python3
"""Buduje .data/data.json z wyciągów bankowych CSV (Bank Millennium).

Użycie: python3 scripts/build_data.py [folder]   (domyślnie: ./bank – wczytuje wszystkie *.csv)
Wynik jest potem szyfrowany przez scripts/encrypt-data.mjs (npm run data).
Pliki mogą się nakładać datami – identyczne wiersze są usuwane.
"""
import csv
import glob
import json
import os
import re
import sys
from collections import defaultdict

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
try:
    # Prywatna konfiguracja (numery kont, nazwiska, reguły kategorii) – NIE trafia do repozytorium.
    import private_rules as cfg  # noqa: E402
except ModuleNotFoundError:
    sys.exit("Brak scripts/private_rules.py – skopiuj scripts/private_rules.example.py i uzupełnij.")

EXPENSE_GROUPS, EXPENSE_RULES = cfg.EXPENSE_GROUPS, cfg.EXPENSE_RULES
INCOME_GROUPS, INCOME_RULES = cfg.INCOME_GROUPS, cfg.INCOME_RULES
MAIN_ACC, SAVINGS_ACC, OWN_ACC_TAILS = cfg.MAIN_ACC, cfg.SAVINGS_ACC, cfg.OWN_ACC_TAILS
NICE_NAMES = cfg.NICE_NAMES


def clean(s):
    return re.sub(r"\s+", " ", s or "").strip()




def short_name(r):
    who = clean(r["Odbiorca/Zleceniodawca"])
    desc = clean(r["Opis"])
    if r["Rodzaj transakcji"].startswith("WYPŁATA"):
        return "Bankomat"
    if not who:  # transakcje kartą: "BIEDRONKA 785 UL. WITOSA 22 SEDZISZOW ... 2026-01-02"
        who = re.sub(r"\s+(POL|NLD|IRL|LUX|GBR|USA|DEU|CAN|ESP|HK)?\s*\d{4}-\d{2}-\d{2}$", "", desc)
    who = re.sub(r"\s(None|PayU|PayPro|Autopay|Paynow|ING Pay|FDP eComm|TrustPay|Montonio)\b.*$", "", who, flags=re.I).strip()
    for pat, nice in NICE_NAMES:
        if re.search(pat, who + " " + desc, re.I):
            return nice
    who = who[:48]
    return who.title() if who.isupper() else who


def match(rules, text):
    for cat, pats in rules:
        for p in pats:
            if re.search(p, text, re.I):
                return cat
    return None


def categorize(r, amount):
    kind = r["Rodzaj transakcji"]
    text = clean(r["Odbiorca/Zleceniodawca"]) + " | " + clean(r["Opis"])
    if amount < 0:
        if kind.startswith("WYPŁATA"):
            return "Gotówka (wypłaty)"
        cat = match(EXPENSE_RULES, text)
        if not cat and kind == "PRZELEW NA TELEFON":
            cat = "Prezenty i przelewy do bliskich"
        return cat or "Inne"
    cat = match(INCOME_RULES, text)
    if not cat and "ZWROT" in kind:
        cat = "Zwroty i refundacje"
    if not cat and kind in ("PRZELEW NA TELEFON", "PRZELEW PRZYCHODZĄCY"):
        cat = "Przelewy od bliskich"
    return cat or "Inne wpływy"


def internal_reason(r):
    """Zwraca powód, jeśli transakcja to przesunięcie między własnymi rachunkami/lokatą."""
    acc = clean(r["Na konto/Z konta"]).replace(" ", "")
    desc = r["Opis"]
    if acc and acc.endswith(OWN_ACC_TAILS) and "Przelew własny" in desc:
        return "Przelew własny"
    if r["Rodzaj transakcji"] == "OPERACJE NA LOKATACH" or "Przel.kap." in desc:
        return "Lokata (kapitał)"
    who = clean(r["Odbiorca/Zleceniodawca"])
    for pat, reason in cfg.INTERNAL_COUNTERPARTIES:
        if re.search(pat, who, re.I):
            return reason
    return None


def load_rows(folder):
    seen, rows = set(), []
    files = sorted(glob.glob(os.path.join(folder, "*.csv")))
    for path in files:
        with open(path, encoding="utf-8-sig") as f:
            for i, r in enumerate(csv.DictReader(f)):
                key = tuple(r.values())
                if key in seen:
                    continue
                seen.add(key)
                r["_order"] = (os.path.basename(path), i)
                rows.append(r)
    return rows, [os.path.basename(p) for p in files]


def mark_passthrough(txs):
    """Pary 'wpływ i natychmiastowy zwrot' od firmy tego samego dnia na tę samą kwotę -> traktuj jak wewnętrzne."""
    pool = defaultdict(list)
    for t in txs:
        if re.search(cfg.PASSTHROUGH_PATTERN, t["name"] + " " + t["desc"], re.I) and t["group"] != "wewnetrzne":
            pool[(t["date"], abs(t["amount"]))].append(t)
    for group in pool.values():
        pos = [t for t in group if t["amount"] > 0]
        neg = [t for t in group if t["amount"] < 0]
        for a, b in zip(pos, neg):
            for t in (a, b):
                t["cat"], t["group"] = "Przelew zwrotny (firma)", "wewnetrzne"


def build(folder):
    rows, files = load_rows(folder)
    txs = []
    for r in rows:
        amount = round(float(r["Obciążenia"] or 0) + float(r["Uznania"] or 0), 2)
        internal = internal_reason(r)
        cat = internal or categorize(r, amount)
        if internal:
            group = "wewnetrzne"
        elif amount < 0:
            group = EXPENSE_GROUPS.get(cat, "biezace")
        else:
            group = INCOME_GROUPS.get(cat, "przychod")
        txs.append({
            "date": r["Data transakcji"],
            "acc": "Oszczędnościowy" if r["Numer rachunku/karty"] == SAVINGS_ACC else "Główny",
            "kind": clean(r["Rodzaj transakcji"]).capitalize(),
            "name": short_name(r),
            "desc": re.sub(r"\b\d{11}\b", "•••••••••••", clean(r["Opis"]))[:140],
            "amount": amount,
            "balance": float(r["Saldo"] or 0),
            "cat": cat,
            "group": group,
            "_order": r["_order"],
        })
    # CSV-y są od najnowszych – w obrębie dnia i pliku większy indeks = wcześniejsza transakcja
    txs.sort(key=lambda t: (t["date"], t["_order"][0], -t["_order"][1]))
    mark_passthrough(txs)
    for i, t in enumerate(txs):
        t["id"] = i
        del t["_order"]

    # salda na koniec dnia
    first_bal, cur = {}, {}
    for t in txs:
        first_bal.setdefault(t["acc"], round(t["balance"] - t["amount"], 2))
    by_day = defaultdict(list)
    for t in txs:
        by_day[t["date"]].append(t)
    cur = dict(first_bal)
    balances = []
    for d in sorted(by_day):
        for t in by_day[d]:
            cur[t["acc"]] = t["balance"]
        balances.append({"date": d, "main": cur.get("Główny", 0), "savings": cur.get("Oszczędnościowy", 0)})

    years = {}
    for y in sorted({t["date"][:4] for t in txs}):
        ds = [t["date"] for t in txs if t["date"][:4] == y]
        bs = [b for b in balances if b["date"][:4] == y]
        prev = [b for b in balances if b["date"][:4] < y]
        start = (prev[-1]["main"] + prev[-1]["savings"]) if prev else sum(first_bal.values())
        years[y] = {"from": min(ds), "to": max(ds), "startBalance": round(start, 2),
                    "endBalance": round(bs[-1]["main"] + bs[-1]["savings"], 2)}

    meta = {"files": files, "from": txs[0]["date"], "to": txs[-1]["date"], "years": years,
            "accounts": {"Główny": MAIN_ACC, "Oszczędnościowy": SAVINGS_ACC},
            "catIcons": getattr(cfg, "CATEGORY_ICONS", {})}
    return {"meta": meta, "txs": txs, "balances": balances}


def main():
    folder = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "bank")
    data = build(folder)
    out_dir = os.path.join(ROOT, ".data")
    os.makedirs(out_dir, exist_ok=True)
    out = os.path.join(out_dir, "data.json")
    with open(out, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))
    print(f"OK: {len(data['txs'])} transakcji z {len(data['meta']['files'])} plików -> {out}")


if __name__ == "__main__":
    main()
