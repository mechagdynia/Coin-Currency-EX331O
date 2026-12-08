export const LANGUAGES = { en: 'English', pl: 'Polski', de: 'Deutsch', es: 'Español', fr: 'Français', it: 'Italiano', pt: 'Português', nl: 'Nederlands', nb: 'Norsk bokmål', sv: 'Svenska', da: 'Dansk', fi: 'Suomi', uk: 'Українська', cs: 'Čeština', tr: 'Türkçe' } as const;
export type Language = keyof typeof LANGUAGES;
export const LANGUAGE_FLAGS: Record<Language, string> = {
  en: 'GB', pl: 'PL', de: 'DE', es: 'ES', fr: 'FR',
  it: 'IT', pt: 'PT', nl: 'NL', nb: 'NO', sv: 'SE',
  da: 'DK', fi: 'FI', uk: 'UA', cs: 'CZ', tr: 'TR'
};
export const isLanguage = (value: string): value is Language => Object.hasOwn(LANGUAGES, value);
export const LAST_UPDATE: Record<Language, string> = {
  en: 'Last update', pl: 'Ostatnia aktualizacja', de: 'Letzte Aktualisierung',
  es: 'Última actualización', fr: 'Dernière mise à jour', it: 'Ultimo aggiornamento',
  pt: 'Última atualização', nl: 'Laatste update', nb: 'Sist oppdatert',
  sv: 'Senast uppdaterad', da: 'Senest opdateret', fi: 'Päivitetty',
  uk: 'Останнє оновлення', cs: 'Poslední aktualizace', tr: 'Son güncelleme'
};
export const STALE_RATES: Record<Language, string> = {
  en: 'Rates may be outdated', pl: 'Kursy mogą być nieaktualne', de: 'Kurse sind möglicherweise veraltet',
  es: 'Los tipos pueden estar desactualizados', fr: 'Les taux peuvent être périmés',
  it: 'I tassi potrebbero non essere aggiornati', pt: 'As taxas podem estar desatualizadas',
  nl: 'Koersen zijn mogelijk verouderd', nb: 'Kursene kan være utdaterte',
  sv: 'Kurserna kan vara inaktuella', da: 'Kurserne kan være forældede',
  fi: 'Kurssit voivat olla vanhentuneita', uk: 'Курси можуть бути застарілими',
  cs: 'Kurzy mohou být zastaralé', tr: 'Kurlar güncel olmayabilir'
};
export const VERIFY_LABELS: Record<Language, { title: string; instructions: string; answer: string; submit: string; cancel: string; wrong: string; retry: string }> = Object.fromEntries(
  Object.entries({
    en: ['Verification', 'Solve the equation to refresh rates.', 'Answer', 'Verify', 'Cancel', 'Incorrect answer.', 'Verification expired or unavailable. Cancel and try again.'],
    pl: ['Weryfikacja', 'Rozwiąż działanie, aby odświeżyć kursy.', 'Wynik', 'Sprawdź', 'Anuluj', 'Nieprawidłowa odpowiedź.', 'Weryfikacja wygasła lub jest niedostępna. Anuluj i spróbuj ponownie.'],
    de: ['Überprüfung', 'Löse die Aufgabe, um Kurse zu aktualisieren.', 'Ergebnis', 'Prüfen', 'Abbrechen', 'Falsche Antwort.', 'Überprüfung abgelaufen oder nicht verfügbar. Erneut versuchen.'],
    es: ['Verificación', 'Resuelve la operación para actualizar los tipos.', 'Resultado', 'Verificar', 'Cancelar', 'Respuesta incorrecta.', 'Verificación caducada o no disponible. Inténtalo de nuevo.'],
    fr: ['Vérification', 'Résolvez le calcul pour actualiser les taux.', 'Résultat', 'Vérifier', 'Annuler', 'Réponse incorrecte.', 'Vérification expirée ou indisponible. Réessayez.'],
    it: ['Verifica', 'Risolvi il calcolo per aggiornare i tassi.', 'Risultato', 'Verifica', 'Annulla', 'Risposta errata.', 'Verifica scaduta o non disponibile. Riprova.'],
    pt: ['Verificação', 'Resolva a operação para atualizar as taxas.', 'Resultado', 'Verificar', 'Cancelar', 'Resposta incorreta.', 'Verificação expirada ou indisponível. Tente novamente.'],
    nl: ['Verificatie', 'Los de som op om koersen te vernieuwen.', 'Antwoord', 'Controleren', 'Annuleren', 'Onjuist antwoord.', 'Verificatie verlopen of niet beschikbaar. Probeer opnieuw.'],
    nb: ['Bekreftelse', 'Løs regnestykket for å oppdatere kursene.', 'Svar', 'Bekreft', 'Avbryt', 'Feil svar.', 'Bekreftelsen er utløpt eller utilgjengelig. Prøv igjen.'],
    sv: ['Verifiering', 'Lös uppgiften för att uppdatera kurserna.', 'Svar', 'Verifiera', 'Avbryt', 'Fel svar.', 'Verifieringen har gått ut eller är otillgänglig. Försök igen.'],
    da: ['Bekræftelse', 'Løs regnestykket for at opdatere kurserne.', 'Svar', 'Bekræft', 'Annuller', 'Forkert svar.', 'Bekræftelsen er udløbet eller utilgængelig. Prøv igen.'],
    fi: ['Vahvistus', 'Ratkaise lasku päivittääksesi kurssit.', 'Vastaus', 'Vahvista', 'Peruuta', 'Väärä vastaus.', 'Vahvistus on vanhentunut tai ei ole saatavilla. Yritä uudelleen.'],
    uk: ['Перевірка', 'Розв’яжіть приклад, щоб оновити курси.', 'Відповідь', 'Перевірити', 'Скасувати', 'Неправильна відповідь.', 'Перевірка недоступна або прострочена. Спробуйте ще раз.'],
    cs: ['Ověření', 'Pro obnovení kurzů vyřešte příklad.', 'Výsledek', 'Ověřit', 'Zrušit', 'Nesprávná odpověď.', 'Ověření vypršelo nebo není dostupné. Zkuste to znovu.'],
    tr: ['Doğrulama', 'Kurları yenilemek için işlemi çözün.', 'Yanıt', 'Doğrula', 'İptal', 'Yanlış yanıt.', 'Doğrulama süresi doldu veya kullanılamıyor. Tekrar deneyin.']
  }).map(([language, [title, instructions, answer, submit, cancel, wrong, retry]]) =>
    [language, { title, instructions, answer, submit, cancel, wrong, retry }])
) as Record<Language, { title: string; instructions: string; answer: string; submit: string; cancel: string; wrong: string; retry: string }>;

