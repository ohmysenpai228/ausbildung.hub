(function () {
  const EIGNUNG_QUESTIONS = [
    // Logic & Number Series
    {
      id: 'l1', cat: 'logic',
      q: {
        ru: 'Продолжите числовой ряд: 2, 5, 11, 23, 47, ?',
        uk: 'Продовжіть числовий ряд: 2, 5, 11, 23, 47, ?',
        de: 'Setze die Zahlenreihe fort: 2, 5, 11, 23, 47, ?',
        en: 'Continue the number series: 2, 5, 11, 23, 47, ?'
      },
      options: ['89', '94', '95', '96'],
      correct: 2,
      explain: {
        ru: 'Каждое следующее число умножается на 2 и прибавляется 1: 47 × 2 + 1 = 95.',
        uk: 'Кожне наступне число множиться на 2 і додається 1: 47 × 2 + 1 = 95.',
        de: 'Jede Zahl wird verdoppelt und +1 addiert: 47 × 2 + 1 = 95.',
        en: 'Each number is doubled plus 1: 47 × 2 + 1 = 95.'
      }
    },
    {
      id: 'l2', cat: 'logic',
      q: {
        ru: 'Логика: Все врачи учатся в университете. Некоторые спортсмены — врачи. Что следует точно?',
        uk: 'Логіка: Усі лікарі навчаються в університеті. Деякі спортсмени — лікарі. Що випливає точно?',
        de: 'Logik: Alle Ärzte studieren an einer Universität. Einige Sportler sind Ärzte. Was folgt zwingend?',
        en: 'Logic: All doctors study at a university. Some athletes are doctors. What strictly follows?'
      },
      options: [
        'Alle Sportler studieren an einer Universität',
        'Einige Sportler studieren an einer Universität',
        'Kein Arzt ist Sportler',
        'Alle Studenten sind Sportler'
      ],
      correct: 1,
      explain: {
        ru: 'Если часть спортсменов — врачи, а все врачи учатся в вузе, то как минимум эти спортсмены точно учатся в вузе.',
        uk: 'Якщо частина спортсменів — лікарі, а всі лікарі навчаються у виші, то щонайменше ці спортсмени точно навчаються у виші.',
        de: 'Da einige Sportler Ärzte sind und alle Ärzte studieren, studieren mindestens diese Sportler an einer Universität.',
        en: 'Since some athletes are doctors and all doctors attend university, at least those athletes attend university.'
      }
    },
    {
      id: 'l3', cat: 'logic',
      q: {
        ru: 'Продолжите ряд: 100, 96, 88, 76, 60, ?',
        uk: 'Продовжіть ряд: 100, 96, 88, 76, 60, ?',
        de: 'Setze die Zahlenreihe fort: 100, 96, 88, 76, 60, ?',
        en: 'Continue the series: 100, 96, 88, 76, 60, ?'
      },
      options: ['44', '42', '40', '36'],
      correct: 2,
      explain: {
        ru: 'Разница растёт на 4 на каждом шаге: −4, −8, −12, −16, значит далее −20 → 60 − 20 = 40.',
        uk: 'Різниця зростає на 4 на кожному кроці: −4, −8, −12, −16, отже далі −20 → 60 − 20 = 40.',
        de: 'Die Differenz wächst jeweils um 4: −4, −8, −12, −16, als Nächstes −20 → 60 − 20 = 40.',
        en: 'The difference increases by 4 each step: −4, −8, −12, −16, next is −20 → 60 − 20 = 40.'
      }
    },
    {
      id: 'l4', cat: 'logic',
      q: {
        ru: 'Какое слово лишнее? (Welches Wort passt nicht?)',
        uk: 'Яке слово зайве? (Welches Wort passt nicht?)',
        de: 'Welches Wort passt nicht in die Reihe?',
        en: 'Which word is the odd one out?'
      },
      options: ['Hammer', 'Zange', 'Schraubendreher', 'Schraube'],
      correct: 3,
      explain: {
        ru: 'Hammer (молоток), Zange (клещи) и Schraubendreher (отвёртка) — инструменты, а Schraube (винт/шуруп) — крепёжная деталь.',
        uk: 'Hammer (молоток), Zange (кліщі) і Schraubendreher (викрутка) — інструменти, а Schraube (гвинт) — деталь кріплення.',
        de: 'Hammer, Zange und Schraubendreher sind Werkzeuge; eine Schraube ist Befestigungsmaterial.',
        en: 'Hammer, pliers, and screwdriver are tools; a screw (Schraube) is a fastener.'
      }
    },

    // Math & Dreisatz
    {
      id: 'm1', cat: 'math',
      q: {
        ru: 'Dreisatz: 4 ученика упаковывают 120 посылок за 3 часа. Сколько посылок упакуют 6 учеников за те же 3 часа?',
        uk: 'Dreisatz: 4 учні пакують 120 посилок за 3 години. Скільки посилок спакують 6 учнів за ті самі 3 години?',
        de: 'Dreisatz: 4 Azubis verpacken 120 Pakete in 3 Stunden. Wie viele Pakete schaffen 6 Azubis in derselben Zeit?',
        en: 'Rule of three: 4 trainees pack 120 parcels in 3 hours. How many parcels will 6 trainees pack in 3 hours?'
      },
      options: ['150', '160', '180', '200'],
      correct: 2,
      explain: {
        ru: '1 ученик упаковывает 120 / 4 = 30 посылок за 3 часа. Значит 6 учеников: 30 × 6 = 180 посылок.',
        uk: '1 учень пакує 120 / 4 = 30 посилок за 3 години. Отже 6 учнів: 30 × 6 = 180 посилок.',
        de: '1 Azubi schafft 120 ÷ 4 = 30 Pakete. 6 Azubis schaffen 30 × 6 = 180 Pakete.',
        en: '1 trainee packs 120 ÷ 4 = 30 parcels. 6 trainees pack 30 × 6 = 180 parcels.'
      }
    },
    {
      id: 'm2', cat: 'math',
      q: {
        ru: 'Проценты: Ноутбук стоит 800 € (Netto). Сколько он стоит с немецким НДС 19% (Brutto)?',
        uk: 'Відсотки: Ноутбук коштує 800 € (Netto). Скільки він коштує з німецьким ПДВ 19% (Brutto)?',
        de: 'Prozentrechnung: Ein Laptop kostet 800 € netto. Wie hoch ist der Bruttopreis inkl. 19 % MwSt.?',
        en: 'Percentages: A laptop costs €800 net. What is the gross price including 19% German VAT?'
      },
      options: ['919 €', '942 €', '952 €', '960 €'],
      correct: 2,
      explain: {
        ru: '19% от 800 € = 8 × 19 = 152 €. Итого: 800 + 152 = 952 €.',
        uk: '19% від 800 € = 8 × 19 = 152 €. Разом: 800 + 152 = 952 €.',
        de: '19 % von 800 € = 8 × 19 = 152 €. Gesamt: 800 € + 152 € = 952 €.',
        en: '19% of €800 = 8 × 19 = €152. Total: €800 + €152 = €952.'
      }
    },
    {
      id: 'm3', cat: 'math',
      q: {
        ru: 'Единицы измерения: Сколько секунд в 2,5 часах?',
        uk: 'Одиниці виміру: Скільки секунд у 2,5 годинах?',
        de: 'Einheiten umrechnen: Wie viele Sekunden sind 2,5 Stunden?',
        en: 'Unit conversion: How many seconds are in 2.5 hours?'
      },
      options: ['7 200', '8 400', '9 000', '9 600'],
      correct: 2,
      explain: {
        ru: '1 час = 3 600 секунд. 2,5 × 3 600 = 7 200 + 1 800 = 9 000 секунд.',
        uk: '1 година = 3 600 секунд. 2,5 × 3 600 = 7 200 + 1 800 = 9 000 секунд.',
        de: '1 Stunde = 3.600 Sekunden. 2,5 × 3.600 = 9.000 Sekunden.',
        en: '1 hour = 3,600 seconds. 2.5 × 3,600 = 9,000 seconds.'
      }
    },
    {
      id: 'm4', cat: 'math',
      q: {
        ru: 'Скидка: Товар стоил 250 €, цену снизили на 15%. Новая цена?',
        uk: 'Знижка: Товар коштував 250 €, ціну знизили на 15%. Нова ціна?',
        de: 'Rabatt: Ein Artikel kostet 250 € und wird um 15 % reduziert. Neuer Preis?',
        en: 'Discount: An item costs €250 and is discounted by 15%. What is the new price?'
      },
      options: ['210,00 €', '212,50 €', '215,00 €', '222,50 €'],
      correct: 1,
      explain: {
        ru: '10% = 25 €, 5% = 12,50 €. Итого скидка 37,50 €. 250 − 37,50 = 212,50 €.',
        uk: '10% = 25 €, 5% = 12,50 €. Разом знижка 37,50 €. 250 − 37,50 = 212,50 €.',
        de: '10 % = 25 €, 5 % = 12,50 € → 15 % = 37,50 €. 250 € − 37,50 € = 212,50 €.',
        en: '10% = €25, 5% = €12.50 → 15% = €37.50. €250 − €37.50 = €212.50.'
      }
    },

    // German Language & Spelling
    {
      id: 'd1', cat: 'german',
      q: {
        ru: 'Правописание (seid / seit): Выберите правильное предложение:',
        uk: 'Правопис (seid / seit): Оберіть правильне речення:',
        de: 'Rechtschreibung (seid / seit): Welcher Satz ist richtig?',
        en: 'German spelling (seid / seit): Which sentence is correct?'
      },
      options: [
        'Seid zwei Jahren wohne ich in Berlin.',
        'Seit ihr schon fertig mit der Aufgabe?',
        'Seit zwei Jahren wohne ich in Berlin.',
        'Wann seit ihr gestern angekommen?'
      ],
      correct: 2,
      explain: {
        ru: '«seit» (с буквой t) всегда относится ко времени (Zeit → seit). «seid» (с d) — форма глагола sein (ihr seid).',
        uk: '«seit» (з літерою t) завжди стосується часу (Zeit → seit). «seid» (з d) — форма дієслова sein (ihr seid).',
        de: 'Eselsbrücke: „seit“ mit t steht immer für Zeit („Seit zwei Jahren“). „seid“ mit d kommt von „sein“ (ihr seid).',
        en: 'Memory rule: "seit" (with t) always refers to time (Zeit). "seid" (with d) is from the verb "sein" (ihr seid).'
      }
    },
    {
      id: 'd2', cat: 'german',
      q: {
        ru: 'Правописание (das / dass): Какой вариант верный?',
        uk: 'Правопис (das / dass): Який варіант правильний?',
        de: 'Rechtschreibung (das / dass): Welche Schreibweise ist korrekt?',
        en: 'German grammar (das / dass): Which sentence is correct?'
      },
      options: [
        'Ich freue mich, das Sie meine Bewerbung lesen.',
        'Das Buch, dass auf dem Tisch liegt, ist neu.',
        'Ich hoffe, dass ich Sie im Gespräch überzeugen kann.',
        'Ich glaube, das diese Ausbildung gut passt.'
      ],
      correct: 2,
      explain: {
        ru: 'Если слово нельзя заменить на «dieses / welches» — пишется союз «dass» (с двумя s).',
        uk: 'Якщо слово не можна замінити на «dieses / welches» — пишеться сполучник «dass» (з двома s).',
        de: 'Lässt sich das Wort nicht durch „dieses/welches“ ersetzen, schreibt man die Konjunktion „dass“ mit Doppel-s.',
        en: 'If it cannot be replaced with "dieses/welches", use the conjunction "dass" with double s.'
      }
    },
    {
      id: 'd3', cat: 'german',
      q: {
        ru: 'Какое слово написано БЕЗ ошибок?',
        uk: 'Яке слово написано БЕЗ помилок?',
        de: 'Welches Wort ist richtig geschrieben?',
        en: 'Which German word is spelled correctly?'
      },
      options: ['Bewerbungsgespräch', 'Bewerbunggespräch', 'Bewärbungsgespräch', 'Bewerbungsgesprech'],
      correct: 0,
      explain: {
        ru: 'Правильно с соединительной «s» и умляутом «ä» (от Sprache): Bewerbungsgespräch.',
        uk: 'Правильно зі сполучною «s» та умляутом «ä» (від Sprache): Bewerbungsgespräch.',
        de: 'Richtig mit Fugen-s und Umlaut ä (von Sprache): Bewerbungsgespräch.',
        en: 'Correct with linking "-s-" and umlaut "ä" (from Sprache): Bewerbungsgespräch.'
      }
    },
    {
      id: 'd4', cat: 'german',
      q: {
        ru: 'Подберите синоним к слову «zuverlässig» (частое слово в вакансиях):',
        uk: 'Підберіть синонім до слова «zuverlässig» (часте слово у вакансіях):',
        de: 'Welches Wort ist ein Synonym für „zuverlässig“?',
        en: 'Which word is a synonym for "zuverlässig"?'
      },
      options: ['vergesslich', 'verlässlich', 'unpünktlich', 'langsam'],
      correct: 1,
      explain: {
        ru: '«zuverlässig» = надёжный, ответственный; точный синоним — «verlässlich».',
        uk: '«zuverlässig» = надійний, відповідальний; точний синонім — «verlässlich».',
        de: '„zuverlässig“ bedeutet, man kann sich auf jemanden verlassen → Synonym: „verlässlich“.',
        en: '"zuverlässig" means reliable/dependable → synonym: "verlässlich".'
      }
    },

    // General Knowledge Germany
    {
      id: 'g1', cat: 'general',
      q: {
        ru: 'Сколько федеральных земель (Bundesländer) входит в состав Германии?',
        uk: 'Скільки федеральних земель (Bundesländer) входить до складу Німеччини?',
        de: 'Aus wie vielen Bundesländern besteht die Bundesrepublik Deutschland?',
        en: 'How many federal states (Bundesländer) make up Germany?'
      },
      options: ['12', '14', '16', '18'],
      correct: 2,
      explain: {
        ru: 'В Германии 16 федеральных земель, включая 3 города-земли (Berlin, Hamburg, Bremen).',
        uk: 'У Німеччині 16 федеральних земель, включно з 3 містами-землями (Berlin, Hamburg, Bremen).',
        de: 'Deutschland besteht aus 16 Bundesländern, darunter die drei Stadtstaaten Berlin, Hamburg und Bremen.',
        en: 'Germany has 16 federal states, including the three city-states Berlin, Hamburg, and Bremen.'
      }
    },
    {
      id: 'g2', cat: 'general',
      q: {
        ru: 'Что означает «Duale Ausbildung» в Германии?',
        uk: 'Що означає «Duale Ausbildung» у Німеччині?',
        de: 'Was bedeutet „Duale Ausbildung“ in Deutschland?',
        en: 'What does "Duale Ausbildung" mean in Germany?'
      },
      options: [
        'Обучение только в университете на двух языках',
        'Сочетание практики в компании (Betrieb) и теории в профшколе (Berufsschule)',
        'Два диплома бакалавра одновременно',
        'Неоплачиваемая стажировка на 6 месяцев'
      ],
      correct: 1,
      explain: {
        ru: 'Дуальная система означает два места обучения: практическая работа на фирме (с зарплатой) + теория в Berufsschule.',
        uk: 'Дуальна система означає два місця навчання: практична робота на фірмі (із зарплатою) + теорія в Berufsschule.',
        de: 'Dual steht für zwei Lernorte: Praxis im Ausbildungsbetrieb (mit Vergütung) und Theorie in der Berufsschule.',
        en: 'Dual stands for two learning venues: practical work at the company (with salary) and theory at vocational school.'
      }
    },
    {
      id: 'g3', cat: 'general',
      q: {
        ru: 'Как называется конституция Германии?',
        uk: 'Як називається конституція Німеччини?',
        de: 'Wie heißt die Verfassung der Bundesrepublik Deutschland?',
        en: 'What is the German constitution called?'
      },
      options: ['Bürgerliches Gesetzbuch (BGB)', 'Grundgesetz (GG)', 'Handelsgesetzbuch (HGB)', 'Strafgesetzbuch (StGB)'],
      correct: 1,
      explain: {
        ru: 'Основной закон (Конституция) Германии называется Grundgesetz (принято в 1949 году).',
        uk: 'Основний закон (Конституція) Німеччини називається Grundgesetz (прийнято в 1949 році).',
        de: 'Die deutsche Verfassung heißt Grundgesetz (GG) und trat am 23. Mai 1949 in Kraft.',
        en: 'Germany’s constitution is called the Grundgesetz (Basic Law), enacted in 1949.'
      }
    },
    {
      id: 'g4', cat: 'general',
      q: {
        ru: 'Кто принимает итоговые экзамены по коммерческим и IT-профессиям Аусбильдунга?',
        uk: 'Хто приймає підсумкові іспити з комерційних та IT-професій Аусбільдунгу?',
        de: 'Welche Kammer prüft kaufmännische und IT-Ausbildungsberufe?',
        en: 'Which chamber administers final exams for commercial and IT apprenticeships?'
      },
      options: ['IHK (Industrie- und Handelskammer)', 'ADAC', 'TÜV', 'GEZ'],
      correct: 0,
      explain: {
        ru: 'IHK курирует торговые, промышленные и IT-профессии, а HWK (Handwerkskammer) — ремесленные специальности.',
        uk: 'IHK курує торгові, промислові та IT-професії, а HWK (Handwerkskammer) — ремісничі спеціальності.',
        de: 'Die IHK ist für Industrie, Handel und IT zuständig; die HWK für Handwerksberufe.',
        en: 'The IHK oversees industry, commerce, and IT trades; the HWK oversees skilled crafts.'
      }
    },

    // IT, Tech & Office
    {
      id: 't1', cat: 'tech',
      q: {
        ru: 'IT / Двоичная система: Чему равно двоичное число 1010 в десятичной системе?',
        uk: 'IT / Двійкова система: Чому дорівнює двійкове число 1010 у десятковій системі?',
        de: 'IT / Binärsystem: Welcher Dezimalzahl entspricht die Binärzahl 1010?',
        en: 'IT / Binary: What decimal number does binary 1010 represent?'
      },
      options: ['8', '10', '12', '14'],
      correct: 1,
      explain: {
        ru: '1×8 + 0×4 + 1×2 + 0×1 = 8 + 2 = 10.',
        uk: '1×8 + 0×4 + 1×2 + 0×1 = 8 + 2 = 10.',
        de: '1×8 + 0×4 + 1×2 + 0×1 = 8 + 2 = 10.',
        en: '1×8 + 0×4 + 1×2 + 0×1 = 8 + 2 = 10.'
      }
    },
    {
      id: 't2', cat: 'tech',
      q: {
        ru: 'Техника (Шестерёнки): Если 3 шестерёнки сцеплены в ряд и 1-я крутится по часовой стрелке, куда крутится 3-я?',
        uk: 'Техніка (Шестерні): Якщо 3 шестерні зчеплені в ряд і 1-ша крутиться за годинниковою стрілкою, куди крутиться 3-тя?',
        de: 'Technik (Zahnräder): 3 Zahnräder greifen ineinander. Rad 1 dreht sich im Uhrzeigersinn — wohin dreht sich Rad 3?',
        en: 'Mechanics (Gears): 3 gears mesh in a row. If gear 1 turns clockwise, which way does gear 3 turn?'
      },
      options: [
        'По часовой стрелке (im Uhrzeigersinn)',
        'Против часовой стрелки (gegen den Uhrzeigersinn)',
        'Не будет крутиться (blockiert)',
        'Зависит от размера'
      ],
      correct: 0,
      explain: {
        ru: 'Каждая соседняя шестерня меняет направление: 1-я по часовой → 2-я против → 3-я снова по часовой.',
        uk: 'Кожна сусідня шестерня змінює напрямок: 1-ша за годинниковою → 2-га проти → 3-тя знову за годинниковою.',
        de: 'Jedes Nachbarrad kehrt die Richtung um: Rad 1 rechts → Rad 2 links → Rad 3 wieder rechts (im Uhrzeigersinn).',
        en: 'Each meshing gear reverses direction: 1 clockwise → 2 counter-clockwise → 3 clockwise.'
      }
    },
    {
      id: 't3', cat: 'tech',
      q: {
        ru: 'Офис / Excel: Какая формула в немецком Excel суммирует ячейки от A1 до A5?',
        uk: 'Офіс / Excel: Яка формула в німецькому Excel підсумовує клітинки від A1 до A5?',
        de: 'Büro / Excel: Welche Formel addiert in Excel (deutsch) die Zellen A1 bis A5?',
        en: 'Office / Excel: Which formula in German Excel sums cells A1 through A5?'
      },
      options: ['=SUMME(A1:A5)', '=ADD(A1-A5)', '=TOTAL(A1;A5)', '=PLUS(A1:A5)'],
      correct: 0,
      explain: {
        ru: 'В немецкой версии Excel используется =SUMME(A1:A5) (в английской =SUM(A1:A5)).',
        uk: 'У німецькій версії Excel використовується =SUMME(A1:A5) (в англійській =SUM(A1:A5)).',
        de: 'In deutschen Excel-Versionen lautet die Funktion =SUMME(A1:A5) mit Doppelpunkt für den Bereich.',
        en: 'In German Excel, the function is =SUMME(A1:A5) using a colon for ranges.'
      }
    },
    {
      id: 't4', cat: 'tech',
      q: {
        ru: 'Физика / Электротехника: Закон Ома (Ohmsches Gesetz) для напряжения U:',
        uk: 'Фізика / Електротехніка: Закон Ома (Ohmsches Gesetz) для напруги U:',
        de: 'Elektrotechnik: Wie lautet das Ohmsche Gesetz für die Spannung U?',
        en: 'Electrical basics: What is Ohm’s Law formula for voltage U?'
      },
      options: ['U = R × I', 'U = R / I', 'U = R + I', 'U = I / R'],
      correct: 0,
      explain: {
        ru: 'Напряжение (U) равно сопротивлению (R), умноженному на силу тока (I): U = R × I.',
        uk: 'Напруга (U) дорівнює опору (R), помноженому на силу струму (I): U = R × I.',
        de: 'Spannung U = Widerstand R × Stromstärke I (Eselsbrücke: URI).',
        en: 'Voltage U equals Resistance R times Current I (U = R × I).'
      }
    }
  ];

  // Career Matcher Profiles
  const CAREER_PROFILES = [
    {
      id: 'it', query: 'Fachinformatiker', icon: '💻',
      title: { ru: 'Fachinformatiker/in (IT)', uk: 'Fachinformatiker/in (IT)', de: 'Fachinformatiker/in', en: 'IT Specialist (Fachinformatiker)' },
      salary: '1 150 – 1 450 €', comp: 'high',
      desc: {
        ru: 'Программирование, серверы, сети, кибербезопасность. Высокие зарплаты, часто есть Homeoffice и отличная карьера.',
        uk: 'Програмування, сервери, мережі, кібербезпека. Високі зарплати, часто є Homeoffice та сильна кар’єра.',
        de: 'Softwareentwicklung, Netzwerke & IT-Systeme. Top-Gehalt, oft Homeoffice und sehr gute Zukunftschancen.',
        en: 'Software development, networks & IT systems. High salary, often remote-friendly with strong career growth.'
      }
    },
    {
      id: 'pflege', query: 'Pflegefachmann', icon: '🩺',
      title: { ru: 'Pflegefachmann / -frau (Медицина / Уход)', uk: 'Pflegefachmann / -frau (Медицина / Догляд)', de: 'Pflegefachmann / Pflegefachfrau', en: 'Nursing Specialist (Pflegefachmann)' },
      salary: '1 340 – 1 550 €', comp: 'low',
      desc: {
        ru: 'Одни из самых высоких стипендий на старте, низкая конкуренция и почти 100% гарантия контракта в клиниках Германии.',
        uk: 'Одні з найвищих стипендій на старті, низька конкуренція та майже 100% гарантія контракту в клініках Німеччини.',
        de: 'Sehr hohe Ausbildungsvergütung, hervorragende Übernahmechancen und extrem hohe Nachfrage bundesweit.',
        en: 'Among the highest trainee salaries in Germany, low competition, and near-guaranteed permanent hiring.'
      }
    },
    {
      id: 'buero', query: 'Kaufmann Büromanagement', icon: '📋',
      title: { ru: 'Kaufmann/-frau für Büromanagement (Офис)', uk: 'Kaufmann/-frau für Büromanagement (Офіс)', de: 'Kaufmann/-frau für Büromanagement', en: 'Office Management Specialist' },
      salary: '1 050 – 1 300 €', comp: 'high',
      desc: {
        ru: 'Спокойная работа в офисе: планирование, клиенты, документы, бухгалтерия. Нужен уверенный немецкий (обычно B2).',
        uk: 'Спокійна робота в офісі: планування, клієнти, документи, бухгалтерія. Потрібна впевнена німецька (B2).',
        de: 'Strukturierte Büroarbeit, Organisation, Buchhaltung & Kommunikation. Ideal bei Freude an Planung & MS Office.',
        en: 'Structured office work, scheduling, clients & accounting. Great fit if you like organization and daytime hours.'
      }
    },
    {
      id: 'kfz', query: 'Kfz-Mechatroniker', icon: '🔧',
      title: { ru: 'Kfz-Mechatroniker/in (Автомеханик)', uk: 'Kfz-Mechatroniker/in (Автомеханік)', de: 'Kfz-Mechatroniker/in', en: 'Automotive Mechatronics Technician' },
      salary: '1 000 – 1 250 €', comp: 'mid',
      desc: {
        ru: 'Диагностика, электромобили, ремонт и сервис авто. Отлично подходит тем, кто любит технику и работу руками.',
        uk: 'Діагностика, електромобілі, ремонт та сервіс авто. Чудово підходить тим, хто любить техніку й роботу руками.',
        de: 'Fahrzeugdiagnose, E-Mobilität und moderne Werkstatttechnik. Ideal für Technik-Fans mit handwerklichem Geschick.',
        en: 'Diagnostics, EVs, and modern automotive repair. Great for hands-on problem solvers.'
      }
    },
    {
      id: 'elektro', query: 'Elektroniker', icon: '⚡',
      title: { ru: 'Elektroniker/in & Mechatroniker/in', uk: 'Elektroniker/in & Mechatroniker/in', de: 'Elektroniker/in & Mechatroniker/in', en: 'Electronics & Mechatronics Technician' },
      salary: '1 100 – 1 380 €', comp: 'low',
      desc: {
        ru: 'Промышленная автоматика, энергетика, солнечные панели, умный дом. Огромный дефицит кадров и достойная оплата.',
        uk: 'Промислова автоматика, енергетика, сонячні панелі, розумний дім. Величезний дефіцит кадрів і гарна оплата.',
        de: 'Industrieanlagen, Energietechnik & Smart Home. Sehr gefragt, niedrige Konkurrenz und starke Übernahmechancen.',
        en: 'Industrial automation, energy systems & smart buildings. High demand, low competition, strong pay.'
      }
    },
    {
      id: 'hotel', query: 'Hotelfachmann', icon: '🍽️',
      title: { ru: 'Hotelfachmann / -frau & Koch (Отель / Гастро)', uk: 'Hotelfachmann / -frau & Koch (Готель / Гастро)', de: 'Hotelfachmann/-frau & Koch/Köchin', en: 'Hotel & Culinary Specialist' },
      salary: '1 050 – 1 300 €', comp: 'low',
      desc: {
        ru: 'Живое общение, языки, сервис, чаевые, часто помощь с жильём и питанием. Проще поступить даже с B1.',
        uk: 'Живе спілкування, мови, сервіс, чайові, часто допомога з житлом і харчуванням. Легше вступити навіть з B1.',
        de: 'Internationales Umfeld, Gästekontakt, oft Unterkunft & Verpflegung inklusive. Sehr gute Einstiegschancen.',
        en: 'People-oriented, international teams, tips, often housing/meals included. Accessible even with B1 German.'
      }
    },
    {
      id: 'logistik', query: 'Fachkraft Lagerlogistik', icon: '📦',
      title: { ru: 'Fachkraft für Lagerlogistik (Склад / Логистика)', uk: 'Fachkraft für Lagerlogistik (Склад / Логістика)', de: 'Fachkraft für Lagerlogistik', en: 'Warehouse & Logistics Specialist' },
      salary: '1 050 – 1 280 €', comp: 'mid',
      desc: {
        ru: 'Приёмка и учёт товаров, управление погрузчиком, логистика. Реалистично поступить с B1 и базовой школой.',
        uk: 'Приймання та облік товарів, керування навантажувачем, логістика. Реально вступити з B1 та базовою школою.',
        de: 'Warenfluss, Staplerschein, digitale Lagerverwaltung. Sehr praxisnah und bundesweit stark nachgefragt.',
        en: 'Inventory management, forklift certification, supply chain. Very practical and widely available across Germany.'
      }
    },
    {
      id: 'mfa', query: 'Medizinische Fachangestellte', icon: '🏥',
      title: { ru: 'Medizinische / Zahnmedizinische Fachangestellte', uk: 'Medizinische / Zahnmedizinische Fachangestellte', de: 'MFA / ZFA (Praxisassistenz)', en: 'Medical / Dental Assistant (MFA/ZFA)' },
      salary: '1 000 – 1 200 €', comp: 'low',
      desc: {
        ru: 'Работа в праксисе врача или стоматолога днём без ночных смен: приём пациентов, организация и помощь врачу.',
        uk: 'Робота в праксисі лікаря або стоматолога вдень без нічних змін: прийом пацієнтів, організація та допомога лікарю.',
        de: 'Geregelte Arbeitszeiten ohne Nachtschicht, direkter Patientenkontakt und medizinische Assistenz.',
        en: 'Regular daytime clinic hours (no night shifts), patient reception, and assisting doctors/dentists.'
      }
    },
    {
      id: 'digital', query: 'Kaufmann im E-Commerce', icon: '🎨',
      title: { ru: 'E-Commerce & Mediengestalter (Digital / Дизайн)', uk: 'E-Commerce & Mediengestalter (Digital / Дизайн)', de: 'E-Commerce & Mediengestaltung', en: 'E-Commerce & Media Design' },
      salary: '1 050 – 1 280 €', comp: 'high',
      desc: {
        ru: 'Онлайн-магазины, контент, дизайн, маркетинг. Для креативных людей, любящих цифровую среду.',
        uk: 'Онлайн-магазини, контент, дизайн, маркетинг. Для креативних людей, які люблять цифрове середовище.',
        de: 'Online-Shops, Social Media, Grafik & Marketing. Kreativ, modern und digital geprägt.',
        en: 'Online stores, visual design, content & marketing. Creative, modern, and digital.'
      }
    },
    {
      id: 'finance', query: 'Industriekaufmann', icon: '💼',
      title: { ru: 'Industriekaufmann / Bankkaufmann (Бизнес / Финансы)', uk: 'Industriekaufmann / Bankkaufmann (Бізнес / Фінанси)', de: 'Industriekaufmann / Bankkaufmann', en: 'Industrial / Banking Management' },
      salary: '1 150 – 1 380 €', comp: 'high',
      desc: {
        ru: 'Закупки, финансы, аналитика, переговоры в крупных корпорациях и банках. Престижный старт и отличные перспективы.',
        uk: 'Закупівлі, фінанси, аналітика, переговори у великих корпораціях і банках. Престижний старт і сильні перспективи.',
        de: 'Einkauf, Controlling, Finanzen & Vertrieb in großen Unternehmen oder Banken. Starkes Gehalt & Karrierepfad.',
        en: 'Procurement, finance, analytics & corporate operations in major firms and banks. Strong pay and career ladder.'
      }
    },
    {
      id: 'shk', query: 'Anlagenmechaniker Sanitär Heizung Klimatechnik', icon: '🛠️',
      title: { ru: 'Anlagenmechaniker SHK & Handwerk (Ремесло / Монтаж)', uk: 'Anlagenmechaniker SHK & Handwerk (Ремесло / Монтаж)', de: 'Anlagenmechaniker/in SHK & Handwerk', en: 'HVAC / Plumbing & Skilled Crafts' },
      salary: '1 020 – 1 260 €', comp: 'low',
      desc: {
        ru: 'Отопление, тепловые насосы, климат, сантехника. Огромный спрос по всей Германии, легко поступить и открыть своё дело (Meister).',
        uk: 'Опалення, теплові насоси, клімат, сантехніка. Величезний попит по всій Німеччині, легко вступити й відкрити власну справу.',
        de: 'Wärmepumpen, Klima- & Heizungstechnik. Krisensicher, extrem gefragt und super Chancen bis zum Meistertitel.',
        en: 'Heat pumps, HVAC & modern building systems. Recession-proof, huge demand, great path to Master craftsman.'
      }
    },
    {
      id: 'retail', query: 'Kaufmann im Einzelhandel', icon: '🛍️',
      title: { ru: 'Kaufmann/-frau im Einzelhandel (Торговля / Продажи)', uk: 'Kaufmann/-frau im Einzelhandel (Торгівля / Продажі)', de: 'Kaufmann/-frau im Einzelhandel', en: 'Retail & Sales Management' },
      salary: '1 050 – 1 280 €', comp: 'low',
      desc: {
        ru: 'Консультация покупателей, управление магазином, закупки. Огромное количество мест по всей Германии (от dm и Lidl до брендовых бутиков).',
        uk: 'Консультація покупців, управління магазином, закупівлі. Величезна кількість місць по всій Німеччині.',
        de: 'Kundenberatung, Warenwirtschaft & Filialleitung. Tausende offene Stellen bundesweit mit schnellen Aufstiegschancen.',
        en: 'Customer advising, merchandising & store leadership. Thousands of openings nationwide with fast promotion paths.'
      }
    }
  ];

  // 16 Career Matcher Questions
  const CAREER_QUESTIONS = [
    {
      q: { ru: '1. С чем тебе приятнее всего работать каждый день?', uk: '1. З чим тобі найприємніше працювати щодня?', de: '1. Womit arbeitest du im Alltag am liebsten?', en: '1. What do you enjoy working with most?' },
      options: [
        { label: { ru: '💻 Компьютеры, программы, интернет', uk: '💻 Комп’ютери, програми, інтернет', de: '💻 Computer, Software & Technik', en: '💻 Computers, code & digital tools' }, w: { it: 4, digital: 3, buero: 1 } },
        { label: { ru: '🩺 Помощь людям, здоровье, забота', uk: '🩺 Допомога людям, здоров’я, турбота', de: '🩺 Menschen helfen & Gesundheit', en: '🩺 Helping people & healthcare' }, w: { pflege: 4, mfa: 4 } },
        { label: { ru: '🔧 Машины, инструменты, электрика, монтаж', uk: '🔧 Машини, інструменти, електрика, монтаж', de: '🔧 Technik, Fahrzeuge & Handwerk', en: '🔧 Machines, electronics & hands-on craft' }, w: { kfz: 4, elektro: 4, shk: 4, logistik: 1 } },
        { label: { ru: '📋 Документы, финансы, планирование, бизнес', uk: '📋 Документи, фінанси, планування, бізнес', de: '📋 Organisation, Zahlen & Wirtschaft', en: '📋 Organization, finance & business' }, w: { buero: 4, finance: 4, digital: 2, logistik: 1 } },
        { label: { ru: '🍽️ Гости, клиенты, отели, сервис, продажи', uk: '🍽️ Гості, клієнти, готелі, сервіс, продажі', de: '🍽️ Gäste, Kundenberatung, Hotel & Verkauf', en: '🍽️ Guests, retail, hospitality & service' }, w: { hotel: 4, retail: 4, mfa: 1 } }
      ]
    },
    {
      q: { ru: '2. Какой формат рабочего дня тебе комфортнее?', uk: '2. Який формат робочого дня тобі комфортніший?', de: '2. Welcher Arbeitsalltag passt am besten zu dir?', en: '2. Which work environment fits you best?' },
      options: [
        { label: { ru: '🪑 Спокойно в офисе (желательно с Homeoffice)', uk: '🪑 Спокійно в офісі (бажано з Homeoffice)', de: '🪑 Büro / Schreibtisch (gern mit Homeoffice)', en: '🪑 Calm office (ideally with remote days)' }, w: { it: 3, buero: 4, digital: 3, finance: 4 } },
        { label: { ru: '🏥 В клинике или врачебном кабинете', uk: '🏥 У клініці або лікарському кабінеті', de: '🏥 Klinik, Praxis oder Pflegeeinrichtung', en: '🏥 Hospital, clinic or doctor’s office' }, w: { pflege: 3, mfa: 4 } },
        { label: { ru: '🏭 В мастерской, на объектах, заводе или складе', uk: '🏭 У майстерні, на об’єктах, заводі чи складі', de: '🏭 Werkstatt, Baustelle, Industrie oder Lager', en: '🏭 Workshop, job site, plant or warehouse' }, w: { kfz: 3, elektro: 3, shk: 4, logistik: 4 } },
        { label: { ru: '✨ В движении: отель, ресторан, магазин', uk: '✨ У русі: готель, ресторан, магазин', de: '✨ Dynamisch: Hotel, Gastronomie oder Store', en: '✨ Dynamic: hotel, restaurant or store' }, w: { hotel: 4, retail: 4 } }
      ]
    },
    {
      q: { ru: '3. Твоя главная сильная сторона?', uk: '3. Твоя головна сильна сторона?', de: '3. Was ist deine größte Stärke?', en: '3. What is your strongest trait?' },
      options: [
        { label: { ru: '🧠 Логика, аналитика и решение сложных задач', uk: '🧠 Логіка, аналітика та розв’язання задач', de: '🧠 Logisches Denken & Analyse', en: '🧠 Logic, analysis & problem solving' }, w: { it: 4, elektro: 3, finance: 3, kfz: 2 } },
        { label: { ru: '❤️ Эмпатия, терпение, доброжелательность', uk: '❤️ Емпатія, терпіння, доброзичливість', de: '❤️ Empathie, Geduld & Hilfsbereitschaft', en: '❤️ Empathy, patience & kindness' }, w: { pflege: 4, mfa: 3, hotel: 2, retail: 2 } },
        { label: { ru: '🛠️ Практичность, ловкость рук и техника', uk: '🛠️ Практичність, вправність рук і техніка', de: '🛠️ Handwerkliches Geschick & Praxis', en: '🛠️ Practical hands-on skills' }, w: { kfz: 4, elektro: 3, shk: 4, logistik: 3 } },
        { label: { ru: '📊 Аккуратность, структура, цифры и дедлайны', uk: '📊 Акуратність, структура, цифри й дедлайни', de: '📊 Struktur, Genauigkeit & Zahlen', en: '📊 Structure, accuracy & numbers' }, w: { buero: 4, finance: 4, logistik: 2, mfa: 2 } },
        { label: { ru: '🎨 Креатив, вкус, маркетинг и общение', uk: '🎨 Креатив, смак, маркетинг і спілкування', de: '🎨 Kreativität, Design & Kommunikation', en: '🎨 Creativity, design & communication' }, w: { digital: 4, hotel: 2, retail: 3 } }
      ]
    },
    {
      q: { ru: '4. Как ты относишься к сменному графику и выходным?', uk: '4. Як ти ставишся до змінного графіка та вихідних?', de: '4. Wie stehst du zu Schichtdienst & Wochenendarbeit?', en: '4. How do you feel about shift or weekend work?' },
      options: [
        { label: { ru: '🕘 Хочу стабильно Пн–Пт днём', uk: '🕘 Хочу стабільно Пн–Пт вдень', de: '🕘 Lieber feste Zeiten Mo–Fr tagsüber', en: '🕘 Prefer steady Mon–Fri daytime' }, w: { buero: 3, it: 3, digital: 3, finance: 3, mfa: 3, shk: 2 } },
        { label: { ru: '⚖️ Готов к сменам ради высокой зарплаты и бонусов', uk: '⚖️ Готовий до змін заради високої зарплати', de: '⚖️ Schichtdienst ist okay bei guter Bezahlung', en: '⚖️ Fine with shifts if pay & bonuses are strong' }, w: { pflege: 3, elektro: 2, logistik: 2, retail: 2 } },
        { label: { ru: '🌟 Не против вечеров/выходных ради живой атмосферы', uk: '🌟 Не проти вечорів/вихідних заради атмосфери', de: '🌟 Kein Problem mit flexiblen Zeiten & Events', en: '🌟 Flexible hours & lively atmosphere sound great' }, w: { hotel: 4, retail: 3, pflege: 2 } }
      ]
    },
    {
      q: { ru: '5. Что для тебя важнее всего прямо сейчас?', uk: '5. Що для тебе найважливіше прямо зараз?', de: '5. Was ist dir bei der Ausbildung am wichtigsten?', en: '5. What matters most to you right now?' },
      options: [
        { label: { ru: '💶 Максимальная зарплата и перспектива роста', uk: '💶 Максимальна зарплата і перспектива росту', de: '💶 Hohe Vergütung & Karrierechancen', en: '💶 High salary & career upside' }, w: { it: 3, pflege: 3, finance: 4, elektro: 3 } },
        { label: { ru: '🚀 Проще поступить и быстро найти место', uk: '🚀 Легше вступити й швидко знайти місце', de: '🚀 Leichter Einstieg & sehr gute Chancen', en: '🚀 Easier entry & high demand' }, w: { pflege: 3, hotel: 3, logistik: 3, shk: 3, retail: 3, elektro: 2, mfa: 2 } },
        { label: { ru: '🏡 Часто помощь с жильём / питанием', uk: '🏡 Часто допомога з житлом / харчуванням', de: '🏡 Unterstützung bei Wohnung / Verpflegung', en: '🏡 Housing or meal support' }, w: { hotel: 4, pflege: 2 } },
        { label: { ru: '🧘 Спокойная работа без тяжёлых нагрузок', uk: '🧘 Спокійна робота без важких навантажень', de: '🧘 Ruhiger Arbeitsplatz ohne körperliche Härte', en: '🧘 Calm work without heavy physical strain' }, w: { buero: 3, it: 3, digital: 3, finance: 3, mfa: 2 } }
      ]
    },
    {
      q: { ru: '6. Какой у тебя уровень немецкого на момент подачи?', uk: '6. Який у тебе рівень німецької на момент подачі?', de: '6. Welches Deutsch-Niveau hast du aktuell?', en: '6. What is your German level when applying?' },
      options: [
        { label: { ru: '🌱 A2 – B1 (учу активно)', uk: '🌱 A2 – B1 (активно вчу)', de: '🌱 A2 – B1 (lerne aktiv weiter)', en: '🌱 A2 – B1 (actively improving)' }, w: { logistik: 3, hotel: 3, kfz: 2, shk: 3, retail: 2, elektro: 2 } },
        { label: { ru: '🌿 Уверенный B2', uk: '🌿 Впевнений B2', de: '🌿 Sicheres B2-Niveau', en: '🌿 Solid B2' }, w: { pflege: 3, it: 2, buero: 2, mfa: 3, elektro: 2, kfz: 2, retail: 2, finance: 1 } },
        { label: { ru: '🌳 C1+ или родной', uk: '🌳 C1+ або рідна', de: '🌳 C1+ oder Muttersprache', en: '🌳 C1+ or native' }, w: { buero: 3, finance: 4, digital: 3, it: 3, mfa: 2 } }
      ]
    },
    {
      q: { ru: '7. Какое у тебя школьное образование?', uk: '7. Яка в тебе шкільна освіта?', de: '7. Welchen Schulabschluss bringst du mit?', en: '7. What school qualification do you have?' },
      options: [
        { label: { ru: '📘 9 классов / Hauptschulabschluss', uk: '📘 9 класів / Hauptschulabschluss', de: '📘 Hauptschulabschluss', en: '📘 Secondary (Hauptschule / 9 yrs)' }, w: { shk: 3, logistik: 3, kfz: 3, hotel: 3, retail: 3 } },
        { label: { ru: '📗 10–11 классов / Mittlere Reife', uk: '📗 10–11 класів / Mittlere Reife', de: '📗 Mittlere Reife / Realschule', en: '📗 Intermediate (Mittlere Reife)' }, w: { pflege: 3, mfa: 3, buero: 3, elektro: 3, kfz: 2, retail: 2, it: 2 } },
        { label: { ru: '🎓 Abitur / Fachabitur / Университет', uk: '🎓 Abitur / Fachabitur / Університет', de: '🎓 Abitur / Fachhochschulreife / Studium', en: '🎓 High School (Abitur) / University' }, w: { it: 4, finance: 4, digital: 3, buero: 2, elektro: 2 } }
      ]
    },
    {
      q: { ru: '8. Как ты относишься к общению с незнакомыми людьми / клиентами?', uk: '8. Як ти ставишся до спілкування з незнайомцями / клієнтами?', de: '8. Wie gern kommunizierst du mit Kunden oder Patienten?', en: '8. How do you feel about talking with customers/patients?' },
      options: [
        { label: { ru: '🎧 Лучше минимум общения, люблю фокус на задачах', uk: '🎧 Краще мінімум спілкування, фокус на задачах', de: '🎧 Lieber konzentriert im Team statt viel Kundenkontakt', en: '🎧 Prefer focused tasks over constant client talk' }, w: { it: 3, logistik: 3, elektro: 2, kfz: 2, shk: 2 } },
        { label: { ru: '🤝 В меру: коллеги + деловая переписка', uk: '🤝 В міру: колеги + ділове листування', de: '🤝 Ausgewogen: Team & geschäftliche Kommunikation', en: '🤝 Balanced: team & business communication' }, w: { buero: 3, finance: 3, digital: 3, mfa: 2 } },
        { label: { ru: '🗣️ Обожаю людей, легко нахожу общий язык!', uk: '🗣️ Обожнюю людей, легко знаходжу спільну мову!', de: '🗣️ Ich liebe direkten Kontakt mit Menschen!', en: '🗣️ Love meeting and helping people every day!' }, w: { hotel: 4, retail: 4, pflege: 3, mfa: 3 } }
      ]
    },
    {
      q: { ru: '9. Как ты относишься к физической активности на работе?', uk: '9. Як ти ставишся до фізичної активності на роботі?', de: '9. Wie stehst du zu Bewegung und körperlicher Arbeit?', en: '9. How do you feel about being active on your feet?' },
      options: [
        { label: { ru: '💺 Предпочитаю работу за компьютером / столом', uk: '💺 Надаю перевагу роботі за комп’ютером / столом', de: '💺 Lieber am Computer / Schreibtisch', en: '💺 Prefer desk & computer work' }, w: { it: 4, buero: 4, finance: 4, digital: 4 } },
        { label: { ru: '🚶 Люблю баланс: и пройтись, и за компьютером', uk: '🚶 Люблю баланс: і пройтись, і за комп’ютером', de: '🚶 Mischung aus Bewegung und Organisation', en: '🚶 Mix of moving around and desk tasks' }, w: { mfa: 3, retail: 3, hotel: 2, pflege: 2 } },
        { label: { ru: '💪 Люблю двигаться и видеть физический результат', uk: '💪 Люблю рухатись і бачити фізичний результат', de: '💪 Aktiv anpacken und greifbare Ergebnisse sehen', en: '💪 Love moving and building/fixing real things' }, w: { kfz: 4, elektro: 4, shk: 4, logistik: 4, pflege: 2 } }
      ]
    },
    {
      q: { ru: '10. Как у тебя с математикой, таблицами и точными расчётами?', uk: '10. Як у тебе з математикою, таблицями та розрахунками?', de: '10. Wie kommst du mit Mathe, Zahlen & Tabellen klar?', en: '10. How comfortable are you with math, spreadsheets & numbers?' },
      options: [
        { label: { ru: '📈 Отлично! Люблю цифры, формулы и расчёты', uk: '📈 Чудово! Люблю цифри, формули й розрахунки', de: '📈 Super! Zahlen, Formeln & Logik liegen mir', en: '📈 Great! I enjoy numbers, formulas & logic' }, w: { it: 4, finance: 4, elektro: 3, buero: 2 } },
        { label: { ru: '⚖️ Нормально для базовых расчётов и счетов', uk: '⚖️ Нормально для базових розрахунків і рахунків', de: '⚖️ Okay für Alltagsrechnung, Preise & Maße', en: '⚖️ Fine for practical everyday math & measurements' }, w: { buero: 2, kfz: 2, shk: 2, logistik: 3, retail: 3, digital: 2 } },
        { label: { ru: '💬 Предпочитаю живую работу с людьми вместо формул', uk: '💬 Віддаю перевагу живій роботі з людьми', de: '💬 Lieber praxisnah mit Menschen statt viel Mathe', en: '💬 Prefer hands-on people work over heavy math' }, w: { pflege: 3, hotel: 3, mfa: 2 } }
      ]
    },
    {
      q: { ru: '11. Какой предмет в школе давался легче или нравился больше всего?', uk: '11. Який предмет у школі давався легше чи подобався найбільше?', de: '11. Welches Schulfach mochtest du am liebsten?', en: '11. Which school subject did you enjoy or excel at most?' },
      options: [
        { label: { ru: '💻 Информатика и математика', uk: '💻 Інформатика та математика', de: '💻 Informatik & Mathematik', en: '💻 Computer science & math' }, w: { it: 4, finance: 2, digital: 2 } },
        { label: { ru: '🧬 Биология, химия, забота о здоровье', uk: '🧬 Біологія, хімія, здоров’я', de: '🧬 Biologie & Gesundheit', en: '🧬 Biology & health' }, w: { pflege: 4, mfa: 4 } },
        { label: { ru: '⚙️ Физика, технологии и труд', uk: '⚙️ Фізика, технології та праця', de: '⚙️ Physik, Technik & Werken', en: '⚙️ Physics & workshop tech' }, w: { elektro: 4, kfz: 4, shk: 4 } },
        { label: { ru: '📊 Экономика, обществознание, организация', uk: '📊 Економіка, суспільствознавство', de: '📊 Wirtschaft, Politik & Organisation', en: '📊 Economics & business studies' }, w: { finance: 4, buero: 3, retail: 3, logistik: 2 } },
        { label: { ru: '🌍 Иностранные языки, искусство и медиа', uk: '🌍 Іноземні мови, мистецтво й медіа', de: '🌍 Sprachen, Kunst & Medien', en: '🌍 Languages, arts & media' }, w: { digital: 4, hotel: 4, retail: 2 } }
      ]
    },
    {
      q: { ru: '12. Как ты действуешь в стрессовой или срочной ситуации?', uk: '12. Як ти дієш у стресовій чи терміновій ситуації?', de: '12. Wie reagierst du in stressigen Situationen?', en: '12. How do you react under pressure or urgent deadlines?' },
      options: [
        { label: { ru: '🧊 Спокойно ищу причину по шагам и чиню проблему', uk: '🧊 Спокійно шукаю причину і виправляю проблему', de: '🧊 Bleibe ruhig und analysiere systematisch', en: '🧊 Stay calm and debug systematically' }, w: { it: 3, elektro: 3, kfz: 3, shk: 2 } },
        { label: { ru: '🫶 Успокаиваю людей, беру заботу на себя', uk: '🫶 Заспокоюю людей, беру турботу на себе', de: '🫶 Gebe anderen Ruhe und handle empathisch', en: '🫶 Reassure people and step in empathetically' }, w: { pflege: 4, mfa: 3, hotel: 3 } },
        { label: { ru: '📝 Быстро расставляю приоритеты и всё организую', uk: '📝 Швидко розставляю пріоритети й організую', de: '📝 Priorisiere sofort und organisiere den Ablauf', en: '📝 Prioritize fast and coordinate everything' }, w: { buero: 3, finance: 3, logistik: 3, retail: 3, digital: 2 } }
      ]
    },
    {
      q: { ru: '13. Тебе ближе чёткие стандарты или свобода и творчество?', uk: '13. Тобі ближче чіткі стандарти чи свобода й творчість?', de: '13. Magst du lieber klare Abläufe oder kreativen Freiraum?', en: '13. Do you prefer clear procedures or creative freedom?' },
      options: [
        { label: { ru: '📐 Чёткие правила, нормы, точность и безопасность', uk: '📐 Чіткі правила, норми, точність і безпека', de: '📐 Klare Regeln, Standards & Sicherheit', en: '📐 Clear standards, precision & safety' }, w: { finance: 3, elektro: 3, pflege: 3, mfa: 3, logistik: 3, shk: 2 } },
        { label: { ru: '🔄 Смесь: понятная система + поиск умных решений', uk: '🔄 Суміш: зрозуміла система + розумні рішення', de: '🔄 Mix aus Struktur und eigenen Lösungen', en: '🔄 Structure plus clever problem solving' }, w: { it: 4, kfz: 3, buero: 3, retail: 2 } },
        { label: { ru: '✨ Максимум творчества, идей и визуальной красоты', uk: '✨ Максимум творчості, ідей і візуальної краси', de: '✨ Viel Kreativität, Ideen & Gestaltung', en: '✨ Maximum creativity, ideas & visual polish' }, w: { digital: 4, hotel: 3 } }
      ]
    },
    {
      q: { ru: '14. Насколько тебе важны английский язык и международная среда?', uk: '14. Наскільки важливі англійська мова та міжнародне середовище?', de: '14. Wie wichtig sind dir Englisch & Internationalität?', en: '14. How important are English & an international environment?' },
      options: [
        { label: { ru: '🌐 Очень! Хочу использовать английский в работе', uk: '🌐 Дуже! Хочу використовувати англійську в роботі', de: '🌐 Sehr! Ich nutze gern Englisch im Job', en: '🌐 Very! I want to use English regularly' }, w: { it: 4, hotel: 4, digital: 3, finance: 2 } },
        { label: { ru: '🤝 Не против иногда, но не обязательно', uk: '🤝 Не проти інколи, але не обов’язково', de: '🤝 Ab und zu okay, aber kein Muss', en: '🤝 Occasionally fine, not essential' }, w: { buero: 2, retail: 2, logistik: 2, elektro: 2, kfz: 1 } },
        { label: { ru: '🇩🇪 Лучше работать полностью на немецком', uk: '🇩🇪 Краще працювати повністю німецькою', de: '🇩🇪 Lieber komplett auf Deutsch arbeiten', en: '🇩🇪 Prefer working purely in German' }, w: { pflege: 3, mfa: 3, shk: 3, buero: 2 } }
      ]
    },
    {
      q: { ru: '15. Какую роль в команде ты обычно берёшь на себя?', uk: '15. Яку роль у команді ти зазвичай береш на себе?', de: '15. Welche Rolle übernimmst du im Team am liebsten?', en: '15. Which role do you naturally take in a team?' },
      options: [
        { label: { ru: '💻 Технарь — настраиваю, разбираюсь, чиню', uk: '💻 Технар — налаштовую, розбираюсь, лагоджу', de: '💻 Technik-Profi — tüfteln, lösen, reparieren', en: '💻 Tech fixer — configure, debug & repair' }, w: { it: 4, elektro: 4, kfz: 4, shk: 3 } },
        { label: { ru: '📋 Координатор — держу сроки, бюджет и порядок', uk: '📋 Координатор — тримаю терміни й порядок', de: '📋 Koordinator — Plan, Budget & Überblick', en: '📋 Coordinator — schedule, budget & order' }, w: { buero: 4, finance: 4, logistik: 3 } },
        { label: { ru: '💖 Душа команды — забочусь и помогаю всем', uk: '💖 Душа команди — дбаю і допомагаю всім', de: '💖 Herz des Teams — kümmern & motivieren', en: '💖 Caretaker — support & connect everyone' }, w: { pflege: 4, mfa: 3, hotel: 3, retail: 3 } },
        { label: { ru: '🎨 Генератор идей — презентации, соцсети, подача', uk: '🎨 Генератор ідей — презентації, подача', de: '🎨 Ideengeber — Design, Marketing & Auftritt', en: '🎨 Creative spark — presentation, design & pitch' }, w: { digital: 4, retail: 2, hotel: 2 } }
      ]
    },
    {
      q: { ru: '16. Какой результат работы приносит тебе больше всего кайфа?', uk: '16. Який результат роботи приносить найбільше задоволення?', de: '16. Welches Ergebnis macht dich am stolzesten?', en: '16. Which work outcome gives you the most satisfaction?' },
      options: [
        { label: { ru: '🚀 Работающая программа, сайт или настроенная система', uk: '🚀 Працююча програма, сайт чи система', de: '🚀 Ein laufendes Programm, System oder Projekt', en: '🚀 A working app, website or system' }, w: { it: 4, digital: 3, elektro: 2 } },
        { label: { ru: '😊 Искреннее «спасибо» человека, которому ты помог', uk: '😊 Щире «дякую» людини, якій ти допоміг', de: '😊 Ein ehrliches „Danke“ von Menschen', en: '😊 A heartfelt thank-you from someone you helped' }, w: { pflege: 4, mfa: 4, hotel: 3, retail: 2 } },
        { label: { ru: '🔩 Отремонтированная машина, монтаж или собранный узел', uk: '🔩 Відремонтоване авто, монтаж чи зібраний вузол', de: '🔩 Ein repariertes Fahrzeug oder fertige Anlage', en: '🔩 A repaired vehicle, wired system or installation' }, w: { kfz: 4, shk: 4, elektro: 4, logistik: 2 } },
        { label: { ru: '📊 Успешная сделка, идеальный отчёт и порядок в делах', uk: '📊 Успішна угода, ідеальний звіт і порядок', de: '📊 Ein erfolgreicher Abschluss & perfekte Zahlen', en: '📊 A closed deal, clean report & flawless execution' }, w: { finance: 4, buero: 4, retail: 3, logistik: 2 } }
      ]
    }
  ];

  // State
  let subTab = 'eignung'; // 'eignung' | 'career'
  let activeCat = 'all';
  let eqIndex = 0;
  let eqAnswers = {};
  let eqFinished = false;
  let timerSeconds = 0;
  let timerHandle = null;
  let timerRunning = false;

  let careerStep = 0;
  let careerChoices = [];
  let careerFinished = false;

  function getLang() {
    return window.AusbildungI18n ? window.AusbildungI18n.getLang() : 'ru';
  }

  function t(key, vars) {
    return window.AusbildungI18n ? window.AusbildungI18n.t(key, vars) : key;
  }

  function esc(str) {
    return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getFilteredQuestions() {
    if (activeCat === 'all') return EIGNUNG_QUESTIONS;
    return EIGNUNG_QUESTIONS.filter(q => q.cat === activeCat);
  }

  function stopTimer() {
    clearInterval(timerHandle);
    timerHandle = null;
    timerRunning = false;
  }

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  }

  function computeCareerMatches() {
    const scores = {};
    const maxPossible = {};
    CAREER_PROFILES.forEach(p => { scores[p.id] = 0; maxPossible[p.id] = 0; });

    CAREER_QUESTIONS.forEach((q, qIdx) => {
      CAREER_PROFILES.forEach(p => {
        let bestInQ = 0;
        q.options.forEach(opt => {
          const v = (opt.w && opt.w[p.id]) || 0;
          if (v > bestInQ) bestInQ = v;
        });
        maxPossible[p.id] += bestInQ;
      });

      const optIdx = careerChoices[qIdx];
      if (optIdx !== undefined && q.options[optIdx]) {
        const weights = q.options[optIdx].w || {};
        Object.keys(weights).forEach(pid => {
          scores[pid] = (scores[pid] || 0) + weights[pid];
        });
      }
    });

    return CAREER_PROFILES.map(p => {
      const raw = scores[p.id] || 0;
      const denom = Math.max(maxPossible[p.id] || 1, 1);
      const ratio = raw / denom;
      const pct = Math.min(99, Math.max(15, Math.round(ratio * 100)));
      return { profile: p, raw, pct };
    }).sort((a, b) => b.pct - a.pct || b.raw - a.raw);
  }

  function render(container, onPickProfessions) {
    if (!container) return;
    const lang = getLang();

    container.innerHTML = `
      <div class="tests-wrap">
        <div class="tests-subtabs">
          <button type="button" class="subtab-btn ${subTab === 'eignung' ? 'active' : ''}" data-sub="eignung">${esc(t('tstSubEignung'))}</button>
          <button type="button" class="subtab-btn ${subTab === 'career' ? 'active' : ''}" data-sub="career">${esc(t('tstSubCareer'))}</button>
        </div>
        <div id="testsBody"></div>
      </div>
    `;

    container.querySelectorAll('.subtab-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        subTab = btn.dataset.sub;
        render(container, onPickProfessions);
      });
    });

    const body = container.querySelector('#testsBody');
    if (subTab === 'eignung') {
      renderEignungstest(body, lang, () => render(container, onPickProfessions));
    } else {
      renderCareerTest(body, lang, onPickProfessions, () => render(container, onPickProfessions));
    }
  }

  function renderEignungstest(body, lang, rerender) {
    const list = getFilteredQuestions();
    if (eqIndex >= list.length) eqIndex = 0;

    const answeredCount = list.filter(q => eqAnswers[q.id] !== undefined).length;
    const correctCount = list.filter(q => eqAnswers[q.id] === q.correct).length;

    const cats = [
      { id: 'all', label: t('tstCatAll') },
      { id: 'logic', label: t('tstCatLogic') },
      { id: 'math', label: t('tstCatMath') },
      { id: 'german', label: t('tstCatGerman') },
      { id: 'general', label: t('tstCatGeneral') },
      { id: 'tech', label: t('tstCatTech') }
    ];

    let cardHtml = '';
    if (eqFinished) {
      const pct = list.length ? Math.round((correctCount / list.length) * 100) : 0;
      const verdict = pct >= 80 ? t('tstResGreat') : (pct >= 55 ? t('tstResGood') : t('tstResTry'));
      cardHtml = `
        <div class="panel-card quiz-result-card">
          <div class="quiz-result-score">${pct}%</div>
          <h3 class="quiz-result-title">${esc(verdict)}</h3>
          <p class="quiz-result-sub">${esc(t('tstResStats', { ok: correctCount, total: list.length }))}</p>
          <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap;margin-top:16px;">
            <button type="button" class="btn btn-primary" id="eqRestartBtn">${esc(t('tstRestart'))}</button>
          </div>
        </div>
      `;
    } else {
      const cur = list[eqIndex];
      const chosen = eqAnswers[cur.id];
      const isAnswered = chosen !== undefined;
      const pctProgress = Math.round(((eqIndex + 1) / list.length) * 100);

      cardHtml = `
        <div class="panel-card quiz-card">
          <div class="quiz-top-meta">
            <span class="ac-tag">${esc(t('tstQuestionOf', { cur: eqIndex + 1, total: list.length }))}</span>
            <span class="quiz-score-pill">✓ ${correctCount} / ${answeredCount}</span>
          </div>
          <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${pctProgress}%"></div></div>
          <h3 class="quiz-question">${esc(cur.q[lang] || cur.q.ru)}</h3>

          <div class="quiz-options">
            ${cur.options.map((opt, idx) => {
              let cls = 'quiz-opt';
              if (isAnswered) {
                if (idx === cur.correct) cls += ' is-correct';
                else if (idx === chosen) cls += ' is-wrong';
              }
              return `
                <button type="button" class="${cls}" data-opt-idx="${idx}" ${isAnswered ? 'disabled' : ''}>
                  <span class="quiz-opt-letter">${String.fromCharCode(65 + idx)}</span>
                  <span>${esc(opt)}</span>
                </button>
              `;
            }).join('')}
          </div>

          ${isAnswered ? `
            <div class="quiz-explain ${chosen === cur.correct ? 'ok' : 'err'}">
              <strong>${chosen === cur.correct ? '✓ ' + esc(t('tstCorrect')) : '✕ ' + esc(t('tstWrong'))}</strong>
              <span>${esc(cur.explain[lang] || cur.explain.ru)}</span>
            </div>
          ` : ''}

          <div class="quiz-nav">
            <button type="button" class="btn btn-sm" id="eqPrevBtn" ${eqIndex === 0 ? 'disabled' : ''}>${esc(t('prevPage'))}</button>
            ${eqIndex < list.length - 1
              ? `<button type="button" class="btn btn-primary btn-sm" id="eqNextBtn">${esc(t('nextPage'))}</button>`
              : `<button type="button" class="btn btn-primary btn-sm" id="eqFinishBtn">${esc(t('tstShowResult'))}</button>`
            }
          </div>
        </div>
      `;
    }

    body.innerHTML = `
      <div class="tests-header-row">
        <div>
          <h2 class="stats-title">${esc(t('tstEignungTitle'))}</h2>
          <p class="stats-sub">${esc(t('tstEignungSub'))}</p>
        </div>
        <div class="quiz-timer-box">
          <button type="button" class="btn btn-sm" id="eqTimerBtn">⏱ ${timerRunning ? formatTimer(timerSeconds) : esc(t('tstStartTimer'))}</button>
          <button type="button" class="btn btn-sm btn-ghost" id="eqResetAllBtn">↺ ${esc(t('tstRestart'))}</button>
        </div>
      </div>

      <div class="quick-chips-row" style="margin:0 0 14px;">
        ${cats.map(c => `<button type="button" class="chip ${activeCat === c.id ? 'active' : ''}" data-eq-cat="${c.id}">${esc(c.label)}</button>`).join('')}
      </div>

      ${cardHtml}
    `;

    body.querySelectorAll('[data-eq-cat]').forEach(btn => {
      btn.addEventListener('click', () => {
        activeCat = btn.dataset.eqCat;
        eqIndex = 0;
        eqFinished = false;
        rerender();
      });
    });

    const timerBtn = body.querySelector('#eqTimerBtn');
    if (timerBtn) {
      timerBtn.addEventListener('click', () => {
        if (timerRunning) {
          stopTimer();
          rerender();
        } else {
          timerSeconds = 15 * 60;
          timerRunning = true;
          timerHandle = setInterval(() => {
            timerSeconds = Math.max(0, timerSeconds - 1);
            const tb = document.getElementById('eqTimerBtn');
            if (tb) tb.textContent = `⏱ ${formatTimer(timerSeconds)}`;
            if (timerSeconds <= 0) stopTimer();
          }, 1000);
          rerender();
        }
      });
    }

    const resetBtn = body.querySelector('#eqResetAllBtn');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        eqAnswers = {};
        eqIndex = 0;
        eqFinished = false;
        stopTimer();
        rerender();
      });
    }

    body.querySelectorAll('[data-opt-idx]').forEach(btn => {
      btn.addEventListener('click', e => {
        const cur = list[eqIndex];
        const idx = Number(btn.dataset.optIdx);
        eqAnswers[cur.id] = idx;
        if (idx === cur.correct && window.AusbildungFX) {
          window.AusbildungFX.launchSparkles(e);
        }
        rerender();
      });
    });

    const prevBtn = body.querySelector('#eqPrevBtn');
    if (prevBtn) prevBtn.addEventListener('click', () => { if (eqIndex > 0) { eqIndex--; rerender(); } });

    const nextBtn = body.querySelector('#eqNextBtn');
    if (nextBtn) nextBtn.addEventListener('click', () => { if (eqIndex < list.length - 1) { eqIndex++; rerender(); } });

    const finBtn = body.querySelector('#eqFinishBtn');
    if (finBtn) {
      finBtn.addEventListener('click', e => {
        eqFinished = true;
        stopTimer();
        const pct = list.length ? Math.round((correctCount / list.length) * 100) : 0;
        if (pct >= 65 && window.AusbildungFX) window.AusbildungFX.launchConfetti(e);
        rerender();
      });
    }

    const restBtn = body.querySelector('#eqRestartBtn');
    if (restBtn) {
      restBtn.addEventListener('click', () => {
        eqAnswers = {};
        eqIndex = 0;
        eqFinished = false;
        rerender();
      });
    }
  }

  function renderCareerTest(body, lang, onPickProfessions, rerender) {
    if (careerFinished) {
      const ranked = computeCareerMatches();
      const top3 = ranked.slice(0, 3);
      const others = ranked.slice(3, 6);

      body.innerHTML = `
        <div class="tests-header-row">
          <div>
            <h2 class="stats-title">${esc(t('tstCareerResTitle'))}</h2>
            <p class="stats-sub">${esc(t('tstCareerResSub'))}</p>
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm" id="careerSearchTop3Btn">🔍 ${esc(t('tstSearchTop3'))}</button>
            <button type="button" class="btn btn-sm" id="careerRetakeBtn">↺ ${esc(t('tstRetakeCareer'))}</button>
          </div>
        </div>

        <div class="career-top-grid">
          ${top3.map((entry, idx) => {
            const p = entry.profile;
            const compLabel = p.comp === 'low' ? t('stCompLow') : (p.comp === 'mid' ? t('stCompMid') : t('stCompHigh'));
            return `
              <div class="panel-card career-res-card" style="animation-delay:${idx * 80}ms">
                <div class="career-res-top">
                  <span class="career-rank">#${idx + 1} · ${entry.pct}% ${esc(t('tstMatchWord'))}</span>
                  <span class="comp-badge ${p.comp}">${esc(compLabel)}</span>
                </div>
                <div class="career-res-title">${p.icon} ${esc(p.title[lang] || p.title.ru)}</div>
                <div class="hbar-track" style="margin:8px 0 10px;">
                  <div class="hbar-fill" style="width:${entry.pct}%"></div>
                </div>
                <p class="career-res-desc">${esc(p.desc[lang] || p.desc.ru)}</p>
                <div class="career-res-meta">💶 ${esc(p.salary)}${esc(t('perMonth'))}</div>
                <button type="button" class="btn btn-primary btn-sm career-pick-btn" data-career-q="${esc(p.query)}">
                  🔍 ${esc(t('tstFindOpenings'))}
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <div class="panel-card" style="margin-top:16px;">
          <div class="modal-section-title">${esc(t('tstOtherGoodFits'))}</div>
          <div class="least-grid">
            ${others.map(entry => `
              <button type="button" class="least-pill" data-career-q="${esc(entry.profile.query)}">
                <span>${entry.profile.icon} ${esc(entry.profile.title[lang] || entry.profile.title.ru)}</span>
                <span class="least-count">${entry.pct}%</span>
              </button>
            `).join('')}
          </div>
        </div>
      `;

      body.querySelectorAll('[data-career-q]').forEach(btn => {
        btn.addEventListener('click', () => {
          if (onPickProfessions) onPickProfessions([btn.dataset.careerQ]);
        });
      });

      const top3Btn = body.querySelector('#careerSearchTop3Btn');
      if (top3Btn) {
        top3Btn.addEventListener('click', () => {
          if (onPickProfessions) onPickProfessions(top3.map(e => e.profile.query));
        });
      }

      const retakeBtn = body.querySelector('#careerRetakeBtn');
      if (retakeBtn) {
        retakeBtn.addEventListener('click', () => {
          careerStep = 0;
          careerChoices = [];
          careerFinished = false;
          rerender();
        });
      }
      return;
    }

    const q = CAREER_QUESTIONS[careerStep];
    const pct = Math.round(((careerStep + 1) / CAREER_QUESTIONS.length) * 100);
    const chosen = careerChoices[careerStep];

    body.innerHTML = `
      <div class="tests-header-row">
        <div>
          <h2 class="stats-title">${esc(t('tstCareerTitle'))}</h2>
          <p class="stats-sub">${esc(t('tstCareerSub'))}</p>
        </div>
      </div>

      <div class="panel-card quiz-card">
        <div class="quiz-top-meta">
          <span class="ac-tag">${esc(t('tstQuestionOf', { cur: careerStep + 1, total: CAREER_QUESTIONS.length }))}</span>
          <span class="quiz-score-pill">${pct}%</span>
        </div>
        <div class="quiz-progress"><div class="quiz-progress-fill" style="width:${pct}%"></div></div>
        <h3 class="quiz-question">${esc(q.q[lang] || q.q.ru)}</h3>

        <div class="quiz-options">
          ${q.options.map((opt, idx) => `
            <button type="button" class="quiz-opt ${chosen === idx ? 'is-selected' : ''}" data-copt="${idx}">
              <span>${esc(opt.label[lang] || opt.label.ru)}</span>
            </button>
          `).join('')}
        </div>

        <div class="quiz-nav">
          <button type="button" class="btn btn-sm" id="careerPrevBtn" ${careerStep === 0 ? 'disabled' : ''}>${esc(t('prevPage'))}</button>
          ${careerStep < CAREER_QUESTIONS.length - 1
            ? `<button type="button" class="btn btn-primary btn-sm" id="careerNextBtn" ${chosen === undefined ? 'disabled' : ''}>${esc(t('nextPage'))}</button>`
            : `<button type="button" class="btn btn-primary btn-sm" id="careerDoneBtn" ${chosen === undefined ? 'disabled' : ''}>${esc(t('tstShowMatches'))}</button>`
          }
        </div>
      </div>
    `;

    body.querySelectorAll('[data-copt]').forEach(btn => {
      btn.addEventListener('click', e => {
        careerChoices[careerStep] = Number(btn.dataset.copt);
        if (careerStep < CAREER_QUESTIONS.length - 1) {
          careerStep += 1;
          rerender();
        } else {
          careerFinished = true;
          if (window.AusbildungFX) window.AusbildungFX.launchConfetti(e);
          rerender();
        }
      });
    });

    const prev = body.querySelector('#careerPrevBtn');
    if (prev) prev.addEventListener('click', () => { if (careerStep > 0) { careerStep--; rerender(); } });

    const next = body.querySelector('#careerNextBtn');
    if (next) next.addEventListener('click', () => { if (careerStep < CAREER_QUESTIONS.length - 1) { careerStep++; rerender(); } });

    const done = body.querySelector('#careerDoneBtn');
    if (done) {
      done.addEventListener('click', e => {
        careerFinished = true;
        if (window.AusbildungFX) window.AusbildungFX.launchConfetti(e);
        rerender();
      });
    }
  }

  window.AusbildungTests = { render };
})();
