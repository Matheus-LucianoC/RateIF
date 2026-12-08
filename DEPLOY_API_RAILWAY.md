# Publicar a API do RateIF na nuvem (sem depender do PC ou da interface web)

Este projeto pode manter o site e o aplicativo em deployments separados. Para o APK funcionar quando o computador estiver desligado, a API Node.js e o MySQL precisam ficar hospedados na nuvem.

O modo `API_ONLY=true` já foi implementado: ele disponibiliza `/api/mobile/*` e `/api/health`, e bloqueia páginas HTML, assets e rotas exclusivas da web. O serviço usa o mesmo código de regras de negócio e o mesmo esquema MySQL, mas não serve a interface web.

## 1. Publicar o código no GitHub

1. Extraia o ZIP e abra a pasta raiz `RateIF_Projeto_e_PraticaNode`.
2. Faça commit e push do projeto para um repositório GitHub seu.
3. Não envie `.env`, credenciais, arquivos de backup do banco ou tokens. O `.gitignore` já exclui `.env`.

## 2. Criar o MySQL no Railway

1. Entre em https://railway.com/ e crie um projeto.
2. No projeto, clique em `+ New` e adicione um serviço **MySQL**.
3. Aguarde o banco ficar ativo.
4. O Railway disponibiliza `MYSQL_URL` e variáveis de conexão no serviço MySQL. Não exponha o banco na internet: o serviço Node deve acessá-lo pela rede privada do próprio projeto.

## 3. Criar o serviço da API

1. No mesmo projeto Railway, clique em `+ New` → `GitHub Repo` e selecione o repositório do RateIF.
2. Deixe o diretório raiz como `/`.
3. Nas configurações de build/deploy do serviço Node, informe:
   - Build Command: `npm ci`
   - Start Command: `npm run start:api`
4. Gere um domínio público para o serviço Node em `Settings` → `Networking` → `Generate Domain`.

O servidor escuta `PORT` automaticamente e vincula em `0.0.0.0`.

## 4. Configurar variáveis no serviço da API

Em `Variables` do serviço Node, adicione:

| Variável | Valor |
|---|---|
| `NODE_ENV` | `production` |
| `API_ONLY` | `true` |
| `DB_URL` | `${{MySQL.MYSQL_URL}}` |
| `DB_USERNAME` | `${{MySQL.MYSQLUSER}}` |
| `DB_PASSWORD` | `${{MySQL.MYSQLPASSWORD}}` |
| `MOBILE_JWT_SECRET` | segredo aleatório com pelo menos 32 caracteres |
| `MOBILE_JWT_EXPIRATION_HOURS` | `8` |
| `MOBILE_REFRESH_DAYS` | `30` |
| `MOBILE_REFRESH_MAX_DAYS` | `90` |
| `DB_ALLOW_PUBLIC_KEY_RETRIEVAL` | `false` |
| `DB_SSL` | `false` para a conexão privada interna do projeto; habilite TLS e configure o certificado se usar conexão externa |

Se o seu serviço MySQL tiver outro nome, substitua `MySQL` em `${{MySQL.MYSQL_URL}}` pelo nome exato do serviço (incluindo maiúsculas/minúsculas). As três referências de conexão devem apontar para o mesmo serviço MySQL. Isso também evita que valores de exemplo do `.env.example` sejam usados por engano.

Gere o segredo JWT no PowerShell ou CMD com Node instalado:

```powershell
node -e "console.log(require('node:crypto').randomBytes(48).toString('hex'))"
```

Copie o resultado para `MOBILE_JWT_SECRET`. Não coloque esse segredo no APK, no GitHub ou em `EXPO_PUBLIC_*`.

Opcionalmente, para criar o primeiro administrador apenas se o e-mail ainda não existir, adicione `RATEIF_ADMIN_EMAIL`, `RATEIF_ADMIN_PASSWORD` (mínimo de 12 caracteres) e `RATEIF_ADMIN_NAME`. Remova essas variáveis após a criação inicial, se não precisar mais delas.

## 5. Importar os dados existentes

Ao iniciar, o backend cria tabelas/colunas que estejam ausentes, mas **não inventa nem copia os registros do MySQL que está no seu computador**. Para manter os mesmos alunos, professores, turmas, avaliações e usuários:

1. Faça um backup do banco local `sistema_escolar` pelo MySQL Workbench (`Server` → `Data Export`).
2. Exporte a estrutura e os dados.
3. Importe o arquivo no MySQL hospedado (`Server` → `Data Import`).
4. Confira se o nome/schema usado é `sistema_escolar` ou ajuste o `DB_URL`/banco de acordo.
5. Só depois valide login e módulos no app.

Faça backup antes da migração e evite deixar a senha do banco em arquivos compartilhados.

## 6. Validar API pública

Abra no navegador:

```text
https://SEU-DOMINIO.up.railway.app/api/health
```

Deve retornar JSON com `"ok": true`. Em modo API-only, abrir `/login` deve retornar 404 — isso é esperado, porque a interface web não é servida por esse deployment.

O health check comprova que a API iniciou e está acessível; faça também um login de teste no aplicativo para validar o acesso ao banco e os dados importados.

## 7. Gerar o APK independente do PC

Dentro da pasta `mobile/`:

```powershell
npm install
npx expo install --fix
npx expo-doctor
npx eas-cli@latest login
npx eas-cli@latest init
```

Cadastre a URL pública HTTPS no ambiente `preview` do EAS:

```powershell
npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value https://SEU-DOMINIO.up.railway.app --environment preview --visibility plaintext
```

Gere o APK:

```powershell
npx eas-cli@latest build --platform android --profile cloud-apk
```

Depois de concluído, baixe o `.apk` pelo link apresentado no EAS e instale no Android. O APK não depende do Expo Go nem de o computador estar ligado.

## Limites e custos

- O APK não funciona totalmente offline: login, dados compartilhados, mensagens e operações do sistema precisam da API e do banco.
- O site web pode ficar desligado ou ser hospedado separadamente; o APK não abre nem depende dele.
- A API e o MySQL na nuvem precisam permanecer ativos. Verifique preço, limites, suspensão por inatividade, backup e armazenamento persistente do plano escolhido antes de usar dados reais.
- O Railway é apenas o caminho documentado aqui; outro host Node + MySQL também serve, desde que entregue URL HTTPS estável e conexão segura ao banco.