const BASE_COPY = {
  pl: {
    appName: 'Coin & Currency EX331O',
    fiatTab: 'WALUTY',
    cryptoTab: 'KRYPTO',
    mixedTab: 'WALUTY/KRYPTO',
    connecting: 'ŁĄCZENIE…',
    offlineLast: 'OFFLINE · OSTATNIA AKTUALIZACJA',
    missing: 'BRAK',
    noRates: 'BRAK KURSÓW',
    online: 'ONLINE',
    report: 'ZGŁOŚ',
    refresh: 'Odśwież kursy',
    ratesCurrent: 'Kursy aktualne',
    modernTheme: 'Włącz motyw nowoczesny',
    retroTheme: 'Włącz motyw retro 3310',
    edit: 'EDYTUJ',
    editFiat: 'Edytuj listę walut',
    editCrypto: 'Edytuj listę kryptowalut',
    editMixed: 'Zmień walutę i listę kryptowalut',
    convertedFiat: 'Przeliczone waluty',
    convertedCrypto: 'Przeliczone kryptowaluty',
    convertedMixed: 'Przeliczone waluty i kryptowaluty',
    fiatTitle: 'MULTI CONVERTER',
    cryptoTitle: 'CRYPTO CONVERTER',
    mixedTitle: 'FIAT + CRYPTO',
    calculatorDisplay: 'Wyświetlacz kalkulatora',
    swapBase: 'Zmień walutę bazową na następną',
    error: 'BŁĄD',
    keypad: 'Klawiatura kalkulatora',
    deleteLast: 'Usuń ostatni znak',
    fiatRange: '2–8 WALUT',
    cryptoRange: '2–8 KRYPTOWALUT',
    mixedRange: '1 WALUTA + 1–7 KRYPTO',
    yourList: 'Twoja lista',
    close: 'Zamknij',
    searchFiat: 'Kod lub nazwa waluty',
    searchCrypto: 'Kod lub nazwa kryptowaluty',
    searchMixed: 'Waluta lub kryptowaluta',
    searchFiatLabel: 'Szukaj waluty',
    searchCryptoLabel: 'Szukaj kryptowaluty',
    searchMixedLabel: 'Szukaj waluty lub kryptowaluty',
    selected: 'wybranych',
    done: 'GOTOWE',
    flag: 'Flaga',
    language: 'Wybierz język'
  },
  en: {
    appName: 'Coin & Currency EX331O',
    fiatTab: 'CURRENCIES',
    cryptoTab: 'CRYPTO',
    mixedTab: 'FIAT/CRYPTO',
    connecting: 'CONNECTING…',
    offlineLast: 'OFFLINE · LAST UPDATE',
    missing: 'NONE',
    noRates: 'NO RATES',
    online: 'ONLINE',
    report: 'REPORT',
    refresh: 'Refresh rates',
    ratesCurrent: 'Rates are current',
    modernTheme: 'Enable modern theme',
    retroTheme: 'Enable retro 3310 theme',
    edit: 'EDIT',
    editFiat: 'Edit currency list',
    editCrypto: 'Edit cryptocurrency list',
    editMixed: 'Change fiat currency and crypto list',
    convertedFiat: 'Converted currencies',
    convertedCrypto: 'Converted cryptocurrencies',
    convertedMixed: 'Converted currencies and cryptocurrencies',
    fiatTitle: 'MULTI CONVERTER',
    cryptoTitle: 'CRYPTO CONVERTER',
    mixedTitle: 'FIAT + CRYPTO',
    calculatorDisplay: 'Calculator display',
    swapBase: 'Change to the next base asset',
    error: 'ERROR',
    keypad: 'Calculator keypad',
    deleteLast: 'Delete the last character',
    fiatRange: '2–8 CURRENCIES',
    cryptoRange: '2–8 CRYPTO ASSETS',
    mixedRange: '1 FIAT + 1–7 CRYPTO',
    yourList: 'Your list',
    close: 'Close',
    searchFiat: 'Currency code or name',
    searchCrypto: 'Crypto code or name',
    searchMixed: 'Currency or cryptocurrency',
    searchFiatLabel: 'Search currencies',
    searchCryptoLabel: 'Search cryptocurrencies',
    searchMixedLabel: 'Search currencies and cryptocurrencies',
    selected: 'selected',
    done: 'DONE',
    flag: 'Flag',
    language: 'Select language'
  }
} as const;


