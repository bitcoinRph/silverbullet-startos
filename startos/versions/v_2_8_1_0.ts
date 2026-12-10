import { IMPOSSIBLE, VersionInfo } from '@start9labs/start-sdk'

export const v_2_8_1_0 = VersionInfo.of({
  version: '2.8.1:0',
  releaseNotes: {
    en_US: 'Initial StartOS release of SilverBullet 2.8.1.',
    es_ES: 'Versión inicial de SilverBullet 2.8.1 para StartOS.',
    de_DE: 'Erste StartOS-Veröffentlichung von SilverBullet 2.8.1.',
    pl_PL: 'Pierwsze wydanie SilverBullet 2.8.1 dla StartOS.',
    fr_FR: 'Première version StartOS de SilverBullet 2.8.1.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
