
const configuredApiUrl = String(
  process.env.EXPO_PUBLIC_API_URL || ''
).trim().replace(/\/$/, '');

const buildProfile = String(
  process.env.EAS_BUILD_PROFILE || ''
).trim().toLowerCase();

let apiUrl = null;

if (configuredApiUrl) {
  try {
    apiUrl = new URL(configuredApiUrl);
  } catch {
    throw new Error(
      'EXPO_PUBLIC_API_URL precisa ser uma URL absoluta.'
    );
  }

  if (!['http:', 'https:'].includes(apiUrl.protocol)) {
    throw new Error(
      'EXPO_PUBLIC_API_URL deve usar HTTP ou HTTPS.'
    );
  }

  if (apiUrl.username || apiUrl.password) {
    throw new Error(
      'Não coloque usuário ou senha dentro de EXPO_PUBLIC_API_URL.'
    );
  }
}

module.exports = ({ config }) => ({
  ...config,

  plugins: [
    ...(config.plugins || []),

    [
      'expo-build-properties',
      {
        android: {
          usesCleartextTraffic: apiUrl?.protocol === 'http:',
        },
      },
    ],
  ],

  extra: {
    ...(config.extra || {}),
    apiUrl: configuredApiUrl,
    buildProfile: buildProfile || 'local',
  },
});
