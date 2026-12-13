<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Правила проекта «Горизонт» для Codex

- Описание продукта и текущий статус смотри в [PRODUCT.md](PRODUCT.md) и [README.md](README.md).
- Перед изменением кода или данных прочитай и соблюдай раздел «Ограничения агента» в [CLAUDE.md](CLAUDE.md). Этот файл хранит правила для КТ-3.
- Для проверки используй учебные данные. Схему Supabase меняй только миграциями. Коммиты делает человек, если он явно не поручил это агенту.
