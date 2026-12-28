# Bezpieczna winda

Aplikacja, która na podstawie zapisanych spotkań podpowiada, o której wyjść z domu, żeby nie spotkać sąsiada w windzie. Ma wykres godzin i raport miesięczny.

Projekt z odcinka 3 serii „Nie rób tego sam” na kanale Pomysłowy Promptomir. Kod napisał Claude Code.

**Zobacz, jak działa:** https://bezpieczna-winda.vercel.app

Ta strona jest wspólna: spotkania może dopisać każdy i każdy je widzi. Kliknij „Wczytaj przykładowy miesiąc”, żeby zobaczyć pełny raport.

## Jak uruchomić na swoim komputerze

Potrzebujesz [Node.js](https://nodejs.org) w wersji 24 lub nowszej.

1. Pobierz projekt: zielony przycisk **Code**, potem **Download ZIP**. Rozpakuj.
2. Otwórz terminal w folderze projektu i wpisz:

```
npm install
npm run dev
```

3. Otwórz http://localhost:3000. Bez bazy działa przykładowy miesiąc, ale nic się nie zapisuje.

Jeśli PowerShell blokuje `npm`, wpisz `npm.cmd`.

## Jak wrzucić do internetu i podłączyć bazę

1. Zrób kopię tego projektu na swoim koncie: przycisk **Fork**.
2. Na [vercel.com/new](https://vercel.com/new) wybierz swoją kopię i kliknij **Deploy**. Ustawień nie zmieniaj.
3. W projekcie na Vercelu otwórz **Storage**, dodaj bazę **Neon** z darmowym planem i połącz ją z projektem. Przeczytaj regulamin, zanim go przyjmiesz.
4. Skopiuj `.env.example` jako `.env.local` i wklej do niego swój `DATABASE_URL` z Vercela.
5. Na swoim komputerze wpisz `npm run db:init`. Powstanie jedna tabela: `spotkania`.
6. Na Vercelu wejdź w **Deployments** i przy ostatniej wersji wybierz **Redeploy**.

**`DATABASE_URL` to hasło do bazy.** Trzymaj je tylko w `.env.local` i w ustawieniach Vercela. Nie pokazuj go nikomu i nie wrzucaj na GitHuba.

## Co podmienić na swoje

- **Napisy:** `components/Panel.tsx`, na przykład „Spotkałem sąsiada”.
- **Przykładowy miesiąc:** liczby na początku pliku `lib/przyklad.ts`.
- **Limit zapisów na dzień:** `MAX_NA_DZIEN` w `lib/baza.ts`.

## Limity

Aplikacja przyjmuje jedno spotkanie na minutę i najwyżej 20 na dzień. Data nie może być z przyszłości ani starsza niż 365 dni.

Ktoś złośliwy nadal może zapełnić te limity. Możesz dodać limit na adres IP w panelu Vercela (**Firewall**): ścieżka `/api/spotkania`, metoda `POST`, 5 zapytań na 60 sekund.

Pomyłkę usuniesz w konsoli Neon (**SQL Editor**):

```sql
delete from spotkania where spotkanie_o = '2026-12-28 17:05';
```

## Polecenia z filmu

```
/plan Zrób aplikację "Bezpieczna winda". Chcę, żeby miała tylko jedną tabelę w bazie danych: data i godzina spotkania. Baza danych ma być hostowana na Vercelu. Duży przycisk "Spotkałem sąsiada" zapisuje dzień i godzinę spotkania. Można je też wpisać ręcznie. Pokaż wykres spotkań dla każdej godziny doby. Na górze wielkimi cyframi najbezpieczniejsza godzina wyjścia, czyli ta z najmniejszą liczbą spotkań. Pod wykresem raport miesięczny: liczba spotkań, najgorszy dzień, najgorsza godzina i zalecenie. Przycisk "Wczytaj przykładowy miesiąc" pokazuje dane, w których tylko o 3:00 nie ma żadnego spotkania, i nie zapisuje ich w bazie. Strona będzie publiczna, więc ogranicz liczbę zapisów. Wygląd jak panel sterowania windą. Niczego nie publikuj. Stronę przetestuję sam.
```

Poprawka do planu:

```
Dodaj nad przyciskiem ostrzeżenie, że zapisane godziny widzi każdy. Gdy baza jest pusta, napisz "Za mało danych. Zostań w domu".
```

## Sprawdzenie kodu

```
npm test
npm run typecheck
npm run build
```
