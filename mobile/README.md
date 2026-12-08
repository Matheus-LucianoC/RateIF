# RateIF Mobile

Aplicativo Android/iOS em React Native + Expo. A interface mobile é própria e não depende das páginas HTML/CSS/JS da versão web.

## O que precisa estar ligado para o app funcionar?

- **Não precisa:** abrir o site, iniciar o Expo no computador, deixar o navegador aberto ou manter o PC ligado.
- **Precisa:** acessar a API Node.js do RateIF e o banco MySQL. Para funcionar fora da rede local, hospede esses serviços na nuvem e configure a URL HTTPS no build.

O backend foi preparado com modo `API_ONLY=true`: nesse modo ele publica somente `/api/mobile/*` e `/api/health`, bloqueando as páginas e rotas exclusivas da interface web. O app e o site podem ser implantados separadamente e continuam compartilhando as mesmas regras de negócio se apontarem ao mesmo banco.

## Instalação para desenvolvimento local

Dentro de `mobile/`:

```bash
npm install
npx expo install --fix
npx expo-doctor
npm start
```

Para desenvolvimento com backend local, copie `.env.example` para `.env` e substitua `EXPO_PUBLIC_API_URL` pelo endereço do computador alcançável pelo celular. Em aparelho físico, não use `localhost`.

## APK sem depender do computador

1. Publique o serviço `start:api` em um host Node com `API_ONLY=true`.
2. Conecte-o a um MySQL persistente e importe a base já existente, se houver.
3. Gere um domínio HTTPS público e confirme que `/api/health` responde.
4. Cadastre `EXPO_PUBLIC_API_URL=https://SEU-DOMINIO` no ambiente EAS `preview`.
5. Execute:

```bash
npx eas-cli@latest build --platform android --profile cloud-apk
```

O APK já carrega o bundle JavaScript e não precisa do Expo Go nem de `npx expo start`. Ele continuará dependendo da internet e da disponibilidade da API/DB para autenticação e sincronização de dados.

## Perfis EAS

- `cloud-apk`: APK para usar de qualquer rede, exige URL HTTPS pública e usa `preview`.
- `preview-apk`: APK HTTPS para testes, usa `preview`.
- `apk-lan`: APK de teste na mesma rede do backend local, usa `development`.
- `production`: build de distribuição padrão (AAB).

O guia de implantação da API e geração do APK está em [`../TUTORIAL_APK_EAS.md`](../TUTORIAL_APK_EAS.md) e [`../DEPLOY_API_RAILWAY.md`](../DEPLOY_API_RAILWAY.md).
