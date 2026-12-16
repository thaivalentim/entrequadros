# Interface web

A interface utiliza React e Vite. Execute `npm ci` e `npm run dev:web` na raiz do repositório. O endereço local padrão é `http://localhost:5173`.

O Vite encaminha requisições iniciadas por `/api` para `http://127.0.0.1:3001` durante o desenvolvimento e a pré-visualização. Para utilizar outro servidor, defina `VITE_API_URL` com a URL completa da API, incluindo o prefixo `/api`, antes de iniciar o Vite ou gerar o build.

## Navegação

| Caminho | Conteúdo | Acesso |
| --- | --- | --- |
| `/` | Página inicial | Público |
| `/equipe` | Gerenciamento de integrantes | Autenticado |
| `/perfil` | Consulta e edição do perfil, foto e saída da conta pelo avatar do Quartel | Autenticado |
| `/equipe?aba=catalogo` | Catálogo de heróis | Público |
| `/herois/<id>` | Ficha e história do herói | Público |
| `/equipe?aba=missoes` | Lista de edições | Público |
| `/equipe?aba=missoes&missao=apagao-na-rua-47` | Chamado da edição 01 | Público para leitura, autenticado para envio e histórico |
| `/entrequadros/index.html` | Estudo de identidade visual e arquivos SVG | Público |

A [navegação](src/app/navigation.js) associa as abas aos parâmetros da URL. O [layout do Quartel](src/team/TeamLayout.jsx) implementa a navegação pelas setas horizontais e pelas teclas Home e End. A equipe da conta é carregada por [useTeam](src/team/useTeam.js).

## Catálogo de heróis

1. Inclua o nome utilizado pela API na lista `nome` de [opções compartilhadas](../../shared/heroes/options.json).
2. Use o mesmo nome como chave em [heroDossiers.js](src/heroes/heroDossiers.js). Defina um identificador de URL exclusivo, o nome de exibição e os quadros da história.
3. Salve o retrato em `public/hero-catalog-board/`. Registre o arquivo e o ponto de recorte em [HeroArt.jsx](src/heroes/HeroArt.jsx) e documente sua [origem](IMAGE_CREDITS.md).
4. Reinicie a API e a interface. Verifique a pesquisa por nome, a ficha e a inclusão do integrante na equipe.

A aplicação apresenta nomes traduzidos e mantém os identificadores da API nos formulários. As confirmações de inclusão, edição e remoção ficam visíveis por cinco segundos. O recorte do Clarim Diário e o efeito da teia na página inicial seguem o mesmo intervalo.

## Módulo de missões

| Caminho em `src/missions/` | Responsabilidade |
| --- | --- |
| [MissionPanel.jsx](src/missions/MissionPanel.jsx) | Seleção da edição, composição das etapas e controle de foco |
| [components/](src/missions/components/) | Catálogo, chamado, escalação, boletim e histórico |
| [hooks/useMissionAttempt.js](src/missions/hooks/useMissionAttempt.js) | Seleção de integrantes, etapas, cancelamento, recuperação da sessão e reenvio |
| [services/missionApi.js](src/missions/services/missionApi.js) | Requisições de envio e consulta de tentativas |
| [comic/](src/missions/comic/) | Montagem de páginas, quadros, diálogos e navegação do leitor |
| [editions/](src/missions/editions/index.js) | Registro de roteiros e imagens por missão e versão |
| [utils/](src/missions/utils/) | Resolução de imagens e aplicação das cores da edição |
| [tests/](src/missions/tests/) | Testes de apresentação e consistência do catálogo |

Consulte o [guia de missões](../../docs/MISSIONS.md) para incluir uma edição e manter a compatibilidade com boletins anteriores.

## Build e publicação

```sh
npm run build
npm exec -w @heroes/web -- vite preview
```

Publique o conteúdo de `apps/web/dist/`. Configure o servidor para encaminhar as rotas da aplicação para `index.html` e servir os arquivos estáticos existentes. Quando a interface utilizar o caminho relativo `/api`, encaminhe essas requisições à API antes de aplicar a regra de navegação da aplicação.
