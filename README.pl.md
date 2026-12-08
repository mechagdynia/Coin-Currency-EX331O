<div align="right">

[🇬🇧 English](README.md) · **🇵🇱 Polski**

</div>

# Coin & Currency EX331O

**[▶ Otwórz kalkulator walut i kryptowalut](https://mechagdynia.github.io/Coin-Currency-EX331O/)**

### Kalkulator i przelicznik walut w dwóch światach: kultowe Retro LCD oraz lekki, kolorowy Modern UI.

**Web · PWA · Android · iOS · 149 walut NBP · 30 kryptowalut · 15 języków · tryb offline · bez reklam**

Coin & Currency EX331O to kalkulator i przelicznik walut oraz kryptowalut autorstwa [mechagdynia](https://github.com/mechagdynia). Przelicza PLN, EUR, USD i inne waluty także na Bitcoin oraz pozostałe kryptowaluty. Pozwala wybrać wygląd retro inspirowany telefonem 3310 lub nowoczesny i nie wymaga konta. Kursy pobiera przez bramę Cloudflare Worker, a ostatnie dane zapisuje do użytku offline.

## Dlaczego warto

- Przeliczanie od 2 do 8 walut jednocześnie.
- Wszystkie 149 walut objętych aktualnymi tabelami A i B NBP, z wyszukiwaniem, lokalnymi flagami Flagpedii i symbolami.
- Osobna zakładka Krypto z 30 popularnymi kryptowalutami i kursami Coinbase.
- Zakładka Waluty/Krypto utrzymuje jedną wybraną walutę na górze i porównuje ją z 1–7 kryptowalutami w obu kierunkach.
- Interfejs w 15 językach, w tym polskim i norweskim; domyślnie angielski.
- Kalkulator działań połączony bezpośrednio z kwotą bazową.
- Dwie zapamiętywane skórki: Retro LCD i Modern UI.
- Automatyczny wybór waluty lokalnej oraz szybka funkcja SWAP.
- Cztery źródła kursów walut z automatycznym przełączeniem awaryjnym.
- Ostatnie poprawne kursy pozostają dostępne offline wraz z datą aktualizacji.
- Instalowalna PWA oraz natywne projekty Android i iOS przez Capacitor.
- Brak reklam, zakupów w aplikacji, kont użytkowników i własnej analityki.

## Bezpieczeństwo i prywatność

- Brak kluczy API, tokenów i sekretów w kodzie aplikacji.
- Własny parser kalkulatora bez `eval`.
- Walidacja odpowiedzi API, limit czasu zapytań i restrykcyjna polityka CSP.
- Produkcyjny build bez map źródłowych; Android korzysta z R8 i zmniejszania zasobów.
- Zgłoszenie problemu otwiera program pocztowy dopiero po działaniu użytkownika.

Minifikacja utrudnia przypadkowe czytanie paczki, ale nie stanowi kryptograficznej ochrony kodu. Sekretów nie należy umieszczać w zmiennych `VITE_*`.

## Uruchomienie lokalne

Wymagane są Node.js 22+ i npm.

```bash
npm install
npm run dev
```

Produkcja i pełna kontrola jakości:

```bash
npm run build
npm run test:qa
npm run preview
```

## Android i iOS

Projekty natywne znajdują się w katalogach `android/` i `ios/`. Po zmianach warstwy webowej należy je zsynchronizować:

```bash
npm run cap:sync
```

Android wymaga JDK 21 i Android SDK 36. Kompilacja iOS wymaga macOS, Xcode, CocoaPods oraz aktywnego podpisu Apple Developer. Identyfikator aplikacji to `pl.waluta3310.app`.

## Wydania

Workflow GitHub przygotowuje jedno wydanie zawierające:

- `app-release.apk`
- `app-release.ipa`
- automatyczne archiwa kodu źródłowego ZIP i TAR.GZ

Publikacja zatrzymuje się, gdy brakuje prawdziwych danych podpisujących. Dzięki temu repozytorium nie udostępnia niepodpisanych ani fikcyjnych paczek.

## Technologie

React 19 · TypeScript · Vite · Capacitor 8 · Vitest · Testing Library · PWA

## Dokumentacja

- [Polityka prywatności](PRIVACY.md)
- [Licencja](LICENSE.md)
- [Lista publikacji sklepowej](STORE_RELEASE.md)
- [Informacje o usługach zewnętrznych](THIRD_PARTY_NOTICES.md)

Kursy mają charakter informacyjny i mogą być opóźnione. Aplikacja nie udziela porad finansowych.

USDT jest zaprojektowany tak, aby utrzymywać kurs 1:1 względem USD, ale aplikacja zawsze pokazuje aktualny kurs rynkowy i nie zakłada, że oba aktywa mają identyczną wartość.
