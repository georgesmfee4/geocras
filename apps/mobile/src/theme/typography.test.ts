import { describe, expect, it } from 'vitest';
import { legacy, MONO_VARIANTS, plexMono, plexSans, scale, type } from './typography';

/**
 * Ces tests ne vérifient pas un rendu — le projet ne monte volontairement
 * aucun composant. Ils verrouillent ce qui se casse sans rien signaler : une
 * famille hors du lot embarqué, un niveau qui rognerait ses accents, ou une
 * donnée mesurée qui sortirait du mono.
 */

const EMBEDDED = new Set<string>([...Object.values(plexSans), ...Object.values(plexMono)]);

describe('échelle typographique', () => {
  it('n’emploie que les familles réellement embarquées', () => {
    for (const [name, style] of Object.entries(type)) {
      expect(EMBEDDED.has(style.fontFamily), name).toBe(true);
    }
  });

  it('ne porte jamais de fontWeight — Android l’ignore sur les polices personnalisées', () => {
    for (const [name, style] of Object.entries(type)) {
      expect('fontWeight' in style, name).toBe(false);
    }
  });

  it('laisse à chaque niveau une ligne au moins aussi haute que sa taille', () => {
    for (const [name, style] of Object.entries(type)) {
      expect(style.lineHeight, name).toBeGreaterThanOrEqual(style.fontSize);
    }
  });

  it('ne descend jamais sous 11 px — lisibilité en plein soleil', () => {
    for (const [name, style] of Object.entries(type)) {
      expect(style.fontSize, name).toBeGreaterThanOrEqual(11);
    }
  });

  it('garde toutes les données mesurées en mono', () => {
    for (const name of ['data', 'dataSm', 'dataLg', 'dataXl', 'num', 'numSm', 'speed']) {
      expect(MONO_VARIANTS.has(name), name).toBe(true);
    }
    expect(MONO_VARIANTS.has('body')).toBe(false);
  });

  it('fait primer l’échelle de référence sur les anciens noms', () => {
    for (const name of Object.keys(scale) as (keyof typeof scale)[]) {
      expect(type[name]).toBe(scale[name]);
    }
  });

  it('rabat chaque ancien nom sur un style complet', () => {
    for (const [name, style] of Object.entries(legacy)) {
      expect(typeof style.fontSize, name).toBe('number');
    }
  });
});
