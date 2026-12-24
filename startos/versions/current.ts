import { IMPOSSIBLE, utils, VersionInfo } from '@start9labs/start-sdk'
import { storeJson } from '../fileModels/store.json'

export const v2_9_0_0 = VersionInfo.of({
  version: '2.9.0:0',
  releaseNotes: {
    en_US: 'Initial StartOS release of SilverBullet 2.9.0.',
    es_ES: 'Versión inicial de SilverBullet 2.9.0 para StartOS.',
    de_DE: 'Erste StartOS-Veröffentlichung von SilverBullet 2.9.0.',
    pl_PL: 'Pierwsze wydanie SilverBullet 2.9.0 dla StartOS.',
    fr_FR: 'Première version StartOS de SilverBullet 2.9.0.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

export const v2_10_0_0 = VersionInfo.of({
  version: '2.10.0:0',
  releaseNotes: {
    en_US:
      'Updates SilverBullet to 2.10.0, including upstream multi-space and multi-account support while preserving StartOS-managed single-space credentials.',
    es_ES:
      'Actualiza SilverBullet a 2.10.0, incluida la compatibilidad upstream con múltiples espacios y cuentas, conservando las credenciales de espacio único gestionadas por StartOS.',
    de_DE:
      'Aktualisiert SilverBullet auf 2.10.0 mit Upstream-Unterstützung für mehrere Spaces und Konten, während die von StartOS verwalteten Single-Space-Anmeldedaten erhalten bleiben.',
    pl_PL:
      'Aktualizuje SilverBullet do wersji 2.10.0, w tym upstreamową obsługę wielu przestrzeni i kont, zachowując poświadczenia pojedynczej przestrzeni zarządzane przez StartOS.',
    fr_FR:
      'Met à jour SilverBullet vers 2.10.0, avec la prise en charge upstream de plusieurs espaces et comptes tout en conservant les identifiants mono-espace gérés par StartOS.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

export const v2_11_0_0 = VersionInfo.of({
  version: '2.11.0:0',
  releaseNotes: {
    en_US:
      'Updates SilverBullet to 2.11.0 with collaboration, SSO/permissions, comments, revisions, Obsidian-compatible link resolving, and a refreshed UI; the StartOS package now mounts the space at the upstream-preferred /data path while preserving the same main volume subpath.',
    es_ES:
      'Actualiza SilverBullet a 2.11.0 con colaboración, SSO/permisos, comentarios, revisiones, resolución de enlaces compatible con Obsidian y una interfaz renovada; el paquete StartOS ahora monta el espacio en la ruta /data preferida por upstream, conservando la misma subruta del volumen principal.',
    de_DE:
      'Aktualisiert SilverBullet auf 2.11.0 mit Zusammenarbeit, SSO/Berechtigungen, Kommentaren, Revisionen, Obsidian-kompatibler Linkauflösung und aktualisierter Oberfläche; das StartOS-Paket mountet den Space jetzt unter dem von Upstream bevorzugten Pfad /data und behält denselben Unterpfad des Hauptvolumes bei.',
    pl_PL:
      'Aktualizuje SilverBullet do wersji 2.11.0 z funkcjami współpracy, SSO/uprawnieniami, komentarzami, rewizjami, rozwiązywaniem linków zgodnym z Obsidianem i odświeżonym interfejsem; pakiet StartOS montuje teraz przestrzeń w preferowanej przez upstream ścieżce /data, zachowując tę samą podścieżkę głównego wolumenu.',
    fr_FR:
      'Met à jour SilverBullet vers 2.11.0 avec collaboration, SSO/autorisations, commentaires, révisions, résolution de liens compatible Obsidian et interface rafraîchie ; le package StartOS monte désormais l’espace sur le chemin /data préféré par upstream tout en conservant le même sous-chemin du volume principal.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

export const v2_12_1_4 = VersionInfo.of({
  version: '2.12.1:4',
  releaseNotes: {
    en_US:
      'Persist bounded claimed-rebuild retry state across process restarts on the disposable index volume. Pin normal incremental polling recovery. SilverBullet stays at 2.12.1; security, read-only policy, canonical notes and credentials are unchanged.',
  },
  migrations: {
    up: async () => {},
    // :3 ignores retry marker contents; canonical state and index schema are unchanged.
    down: async () => {},
  },
})

export const v3_0_1_0 = VersionInfo.of({
  version: '3.0.1:0',
  releaseNotes: {
    en_US:
      'Updates SilverBullet to 3.0.1 and adopts its built-in HTTP API and MCP (Model Context Protocol) server so AI agents can read and WRITE your space. Replaces the previous read-only memory wrapper and its separate index volume with SilverBullet’s own OAuth 2.1 MCP endpoint and token-authenticated file API on the web interface port. A random API token is generated on upgrade — retrieve it with the "Get Credentials" action.',
    es_ES:
      'Actualiza SilverBullet a 3.0.1 y adopta su API HTTP y servidor MCP (Model Context Protocol) integrados para que los agentes de IA puedan leer y ESCRIBIR en tu espacio. Sustituye el anterior envoltorio de memoria de solo lectura y su volumen de índice por el propio punto de conexión MCP con OAuth 2.1 de SilverBullet y su API de archivos autenticada por token en el puerto de la interfaz web. Se genera un token de API aleatorio al actualizar: recupéralo con la acción "Obtener credenciales".',
    de_DE:
      'Aktualisiert SilverBullet auf 3.0.1 und nutzt dessen integrierte HTTP-API und den MCP-Server (Model Context Protocol), damit KI-Agenten Ihren Bereich lesen und SCHREIBEN können. Ersetzt den bisherigen schreibgeschützten Memory-Wrapper und sein separates Index-Volume durch SilverBullets eigenen OAuth-2.1-MCP-Endpunkt und die token-authentifizierte Datei-API am Port der Weboberfläche. Beim Upgrade wird ein zufälliges API-Token erzeugt – rufen Sie es mit der Aktion „Zugangsdaten abrufen" ab.',
    pl_PL:
      'Aktualizuje SilverBullet do 3.0.1 i wykorzystuje jego wbudowane API HTTP oraz serwer MCP (Model Context Protocol), aby agenci AI mogli odczytywać i ZAPISYWAĆ Twoją przestrzeń. Zastępuje poprzedni tylko-do-odczytu wrapper pamięci i jego osobny wolumen indeksu własnym punktem MCP z OAuth 2.1 oraz API plików uwierzytelnianym tokenem na porcie interfejsu webowego. Podczas aktualizacji generowany jest losowy token API — pobierz go akcją „Pobierz dane logowania".',
    fr_FR:
      'Met à jour SilverBullet vers 3.0.1 et adopte son API HTTP et son serveur MCP (Model Context Protocol) intégrés afin que les agents IA puissent lire et ÉCRIRE dans votre espace. Remplace l’ancien wrapper de mémoire en lecture seule et son volume d’index distinct par le point de terminaison MCP OAuth 2.1 propre à SilverBullet et son API de fichiers authentifiée par jeton sur le port de l’interface web. Un jeton d’API aléatoire est généré lors de la mise à jour — récupérez-le avec l’action « Obtenir les identifiants ».',
  },
  migrations: {
    // Pre-3.x installs have no API token: generate one so SilverBullet's HTTP
    // API and built-in MCP server have an administrator token after the upgrade.
    // The retired agent-api.json and the removed index volume need no cleanup:
    // the volume is dropped by the manifest and the leftover file is ignored.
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

export const v2_12_1_3 = VersionInfo.of({
  version: '2.12.1:3',
  releaseNotes: {
    en_US:
      'Bound failed claimed index rebuilds with process-local exponential retry backoff. Add exact-image oversized/invalid-UTF-8 page coverage and Hermes in-flight dedupe regression tests. SilverBullet stays at 2.12.1; security, read-only policy, canonical notes and credentials are unchanged.',
  },
  migrations: {
    up: async () => {},
    // :3 changes only process-local retry state and tests; no stored schema change.
    down: async () => {},
  },
})

export const v2_12_1_2 = VersionInfo.of({
  version: '2.12.1:2',
  releaseNotes: {
    en_US:
      'Fix-forward for :1, merged before final review: reactive Agent API interface enable/disable, bounded skipped unreadable pages, one-shot rebuild requests, and honest MCP tool descriptions/errors. SilverBullet stays at 2.12.1; API opt-in, disabled Runtime API, read-only MCP, login and canonical notes are unchanged.',
  },
  migrations: {
    up: async () => {},
    // Both revisions use the same canonical state; the index remains disposable.
    down: async () => {},
  },
})

export const v2_12_1_1 = VersionInfo.of({
  version: '2.12.1:1',
  releaseNotes: {
    en_US:
      'Opt-in authenticated Business Memory MCP with a separate rebuildable index. Runtime API is now always disabled. MCP mutations remain hard-disabled pending real-client safety evidence; previews are available. Preserves login and space; adds separate atomic Agent API state.',
  },
  migrations: {
    up: async () => {},
    // :0 ignores agent-api.json and the rebuildable index. No canonical data change.
    down: async () => {},
  },
})

export const v2_12_1_0 = VersionInfo.of({
  version: '2.12.1:0',
  releaseNotes: {
    en_US:
      'Updates SilverBullet to 2.12.1 with mobile and large-space performance improvements, hidden-file API protection, and proxy ETag fixes. Breaking Space Lua change: replace view.new with widget.new and pass widget to view.define. Preserves StartOS-managed credentials and notes, runs the upstream tini entrypoint as PID 1, and corrects the package repository link. Full notes: https://github.com/silverbulletmd/silverbullet/blob/2.12.1/docs/CHANGELOG.md',
    es_ES:
      'Actualiza SilverBullet a 2.12.1 con mejoras móviles y de rendimiento, protección de archivos ocultos y correcciones ETag. Cambio incompatible en Space Lua: sustituya view.new por widget.new y pase widget a view.define. Conserva credenciales y notas, ejecuta tini como PID 1 y corrige el enlace del repositorio. Notas: https://github.com/silverbulletmd/silverbullet/blob/2.12.1/docs/CHANGELOG.md',
    de_DE:
      'Aktualisiert SilverBullet auf 2.12.1 mit Verbesserungen für Mobilgeräte und große Spaces, Schutz versteckter Dateien und ETag-Korrekturen. Inkompatible Space-Lua-Änderung: view.new durch widget.new ersetzen und widget an view.define übergeben. Behält Anmeldedaten und Notizen bei, startet tini als PID 1 und korrigiert den Repository-Link. Hinweise: https://github.com/silverbulletmd/silverbullet/blob/2.12.1/docs/CHANGELOG.md',
    pl_PL:
      'Aktualizuje SilverBullet do 2.12.1 z usprawnieniami mobilnymi i wydajności, ochroną ukrytych plików i poprawkami ETag. Niezgodna zmiana Space Lua: zastąp view.new przez widget.new i przekaż widget do view.define. Zachowuje poświadczenia i notatki, uruchamia tini jako PID 1 i poprawia adres repozytorium. Uwagi: https://github.com/silverbulletmd/silverbullet/blob/2.12.1/docs/CHANGELOG.md',
    fr_FR:
      'Met à jour SilverBullet vers 2.12.1 avec des améliorations mobiles et de performances, la protection des fichiers cachés et des corrections ETag. Changement incompatible Space Lua : remplacer view.new par widget.new et passer widget à view.define. Conserve identifiants et notes, exécute tini comme PID 1 et corrige le lien du dépôt. Notes : https://github.com/silverbulletmd/silverbullet/blob/2.12.1/docs/CHANGELOG.md',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})

export const v3_0_1_1 = VersionInfo.of({
  version: '3.0.1:1',
  releaseNotes: {
    en_US:
      'Makes SilverBullet 3 work with no manual steps. 3.0 removed single-space mode, so 3.0.1:0 opened the browser setup wizard (fresh installs) or the migration page (upgrades), and agents got 401s. The package now provisions the space with upstream’s setup command, or runs upstream’s own migration automatically (notes, offline-copy key and API token kept). It also registers the Get Credentials API token, turns on the MCP server, adds an MCP Server interface with copyable URLs, enables the agent runtime (Space Lua queries over tags, backlinks and tasks) and local semantic search, adds a Configure AI & Search action, uses upstream’s /.instance health probe, disables the update call-home, and leaves rebuildable search indexes, the embedding model and the browser profile out of backups.',
  },
  migrations: {
    // Provisioning and settings are reconciled on every start in main.ts, so
    // there is no data migration. A provisioned folder also boots under
    // 3.0.1:0 (multi-space mode, which ignores its SB_* env), so down is safe.
    up: async () => {},
    down: async () => {},
  },
})

export const current = VersionInfo.of({
  version: '3.0.1:2',
  releaseNotes: {
    en_US:
      'Package-only update: builds the package with StartOS SDK 5.0.1, which fixes published advisories in the SDK (zod and fast-xml-parser). Needs StartOS 0.4.3 or later. The install alert is gone because the SDK no longer supports alerts; run "Get Credentials" after install as before. No change to SilverBullet, notes or credentials.',
    es_ES:
      'Actualización solo del paquete: compila el paquete con el SDK 5.0.1 de StartOS, que corrige avisos publicados en el SDK (zod y fast-xml-parser). Requiere StartOS 0.4.3 o posterior. Desaparece el aviso de instalación porque el SDK ya no admite avisos; ejecute "Obtener credenciales" tras instalar, como antes. No cambian SilverBullet, las notas ni las credenciales.',
    de_DE:
      'Reines Paket-Update: baut das Paket mit dem StartOS-SDK 5.0.1, das veröffentlichte Sicherheitshinweise im SDK (zod und fast-xml-parser) behebt. Benötigt StartOS 0.4.3 oder neuer. Der Installationshinweis entfällt, weil das SDK keine Hinweise mehr unterstützt; führen Sie nach der Installation wie bisher „Zugangsdaten abrufen“ aus. SilverBullet, Notizen und Zugangsdaten bleiben unverändert.',
    pl_PL:
      'Aktualizacja tylko pakietu: buduje pakiet z SDK StartOS 5.0.1, które usuwa opublikowane luki w SDK (zod i fast-xml-parser). Wymaga StartOS 0.4.3 lub nowszego. Znika alert instalacji, bo SDK nie obsługuje już alertów; po instalacji uruchom „Pobierz dane logowania”, jak dotąd. SilverBullet, notatki i dane logowania bez zmian.',
    fr_FR:
      'Mise à jour du paquet uniquement : construit le paquet avec le SDK StartOS 5.0.1, qui corrige des avis publiés dans le SDK (zod et fast-xml-parser). Nécessite StartOS 0.4.3 ou plus récent. L’alerte d’installation disparaît car le SDK ne prend plus en charge les alertes ; exécutez « Obtenir les identifiants » après l’installation, comme avant. SilverBullet, les notes et les identifiants ne changent pas.',
  },
  migrations: {
    // Packaging-only change: no data migration in either direction.
    up: async () => {},
    down: async () => {},
  },
})
