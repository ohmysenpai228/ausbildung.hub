(function () {
  const PROFESSION_SUGGESTIONS = [
    { query: 'Fachinformatiker Systemintegration', title: 'Fachinformatiker/in – Systemintegration', ru: 'IT: сети, серверы / мережі, сервери / System Admin', cat: 'IT', aliases: 'информатик айти сисадмин сети серверы компьютер мережі it network sysadmin' },
    { query: 'Fachinformatiker Anwendungsentwicklung', title: 'Fachinformatiker/in – Anwendungsentwicklung', ru: 'IT: программирование / програмування / Software Dev', cat: 'IT', aliases: 'программист програміст разработчик розробник код софт айти software developer programming it' },
    { query: 'Fachinformatiker Daten und Prozessanalyse', title: 'Fachinformatiker/in – Daten- und Prozessanalyse', ru: 'IT: анализ данных / аналіз даних / Data Analysis', cat: 'IT', aliases: 'данные дані аналитик аналітик data analytics айти' },
    { query: 'Fachinformatiker Digitale Vernetzung', title: 'Fachinformatiker/in – Digitale Vernetzung', ru: 'IT: цифровые сети и IoT', cat: 'IT', aliases: 'сети кибербезопасность айти' },
    { query: 'IT-System-Elektroniker', title: 'IT-System-Elektroniker/in', ru: 'IT-электронщик: монтаж и ремонт IT-систем', cat: 'IT', aliases: 'компьютеры ремонт электроника айти' },
    { query: 'Kaufmann Digitalisierungsmanagement', title: 'Kaufmann/-frau für Digitalisierungsmanagement', ru: 'IT-менеджмент и цифровизация бизнеса', cat: 'IT', aliases: 'менеджер айти бизнес цифровизация' },
    { query: 'Kaufmann IT-System-Management', title: 'Kaufmann/-frau für IT-System-Management', ru: 'Управление IT-проектами и продажа IT', cat: 'IT', aliases: 'айти продажи менеджмент' },
    { query: 'Mediengestalter Digital und Print', title: 'Mediengestalter/in Digital und Print', ru: 'Графический и веб-дизайнер', cat: 'Дизайн', aliases: 'дизайнер графика веб фотошоп медиа дизайн' },
    { query: 'Fachkraft für Veranstaltungstechnik', title: 'Fachkraft für Veranstaltungstechnik', ru: 'Техник мероприятий (свет, звук, сцена)', cat: 'Медиа', aliases: 'звук свет сцена концерты мероприятия' },

    { query: 'Pflegefachmann', title: 'Pflegefachmann / Pflegefachfrau', ru: 'Медсестра / медбрат / Nursing / Догляд', cat: 'Медицина', aliases: 'медицина медсестра медбрат уход догляд больница лікарня клиника клініка пфлеге nurse nursing healthcare' },
    { query: 'Pflegefachhelfer', title: 'Pflegefachhelfer/in / Krankenpflegehelfer/in', ru: 'Помощник по уходу / Помічник медсестри / Care Assistant', cat: 'Медицина', aliases: 'помощник помічник медсестры уход догляд медицина nursing assistant' },
    { query: 'Medizinische Fachangestellte', title: 'Medizinische Fachangestellte (MFA)', ru: 'Ассистент врача / Асистент лікаря / Medical Assistant', cat: 'Медицина', aliases: 'врач лікар ассистент асистент поликлиника праксис медицина medical doctor assistant' },
    { query: 'Zahnmedizinische Fachangestellte', title: 'Zahnmedizinische Fachangestellte (ZFA)', ru: 'Ассистент стоматолога / Dental Assistant', cat: 'Медицина', aliases: 'стоматолог зубной зубний врач лікар ассистент асистент зубы dental dentist' },
    { query: 'Tiermedizinische Fachangestellte', title: 'Tiermedizinische Fachangestellte (TFA)', ru: 'Ассистент ветеринара', cat: 'Медицина', aliases: 'ветеринар животные клиника' },
    { query: 'Pharmazeutisch-kaufmännische Angestellte', title: 'Pharmazeutisch-kaufmännische Angestellte (PKA)', ru: 'Специалист аптеки (закупки и организация)', cat: 'Медицина', aliases: 'аптека фармацевт лекарства' },
    { query: 'Operationstechnische Assistent', title: 'Operationstechnische/r Assistent/in (OTA)', ru: 'Операционный ассистент (хирургия)', cat: 'Медицина', aliases: 'операция хирургия клиника медицина' },
    { query: 'Anästhesietechnische Assistent', title: 'Anästhesietechnische/r Assistent/in (ATA)', ru: 'Ассистент анестезиолога', cat: 'Медицина', aliases: 'анестезия клиника медицина' },
    { query: 'Notfallsanitäter', title: 'Notfallsanitäter/in', ru: 'Фельдшер скорой помощи', cat: 'Медицина', aliases: 'скорая помощь спасатель фельдшер медицина' },
    { query: 'Physiotherapeut', title: 'Physiotherapeut/in', ru: 'Физиотерапевт / реабилитолог', cat: 'Медицина', aliases: 'массаж реабилитация физиотерапия' },
    { query: 'Augenoptiker', title: 'Augenoptiker/in', ru: 'Оптик (подбор и изготовление очков)', cat: 'Медицина', aliases: 'очки оптика зрение' },
    { query: 'Hörakustiker', title: 'Hörakustiker/in', ru: 'Специалист по слуховым аппаратам', cat: 'Медицина', aliases: 'слух оптика медицина' },
    { query: 'Zahntechniker', title: 'Zahntechniker/in', ru: 'Зубной техник (коронки, протезы)', cat: 'Медицина', aliases: 'зубной техник стоматология протезы' },

    { query: 'Kaufmann Büromanagement', title: 'Kaufmann/-frau für Büromanagement', ru: 'Офис-менеджмент / Офіс-менеджмент / Office Management', cat: 'Офис', aliases: 'офис офіс бюро менеджер администратор секретарь документы office management admin' },
    { query: 'Industriekaufmann', title: 'Industriekaufmann/-frau', ru: 'Коммерческий специалист в промышленности', cat: 'Офис', aliases: 'промышленность закупки продажи экономика офис' },
    { query: 'Kaufmann im Einzelhandel', title: 'Kaufmann/-frau im Einzelhandel', ru: 'Розничная торговля (магазины, управление)', cat: 'Торговля', aliases: 'магазин продавец торговля касса супермаркет' },
    { query: 'Verkäufer', title: 'Verkäufer/in', ru: 'Продавец (2 года обучения)', cat: 'Торговля', aliases: 'продавец магазин торговля касса' },
    { query: 'Kaufmann im E-Commerce', title: 'Kaufmann/-frau im E-Commerce', ru: 'Интернет-магазины и онлайн-продажи', cat: 'Торговля', aliases: 'онлайн интернет магазин маркетплейс маркетинг' },
    { query: 'Kaufmann Groß- und Außenhandelsmanagement', title: 'Kaufmann/-frau für Groß- und Außenhandel', ru: 'Оптовая и внешняя торговля (импорт/экспорт)', cat: 'Торговля', aliases: 'опт экспорт импорт торговля логистика' },
    { query: 'Bankkaufmann', title: 'Bankkaufmann/-frau', ru: 'Банковский специалист', cat: 'Финансы', aliases: 'банк финансы кредиты деньги экономика' },
    { query: 'Steuerfachangestellte', title: 'Steuerfachangestellte/r', ru: 'Бухгалтерия и налоги', cat: 'Финансы', aliases: 'бухгалтер налоги финансы учет' },
    { query: 'Immobilienkaufmann', title: 'Immobilienkaufmann/-frau', ru: 'Недвижимость (аренда, продажа, управление)', cat: 'Офис', aliases: 'недвижимость риэлтор квартиры дома' },
    { query: 'Kaufmann für Versicherungen', title: 'Kaufmann/-frau für Versicherungen und Finanzanlagen', ru: 'Страхование и финансы', cat: 'Финансы', aliases: 'страхование финансы офис' },
    { query: 'Rechtsanwaltsfachangestellte', title: 'Rechtsanwaltsfachangestellte/r', ru: 'Помощник адвоката / юриста', cat: 'Офис', aliases: 'юрист адвокат право суд офис' },
    { query: 'Verwaltungsfachangestellte', title: 'Verwaltungsfachangestellte/r', ru: 'Госслужба и муниципальное управление', cat: 'Офис', aliases: 'госслужба мэрия администрация ратуша' },
    { query: 'Kaufmann im Gesundheitswesen', title: 'Kaufmann/-frau im Gesundheitswesen', ru: 'Офис и администрирование в клиниках', cat: 'Офис', aliases: 'клиника администратор медицина офис' },
    { query: 'Kaufmann für Marketingkommunikation', title: 'Kaufmann/-frau für Marketingkommunikation', ru: 'Маркетинг, реклама и PR', cat: 'Офис', aliases: 'маркетинг реклама смм пиар' },
    { query: 'Automobilkaufmann', title: 'Automobilkaufmann/-frau', ru: 'Продажи и менеджмент в автосалоне', cat: 'Торговля', aliases: 'автосалон машины продажи авто' },
    { query: 'Drogist', title: 'Drogist/in', ru: 'Специалист дрогери (dm, Rossmann, косметика)', cat: 'Торговля', aliases: 'косметика магазин дрогери продавец' },

    { query: 'Kfz-Mechatroniker', title: 'Kfz-Mechatroniker/in', ru: 'Автомеханик / Автомеханік / Car Mechanic', cat: 'Техника', aliases: 'автомеханик автомеханік машины машини авто сервис сто ремонт car mechanic automotive' },
    { query: 'Mechatroniker', title: 'Mechatroniker/in', ru: 'Мехатроник / Мехатронік / Mechatronics', cat: 'Техника', aliases: 'мехатроника мехатроніка роботы станки завод техника mechatronics robotics' },
    { query: 'Elektroniker für Betriebstechnik', title: 'Elektroniker/in für Betriebstechnik', ru: 'Электрик / Електрик / Industrial Electrician', cat: 'Техника', aliases: 'электрик електрик электроника завод энергетика electrician electronics' },
    { query: 'Elektroniker für Energie- und Gebäudetechnik', title: 'Elektroniker/in für Energie- und Gebäudetechnik', ru: 'Электрик зданий, умный дом, солнечные панели', cat: 'Техника', aliases: 'электрик монтаж стройка здания энергия' },
    { query: 'Industriemechaniker', title: 'Industriemechaniker/in', ru: 'Промышленный механик (оборудование и станки)', cat: 'Техника', aliases: 'механик завод станки производство' },
    { query: 'Anlagenmechaniker Sanitär Heizung Klimatechnik', title: 'Anlagenmechaniker/in für SHK', ru: 'Сантехника, отопление и кондиционирование', cat: 'Ремесло', aliases: 'сантехник отопление климат трубы монтаж' },
    { query: 'Zerspanungsmechaniker', title: 'Zerspanungsmechaniker/in', ru: 'Оператор ЧПУ (CNC, токарная/фрезерная обработка)', cat: 'Техника', aliases: 'чпу токарь фрезеровщик металл станки cnc' },
    { query: 'Metallbauer', title: 'Metallbauer/in', ru: 'Слесарь-сварщик, металлоконструкции', cat: 'Ремесло', aliases: 'металл сварка слесарь конструкции' },
    { query: 'Konstruktionsmechaniker', title: 'Konstruktionsmechaniker/in', ru: 'Сборка металлоконструкций и сварка', cat: 'Техника', aliases: 'сварщик металл завод' },
    { query: 'Werkzeugmechaniker', title: 'Werkzeugmechaniker/in', ru: 'Инструментальщик (пресс-формы, точность)', cat: 'Техника', aliases: 'механик инструменты завод' },
    { query: 'Technischer Produktdesigner', title: 'Technische/r Produktdesigner/in', ru: '3D-конструктор и CAD-проектировщик', cat: 'Техника', aliases: 'инженер конструктор чертежи cad 3d' },
    { query: 'Bauzeichner', title: 'Bauzeichner/in', ru: 'Архитектурный и строительный чертёжник (CAD)', cat: 'Стройка', aliases: 'архитектура чертежи стройка проектирование' },
    { query: 'Tischler', title: 'Tischler/in (Schreiner/in)', ru: 'Столяр, изготовление мебели и интерьеров', cat: 'Ремесло', aliases: 'столяр плотник мебель дерево' },
    { query: 'Maler und Lackierer', title: 'Maler/in und Lackierer/in', ru: 'Маляр, отделка фасадов и интерьеров', cat: 'Ремесло', aliases: 'маляр ремонт покраска стройка отделка' },
    { query: 'Dachdecker', title: 'Dachdecker/in', ru: 'Кровельщик (крыши и солнечные батареи)', cat: 'Стройка', aliases: 'крыша кровельщик стройка' },
    { query: 'Maurer', title: 'Maurer/in', ru: 'Каменщик и строитель', cat: 'Стройка', aliases: 'строитель каменщик стройка' },
    { query: 'Zimmerer', title: 'Zimmerer / Zimmerin', ru: 'Плотник (деревянное строительство)', cat: 'Стройка', aliases: 'плотник дерево крыши стройка' },
    { query: 'Mechatroniker für Kältetechnik', title: 'Mechatroniker/in für Kältetechnik', ru: 'Холодильное оборудование и кондиционеры', cat: 'Техника', aliases: 'кондиционеры холод климат техника' },
    { query: 'Land- und Baumaschinenmechatroniker', title: 'Land- und Baumaschinenmechatroniker/in', ru: 'Механик спецтехники и сельхозмашин', cat: 'Техника', aliases: 'трактор экскаватор спецтехника механик' },
    { query: 'Chemielaborant', title: 'Chemielaborant/in', ru: 'Химик-лаборант (анализы, исследования)', cat: 'Наука', aliases: 'химия лаборатория фарма наука' },
    { query: 'Chemikant', title: 'Chemikant/in', ru: 'Оператор химического производства (высокие зарплаты)', cat: 'Наука', aliases: 'химия завод производство фарма' },
    { query: 'Biologielaborant', title: 'Biologielaborant/in', ru: 'Биолог-лаборант', cat: 'Наука', aliases: 'биология лаборатория наука' },

    { query: 'Fachkraft für Lagerlogistik', title: 'Fachkraft für Lagerlogistik', ru: 'Складская логистика / Склад / Warehouse Logistics', cat: 'Логистика', aliases: 'склад логистика логістика погрузчик кладовщик доставка warehouse logistics' },
    { query: 'Fachlagerist', title: 'Fachlagerist/in', ru: 'Специалист склада / Warehouse Specialist', cat: 'Логистика', aliases: 'склад кладовщик логистика логістика warehouse' },
    { query: 'Kaufmann für Spedition und Logistikdienstleistung', title: 'Kaufmann/-frau für Spedition und Logistik', ru: 'Транспортная логистика / Freight & Logistics', cat: 'Логистика', aliases: 'логист логіст перевозки перевезення транспорт офис freight shipping logistics' },
    { query: 'Berufskraftfahrer', title: 'Berufskraftfahrer/in', ru: 'Водитель грузовика / Водій / Truck Driver', cat: 'Транспорт', aliases: 'водитель водій дальнобойщик фура автобус права driver truck' },
    { query: 'Eisenbahner im Betriebsdienst', title: 'Eisenbahner/in im Betriebsdienst (Lokführer)', ru: 'Машинист поезда (Deutsche Bahn и др.)', cat: 'Транспорт', aliases: 'поезд машинист железная дорога транспорт db' },

    { query: 'Hotelfachmann', title: 'Hotelfachmann / Hotelfachfrau', ru: 'Гостиничное дело / Готель / Hotel Management', cat: 'Отель', aliases: 'отель готель гостиница ресепшен туризм сервис hotel hospitality' },
    { query: 'Restaurantfachmann', title: 'Fachkraft für Restaurants und Veranstaltungsgastronomie', ru: 'Ресторанный сервис / Restaurant & Events', cat: 'Гастро', aliases: 'ресторан официант офіціант гастрономия кафе waiter restaurant' },
    { query: 'Koch', title: 'Koch / Köchin', ru: 'Повар / Кухар / Chef & Cook', cat: 'Гастро', aliases: 'повар кухар кухня еда їжа ресторан готовка chef cook kitchen' },
    { query: 'Fachmann für Systemgastronomie', title: 'Fachmann/-frau für Systemgastronomie', ru: 'Управление сетевыми ресторанами и кафе', cat: 'Гастро', aliases: 'кафе фастфуд ресторан менеджер' },
    { query: 'Bäcker', title: 'Bäcker/in', ru: 'Пекарь (хлеб и выпечка)', cat: 'Гастро', aliases: 'пекарь выпечка хлеб пекарня' },
    { query: 'Konditor', title: 'Konditor/in', ru: 'Кондитер (торты, десерты)', cat: 'Гастро', aliases: 'кондитер торты сладости выпечка' },
    { query: 'Tourismus', title: 'Tourismuskaufmann/-frau', ru: 'Туризм и туристические агентства', cat: 'Отель', aliases: 'туризм путешествия турагент' },

    { query: 'Erzieher', title: 'Erzieher/in', ru: 'Воспитатель в детском саду / школе', cat: 'Социал', aliases: 'воспитатель детский сад дети педагог' },
    { query: 'Sozialassistent', title: 'Sozialassistent/in', ru: 'Социальный ассистент (дети / уход)', cat: 'Социал', aliases: 'социальный работник дети уход' },
    { query: 'Friseur', title: 'Friseur / Friseurin', ru: 'Парикмахер и стилист', cat: 'Красота', aliases: 'парикмахер волосы салон красоты стрижка' },
    { query: 'Kosmetiker', title: 'Kosmetiker/in', ru: 'Косметолог', cat: 'Красота', aliases: 'косметолог салон красоты уход' },
    { query: 'Gärtner', title: 'Gärtner/in (Garten- und Landschaftsbau)', ru: 'Садовник и ландшафтный дизайн', cat: 'Природа', aliases: 'садовник растения ландшафт природа цветы' },
    { query: 'Florist', title: 'Florist/in', ru: 'Флорист (букеты и оформление)', cat: 'Природа', aliases: 'цветы букеты флорист' }
  ];

  const CITY_SUGGESTIONS = [
    { name: 'Berlin', ru: 'Берлин, Берлін', state: 'Berlin', plz: '10115' },
    { name: 'Hamburg', ru: 'Гамбург', state: 'Hamburg', plz: '20095' },
    { name: 'München', ru: 'Мюнхен, Munich', state: 'Bayern', plz: '80331' },
    { name: 'Köln', ru: 'Кёльн, Кельн, Cologne', state: 'NRW', plz: '50667' },
    { name: 'Frankfurt am Main', ru: 'Франкфурт-на-Майне, Frankfurt', state: 'Hessen', plz: '60311' },
    { name: 'Stuttgart', ru: 'Штутгарт', state: 'Baden-Württemberg', plz: '70173' },
    { name: 'Düsseldorf', ru: 'Дюссельдорф, Duesseldorf', state: 'NRW', plz: '40213' },
    { name: 'Leipzig', ru: 'Лейпциг, Ляйпциг', state: 'Sachsen', plz: '04109' },
    { name: 'Dortmund', ru: 'Дортмунд', state: 'NRW', plz: '44135' },
    { name: 'Essen', ru: 'Эссен, Ессен', state: 'NRW', plz: '45127' },
    { name: 'Bremen', ru: 'Бремен', state: 'Bremen', plz: '28195' },
    { name: 'Dresden', ru: 'Дрезден', state: 'Sachsen', plz: '01067' },
    { name: 'Hannover', ru: 'Ганновер, Hanover', state: 'Niedersachsen', plz: '30159' },
    { name: 'Nürnberg', ru: 'Нюрнберг, Nuremberg', state: 'Bayern', plz: '90402' },
    { name: 'Duisburg', ru: 'Дуйсбург', state: 'NRW', plz: '47051' },
    { name: 'Bochum', ru: 'Бохум', state: 'NRW', plz: '44787' },
    { name: 'Wuppertal', ru: 'Вупперталь', state: 'NRW', plz: '42103' },
    { name: 'Bielefeld', ru: 'Билефельд', state: 'NRW', plz: '33602' },
    { name: 'Bonn', ru: 'Бонн', state: 'NRW', plz: '53111' },
    { name: 'Münster', ru: 'Мюнстер', state: 'NRW', plz: '48143' },
    { name: 'Mannheim', ru: 'Мангейм', state: 'Baden-Württemberg', plz: '68159' },
    { name: 'Karlsruhe', ru: 'Карлсруэ', state: 'Baden-Württemberg', plz: '76133' },
    { name: 'Augsburg', ru: 'Аугсбург', state: 'Bayern', plz: '86150' },
    { name: 'Wiesbaden', ru: 'Висбаден', state: 'Hessen', plz: '65183' },
    { name: 'Mönchengladbach', ru: 'Мёнхенгладбах', state: 'NRW', plz: '41061' },
    { name: 'Gelsenkirchen', ru: 'Гельзенкирхен', state: 'NRW', plz: '45879' },
    { name: 'Aachen', ru: 'Аахен', state: 'NRW', plz: '52062' },
    { name: 'Braunschweig', ru: 'Брауншвейг', state: 'Niedersachsen', plz: '38100' },
    { name: 'Kiel', ru: 'Киль', state: 'Schleswig-Holstein', plz: '24103' },
    { name: 'Chemnitz', ru: 'Хемниц', state: 'Sachsen', plz: '09111' },
    { name: 'Halle (Saale)', ru: 'Галле', state: 'Sachsen-Anhalt', plz: '06108' },
    { name: 'Magdeburg', ru: 'Магдебург', state: 'Sachsen-Anhalt', plz: '39104' },
    { name: 'Freiburg im Breisgau', ru: 'Фрайбург', state: 'Baden-Württemberg', plz: '79098' },
    { name: 'Krefeld', ru: 'Крефельд', state: 'NRW', plz: '47798' },
    { name: 'Mainz', ru: 'Майнц', state: 'Rheinland-Pfalz', plz: '55116' },
    { name: 'Lübeck', ru: 'Любек', state: 'Schleswig-Holstein', plz: '23552' },
    { name: 'Erfurt', ru: 'Эрфурт', state: 'Thüringen', plz: '99084' },
    { name: 'Oberhausen', ru: 'Оберхаузен', state: 'NRW', plz: '46045' },
    { name: 'Rostock', ru: 'Росток', state: 'Mecklenburg-Vorpommern', plz: '18055' },
    { name: 'Kassel', ru: 'Кассель', state: 'Hessen', plz: '34117' },
    { name: 'Hagen', ru: 'Хаген', state: 'NRW', plz: '58095' },
    { name: 'Potsdam', ru: 'Потсдам', state: 'Brandenburg', plz: '14467' },
    { name: 'Saarbrücken', ru: 'Саарбрюккен', state: 'Saarland', plz: '66111' },
    { name: 'Hamm', ru: 'Хамм', state: 'NRW', plz: '59065' },
    { name: 'Ludwigshafen am Rhein', ru: 'Людвигсхафен', state: 'Rheinland-Pfalz', plz: '67059' },
    { name: 'Oldenburg', ru: 'Ольденбург', state: 'Niedersachsen', plz: '26122' },
    { name: 'Mülheim an der Ruhr', ru: 'Мюльхайм', state: 'NRW', plz: '45468' },
    { name: 'Osnabrück', ru: 'Оснабрюк', state: 'Niedersachsen', plz: '49074' },
    { name: 'Leverkusen', ru: 'Леверкузен', state: 'NRW', plz: '51373' },
    { name: 'Heidelberg', ru: 'Гейдельберг, Хайдельберг', state: 'Baden-Württemberg', plz: '69117' },
    { name: 'Darmstadt', ru: 'Дармштадт', state: 'Hessen', plz: '64283' },
    { name: 'Solingen', ru: 'Золинген', state: 'NRW', plz: '42651' },
    { name: 'Regensburg', ru: 'Регенсбург', state: 'Bayern', plz: '93047' },
    { name: 'Herne', ru: 'Херне', state: 'NRW', plz: '44623' },
    { name: 'Paderborn', ru: 'Падерборн', state: 'NRW', plz: '33098' },
    { name: 'Neuss', ru: 'Нойс', state: 'NRW', plz: '41460' },
    { name: 'Ingolstadt', ru: 'Ингольштадт', state: 'Bayern', plz: '85049' },
    { name: 'Offenbach am Main', ru: 'Оффенбах', state: 'Hessen', plz: '63065' },
    { name: 'Fürth', ru: 'Фюрт', state: 'Bayern', plz: '90762' },
    { name: 'Ulm', ru: 'Ульм', state: 'Baden-Württemberg', plz: '89073' },
    { name: 'Heilbronn', ru: 'Хайльбронн', state: 'Baden-Württemberg', plz: '74072' },
    { name: 'Pforzheim', ru: 'Пфорцхайм', state: 'Baden-Württemberg', plz: '75172' },
    { name: 'Würzburg', ru: 'Вюрцбург', state: 'Bayern', plz: '97070' },
    { name: 'Wolfsburg', ru: 'Вольфсбург', state: 'Niedersachsen', plz: '38440' },
    { name: 'Göttingen', ru: 'Гёттинген', state: 'Niedersachsen', plz: '37073' },
    { name: 'Bottrop', ru: 'Ботроп', state: 'NRW', plz: '46236' },
    { name: 'Reutlingen', ru: 'Ройтлинген', state: 'Baden-Württemberg', plz: '72764' },
    { name: 'Erlangen', ru: 'Эрланген', state: 'Bayern', plz: '91052' },
    { name: 'Koblenz', ru: 'Кобленц', state: 'Rheinland-Pfalz', plz: '56068' },
    { name: 'Bremerhaven', ru: 'Бремерхафен', state: 'Bremen', plz: '27568' },
    { name: 'Remscheid', ru: 'Ремшайд', state: 'NRW', plz: '42853' },
    { name: 'Trier', ru: 'Трир', state: 'Rheinland-Pfalz', plz: '54290' },
    { name: 'Recklinghausen', ru: 'Реклингхаузен', state: 'NRW', plz: '45657' },
    { name: 'Jena', ru: 'Йена', state: 'Thüringen', plz: '07743' },
    { name: 'Bergisch Gladbach', ru: 'Бергиш-Гладбах', state: 'NRW', plz: '51465' },
    { name: 'Salzgitter', ru: 'Зальцгиттер', state: 'Niedersachsen', plz: '38226' },
    { name: 'Siegen', ru: 'Зиген', state: 'NRW', plz: '57072' },
    { name: 'Gütersloh', ru: 'Гютерсло', state: 'NRW', plz: '33330' },
    { name: 'Hildesheim', ru: 'Хильдесхайм', state: 'Niedersachsen', plz: '31134' },
    { name: 'Cottbus', ru: 'Котбус', state: 'Brandenburg', plz: '03046' },
    { name: 'Kaiserslautern', ru: 'Кайзерслаутерн', state: 'Rheinland-Pfalz', plz: '67655' },
    { name: 'Schwerin', ru: 'Шверин', state: 'Mecklenburg-Vorpommern', plz: '19053' },
    { name: 'Flensburg', ru: 'Фленсбург', state: 'Schleswig-Holstein', plz: '24937' },
    { name: 'Gießen', ru: 'Гисен', state: 'Hessen', plz: '35390' },
    { name: 'Tübingen', ru: 'Тюбинген', state: 'Baden-Württemberg', plz: '72070' },
    { name: 'Konstanz', ru: 'Констанц', state: 'Baden-Württemberg', plz: '78462' },
    { name: 'Worms', ru: 'Вормс', state: 'Rheinland-Pfalz', plz: '67547' },
    { name: 'Marburg', ru: 'Марбург', state: 'Hessen', plz: '35037' },
    { name: 'Bamberg', ru: 'Бамберг', state: 'Bayern', plz: '96047' },
    { name: 'Bayreuth', ru: 'Байройт', state: 'Bayern', plz: '95444' },
    { name: 'Passau', ru: 'Пассау', state: 'Bayern', plz: '94032' },
    { name: 'Landshut', ru: 'Ландсхут', state: 'Bayern', plz: '84028' },
    { name: 'Rosenheim', ru: 'Розенхайм', state: 'Bayern', plz: '83022' },
    { name: 'Aschaffenburg', ru: 'Ашаффенбург', state: 'Bayern', plz: '63739' },
    { name: 'Kempten (Allgäu)', ru: 'Кемптен', state: 'Bayern', plz: '87435' },
    { name: 'Lüneburg', ru: 'Люнебург', state: 'Niedersachsen', plz: '21335' },
    { name: 'Celle', ru: 'Целле', state: 'Niedersachsen', plz: '29221' },
    { name: 'Weimar', ru: 'Веймар', state: 'Thüringen', plz: '99423' },
    { name: 'Zwickau', ru: 'Цвиккау', state: 'Sachsen', plz: '08056' },
    { name: 'Frankfurt (Oder)', ru: 'Франкфурт-на-Одере', state: 'Brandenburg', plz: '15230' },
    { name: 'Baden-Baden', ru: 'Баден-Баден', state: 'Baden-Württemberg', plz: '76530' }
  ];

  function normalizeText(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/ё/g, 'е')
      .replace(/ä/g, 'a')
      .replace(/ö/g, 'o')
      .replace(/ü/g, 'u')
      .replace(/ß/g, 'ss')
      .replace(/[\/\-(),.]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function highlightMatch(text, rawQuery) {
    const safe = escapeHtml(text);
    const q = (rawQuery || '').trim();
    if (!q || q.length < 1) return safe;
    const escapedQ = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    try {
      return safe.replace(new RegExp(`(${escapedQ})`, 'ig'), '<mark>$1</mark>');
    } catch (e) {
      return safe;
    }
  }

  function filterProfessions(rawQuery) {
    const q = (rawQuery || '').trim();
    if (!q) {
      return PROFESSION_SUGGESTIONS.slice(0, 10);
    }
    const qNorm = normalizeText(q);
    const qLower = q.toLowerCase();
    const scored = [];

    for (const item of PROFESSION_SUGGESTIONS) {
      const titleNorm = normalizeText(item.title);
      const queryNorm = normalizeText(item.query);
      const ruNorm = normalizeText(item.ru);
      const aliasNorm = normalizeText(item.aliases);
      const catNorm = normalizeText(item.cat);

      let score = 0;
      if (titleNorm.startsWith(qNorm) || queryNorm.startsWith(qNorm)) score = 100;
      else if (ruNorm.startsWith(qNorm)) score = 95;
      else if (titleNorm.includes(qNorm) || queryNorm.includes(qNorm)) score = 80;
      else if (item.title.toLowerCase().includes(qLower)) score = 80;
      else if (ruNorm.includes(qNorm)) score = 70;
      else if (aliasNorm.includes(qNorm) || catNorm.includes(qNorm)) score = 55;

      if (score > 0) {
        scored.push({ item, score });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title));
    return scored.slice(0, 10).map(s => s.item);
  }

  function filterCitiesLocal(rawQuery) {
    const I = window.AusbildungI18n;
    const q = (rawQuery || '').trim();
    if (!q) {
      return [
        {
          name: '',
          displayName: I ? I.t('acAllGermany') : 'Вся Германия (без города)',
          ru: I ? I.t('acAllGermanySub') : 'Поиск по всей стране',
          state: 'Deutschland',
          plz: '',
          isAll: true
        }
      ].concat(CITY_SUGGESTIONS.slice(0, 10));
    }
    const qNorm = normalizeText(q);
    const qTokens = qNorm.split(' ').filter(Boolean);
    const scored = [];

    for (const c of CITY_SUGGESTIONS) {
      const nameNorm = normalizeText(c.name);
      const ruNorm = normalizeText(c.ru);
      const stateNorm = normalizeText(c.state);
      const combinedNorm = `${nameNorm} ${ruNorm} ${stateNorm} ${c.plz || ''}`;

      let score = 0;
      if (nameNorm.startsWith(qNorm)) score = 100;
      else if (ruNorm.split(',').some(part => part.trim().startsWith(qNorm))) score = 95;
      else if (c.plz && c.plz.startsWith(q)) score = 90;
      else if (qTokens.length > 1 && qTokens.every(tok => combinedNorm.includes(tok))) score = 88;
      else if (nameNorm.includes(qNorm)) score = 75;
      else if (ruNorm.includes(qNorm)) score = 70;
      else if (stateNorm.startsWith(qNorm)) score = 50;

      if (score > 0) {
        scored.push({ item: c, score });
      }
    }

    scored.sort((a, b) => b.score - a.score || a.item.name.localeCompare(b.item.name));
    return scored.slice(0, 10).map(s => s.item);
  }

  function createAutocomplete(opts) {
    const {
      input,
      dropdown,
      clearBtn,
      headerText,
      getItems,
      fetchRemoteItems,
      renderItem,
      onSelect
    } = opts;

    let currentItems = [];
    let activeIndex = -1;
    let isOpen = false;
    let debounceTimer = null;
    let remoteToken = 0;

    function updateClearBtn() {
      if (!clearBtn) return;
      clearBtn.style.display = input.value.trim().length > 0 ? 'grid' : 'none';
    }

    function open() {
      isOpen = true;
      dropdown.classList.add('open');
      input.setAttribute('aria-expanded', 'true');
    }

    function close() {
      isOpen = false;
      activeIndex = -1;
      dropdown.classList.remove('open');
      input.setAttribute('aria-expanded', 'false');
    }

    function render(items, query, isLoadingRemote) {
      currentItems = items;
      activeIndex = -1;

      if (items.length === 0 && !isLoadingRemote) {
        const I = window.AusbildungI18n;
        const emptyMsg = I ? I.t('acEmpty', { q: query }) : `Нет подсказок — нажмите «Найти везде» для поиска по «${query}»`;
        dropdown.innerHTML = `<div class="ac-empty">${escapeHtml(emptyMsg)}</div>`;
        open();
        return;
      }

      const I = window.AusbildungI18n;
      const updLabel = I ? I.t('acUpdating') : 'обновляем…';
      const header = headerText ? `<div class="ac-header"><span>${escapeHtml(headerText(query))}</span>${isLoadingRemote ? `<span class="ac-loading">${escapeHtml(updLabel)}</span>` : ''}</div>` : '';
      const rows = items.map((item, idx) => `
        <button type="button" class="ac-item" data-ac-idx="${idx}" role="option">
          ${renderItem(item, query)}
        </button>
      `).join('');

      dropdown.innerHTML = header + rows;
      open();

      dropdown.querySelectorAll('.ac-item').forEach(btn => {
        btn.addEventListener('mousedown', e => {
          e.preventDefault();
          const idx = Number(btn.dataset.acIdx);
          selectIndex(idx);
        });
      });
    }

    function selectIndex(idx) {
      if (idx < 0 || idx >= currentItems.length) return;
      const item = currentItems[idx];
      close();
      onSelect(item);
      updateClearBtn();
    }

    function setActive(idx) {
      const nodes = dropdown.querySelectorAll('.ac-item');
      if (nodes.length === 0) return;
      activeIndex = (idx + nodes.length) % nodes.length;
      nodes.forEach((n, i) => {
        n.classList.toggle('active', i === activeIndex);
        if (i === activeIndex) {
          n.scrollIntoView({ block: 'nearest' });
        }
      });
    }

    function refresh() {
      updateClearBtn();
      const query = input.value;
      const localItems = getItems(query);
      const shouldFetchRemote = fetchRemoteItems && query.trim().length >= 2;
      render(localItems, query, shouldFetchRemote);

      clearTimeout(debounceTimer);
      if (shouldFetchRemote) {
        const myToken = ++remoteToken;
        debounceTimer = setTimeout(async () => {
          try {
            const remoteItems = await fetchRemoteItems(query.trim());
            if (myToken !== remoteToken || !isOpen || input.value !== query) return;
            const seen = new Set(localItems.map(x => `${normalizeText(x.name || x.title)}|${normalizeText(x.state || '')}|${x.plz || ''}`));
            const merged = localItems.slice();
            for (const r of remoteItems) {
              const key = `${normalizeText(r.name || r.title)}|${normalizeText(r.state || '')}|${r.plz || ''}`;
              const samePlaceInState = merged.some(m =>
                normalizeText(m.name) === normalizeText(r.name) &&
                normalizeText(m.state || '') === normalizeText(r.state || '') &&
                (!/^\d/.test(query.trim()))
              );
              if (!seen.has(key) && !samePlaceInState) {
                seen.add(key);
                merged.push(r);
              }
            }
            render(merged.slice(0, 12), query, false);
          } catch (e) {
            if (myToken === remoteToken && isOpen) {
              render(localItems, query, false);
            }
          }
        }, 180);
      }
    }

    input.addEventListener('focus', () => {
      refresh();
    });

    input.addEventListener('input', () => {
      refresh();
    });

    input.addEventListener('keydown', e => {
      if (!isOpen && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        refresh();
        e.preventDefault();
        return;
      }
      if (!isOpen) return;

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActive(activeIndex + 1);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(activeIndex <= 0 ? currentItems.length - 1 : activeIndex - 1);
      } else if (e.key === 'Enter' && activeIndex >= 0) {
        e.preventDefault();
        selectIndex(activeIndex);
      } else if (e.key === 'Escape') {
        close();
      }
    });

    input.addEventListener('blur', () => {
      setTimeout(close, 140);
    });

    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        input.value = '';
        updateClearBtn();
        input.focus();
        refresh();
      });
    }

    updateClearBtn();
    return { open, close, refresh, updateClearBtn };
  }

  const CITY_COORDS = {
    berlin: [52.52, 13.405], hamburg: [53.551, 9.993], munchen: [48.137, 11.576], koln: [50.938, 6.96],
    'frankfurt am main': [50.11, 8.682], frankfurt: [50.11, 8.682], stuttgart: [48.775, 9.182],
    dusseldorf: [51.227, 6.773], leipzig: [51.34, 12.375], dortmund: [51.513, 7.465], essen: [51.456, 7.012],
    bremen: [53.079, 8.801], dresden: [51.05, 13.737], hannover: [52.375, 9.732], nurnberg: [49.452, 11.077],
    duisburg: [51.434, 6.762], bochum: [51.482, 7.216], wuppertal: [51.256, 7.15], bielefeld: [52.03, 8.532],
    bonn: [50.737, 7.098], munster: [51.96, 7.626], mannheim: [49.487, 8.466], karlsruhe: [49.006, 8.403],
    augsburg: [48.37, 10.897], wiesbaden: [50.078, 8.239], aachen: [50.775, 6.083], braunschweig: [52.268, 10.526],
    kiel: [54.323, 10.122], chemnitz: [50.827, 12.921], magdeburg: [52.12, 11.627], freiburg: [47.999, 7.842],
    mainz: [49.992, 8.247], lubeck: [53.865, 10.686], erfurt: [50.984, 11.029], rostock: [54.092, 12.099],
    kassel: [51.312, 9.479], potsdam: [52.39, 13.064], saarbrucken: [49.24, 6.996], oldenburg: [53.143, 8.214],
    osnabruck: [52.279, 8.047], heidelberg: [49.398, 8.672], darmstadt: [49.872, 8.651], regensburg: [49.013, 12.101],
    ingolstadt: [48.766, 11.425], ulm: [48.401, 9.987], wurzburg: [49.791, 9.953], wolfsburg: [52.422, 10.786],
    gottingen: [51.541, 9.915], erlangen: [49.589, 11.011], koblenz: [50.356, 7.589], trier: [49.749, 6.637],
    jena: [50.927, 11.589], cottbus: [51.756, 14.332], flensburg: [54.793, 9.446], furstenwalde: [52.366, 14.064]
  };

  function lookupCityCoords(cityName) {
    if (!cityName) return null;
    const norm = normalizeText(cityName).replace(/\(.*?\)/g, '').split(',')[0].trim();
    if (CITY_COORDS[norm]) return CITY_COORDS[norm];
    for (const key of Object.keys(CITY_COORDS)) {
      if (norm.startsWith(key) || key.startsWith(norm)) return CITY_COORDS[key];
    }
    return null;
  }

  window.AusbildungSuggestions = {
    PROFESSION_SUGGESTIONS,
    CITY_SUGGESTIONS,
    CITY_COORDS,
    lookupCityCoords,
    filterProfessions,
    filterCitiesLocal,
    highlightMatch,
    escapeHtml,
    createAutocomplete
  };
})();
