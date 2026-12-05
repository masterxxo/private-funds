# Wzór prywatnej konfiguracji. Skopiuj do scripts/private_rules.py (jest w .gitignore) i uzupełnij.
# Reguły: (kategoria, [regexy dopasowywane do "odbiorca | opis", bez rozróżniania wielkości liter]).
# Kolejność ma znaczenie – pierwsza pasująca reguła wygrywa.

MAIN_ACC = "PL00 0000 0000 0000 0000 0000 0000"
SAVINGS_ACC = "PL00 0000 0000 0000 0000 0000 0001"
OWN_ACC_TAILS = ("00000000", "00000001")  # końcówki numerów własnych rachunków

# Przelewy do/z tych kontrahentów nie są ani przychodem, ani wydatkiem
INTERNAL_COUNTERPARTIES = [
    (r"jan kowalski ul\. przykładowa 1", "Własne konto zewnętrzne"),
]

# Wpływ i zwrot tego samego dnia na tę samą kwotę od tego kontrahenta -> "Przelew zwrotny (firma)"
PASSTHROUGH_PATTERN = r"moja firma sp\. z o\.o\."

# Ikony (lucide, muszą być w APP_ICONS w app/utils/icons.ts) dla kategorii spoza app/utils/icons.ts
CATEGORY_ICONS = {
    "Wynagrodzenie – Moja Firma": "i-lucide-building-2",
}

# Ładne nazwy kontrahentów: (regex, nazwa)
NICE_NAMES = [
    (r"biedronka", "Biedronka"), (r"allegro", "Allegro"),
]

# "biezace" – koszty bieżące, "jednorazowe" – duże, nieregularne (można je wyłączyć w dashboardzie)
EXPENSE_GROUPS = {
    "Spożywcze": "biezace",
    "Remonty i inwestycje w dom": "jednorazowe",
}
INCOME_GROUPS = {}

EXPENSE_RULES = [
    ("Remonty i inwestycje w dom", [r"castorama", r"leroy"]),
    ("Spożywcze", [r"biedronka", r"lidl", r"zabka"]),
    ("Gastronomia", [r"mcdonald", r"pizz", r"restauracja"]),
]

INCOME_RULES = [
    ("Wynagrodzenie – Moja Firma", [r"moja firma.*wynagrodzenie"]),
    ("Odsetki", [r"odsetki", r"kapitalizacja"]),
]
