import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { zoneIntensity } from '../js/modules/muscle-map.js';

const file = new URL('../v3/src/assets/mapa-muscular.png', import.meta.url);

describe('mapa dos músculos (desenho 2D)', () => {
  it('é um PNG leve com frente e costas lado a lado', () => {
    const bytes = readFileSync(file);
    expect(bytes.subarray(1, 4).toString()).toBe('PNG');
    const width = bytes.readUInt32BE(16); const height = bytes.readUInt32BE(20);
    expect(width / height).toBeGreaterThan(0.9); // dois bonecos lado a lado
    expect(statSync(file).size).toBeLessThan(600 * 1024);
  });

  it('mantém a regra de pintura: proporcional ao maior, piso de 28%, zero sem treino', () => {
    expect(zoneIntensity(0, 10)).toBe(0);
    expect(zoneIntensity(1, 10)).toBe(0.28);
    expect(zoneIntensity(5, 10)).toBe(0.5);
    expect(zoneIntensity(10, 10)).toBe(1);
  });
});
