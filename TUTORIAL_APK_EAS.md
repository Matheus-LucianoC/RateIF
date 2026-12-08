# Tutorial — APK Android do RateIF com Expo EAS

## O que significa “independente do web”

O app tem interface própria em React Native. Ele não precisa do site, do navegador, do Expo Go nem de `npx expo start` depois de instalado.

Para não depender do PC, a API Node.js e o banco MySQL precisam estar hospedados na nuvem. O site pode ficar desligado ou ser publicado em outro serviço. O modo `API_ONLY=true` já está implementado e faz a hospedagem da API bloquear a interface web.

**O APK não é totalmente offline:** autenticação, consultas e gravações ainda dependem da API e do MySQL pela internet.

## Caminho recomendado: APK cloud (sem PC)

### 1. Publicar API + banco

Siga [`DEPLOY_API_RAILWAY.md`](DEPLOY_API_RAILWAY.md) para criar o MySQL, publicar o serviço Node com `API_ONLY=true`, importar os dados atuais e gerar o domínio HTTPS. A API precisa responder em:

```text
https://SEU-DOMINIO/api/health
```

O resultado esperado é JSON com `"ok": true`.

### 2. Preparar o Expo

Instale Node.js LTS e Git. Extraia o projeto, abra PowerShell dentro de `RateIF_Projeto_e_PraticaNode/mobile` e rode:

```powershell
npm install
npx expo install --fix
npx expo-doctor
npx eas-cli@latest login
npx eas-cli@latest init
```

O `eas init` deve ser executado apenas uma vez para vincular o projeto à sua conta Expo.

### 3. Cadastrar a URL HTTPS no EAS

Use a URL pública real da API, sem `/api/health` no final:

```powershell
npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value https://SEU-DOMINIO --environment preview --visibility plaintext
```

A URL será incorporada ao APK. Ela não deve conter usuário, senha do MySQL, chave JWT ou tokens. Segredos do backend ficam somente no serviço Node hospedado.

### 4. Compilar o APK

```powershell
npx eas-cli@latest build --platform android --profile cloud-apk
```

O EAS compila na nuvem. Quando o build terminar, abra o link apresentado pelo EAS, baixe o `.apk` e instale-o no Android. Esse APK já contém o bundle do aplicativo; não precisa do Expo Go nem do computador para abrir.

## Alternativa: APK de teste na rede local

Use somente quando o backend estiver rodando no PC e o celular estiver na mesma rede Wi-Fi. Esse cenário continua sujeito a IP dinâmico, firewall e isolamento da rede da escola.

1. No PC, execute `ipconfig` e anote o IPv4 do adaptador em uso.
2. Na pasta `mobile/`, cadastre a URL no ambiente `development`:

```powershell
npx eas-cli@latest env:set --name EXPO_PUBLIC_API_URL --value http://IP_DO_PC:8080 --environment development --visibility plaintext
```

3. Gere o APK:

```powershell
npx eas-cli@latest build --platform android --profile apk-lan
```

Esse APK só funciona enquanto o backend no PC estiver ativo e alcançável pelo celular. Não use esse perfil para distribuir o app fora da rede local.

## Perfis EAS

| Perfil | Formato | Conexão | Uso |
|---|---|---|---|
| `cloud-apk` | APK | HTTPS público | Recomendado: app sem dependência do PC/site |
| `preview-apk` | APK | HTTPS público | Teste interno com API hospedada |
| `apk-lan` | APK | IP privado local ou HTTPS | Teste com backend no PC |
| `preview` | AAB padrão | HTTPS público | Build de preview sem APK direto |
| `production` | AAB padrão | HTTPS público | Preparado para fluxo de loja |

## Instalação no Android

1. Transfira o `.apk` para o celular.
2. Abra o arquivo e permita instalação dessa origem, se o Android solicitar.
3. Instale e abra o RateIF.
4. Entre com uma conta existente na base importada.

## Atualizar a URL da API

Se o domínio da API mudar, atualize `EXPO_PUBLIC_API_URL` no ambiente EAS e gere um novo APK. Mudar o `.env` no PC não altera um aplicativo que já foi compilado.

## Diagnóstico

- **`/api/health` não abre:** verifique domínio, deploy e disponibilidade da hospedagem.
- **Health abre, login falha:** confira conexão do backend com o MySQL, importação dos dados e variáveis `DB_URL`/`MOBILE_JWT_SECRET`.
- **O APK chama URL antiga:** atualize a variável no ambiente EAS `preview` e gere outro APK.
- **API responde 404 em `/login`:** comportamento esperado quando `API_ONLY=true`; o deployment não serve o site.
- **APK de rede local falha fora de casa/escola:** comportamento esperado do perfil `apk-lan`; use `cloud-apk` com API HTTPS pública.

## Referências

- Expo EAS Build: https://docs.expo.dev/build/introduction/
- Railway MySQL: https://docs.railway.com/databases/mysql
- Railway variáveis: https://docs.railway.com/variables

