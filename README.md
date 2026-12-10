# Горизонт

Учебный мобильный прототип сервиса для оценки крупной покупки. В первом задании реализованы три статичных экрана на демонстрационных данных. Между экранами можно переходить по ссылкам.

## Локальный запуск

Нужен Node.js 24. В терминале из папки проекта выполните:

```powershell
npm ci
npm run dev
```

Если зависимости уже установлены, а команда npm недоступна в PowerShell, запустите Next.js напрямую:

```powershell
node .\node_modules\next\dist\bin\next dev --webpack --hostname 127.0.0.1
```

Адрес выводится в терминале. Таблица ниже использует стандартный порт 3000.

## Экраны первого задания

| Экран | Локальный адрес | Скриншот |
| --- | --- | --- |
| Главная | [127.0.0.1:3000](http://127.0.0.1:3000/) | [01-home.png](docs/screens/01-home.png) |
| Симуляция траты | [127.0.0.1:3000/purchase](http://127.0.0.1:3000/purchase) | [02-purchase.png](docs/screens/02-purchase.png) |
| Результат | [127.0.0.1:3000/purchase/result](http://127.0.0.1:3000/purchase/result) | [03-result.png](docs/screens/03-result.png) |

Скриншоты сделаны в браузере при ширине 393 px. Маршрут для проверки: «Проверить покупку» → «Рассчитать последствия» → «Назад» → «Назад».

## Документы проекта

- [PRODUCT.md](PRODUCT.md) — продукт и основной сценарий.
- [DESIGN.md](DESIGN.md) — макеты, UI Kit и правила оформления.
- [DECISIONS.md](DECISIONS.md) — решения по реализации.

## Проверки

```powershell
npm run typecheck
npm test
npm run build
npx playwright install chromium
npm run test:e2e
```

GitHub Actions запускает проверки при push и pull request. Браузерный тест использует отдельный сервер на порту 3100.
