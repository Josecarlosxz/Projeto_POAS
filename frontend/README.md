# IFScore — frontend React

Frontend em React (Vite + React Router) que consome a API FastAPI existente. O backend não mudou,
exceto o `main.py` (serve o build do React quando ele existe).

## Desenvolvimento
```bash
# terminal 1 (na raiz do projeto)
uvicorn main:app --reload

# terminal 2
cd frontend
npm install
npm run dev        # http://localhost:5173 (proxy de /api -> :8000)
```

## Produção (tudo no FastAPI)
```bash
cd frontend && npm install && npm run build
cd .. && uvicorn main:app      # http://localhost:8000
```

## Rotas
`/` futebol · `/basquete` · `/ufc` · `/nfl` · `/formula1` · `/busca?q=` · `/videos` · `/times` ·
`/campeonatos` · `/campeonatos/:id` · `/simulador` · `/login` · `/cadastro` · `/usuario`