type Copy = { [K in keyof typeof BASE_COPY.en]: string };
// Translations are ordered to match the keys below; common financial terms remain recognizable across locales.
const translationKeys = ['fiatTab','cryptoTab','mixedTab','connecting','offlineLast','missing','noRates','report','refresh','ratesCurrent','modernTheme','retroTheme','edit','editFiat','editCrypto','editMixed','convertedFiat','convertedCrypto','convertedMixed','calculatorDisplay','swapBase','error','keypad','deleteLast','fiatRange','cryptoRange','mixedRange','yourList','close','searchFiat','searchCrypto','searchMixed','searchFiatLabel','searchCryptoLabel','searchMixedLabel','selected','done','flag','language'] as const;
const translations: Record<Exclude<Language, 'en' | 'pl'>, string> = {
 de: 'WÄHRUNGEN|KRYPTO|FIAT/KRYPTO|VERBINDEN…|OFFLINE · LETZTE AKTUALISIERUNG|KEINE|KEINE KURSE|MELDEN|Kurse aktualisieren|Kurse sind aktuell|Modernes Design aktivieren|Retro-Design aktivieren|BEARBEITEN|Währungsliste bearbeiten|Kryptoliste bearbeiten|Währung und Kryptoliste ändern|Umgerechnete Währungen|Umgerechnete Kryptowährungen|Umgerechnete Währungen und Kryptowährungen|Rechneranzeige|Basiswert wechseln|FEHLER|Rechnertastatur|Letztes Zeichen löschen|2–8 WÄHRUNGEN|2–8 KRYPTOWERTE|1 WÄHRUNG + 1–7 KRYPTO|Deine Liste|Schließen|Währungscode oder Name|Kryptocode oder Name|Währung oder Kryptowährung|Währungen suchen|Kryptowährungen suchen|Währungen und Kryptowährungen suchen|ausgewählt|FERTIG|Flagge|Sprache auswählen',
 es: 'DIVISAS|CRIPTO|DIVISAS/CRIPTO|CONECTANDO…|SIN CONEXIÓN · ÚLTIMA ACTUALIZACIÓN|NINGUNA|SIN TIPOS|REPORTAR|Actualizar tipos|Tipos actualizados|Activar tema moderno|Activar tema retro|EDITAR|Editar lista de divisas|Editar lista de criptomonedas|Cambiar divisa y criptomonedas|Divisas convertidas|Criptomonedas convertidas|Divisas y criptomonedas convertidas|Pantalla de calculadora|Cambiar activo base|ERROR|Teclado de calculadora|Borrar último carácter|2–8 DIVISAS|2–8 CRIPTOMONEDAS|1 DIVISA + 1–7 CRIPTO|Tu lista|Cerrar|Código o nombre de divisa|Código o nombre de cripto|Divisa o criptomoneda|Buscar divisas|Buscar criptomonedas|Buscar divisas y criptomonedas|seleccionados|LISTO|Bandera|Seleccionar idioma',
 fr: 'DEVISES|CRYPTO|DEVISES/CRYPTO|CONNEXION…|HORS LIGNE · DERNIÈRE MISE À JOUR|AUCUN|AUCUN TAUX|SIGNALER|Actualiser les taux|Taux à jour|Activer le thème moderne|Activer le thème rétro|MODIFIER|Modifier les devises|Modifier les cryptomonnaies|Changer la devise et les cryptos|Devises converties|Cryptomonnaies converties|Devises et cryptomonnaies converties|Écran de calculatrice|Changer la devise de base|ERREUR|Clavier de calculatrice|Supprimer le dernier caractère|2–8 DEVISES|2–8 CRYPTOS|1 DEVISE + 1–7 CRYPTOS|Votre liste|Fermer|Code ou nom de devise|Code ou nom de crypto|Devise ou cryptomonnaie|Rechercher des devises|Rechercher des cryptos|Rechercher des devises et cryptos|sélectionnés|TERMINÉ|Drapeau|Choisir la langue',
 it: 'VALUTE|CRYPTO|VALUTE/CRYPTO|CONNESSIONE…|OFFLINE · ULTIMO AGGIORNAMENTO|NESSUNO|NESSUN TASSO|SEGNALA|Aggiorna tassi|Tassi aggiornati|Attiva tema moderno|Attiva tema retrò|MODIFICA|Modifica valute|Modifica criptovalute|Cambia valuta e criptovalute|Valute convertite|Criptovalute convertite|Valute e criptovalute convertite|Display calcolatrice|Cambia valuta base|ERRORE|Tastiera calcolatrice|Elimina ultimo carattere|2–8 VALUTE|2–8 CRIPTOVALUTE|1 VALUTA + 1–7 CRYPTO|La tua lista|Chiudi|Codice o nome valuta|Codice o nome crypto|Valuta o criptovaluta|Cerca valute|Cerca criptovalute|Cerca valute e criptovalute|selezionati|FATTO|Bandiera|Seleziona lingua',
 pt: 'MOEDAS|CRIPTO|MOEDAS/CRIPTO|CONECTANDO…|OFFLINE · ÚLTIMA ATUALIZAÇÃO|NENHUM|SEM TAXAS|REPORTAR|Atualizar taxas|Taxas atualizadas|Ativar tema moderno|Ativar tema retro|EDITAR|Editar moedas|Editar criptomoedas|Alterar moeda e criptomoedas|Moedas convertidas|Criptomoedas convertidas|Moedas e criptomoedas convertidas|Visor da calculadora|Alterar ativo base|ERRO|Teclado da calculadora|Apagar último caractere|2–8 MOEDAS|2–8 CRIPTOMOEDAS|1 MOEDA + 1–7 CRIPTO|Sua lista|Fechar|Código ou nome da moeda|Código ou nome da cripto|Moeda ou criptomoeda|Pesquisar moedas|Pesquisar criptomoedas|Pesquisar moedas e criptomoedas|selecionados|CONCLUÍDO|Bandeira|Selecionar idioma',
 nl: 'VALUTA|CRYPTO|VALUTA/CRYPTO|VERBINDEN…|OFFLINE · LAATSTE UPDATE|GEEN|GEEN KOERSEN|MELDEN|Koersen vernieuwen|Koersen zijn actueel|Modern thema inschakelen|Retrothema inschakelen|BEWERKEN|Valutalijst bewerken|Cryptolijst bewerken|Valuta en cryptolijst wijzigen|Omgerekende valuta|Omgerekende cryptovaluta|Omgerekende valuta en crypto|Rekenmachinescherm|Basisvaluta wijzigen|FOUT|Rekenmachinetoetsen|Laatste teken verwijderen|2–8 VALUTA|2–8 CRYPTOVALUTA|1 VALUTA + 1–7 CRYPTO|Je lijst|Sluiten|Valutacode of naam|Cryptocode of naam|Valuta of cryptovaluta|Valuta zoeken|Crypto zoeken|Valuta en crypto zoeken|geselecteerd|KLAAR|Vlag|Taal kiezen',
 nb: 'VALUTA|KRYPTO|VALUTA/KRYPTO|KOBLER TIL…|FRAKOBLET · SIST OPPDATERT|INGEN|INGEN KURSER|RAPPORTER|Oppdater kurser|Kursene er oppdatert|Aktiver moderne tema|Aktiver retrotema|REDIGER|Rediger valutalisten|Rediger kryptolisten|Endre valuta og kryptoliste|Omregnede valutaer|Omregnede kryptovalutaer|Omregnede valutaer og kryptovalutaer|Kalkulatorskjerm|Bytt basisvaluta|FEIL|Kalkulatortastatur|Slett siste tegn|2–8 VALUTAER|2–8 KRYPTOVALUTAER|1 VALUTA + 1–7 KRYPTO|Din liste|Lukk|Valutakode eller navn|Kryptokode eller navn|Valuta eller kryptovaluta|Søk etter valuta|Søk etter kryptovaluta|Søk etter valuta og kryptovaluta|valgt|FERDIG|Flagg|Velg språk',
 sv: 'VALUTOR|KRYPTO|VALUTA/KRYPTO|ANSLUTER…|OFFLINE · SENAST UPPDATERAD|INGEN|INGA KURSER|RAPPORTERA|Uppdatera kurser|Kurserna är aktuella|Aktivera modernt tema|Aktivera retrotema|REDIGERA|Redigera valutor|Redigera kryptovalutor|Ändra valuta och kryptolista|Omräknade valutor|Omräknade kryptovalutor|Omräknade valutor och krypto|Miniräknarens skärm|Byt basvaluta|FEL|Miniräknarens knappar|Radera sista tecknet|2–8 VALUTOR|2–8 KRYPTOVALUTOR|1 VALUTA + 1–7 KRYPTO|Din lista|Stäng|Valutakod eller namn|Kryptokod eller namn|Valuta eller kryptovaluta|Sök valutor|Sök kryptovalutor|Sök valutor och krypto|valda|KLART|Flagga|Välj språk',
 da: 'VALUTA|KRYPTO|VALUTA/KRYPTO|FORBINDER…|OFFLINE · SENEST OPDATERET|INGEN|INGEN KURSER|RAPPORTÉR|Opdater kurser|Kurserne er opdaterede|Aktivér moderne tema|Aktivér retrotema|REDIGER|Rediger valutaer|Rediger kryptovalutaer|Skift valuta og kryptoliste|Omregnede valutaer|Omregnede kryptovalutaer|Omregnede valutaer og krypto|Lommeregnerens display|Skift basisvaluta|FEJL|Lommeregnerens tastatur|Slet sidste tegn|2–8 VALUTAER|2–8 KRYPTOVALUTAER|1 VALUTA + 1–7 KRYPTO|Din liste|Luk|Valutakode eller navn|Kryptokode eller navn|Valuta eller kryptovaluta|Søg valutaer|Søg kryptovalutaer|Søg valutaer og krypto|valgt|FÆRDIG|Flag|Vælg sprog',
 fi: 'VALUUTAT|KRYPTO|VALUUTTA/KRYPTO|YHDISTETÄÄN…|OFFLINE · PÄIVITETTY VIIMEKSI|EI TIETOA|EI KURSSEJA|ILMOITA|Päivitä kurssit|Kurssit ovat ajan tasalla|Ota moderni teema käyttöön|Ota retroteema käyttöön|MUOKKAA|Muokkaa valuuttoja|Muokkaa kryptovaluuttoja|Vaihda valuuttaa ja kryptoluetteloa|Muunnetut valuutat|Muunnetut kryptovaluutat|Muunnetut valuutat ja kryptot|Laskimen näyttö|Vaihda perusvaluuttaa|VIRHE|Laskimen näppäimistö|Poista viimeinen merkki|2–8 VALUUTTAA|2–8 KRYPTOVALUUTTAA|1 VALUUTTA + 1–7 KRYPTOA|Oma lista|Sulje|Valuutan koodi tai nimi|Krypton koodi tai nimi|Valuutta tai kryptovaluutta|Hae valuuttoja|Hae kryptovaluuttoja|Hae valuuttoja ja kryptoja|valittu|VALMIS|Lippu|Valitse kieli',
 uk: 'ВАЛЮТИ|КРИПТО|ВАЛЮТИ/КРИПТО|ПІДКЛЮЧЕННЯ…|ОФЛАЙН · ОСТАННЄ ОНОВЛЕННЯ|НЕМАЄ|НЕМАЄ КУРСІВ|ПОВІДОМИТИ|Оновити курси|Курси актуальні|Увімкнути сучасну тему|Увімкнути ретротему|РЕДАГУВАТИ|Редагувати валюти|Редагувати криптовалюти|Змінити валюту і криптовалюти|Конвертовані валюти|Конвертовані криптовалюти|Конвертовані валюти і криптовалюти|Екран калькулятора|Змінити базову валюту|ПОМИЛКА|Клавіатура калькулятора|Видалити останній символ|2–8 ВАЛЮТ|2–8 КРИПТОВАЛЮТ|1 ВАЛЮТА + 1–7 КРИПТО|Ваш список|Закрити|Код або назва валюти|Код або назва криптовалюти|Валюта або криптовалюта|Шукати валюти|Шукати криптовалюти|Шукати валюти і криптовалюти|вибрано|ГОТОВО|Прапор|Вибрати мову',
 cs: 'MĚNY|KRYPTO|MĚNY/KRYPTO|PŘIPOJOVÁNÍ…|OFFLINE · POSLEDNÍ AKTUALIZACE|ŽÁDNÉ|ŽÁDNÉ KURZY|NAHLÁSIT|Obnovit kurzy|Kurzy jsou aktuální|Zapnout moderní motiv|Zapnout retro motiv|UPRAVIT|Upravit měny|Upravit kryptoměny|Změnit měnu a kryptoměny|Převedené měny|Převedené kryptoměny|Převedené měny a kryptoměny|Displej kalkulačky|Změnit základní měnu|CHYBA|Klávesnice kalkulačky|Smazat poslední znak|2–8 MĚN|2–8 KRYPTOMĚN|1 MĚNA + 1–7 KRYPTO|Váš seznam|Zavřít|Kód nebo název měny|Kód nebo název kryptoměny|Měna nebo kryptoměna|Hledat měny|Hledat kryptoměny|Hledat měny a kryptoměny|vybráno|HOTOVO|Vlajka|Vybrat jazyk',
 tr: 'PARA BİRİMLERİ|KRİPTO|PARA/KRİPTO|BAĞLANIYOR…|ÇEVRİMDIŞI · SON GÜNCELLEME|YOK|KUR YOK|BİLDİR|Kurları yenile|Kurlar güncel|Modern temayı etkinleştir|Retro temayı etkinleştir|DÜZENLE|Para birimlerini düzenle|Kripto paraları düzenle|Para ve kripto listesini değiştir|Dönüştürülen para birimleri|Dönüştürülen kripto paralar|Dönüştürülen para ve kripto birimleri|Hesap makinesi ekranı|Temel para birimini değiştir|HATA|Hesap makinesi tuşları|Son karakteri sil|2–8 PARA BİRİMİ|2–8 KRİPTO PARA|1 PARA + 1–7 KRİPTO|Listeniz|Kapat|Para birimi kodu veya adı|Kripto kodu veya adı|Para birimi veya kripto para|Para birimi ara|Kripto para ara|Para ve kripto ara|seçildi|TAMAM|Bayrak|Dil seçin'
};
export const COPY: Record<Language, Copy> = {
  ...BASE_COPY,
  ...Object.fromEntries(Object.entries(translations).map(([language, text]) => {
    const values = text.split('|');
    if (values.length !== translationKeys.length) throw new Error(`Invalid translation: ${language}`);
    return [language, { ...BASE_COPY.en, ...Object.fromEntries(translationKeys.map((key, index) => [key, values[index]])) }];
  })) as Record<Exclude<Language, 'en' | 'pl'>, Copy>
};

export const currencyDisplayName = (code: string, fallback: string, language: Language): string => {
  try {
    const name = new Intl.DisplayNames([language], { type: 'currency' }).of(code) ?? fallback;
    return name.charAt(0).toLocaleUpperCase(language) + name.slice(1);
  } catch {
    return fallback;
  }
};
