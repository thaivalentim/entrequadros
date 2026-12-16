# Referência da API REST

A API utiliza Express, TypeORM e SQLite. Execute os comandos de [configuração local](../../README.md#2-configurar-a-api) na raiz do repositório e inicie o serviço com `npm run dev:api`.

O endereço padrão é `http://localhost:3001/api`. Os caminhos das tabelas abaixo são relativos a esse endereço. As requisições com corpo devem declarar `Content-Type: application/json`.

## Autenticação

| Método e caminho | Corpo | Resultado |
| --- | --- | --- |
| `POST /auth/register` | `username`, `email`, `password` | HTTP 201 com `message` e `user.username` |
| `POST /auth/login` | `username`, `password` | HTTP 200 com `message`, `user.username`, `token` e `redirect` |
| `GET /auth/me` | Sem corpo | Perfil da conta autenticada em `profile` |
| `PATCH /auth/me` | Um ou mais campos entre `displayName`, `bio` e `photo` | Perfil atualizado em `profile` |

O cadastro exige senha com pelo menos quatro caracteres. O servidor retorna HTTP 400 para campos obrigatórios ausentes, HTTP 409 para nome de usuário ou e-mail em uso e HTTP 401 para credenciais inválidas no login. O token tem validade de 24 horas. O campo `redirect` contém `/equipe`.

As rotas de perfil, heróis e missões exigem o cabeçalho `Authorization: Bearer <token>`. A ausência do token resulta em HTTP 401. Tokens inválidos ou expirados resultam em HTTP 403.

O perfil inclui `username` para leitura. O nome de exibição aceita até 60 caracteres e a biografia até 280. Envie texto vazio para limpar um desses campos. A foto aceita uma URL de dados em base64 de uma imagem JPEG, PNG ou WebP de até 2 MB e 32 megapixels. A API salva uma miniatura quadrada em WebP de 320 × 320 pixels. Envie `photo: null` para removê-la. Campos omitidos mantêm o valor anterior.

## Equipe

| Método e caminho | Operação | Resposta de sucesso |
| --- | --- | --- |
| `POST /heroes/create` | Incluir uma ficha | HTTP 201 com `hero` |
| `GET /heroes/team` | Listar a equipe por nível decrescente e data de criação crescente | HTTP 200 com `team` e `totalHeroes` |
| `GET /heroes/:id` | Consultar uma ficha da conta | HTTP 200 com `hero` |
| `PUT /heroes/:id` | Atualizar os campos enviados | HTTP 200 com `hero` |
| `DELETE /heroes/:id` | Excluir uma ficha | HTTP 200 com `message` |

### Exemplo de criação de ficha

```http
POST /api/heroes/create HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "nome": "Superman",
  "habilidade": "Voo",
  "nivel": 95,
  "categoria": "Alienígena",
  "origem": "Krypton"
}
```

Os campos `nome` e `habilidade` são obrigatórios na criação. Consulte os [valores aceitos](../../shared/heroes/options.json). Os nomes utilizados no contrato podem diferir da tradução exibida na interface. Por exemplo, a ficha de Mulher-Maravilha utiliza `Wonder Woman`.

O nível deve ser um inteiro de 1 a 100. Os valores padrão são nível 1, categoria `Herói` e origem nula. Na atualização, omitir `origem` preserva o valor atual. Enviar `null` remove a origem. Os valores `false`, `0` e `""` são inválidos para esse campo.

Uma ficha ausente na equipe resulta em HTTP 404. A repetição de um nome na mesma equipe resulta em HTTP 409.

## Tentativas de missão

O parâmetro `:missionId` corresponde ao campo `id` da [definição cadastrada](../../shared/missions/index.cjs). Os exemplos utilizam a missão [Apagão na Rua 47](../../shared/missions/apagao-na-rua-47.json).

### Enviar uma escalação

```http
POST /api/missoes/apagao-na-rua-47/tentativas HTTP/1.1
Authorization: Bearer <token>
Content-Type: application/json

{
  "memberIds": [1, 2, 3],
  "requestId": "8c850e3f-3d85-48e4-84f2-a704f4c156cd"
}
```

Obtenha os identificadores em `GET /heroes/team`. A lista deve conter inteiros positivos distintos e respeitar o limite `maxMembers` da missão. A edição 01 aceita de um a três integrantes.

Gere um UUID v4 por tentativa. Em caso de falha de comunicação, repita a requisição com o mesmo `requestId`, a mesma missão e o mesmo conjunto de integrantes. A ordem dos identificadores é irrelevante.

| HTTP | Condição |
| --- | --- |
| 201 | O servidor registrou a tentativa e retornou `id` e `report`. |
| 200 | A tentativa já existe e o servidor retornou o boletim original. |
| 400 | O UUID ou a lista de integrantes possui formato inválido. |
| 404 | A missão está ausente do registro. |
| 409 | A escalação contém uma ficha indisponível para a conta ou a chave já identifica outra missão ou escalação. |

O boletim contém `title`, `opening`, `version`, `members`, `fronts`, `completed`, `score`, `maxScore` e `grade`. Cada frente registra o identificador, o título, o estado, os pontos, o peso, o integrante responsável ou `null` e o texto do desfecho. Consulte as [regras de avaliação](../../docs/MISSIONS.md).

### Consultar o histórico

```http
GET /api/missoes/apagao-na-rua-47/tentativas HTTP/1.1
Authorization: Bearer <token>
```

A resposta HTTP 200 contém `history`, uma lista com até 20 registros em ordem decrescente de identificador. Cada registro contém `id`, `createdAt` e `report`. Uma conta sem tentativas recebe `{"history":[]}`. A consulta exige um identificador de missão cadastrado.

## Testes

Execute `node --test apps/api/tests/integration/missions.test.js` na raiz para verificar o contrato de tentativas com HTTP e SQLite em memória. Utilize `npm test` para executar todas as suítes do repositório.

[Arquitetura da aplicação](../../docs/TECHNICAL_ARCHITECTURE.md) · [Convenções de desenvolvimento](../../docs/CONTRIBUTING.md)
