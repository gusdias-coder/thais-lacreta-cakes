import type { ImageMetadata } from 'astro';

import cakeClassicThreeTier from '../assets/images/cake-classic-three-tier.jpeg';
import cakeClassicFloral from '../assets/images/cake-classic-floral.jpeg';
import cakePearlTwoTier from '../assets/images/cake-pearl-two-tier.jpeg';
import cakeFloralCascade from '../assets/images/cake-floral-cascade.jpeg';
import cakePearlRoses from '../assets/images/cake-pearl-roses.jpeg';
import partyRose15 from '../assets/images/party-rose-15.jpeg';
import partySugarFlowers from '../assets/images/party-sugar-flowers.jpeg';
import partySweetTable from '../assets/images/party-sweet-table.jpeg';
import sliceChocolate from '../assets/images/slice-chocolate.jpeg';
import sliceStrawberry from '../assets/images/slice-strawberry.jpeg';
import textureLace from '../assets/images/texture-lace.jpeg';
import textureEmbroidery from '../assets/images/texture-embroidery.jpeg';
import textureTulle from '../assets/images/texture-tulle.jpeg';

export const images: Record<string, ImageMetadata> = {
  'cake-classic-three-tier': cakeClassicThreeTier,
  'cake-classic-floral': cakeClassicFloral,
  'cake-pearl-two-tier': cakePearlTwoTier,
  'cake-floral-cascade': cakeFloralCascade,
  'cake-pearl-roses': cakePearlRoses,
  'party-rose-15': partyRose15,
  'party-sugar-flowers': partySugarFlowers,
  'party-sweet-table': partySweetTable,
  'slice-chocolate': sliceChocolate,
  'slice-strawberry': sliceStrawberry,
  'texture-lace': textureLace,
  'texture-embroidery': textureEmbroidery,
  'texture-tulle': textureTulle,
};

export { textureLace, textureEmbroidery, textureTulle };
