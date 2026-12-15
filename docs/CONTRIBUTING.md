# Convenções de desenvolvimento

## Organização

Execute os comandos npm na raiz. Mantenha as dependências específicas de cada aplicação no respectivo workspace e as ferramentas comuns no manifesto da raiz. Versione as alterações de dependências com o `package-lock.json` correspondente.

A API organiza o código por responsabilidade técnica. A interface agrupa os módulos por funcionalidade. O diretório `shared/` da raiz contém definições consumidas pelos dois processos. O diretório `apps/web/src/shared/` contém componentes e serviços internos da interface.

## Nomenclatura e formatação

Utilize nomes em inglês para novos módulos, funções e variáveis. Preserve os nomes públicos dos campos, as rotas existentes e os identificadores persistidos. Escreva a documentação em português, com linguagem técnica e formal.

| Elemento | Convenção | Exemplo |
| --- | --- | --- |
| Componente React ou entidade | PascalCase | `MissionPanel.jsx`, `MissionAttempt.js` |
| Função, serviço ou controlador | camelCase | `buildMissionReport.js`, `missionController.js` |
| Hook React | Prefixo `use` | `useMissionAttempt.js` |
| Constante de configuração | Maiúsculas com sublinhados | `HISTORY_LIMIT` |
| Pasta ou recurso estático | Minúsculas com hífen entre palavras | `rua-47/`, `no-hero-yet.jpeg` |
| Teste | Sufixo `.test.js` | `evaluateMission.test.js` |

O [EditorConfig](../.editorconfig) define UTF-8 e indentação de dois espaços. O [Prettier](../.prettierrc) padroniza a formatação. Para limitar alterações ao módulo em revisão, execute, por exemplo, `npm exec -- prettier --write apps/web/src/missions`. O comando `npm run format` reescreve os arquivos das áreas configuradas no manifesto da raiz.

## Verificação de alterações

1. Execute `npm run check`. O comando interrompe a sequência se a análise estática, os testes ou o build falharem.
2. Para alterações de interface, verifique a navegação por teclado e a disposição dos elementos em telas estreitas e largas. Em missões, verifique o acesso público, o envio autenticado, a recuperação após falha de rede e a releitura pelo histórico.
3. Consulte `git status --short -uall` para identificar arquivos novos. Revise `git diff` e selecione alterações independentes por arquivo ou trecho com `git add -p`. Adicione explicitamente os arquivos novos.
4. Verifique `git diff --cached --check` e `git diff --cached --stat` antes de concluir o commit. Mantenha os testes e a documentação vinculados à alteração correspondente.

Agrupe as alterações por finalidade. Separe mudanças de comportamento, renomeações de recursos e formatações extensas quando puderem ser revisadas de forma independente. Inclua os arquivos de `shared/` necessários à execução de cada aplicação.

Mantenha credenciais, bancos locais, diretórios de build e rascunhos fora do versionamento. O diretório local `assets/drafts/` permite guardar imagens que ainda não integram a aplicação. O Vite copia os arquivos de `apps/web/public/` para a saída de produção.
