import { IMPOSSIBLE, utils, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'

export const current = VersionInfo.of({
  version: '3.0.1:0',
  releaseNotes: {
    en_US:
      'Update to SilverBullet 3.0.1. Enables SilverBullet’s built-in HTTP API and MCP server so AI agents can read and write your space. A random API token is generated for programmatic access — retrieve it with the "Get Credentials" action.',
    es_ES:
      'Actualización a SilverBullet 3.0.1. Habilita la API HTTP y el servidor MCP integrados de SilverBullet para que los agentes de IA puedan leer y escribir en tu espacio. Se genera un token de API aleatorio para el acceso programático: recupéralo con la acción "Obtener credenciales".',
    de_DE:
      'Aktualisierung auf SilverBullet 3.0.1. Aktiviert die integrierte HTTP-API und den MCP-Server von SilverBullet, damit KI-Agenten Ihren Bereich lesen und beschreiben können. Für den programmatischen Zugriff wird ein zufälliges API-Token generiert – rufen Sie es mit der Aktion „Zugangsdaten abrufen" ab.',
    pl_PL:
      'Aktualizacja do SilverBullet 3.0.1. Włącza wbudowane API HTTP i serwer MCP SilverBullet, aby agenci AI mogli odczytywać i zapisywać Twoją przestrzeń. Do dostępu programowego generowany jest losowy token API — pobierz go za pomocą akcji „Pobierz dane logowania".',
    fr_FR:
      'Mise à jour vers SilverBullet 3.0.1. Active l’API HTTP et le serveur MCP intégrés de SilverBullet afin que les agents IA puissent lire et écrire dans votre espace. Un jeton d’API aléatoire est généré pour l’accès programmatique — récupérez-le avec l’action « Obtenir les identifiants ».',
  },
  migrations: {
    // Existing installs predate the API token: generate one so SilverBullet's
    // HTTP API and MCP server have an administrator token after the upgrade.
    up: async ({ effects }) => {
      const store = await storeJson.read((s) => s).once()
      if (store && !store.apiToken) {
        await storeJson.merge(effects, {
          apiToken: utils.getDefaultString({ charset: 'a-z,A-Z,0-9', len: 40 }),
        })
      }
    },
    down: IMPOSSIBLE,
  },
})
