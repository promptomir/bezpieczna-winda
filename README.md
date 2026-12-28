# Bezpieczna winda

Podpowiada, o której wyjść z domu, żeby nie spotkać sąsiada w windzie.

## Uruchomienie na komputerze

```
npm install
npm run dev
```

Otwórz http://localhost:3000. Bez bazy działa tylko przykładowy miesiąc.

## Baza danych

1. W panelu Vercela otwórz **Storage** i dodaj bazę **Neon**.
2. Skopiuj `.env.example` jako `.env.local` i wklej tam `DATABASE_URL`.
3. Uruchom `npm run db:init`. Powstanie jedna tabela `spotkania` z jedną kolumną.

Czas jest zapisywany jako czas polski, z dokładnością do minuty.

## Limity zapisów

Aplikacja przyjmuje jedno spotkanie na minutę, najwyżej 20 na dzień kalendarzowy, nie z przyszłości
i nie starsze niż 365 dni.

Limit na adres IP ustaw po publikacji w panelu Vercela: projekt → **Firewall** → nowa reguła:

- warunki: ścieżka równa się `/api/spotkania` oraz metoda `POST`,
- działanie: Rate Limit, Fixed Window, 60 sekund, 5 zapytań, klucz IP,
- po przekroczeniu: odpowiedź 429.

## Usuwanie pomyłki

W konsoli Neon (SQL Editor):

```sql
delete from spotkania where spotkanie_o = '2026-12-28 17:05';
```

## Sprawdzenie kodu

```
npm test
npm run typecheck
npm run build
```
