# Missões do Quartel

## Fluxo de uma tentativa

1. A interface apresenta as edições em `/equipe?aba=missoes`. O parâmetro `missao` identifica o chamado selecionado.
2. Após a autenticação, a interface consulta a equipe da conta. O usuário seleciona de um a `maxMembers` integrantes.
3. O [hook de tentativas](../apps/web/src/missions/hooks/useMissionAttempt.js) gera um UUID v4, bloqueia envios simultâneos e mantém o identificador para uma nova tentativa de transmissão em caso de falha de rede. Alterar a seleção inicia um novo envio.
4. O [controlador](../apps/api/controllers/missionController.js) identifica a missão e valida a requisição. O [serviço de tentativas](../apps/api/services/missions/missionAttemptService.js) consulta a chave de idempotência da conta antes de carregar os integrantes.
5. A API avalia a escalação, [constrói o boletim](../apps/api/services/missions/buildMissionReport.js) e persiste o resultado. O índice único de `userId` e `requestId` impede que envios concorrentes gerem dois registros.
6. A interface utiliza o boletim para montar os quadrinhos. A consulta ao histórico permite reler uma tentativa sem executar a avaliação novamente.

A expiração da sessão durante o envio preserva a seleção e a chave da tentativa na memória da interface para recuperação pela mesma conta. Uma resposta HTTP 409 descarta a chave e solicita a atualização da equipe. Consulte a [referência dos endpoints](../apps/api/README.md#tentativas-de-missão).

## Avaliação e pontuação

O [avaliador](../apps/api/services/missions/evaluateMission.js) ordena os integrantes por identificador crescente e percorre as frentes na ordem da definição. Cada integrante pode assumir no máximo uma frente e cada frente admite no máximo um integrante.

A pontuação de uma frente corresponde a `weight × percentual da habilidade / 100`. A habilidade com percentual 100 conclui a frente (`full`). Um percentual positivo inferior a 100 produz resultado parcial (`partial`). Uma frente sem integrante permanece pendente (`open`) e recebe zero ponto.

O algoritmo seleciona a distribuição que conclui mais objetivos principais. Em caso de empate, prevalece a maior pontuação total. Se ambos os critérios coincidirem, permanece a primeira distribuição encontrada. A busca enumera as combinações possíveis e foi projetada para equipes pequenas. Avalie seu custo antes de aumentar os limites.

| Classificação | Condição em ordem de precedência |
| --- | --- |
| Missão completa | Todas as frentes foram concluídas. |
| Missão cumprida | Todos os objetivos principais foram concluídos. |
| Resultado parcial | Pelo menos um objetivo principal recebeu pontos. |
| Objetivos pendentes | Nenhum objetivo principal recebeu pontos. |

Na edição 01, as habilidades Voo e Super Força concluem as duas frentes principais e somam 85 pontos. A inclusão de Telepatia conclui também a frente opcional e eleva a pontuação a 100.

## Inclusão de uma edição

1. Crie um arquivo em `shared/missions/` com base em [Apagão na Rua 47](../shared/missions/apagao-na-rua-47.json). Defina um `id` estável, uma versão inteira positiva e um número de edição exclusivo em `cover.issue`.
2. Defina `title`, `location`, `opening`, `cover`, `maxMembers` e `tasks`. Utilize identificadores únicos para as frentes e marque ao menos uma como principal com `required: true`.
3. Em cada frente, especifique `scene`, `clue`, `title`, `weight`, `skills` e os três desfechos de `story`. Utilize as [habilidades cadastradas](../shared/heroes/options.json). O marcador `{hero}` recebe o nome do integrante responsável.
4. Registre o JSON em [shared/missions/index.cjs](../shared/missions/index.cjs). Salve as imagens da edição em `apps/web/public/missions/<pasta>/` e atualize os [créditos](../apps/web/IMAGE_CREDITS.md).
5. Para utilizar a leitura ilustrada, crie `art.js` e `script.js` em `apps/web/src/missions/editions/<pasta>/`. Consulte o [mapa de arte](../apps/web/src/missions/editions/rua-47/art.js) e o [roteiro](../apps/web/src/missions/editions/rua-47/script.js) da edição 01. Associe ambos ao identificador e à versão no [registro de edições](../apps/web/src/missions/editions/index.js).
6. Execute `npm run check`, reinicie os serviços e verifique o chamado, a escalação, o boletim e a releitura. Inclua testes com resultados completos, parciais e pendentes para as novas regras.

## Compatibilidade com o histórico

Mantenha o identificador da missão ao revisar uma edição. Incremente `version` quando as regras ou o conteúdo narrativo mudarem. Preserve os roteiros, os mapas de arte e os arquivos de imagem das versões anteriores para manter a apresentação original. O registro compartilhado deve manter uma definição ativa por identificador.

O [montador de páginas](../apps/web/src/missions/comic/buildComicPages.js) seleciona o roteiro pela versão salva no boletim. Na ausência de roteiro compatível ou em caso de divergência entre as frentes, o leitor utiliza a abertura e os textos persistidos. O [resolvedor de imagens](../apps/web/src/missions/utils/resolveMissionArt.js) pode recorrer à arte da versão atual caso a anterior esteja indisponível. Remover o identificador do registro compartilhado impede a consulta ao histórico dessa missão pela API.
