# Сайт-подарок «Ваучер на 50 000 ₽»

Двухстраничный React-сайт (только фронтенд). Спека — в [`../spec.md`](../spec.md).

## Запуск

**Важно:** сборку запускай через обычный Node из nvm (`v24.14.0`), а не встроенный
Node DSH — последний не грузит нативные модули (rollup/esbuild) из-за разных Team ID.

```bash
export PATH="$HOME/.nvm/versions/node/v24.14.0/bin:$PATH"
PNPM="$HOME/.dsh/dsh-runtimes/dsh-primary-runtime/dependencies/pnpm/bin/pnpm.mjs"

node "$PNPM" install
cp .env.example .env      # заполнить значения
node "$PNPM" dev          # http://localhost:5173
```

Сборка и предпросмотр:

```bash
node "$PNPM" build
node "$PNPM" preview
```

## Переменные окружения (.env)

См. [`.env.example`](.env.example): почта жены, почта мужа, ключ и отправитель Brevo,
сумма ваучера.

## Brevo (отправка писем)

1. Зарегистрироваться на https://www.brevo.com (бесплатно ≈ 300 писем/день).
2. Создать API-ключ (раздел Transactional Email).
3. Подтвердить адрес отправителя (он будет письмом отправителем).
4. Вписать `VITE_BREVO_API_KEY` и `VITE_BREVO_SENDER_EMAIL` в `.env`.

> ⚠️ Ключ Brevo попадает в клиентский бандл (виден в DevTools). Для личного подарка
> приемлемо; при желании позже обернуть в serverless-функцию (Vercel/Netlify).
