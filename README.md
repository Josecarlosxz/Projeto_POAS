# Projeto_POAS

Projeto voltado a um site de notícias esportivas

[Link para documento](https://docs.google.com/document/d/1KhAKk1E_4Iwzu5o6ZxtPdUX6Pehfy2R5bxieDUebAI8/edit?usp=sharing)

Nome:
IFScore

Componentes: 
Felipe Gabriel Da Silva Dantas 
Gilvan Ricaom De Araújo Souza
José Carlos do Nascimento Santos
José Ezequiel Oliveira Silva

Descrição: 
Notícias esportivas são conteúdos jornalísticos voltados à cobertura de tudo o que acontece no universo dos esportes. Esse tipo de notícia pode abranger tanto eventos locais quanto competições internacionais, envolvendo diversas modalidades, como futebol, basquete, vôlei, entre outras. Nosso projeto será dedicado a criação de uma plataforma digital dedicada a informar, analisar e entreter o público apaixonado por esportes. Ele reúne conteúdos atualizados em tempo real sobre diversas modalidades, atendendo tanto fãs casuais quanto entusiastas mais aprofundados. 

Tecnologia do FrontEnd:
Next.JS: O Next.js é um framework de desenvolvimento web baseado em React que permite criar aplicações modernas de forma mais rápida e eficiente. Ele oferece recursos como renderização no lado do servidor (SSR), geração de páginas estáticas (SSG) e roteamento automático, o que facilita a construção de sites performáticos e bem estruturados.

Cronograma:
Etapa 1(25/03 - 01/04): 
- Definição de linguagens utilizadas no processo de criação do sistema;
- Definição de funcionalidades;
- Analise de projetos com tema semelhante ao do projeto que desenvolveremos;

Etapa 2(02/04 - 15/04):
- Construção do layout inicial do sistema;
- Criação de logo do sistema;
- Criação de templates base;
- Definição da paleta de cores;

Etapa 3(16/04 - 30/04):
- Modelagem do Banco de Dados do sistema;

Etapa 4(01/05 - 29/05):
- Criação de rotas;
- Desenvolvimento api cadastro/login;

Etapa 5(01/06 - 12/06):
- Inicio do desenvolvimento de api de noticias (Futebol , Basquete , UFC);
- Modelo provisório de simulador de resultados;

Etapa 6(13/06 - 10/07):
- Finalização da api de noticias;
- Continuação do desenvolvimento do simulador de resultados;
- Inicio da implementação da busca de noticias;
- Inicio do desenvolvimento da api de campeonatos.

Etapa 7(11/07 - 14/08):
- Finalização da busca de noticias;
- Finalização do simulador de resultados;
- Continuação do desenvolvimento da api de campeonatos.

Etapa 8(15/08 - 31/08)
- Finalização do desenvolvimento da api de campeonatos.

Etapa 9(01/09 - 18/09)
- Testagem das funcionalidades do sistema.

Etapa 10(19/09 - 30/09)
- Correção dos bugs encontrados.

Etapa 11(01/10 - 09/10)
- Alterações no layout do sistema;

Etapa 12(10/10 - 23/10)
- Implementação de gamificação.

Etapa 13(24/10 - 06/11)
- Testagem da gamificação;
- Alterações no layout.

Etapa 14(07/11 - 30/11)
- Otimização do desempenho;
- Revisão e organização do código-fonte;
- Preparação e apresentação da versão final do sistema.

---

## Tecnologias da implementação atual

Apesar do planejamento inicial prever Next.js, a versão atual do projeto foi implementada com:

- **Backend:** Python + [FastAPI](https://fastapi.tiangolo.com/) (servidor ASGI com Uvicorn)
- **Banco de dados:** SQLite (arquivo `database.db`) com SQLModel e migrações via Alembic
- **Frontend:** templates Jinja2 (`templates/`) + JavaScript e CSS puros (`static/`)
- **Autenticação:** JWT (python-jose) e hash de senha (passlib/bcrypt)
- **APIs externas:** NewsAPI (notícias), YouTube Data API (vídeos) e TheSportsDB (times/campeonatos)

## Como rodar o projeto

### Pré-requisitos

- [Python](https://www.python.org/downloads/) 3.10 ou superior
- `pip` e `venv` (já vêm com o Python)
- Conexão com a internet (as notícias, vídeos e times vêm de APIs externas)

### 1. Clonar o repositório

```bash
git clone https://github.com/<usuario>/Projeto_POAS.git
cd Projeto_POAS
```

### 2. Criar e ativar o ambiente virtual

**Windows (PowerShell):**

```powershell
python -m venv venv
venv\Scripts\Activate.ps1
```

**Windows (CMD):**

```cmd
python -m venv venv
venv\Scripts\activate.bat
```

**Linux / macOS:**

```bash
python3 -m venv venv
source venv/bin/activate
```

### 3. Instalar as dependências

O arquivo de dependências se chama `requeriments.txt` (com esse nome mesmo):

```bash
pip install -r requeriments.txt
```

### 4. Configurar as chaves de API

As chaves ficam no arquivo `config.py`:

| Variável | Para que serve | Onde obter |
| --- | --- | --- |
| `API_KEY` | Notícias (NewsAPI) | https://newsapi.org/register |
| `YOUTUBE_API_KEY` | Vídeos (YouTube Data API v3) | https://console.cloud.google.com/apis/credentials |
| `SECRET_KEY` | Assinatura dos tokens JWT | Qualquer string longa e aleatória |

Substitua os valores de exemplo pelas suas próprias chaves. Sem chaves válidas o site abre normalmente, mas as seções de notícias e vídeos não carregam conteúdo. A API de times e campeonatos (TheSportsDB) não precisa de chave.

> **Atenção:** não envie chaves reais para o sistema

### Como rodar

```bash
pip install -r requirements.txt
alembic upgrade head                 # cria o banco (database.db) pelas migrações
cd frontend && npm install && npm run build && cd .. # Prepara o frontend para o servidor poder mostrá-lo
uvicorn main:app --reload            # http://localhost:8000
```

Variáveis de ambiente opcionais: `IFSCORE_SECRET_KEY` (chave do JWT), `NEWS_API_KEY`, `YOUTUBE_API_KEY`.

Autenticação: `POST /api/login` devolve um JWT; envie `Authorization: Bearer <token>` nas rotas protegidas
(`/api/me`, `/api/me/campeonatos` e as rotas de escrita de campeonatos).