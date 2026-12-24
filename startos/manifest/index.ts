import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'silverbullet',
  title: 'SilverBullet',
  license: 'MIT',
  packageRepo: 'https://github.com/bitcoinRph/silverbullet-startos',
  upstreamRepo: 'https://github.com/silverbulletmd/silverbullet',
  marketingUrl: 'https://silverbullet.md',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  images: {
    silverbullet: {
      source: { dockerTag: 'ghcr.io/silverbulletmd/silverbullet:3.0.1' },
      arch: ['x86_64', 'aarch64'],
    },
  },
})
