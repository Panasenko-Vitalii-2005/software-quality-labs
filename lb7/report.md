# Лабораторна робота №7

## Статичний аналіз коду та автоматизація перевірок якості за допомогою GitHub Actions

- **Виконав** — Панасенко Віталій
- **Група** — 6.1213-2пі
- **Дата** — 08.12.2026

## Мета роботи

Виконати статичний аналіз кодової бази за допомогою ESLint, усунути порушення відповідно до Test Basis і перевірити поведінку функцій у Vitest. Налаштувати GitHub Actions і відтворити послідовність Success → Failure → Success.

## Середовище тестування

| Параметр | Значення |
| --- | --- |
| Node.js | 22.20.0 локально, 22.23.5 у перевіреному журналі GitHub Actions |
| npm | 10.9.3 локально, 10.9.9 у перевіреному журналі GitHub Actions |
| ESLint | 10.16.0 |
| Vitest | 5.0.3 |
| Репозиторій | [Panasenko-Vitalii-2005/software-quality-labs](https://github.com/Panasenko-Vitalii-2005/software-quality-labs) |
| Гілка | `lb7` |
| Runner | `ubuntu-latest` |

## Статичний аналіз

ESLint Flat Config застосовує `js/recommended` і правила `no-unused-vars` та `no-undef` до `src/**/*.js`. Конфігурація враховує глобальні ідентифікатори Node.js через `globals.node`.

| Правило | Проблема | Виправлення |
| --- | --- | --- |
| `no-unused-vars` | `temporaryDiscount` | Видалено зайву змінну. |
| `no-unused-vars` | `shippingCost` | Використано параметр у виразі. |
| `no-undef` | `deliveryCost` | Замінено на `shippingCost`. |

Фактичний вивід `npx eslint src` для початкової версії `src/order-utils.js`.

```text
2:11  error  'temporaryDiscount' is assigned a value but never used  no-unused-vars
6:51  error  'shippingCost' is defined but never used                no-unused-vars
7:20  error  'deliveryCost' is not defined                           no-undef
3 problems (3 errors, 0 warnings)
```

| Етап | Errors | Warnings | Код завершення |
| --- | ---: | ---: | ---: |
| Код з ЛР №6 перед додаванням `order-utils.js` | 0 | 0 | 0 |
| Початковий `order-utils.js` | 3 | 0 | 1 |
| Після видалення `temporaryDiscount` | 2 | 0 | 1 |
| Після виправлення обох функцій | 0 | 0 | 0 |

## Результати тестування

За Test Basis функція `calculateOrderTotal` повертає добуток ціни й кількості, а `calculateOrderWithDelivery` додає вартість доставки до підсумку замовлення. Обидва тести побудовано за схемою Arrange–Act–Assert.

| Функція | Test Data | Expected | Actual | Result |
| --- | --- | ---: | ---: | --- |
| `calculateOrderTotal` | `100, 3` | 300 | 300 | Pass |
| `calculateOrderWithDelivery` | `300, 100` | 400 | 400 | Pass |

- Початкові локальні тести перед додаванням ESLint — 17 passed.
- `npx vitest run tests/order-utils.test.js` — 2 passed.
- Після виправлення `npm run lint` завершився з кодом 0, `npm run test:ci` — 19 passed у трьох файлах.
- До `test:ci` входять 17 модульних і 2 компонентні інтеграційні тести. Postman Echo та SauceDemo залишилися поза цим набором через залежність від зовнішніх систем.

## Continuous Integration

Workflow `Code Quality` запускається для push у `lb7` і `main` та для Pull Request до `main`. Усі команди `run` виконуються в `lb7/`. `actions/setup-node@v7` використовує шлях `lb7/package-lock.json` від кореня репозиторію для кешу npm. Крок ESLint вимагає нуль помилок і нуль попереджень завдяки `--max-warnings 0`.

| Етап | Expected | Actual | Workflow Run |
| --- | --- | --- | --- |
| Початковий запуск | Success | Success | [№1 — `e67acb3`](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/actions/runs/48095191004) |
| Контрольоване порушення | Failure | Failure | [№2 — `7824bbb`](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/actions/runs/48095474487) |
| Після виправлення | Success | Success | [№3 — `761c7ea`](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/actions/runs/48095941689) |

| Крок завдання `quality` | №1 | №2 | №3 |
| --- | --- | --- | --- |
| Set up job | Success | Success | Success |
| Checkout repository | Success | Success | Success |
| Setup Node.js | Success | Success | Success |
| Install dependencies | Success | Success | Success |
| Run ESLint | Success | Failure | Success |
| Run Unit and Component Integration Tests | Success, 19 passed | Skipped | Success, 19 passed |
| Post Setup Node.js | Success | Skipped | Success |
| Post Checkout repository | Success | Success | Success |
| Complete job | Success | Success | Success |

## Аналіз невдалого запуску

У коміті `7824bbb` до `calculateOrderTotal` тимчасово додано `const unusedValue = 100`. Локально всі 19 тестів пройшли, а `npm run lint` повернув код 1. У GitHub Actions крок **Run ESLint** повернув код 1 і зафіксував таке порушення.

```text
2:11  error  'unusedValue' is assigned a value but never used  no-unused-vars
```

Крок **Run Unit and Component Integration Tests** отримав **Skipped**, бо його виконання залежало від успіху попередніх кроків. Статус означає, що Vitest у цьому запуску не стартував. Після видалення `unusedValue` ESLint завершився з кодом 0, а всі 19 тестів пройшли локально та у Workflow №3. [Журнал кроків запуску №2](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/actions/runs/48095474487/job/147580261188)

## Pull Request

[PR №7 — Complete Lab 7 - Code Quality and CI](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/pull/7) відкрито з `lb7` до `main`. Перед додаванням звіту перевірки `Code Quality / quality` успішно завершилися для подій `push` (запуск №3) і `pull_request` (запуск №4). Запуск PR є додатковим до трьох запусків експерименту. [Checks PR №7](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/pull/7/checks) · [Запуск №4](https://github.com/Panasenko-Vitalii-2005/software-quality-labs/actions/runs/48096332101)

## Аудит залежностей

`npm audit` завершився з кодом 1 і повідомив про один пакет з оцінкою `high` — `vite@8.3.2`, транзитивну dev-залежність Vitest. Версії раніше зафіксованих залежностей збережено. [Повідомлення GHSA-587h-7wmj-h5pm](https://github.com/advisories/GHSA-587h-7wmj-h5pm)

## Висновок

ESLint виявив три порушення в початковому коді. Після їх виправлення Vitest підтвердив очікувані значення 300 і 400, а весь локальний набір із 19 тестів пройшов. Контрольований експеримент показав, що GitHub Actions зупиняє перевірки після порушення ESLint і відновлює їх після виправлення.
