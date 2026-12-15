# Entrequadros

Entrequadros é uma aplicação web para explorar um catálogo de heróis, ler histórias em quadrinhos, montar uma equipe e participar de missões no Quartel. O projeto utiliza React e Vite na interface, Express na API e SQLite com TypeORM para persistência.

## Como executar localmente

Execute os comandos na raiz do repositório, onde estão `package.json` e `package-lock.json`. Siga as instruções do seu sistema operacional.

### Pré-requisitos

Use **Node.js 22.13 ou mais recente da série 22**, conforme a versão principal indicada no [`.nvmrc`](.nvmrc). O projeto também aceita Node.js 24 ou superior. Se já tiver uma versão compatível e o npm, siga para o passo 1.

**Windows (PowerShell)**

Instale o Node.js pelo WinGet e reabra o PowerShell. O instalador inclui o npm.

```powershell
winget install --id OpenJS.NodeJS.22 --exact --source winget
```

Se o WinGet estiver indisponível, utilize o [instalador oficial do Node.js](https://nodejs.org/en/download).

**Linux (Bash)**

Se necessário, [instale o nvm](https://github.com/nvm-sh/nvm#installing-and-updating) e reabra o terminal. Na raiz do repositório, instale e selecione a versão indicada no `.nvmrc`.

```bash
nvm install
nvm use
```

### 1. Instalar as dependências

Confira as versões do Node.js e do npm. O comando `npm ci` instala as dependências da API e da interface.

**Windows (PowerShell)**

```powershell
node --version
npm.cmd --version
npm.cmd ci
```

**Linux (Bash)**

```bash
node --version
npm --version
npm ci
```

### 2. Configurar a API

Se o `.env` e o `heroes.sqlite` ainda estiverem na raiz, pare a API e faça uma cópia de segurança. Antes de executar o comando abaixo, copie o `.env` para `apps/api/` e o banco para `apps/api/data/`, sem sobrescrever arquivos existentes.

O comando `setup:api` cria `apps/api/.env` com uma chave aleatória para `JWT_SECRET`. Se o arquivo já existir, o comando preserva seu conteúdo. Nesse caso, confira se a chave está definida conforme o [modelo](apps/api/.env.example).

**Windows (PowerShell)**

```powershell
npm.cmd run setup:api
```

**Linux (Bash)**

```bash
npm run setup:api
```

### 3. Iniciar a API e a interface

Abra dois terminais na raiz do repositório. Se utilizar o nvm, execute `nvm use` em cada terminal.

| Terminal | Windows (PowerShell) | Linux (Bash) | Endereço padrão |
| --- | --- | --- | --- |
| 1. API | `npm.cmd run dev:api` | `npm run dev:api` | `http://localhost:3001` |
| 2. Interface | `npm.cmd run dev:web` | `npm run dev:web` | [http://localhost:5173](http://localhost:5173) |

Mantenha os dois terminais abertos e acesse o endereço exibido pelo Vite. Na primeira execução, a API cria o banco em `apps/api/data/heroes.sqlite` se ele ainda não existir.

Para acessar apenas a página inicial, o catálogo, as fichas públicas e os chamados das missões, inicie somente a interface. A autenticação, o gerenciamento da equipe, o envio de escalações e a consulta ao histórico exigem a API.

## Verificação do projeto

Execute `npm.cmd run check` no Windows ou `npm run check` no Linux para verificar o código com ESLint, executar os testes e gerar o build da interface.

## Estrutura e documentação

| Pasta | Responsabilidade | Documentação |
| --- | --- | --- |
| `apps/web/` | Interface, catálogo, Quartel e leitor de quadrinhos | [Frontend](apps/web/README.md) · [Créditos das imagens](apps/web/IMAGE_CREDITS.md) |
| `apps/api/` | Autenticação, equipes, avaliação de missões e histórico | [API e endpoints](apps/api/README.md) |
| `shared/` | Dados utilizados pela API e pela interface | [Heróis](shared/heroes/options.json) · [Missões](shared/missions/index.cjs) |
| `docs/` | Arquitetura, regras de negócio e convenções de desenvolvimento | [Arquitetura](docs/TECHNICAL_ARCHITECTURE.md) · [Guia de missões](docs/MISSIONS.md) · [Contribuição](docs/CONTRIBUTING.md) |
