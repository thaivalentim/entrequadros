# Arquitetura técnica

## Limites dos módulos

O repositório contém dois workspaces npm. A aplicação web utiliza módulos ES e a API utiliza CommonJS. Os dois processos compartilham definições estáticas em JSON. O registro de missões utiliza a extensão `.cjs` para explicitar o formato do módulo.

```text
shared/heroes/options.json ───┬── API → validadores de heróis
                              └── Vite → opções dos formulários

shared/missions/index.cjs ────┬── API → avaliação e geração do boletim
                              └── Vite → dados públicos dos chamados

Navegador → HTTP /api → Express → TypeORM → SQLite
```

O [Vite](../apps/web/vite.config.js) seleciona os campos públicos durante a compilação. A interface recebe a identificação da edição, a abertura, a capa, o limite de participantes e as pistas. A API consulta as habilidades e os pesos na definição completa. Os dados enviados pelo cliente identificam os integrantes e a tentativa.

As definições integram o repositório. A seleção de campos para o frontend reduz a quantidade de dados transferida e mantém a avaliação sob responsabilidade da API. Alterações em `shared/` exigem a atualização dos dois processos e uma nova compilação para publicação.

## API

[server.js](../apps/api/server.js) carrega a configuração local, inicializa o banco e abre a porta HTTP. [app.js](../apps/api/app.js) exporta a aplicação Express configurada. A separação permite testar os endpoints em uma porta temporária com um banco isolado.

| Diretório em `apps/api/` | Responsabilidade |
| --- | --- |
| `routes/` | Registrar métodos, caminhos, parâmetros e middleware de autenticação |
| `middleware/` | Verificar o token e tratar erros encaminhados pelo Express |
| `controllers/` | Interpretar requisições e definir respostas HTTP |
| `validators/` | Validar os campos de heróis e tentativas |
| `services/missions/` | Coordenar as tentativas, avaliar a equipe e construir o boletim |
| `models/` | Declarar as entidades e os índices do TypeORM |
| `config/` | Configurar a conexão SQLite e registrar as entidades |
| `utils/` | Identificar violações de unicidade no SQLite |

Os controladores de autenticação e heróis acessam os repositórios do TypeORM diretamente. O módulo de missões separa a persistência das funções de avaliação e construção do boletim. Consulte o [fluxo de uma tentativa](MISSIONS.md).

## Persistência

O [DataSource](../apps/api/config/database.js) utiliza `apps/api/data/heroes.sqlite`. A configuração `synchronize: true` sincroniza o esquema durante a inicialização. Este projeto utiliza essa configuração para desenvolvimento local. Para bases com dados persistentes, mantenha cópias de segurança e planeje as alterações de esquema antes de iniciar uma nova versão.

| Entidade | Tabela | Restrições e dados armazenados |
| --- | --- | --- |
| [User](../apps/api/models/User.js) | `users` | Nome de usuário e e-mail únicos, hash bcrypt, data de criação, nome de exibição, biografia e miniatura da foto |
| [Hero](../apps/api/models/Hero.js) | `heroes_team` | Uma ficha por combinação de `userId` e `nome`, com habilidade, nível, categoria e origem |
| [MissionAttempt](../apps/api/models/MissionAttempt.js) | `mission_attempts` | Uma tentativa por combinação de `userId` e `requestId`, com missão, boletim e data de criação |

O middleware obtém `userId` do JWT verificado. As consultas de fichas e tentativas utilizam esse identificador para limitar os resultados à conta autenticada. O boletim contém uma cópia dos dados relevantes da equipe no momento do envio. O TypeORM serializa o campo `report` com `simple-json`.

## Interface

[App.jsx](../apps/web/src/app/App.jsx) coordena a sessão, a navegação pelo histórico do navegador e a recuperação de ações após expiração do token. [TeamLayout.jsx](../apps/web/src/team/TeamLayout.jsx) mantém a estrutura das abas para visitantes e usuários autenticados. [TeamWorkspace.jsx](../apps/web/src/team/TeamWorkspace.jsx) mantém as operações de edição da equipe.

A camada de [acesso HTTP](../apps/web/src/shared/api.js) define o endereço da API, transmite o token, aplica o limite de tempo e interpreta erros. O módulo de missões implementa a navegação entre etapas, o envio e a releitura. A [documentação da interface](../apps/web/README.md) identifica os arquivos de cada responsabilidade.
