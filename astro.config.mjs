// @ts-check
import { defineConfig } from 'astro/config';

/**
 * A prévia pode ser servida na raiz ("/") ou em uma subpasta (ex.: "/thais-lacreta-cakes/").
 * Configure BASE_PATH no build para validar o endereço-base de hospedagem estática.
 * @param {string | undefined} value
 */
function normalizeBase(value) {
  let base = (value || '/').trim();
  if (!base.startsWith('/')) base = `/${base}`;
  if (!base.endsWith('/')) base = `${base}/`;
  return base;
}

const base = normalizeBase(process.env.BASE_PATH);
const site = process.env.SITE_URL || 'http://localhost:4321';

// https://astro.build/config
export default defineConfig({
  site,
  base,
  output: 'static',
  trailingSlash: 'always',
  build: {
    format: 'directory',
    assets: '_assets',
  },
  image: {
    service: { entrypoint: 'astro/assets/services/sharp' },
  },
  server: {
    host: true,
  },
});
