# Bezpieczna winda

Aplikacja, która na podstawie zapisanych spotkań podpowiada, o której wyjść z domu, żeby nie spotkać sąsiada w windzie. Ma wykres godzin i raport miesięczny. Wygląda jak panel windy z roku 2000.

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

3. Otwórz http://localhost:3000. Pierwsze wczytanie może potrwać pół minuty.

Kont ani kluczy nie potrzebujesz. Spotkania zapisują się w lokalnej bazie, w katalogu `.data`. Żeby zacząć od zera, zatrzymaj serwer i usuń ten katalog.

Jeśli PowerShell blokuje `npm`, wpisz `npm.cmd`.

## Jak wrzucić do internetu i podłączyć bazę

1. Zrób kopię tego projektu na swoim koncie: przycisk **Fork**.
2. Na [vercel.com/new](https://vercel.com/new) wybierz swoją kopię i kliknij **Deploy**. Ustawień nie zmieniaj.
3. W projekcie na Vercelu otwórz **Storage**, dodaj bazę **Neon** z darmowym planem i połącz ją z projektem. Przeczytaj regulamin, zanim go przyjmiesz. Vercel sam ustawi `DATABASE_URL`.
4. Otwórz bazę w konsoli Neon, wejdź w **SQL Editor** i uruchom zawartość pliku `db/schema.sql`. Powstanie jedna tabela: `meetings`.
5. Na Vercelu wejdź w **Deployments** i przy ostatniej wersji wybierz **Redeploy**.

Pusta baza pokazuje „Za mało danych. Zostań w domu”. Jeśli widzisz komunikat o braku połączenia z bazą, brakuje `DATABASE_URL` albo tabeli.

**`DATABASE_URL` to hasło do bazy.** Nie pokazuj go nikomu i nie wrzucaj na GitHuba. Jeśli chcesz używać prawdziwej bazy także na swoim komputerze, skopiuj `.env.example` jako `.env.local` i wklej tam ten adres.

## Co podmienić na swoje

- **Napisy:** `components/ElevatorPanel.tsx`, na przykład „Spotkałem sąsiada”.
- **Kolory i styl:** `app/globals.css`.
- **Przykładowy miesiąc:** `lib/sample.ts`.
- **Limit zapisów na dzień:** `DAY_LIMIT` w `lib/db.ts`.

## Limity

Aplikacja przyjmuje jedno spotkanie na minutę i najwyżej 20 na dzień. Data nie może być z przyszłości ani starsza niż rok.

Ktoś złośliwy nadal może zapełnić te limity. Możesz dodać limit na adres IP w panelu Vercela (**Firewall**): ścieżka `/api/meetings`, metoda `POST`, 10 żądań na 10 minut, odpowiedź 429.

Pomyłkę usuniesz w konsoli Neon (**SQL Editor**):

```sql
DELETE FROM meetings WHERE met_at = '2026-12-28 14:30';
```

## Polecenia z filmu

```
/plan Zrób aplikację "Bezpieczna winda". Chcę, żeby miała tylko jedną tabelę w bazie danych: data i godzina spotkania. Baza danych ma być hostowana na Vercelu. Duży przycisk "Spotkałem sąsiada" zapisuje dzień i godzinę spotkania. Można je też wpisać ręcznie. Pokaż wykres spotkań dla każdej godziny doby. Na górze wielkimi cyframi najbezpieczniejsza godzina wyjścia, czyli ta z najmniejszą liczbą spotkań. Pod wykresem raport miesięczny: liczba spotkań, najgorszy dzień, najgorsza godzina i zalecenie. Przycisk "Wczytaj przykładowy miesiąc" pokazuje dane, w których tylko o 3:00 nie ma żadnego spotkania, i nie zapisuje ich w bazie. Strona będzie publiczna, więc ogranicz liczbę zapisów. Wygląd jak panel sterowania windą. Zrób ją w stylu Y2K.
```

Poprawka do planu:

```
Niczego nie publikuj i nie zakładaj bazy. Zrobię to sam, gdy przetestuję stronę. Dodaj nad przyciskiem ostrzeżenie, że zapisane godziny widzi każdy. Gdy baza jest pusta, napisz "Za mało danych. Zostań w domu".
```

## Sprawdzenie kodu

```
npm test
npm run build
```
