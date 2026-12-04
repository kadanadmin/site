# Harpia

Portfólio dos dois sistemas: clínica e barbearia.

O site é Next.js na porta 3001 e Django REST na porta 8001. O Django só encaminha o cadastro e a busca da clínica para a API que já existe, em `http://127.0.0.1:8000`. A clínica continua na porta 3000.

```bash
cd backend && .venv/bin/python manage.py runserver 127.0.0.1:8001
cd frontend && npm run dev
```

No Ubuntu, o Docker sobe Nginx, Next e Gunicorn na porta 5001 (`docker compose up -d --build`). A clínica usa a 5000; o sistema seguinte usa a 5002.

A mensalidade fica em http://127.0.0.1:3001/assinatura. O Mercado Pago usa a conta da Harpia: `MP_ACCESS_TOKEN` ou a conexão em `/assinatura/conectar`. O valor mensal é `MENSALIDADE_VALOR`. O webhook é `POST /api/mercadopago/webhook/`. As assinaturas ficam num SQLite do site, sem Postgres.
