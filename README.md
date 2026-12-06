# Архітектурне бюро «Новий простір» — Landing Page

Адаптивний односторінковий вебсайт для архітектурного бюро повного циклу **«Новий простір»** (м. Львів / м. Київ), розроблений та оптимізований у межах лабораторних робіт №1–12 з дисципліни «Технології веброзробки та дизайну».

## Демо

* **Vercel (основне, CI/CD через GitHub Actions):** [https://novyi-prostir.vercel.app/](https://novyi-prostir.vercel.app/)
* **Netlify (дзеркало):** [https://novii-prostir.netlify.app](https://novii-prostir.netlify.app)

## Стек технологій

* **HTML5** — семантична розмітка (`header`, `nav`, `main`, `section`, `article`, `figure`, `footer`), сувора ієрархія заголовків (`H1 → H2 → H3`), доступність WCAG 2.1 AA та технічне SEO (`meta description`, `canonical`, Open Graph, `robots.txt`, `sitemap.xml`).
* **Tailwind CSS v3 (Production CLI)** — локально скомпільований та мініфікований файл стилів `assets/css/tailwind.min.css` (`tailwind.config.js` зі скануванням `index.html` і `./assets/js/**/*.js`) замість важкого Play CDN.
* **Vanilla JavaScript (ES6+)** — інтерактивний калькулятор бюджету (`assets/js/widget.js`) із трирівневим захисним програмуванням (Defensive Programming), клієнтська валідація форми (`assets/js/validation.js`), регулярні вирази (RegEx), керування модальним вікном та інтерактивна шторка «До / Після» на базі `clip-path`.
* **Swiper.js v11 (CDN)** — адаптивна карусель відгуків клієнтів (6 слайдів, `loop`, `autoplay` 3.5 с із `pauseOnMouseEnter`, локалізована `a11y`-навігація та тач-зони пагінації `44×44 px`).
* **Fancybox v5 (CDN)** — інтерактивна модальна галерея для портфоліо та Hero-прев'ю (`[data-fancybox]`) із переходом `fade` та масштабуванням (`Panzoom` до 3x).
* **Typed.js v2.0.12 (CDN)** — динамічна анімація друку тексту в Hero-секції із фіксованою висотою контейнера для запобігання CLS.
* **Font Awesome 6** — векторні іконки інтерфейсу з неблокуючим завантаженням стилів.
* **Git / GitHub Actions + Vercel / Netlify** — контроль версій та автоматизований CI/CD-конвеєр (`.github/workflows/deploy.yml`).

## Результати аудиту Google Lighthouse (Mobile, ЛР №12)

| Категорія | До оптимізації | Після оптимізації | Ключові зміни |
| :--- | :---: | :---: | :--- |
| **Performance** | 72 | **100** | Заміна Tailwind Play CDN на `assets/css/tailwind.min.css`, локальний WebP для Hero (`hero.webp` / `hero-sm.webp`, `fetchpriority="high"`, `preload`), `width`/`height` + `loading="lazy"` + `decoding="async"`, неблокуючі зовнішні CSS (`media="print"`), `defer` для всіх скриптів |
| **Accessibility** | 89 | **100** | Підвищення контрасту WCAG AA (`#b54d1e` ≥ 5.19:1 на світлому фоні, `#e87540` / `#ff9466` ≥ 5.71:1 на темному), ієрархія `H1 → H2 → H3`, коректні ARIA-ролі, мобільні тач-зони ≥ 44×44 px (включно з пагінацією Swiper) |
| **Best Practices** | 100 | **100** | 0 помилок і 0 попереджень у консолі браузера, `rel="noopener noreferrer"` на зовнішніх посиланнях, чистий HTML без незакритих тегів |
| **SEO** | 91 | **100** | `<meta name="description">`, `<link rel="canonical">`, Open Graph метатеги, валідні якорі, файли `robots.txt` та `sitemap.xml` |

**Фінальні Core Web Vitals (Mobile):**
* **FCP (First Contentful Paint):** `0.9 s`
* **LCP (Largest Contentful Paint):** `1.9 s`
* **TBT (Total Blocking Time):** `0 ms`
* **CLS (Cumulative Layout Shift):** `0.018`
* **Speed Index:** `0.9 s`

## Автоматизація релізу (CI/CD — GitHub Actions)

Конвеєр описаний у [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) та запускається автоматично при кожному `push` у гілку `main` або вручну (`workflow_dispatch`):

1. **Job 1 (`ci-check`):** перевірка синтаксису всіх JS-файлів (`node --check assets/js/*.js`), перевірка наявності та непорожньості ключових продакшн-файлів (`index.html`, `assets/css/tailwind.min.css`, `robots.txt`, `sitemap.xml`) і статична перевірка безпеки `assets/js/widget.js` на відсутність небезпечних викликів `innerHTML`/`outerHTML`.
2. **Job 2 (`deploy-production`):** після успішного проходження CI автоматично встановлює Vercel CLI (`vercel@latest`), підтягує конфігурацію проєкту (`vercel pull`), виконує продакшн-збірку (`vercel build --prod`) та розгортає сайт на `https://novyi-prostir.vercel.app/` (`vercel deploy --prebuilt --prod`) із використанням GitHub Secrets (`VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`).

## Реалізований функціонал

1. **Hero-секція:** динамічний друк ключових напрямів через `Typed.js` та інтерактивне прев'ю реалізованого об'єкта з відкриттям у `Fancybox`.
2. **Інтерактивне порівняння «До / Після»:** плавний слайдер-шторка (`input[type="range"]` + `clip-path`) без фіксованих кроків із підтримкою тач-жестів.
3. **Портфоліо об'єктів:** адаптивна сітка з 6 проєктів, об'єднаних у єдиний альбом `Fancybox` (`data-fancybox="projects-gallery"`) із підписами та зумом.
4. **Слайдер відгуків (`Swiper.js`):** адаптивна перебудова брейкпоінтів (1 слайд на мобільних, 2 на планшетах, 3 на десктопах) із локалізованою доступністю та тач-зонами `44×44 px`.
5. **Форма зворотного зв'язку:** клієнтська валідація на подіях `blur`, `input` та `submit` (`novalidate` + `preventDefault()`), перевірка Email і телефону `+380XXXXXXXXX`, лічильник символів та модальне вікно підтвердження із закриттям по `Esc`.
6. **Інтерактивний калькулятор бюджету (`assets/js/widget.js`):**
   * 5 параметрів керування (`number` + `range` 20–1000 м², `select`, `radio`-картки, `checkbox`-опції).
   * Happy Path (`85 м²`, Квартира, Повний дизайн-проєкт + Авторський нагляд + 3D-візуалізація) → **`$6 125`** (`5–7 тижнів`) із передачею резюме до форми `#consultation`.
   * 3 рівні Defensive Programming (HTML5-обмеження, JS-гварди проти Edge Cases `-50`, `0`, `abc`, `1e5`, білі списки з `Object.hasOwn`, безпечний DOM-вивід без `innerHTML`).

## Структура проєкту

```text
├── .github/
│   └── workflows/
│       └── deploy.yml         # CI/CD пайплайн GitHub Actions (перевірка якості + деплой Vercel)
├── assets/
│   ├── css/
│   │   └── tailwind.min.css   # Мініфікований продакшн-бандл Tailwind CSS (ЛР №12)
│   ├── fonts/                 # Локальні шрифти
│   ├── icons/                 # SVG-іконки секції переваг та логотип
│   ├── images/                # Оптимізовані зображення проєктів (.webp: hero, after, before, portfolio)
│   └── js/
│       ├── plugins.js         # Ініціалізація Swiper.js (a11y), Fancybox v5, Typed.js та До/Після
│       ├── validation.js      # Клієнтська валідація форми та модального вікна (ЛР №9)
│       └── widget.js          # Інтерактивний калькулятор бюджету з 3 рівнями захисту (ЛР №11)
├── css/
│   └── style.css              # Користувацькі стилі, змінні :root та доступні тач-зони Swiper
├── .gitignore                 # Виключення node_modules та тимчасових артефактів із Git
├── index.html                 # Головна сторінка лендингу (Lighthouse 100/100/100/100)
├── robots.txt                 # Правила індексації пошукових роботів та посилання на sitemap
├── sitemap.xml                # Карта сайту для пошукових систем
├── tailwind.config.js         # Конфігурація Tailwind CLI (сканування index.html та JS)
└── README.md                  # Документація проєкту
```
