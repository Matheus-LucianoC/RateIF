const profile = String(process.env.EAS_BUILD_PROFILE || '').toLowerCase();
const apiUrl = String(process.env.EXPO_PUBLIC_API_URL || '').trim().replace(/\/$/, '');
const hostedProfiles = new Set(['preview', 'preview-apk', 'cloud-apk', 'production']);
const lanProfiles = new Set(['apk-lan']);

if (!hostedProfiles.has(profile) && !lanProfiles.has(profile)) {
  console.log(`Validação da API ignorada para perfil local/desenvolvimento (${profile || 'não informado'}).`);
  process.exit(0);
}

if (!apiUrl) {
  console.error(`ERRO: defina EXPO_PUBLIC_API_URL no ambiente EAS associado ao perfil ${profile}.`);
  console.error(profile === 'apk-lan'
    ? 'Use o IPv4 do computador na rede local, por exemplo http://10.31.37.15:8080.'
    : 'Use a URL HTTPS pública real do backend RateIF. Não use localhost nem um IP privado.');
  process.exit(1);
}

let parsed;
try {
  parsed = new URL(apiUrl);
} catch {
  console.error('ERRO: EXPO_PUBLIC_API_URL precisa ser uma URL absoluta.');
  process.exit(1);
}

if (!['http:', 'https:'].includes(parsed.protocol)) {
  console.error('ERRO: EXPO_PUBLIC_API_URL deve usar HTTP ou HTTPS.');
  process.exit(1);
}
if (parsed.username || parsed.password) {
  console.error('ERRO: não coloque usuário ou senha dentro de EXPO_PUBLIC_API_URL.');
  process.exit(1);
}

const hostname = parsed.hostname.toLowerCase();
const isPrivateIPv4 = (() => {
  const parts = hostname.split('.').map(Number);
  if (parts.length !== 4 || parts.some((part) => !Number.isInteger(part) || part < 0 || part > 255)) return false;
  return parts[0] === 10
    || (parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31)
    || (parts[0] === 192 && parts[1] === 168);
})();
const isLoopbackOrWildcard = hostname === 'localhost'
  || hostname === '::1'
  || hostname === '0.0.0.0'
  || hostname.startsWith('127.');

if (isLoopbackOrWildcard) {
  console.error('ERRO: localhost/127.0.0.1 não funcionam em um celular. Use o IP da máquina que executa o backend.');
  process.exit(1);
}

if (hostedProfiles.has(profile)) {
  if (parsed.protocol !== 'https:') {
    console.error('ERRO: preview/production exigem HTTPS na URL pública do backend.');
    process.exit(1);
  }
  if (isPrivateIPv4 || hostname.endsWith('.local')) {
    console.error('ERRO: o backend configurado parece estar em uma rede local e não é acessível pela internet.');
    process.exit(1);
  }
  console.log(`URL HTTPS pública validada para o perfil ${profile}: ${parsed.origin}`);
  process.exit(0);
}

if (lanProfiles.has(profile)) {
  if (parsed.protocol === 'http:' && !isPrivateIPv4 && !hostname.endsWith('.local')) {
    console.error('ERRO: o perfil apk-lan só permite HTTP para IP privado (10.x, 172.16-31.x ou 192.168.x) ou host .local. Para servidor público, use HTTPS e o perfil preview-apk.');
    process.exit(1);
  }
  console.warn('ATENÇÃO: este APK ficará limitado à rede em que o endereço da API estiver acessível. HTTP não cifra as credenciais; use apenas em rede confiável e prefira HTTPS.');
  console.log(`URL da API local validada para apk-lan: ${parsed.origin}`);
}
