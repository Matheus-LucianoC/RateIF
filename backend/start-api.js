'use strict';

// Publica apenas a API usada pelo aplicativo mobile.
// A definição vem antes de carregar start.js para prevalecer sobre qualquer .env local.
require('./env').loadEnvFile();
process.env.API_ONLY = 'true';

require('./start').start().catch((error) => {
  console.error('Falha ao iniciar a API mobile do RateIF:', error);
  process.exitCode = 1;
});
