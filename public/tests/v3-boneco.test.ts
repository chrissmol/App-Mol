import { readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseGlb } from '../v3/src/lib/glb';
import { MUSCLE_ZONES, zoneIntensity } from '../js/modules/muscle-map.js';

const file = new URL('../v3/src/assets/boneco.glb', import.meta.url);

describe('boneco 3D dos músculos', () => {
  it('tem uma peça por zona do mapa muscular, mais o corpo neutro, e é leve', () => {
    const bytes = readFileSync(file);
    const meshes = parseGlb(bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
    expect(meshes.map(mesh => mesh.name).sort()).toEqual([...MUSCLE_ZONES, 'neutro'].sort());
    const triangles = meshes.reduce((sum, mesh) => sum + mesh.indices.length / 3, 0);
    expect(triangles).toBeLessThanOrEqual(100000);
    expect(statSync(file).size).toBeLessThan(2 * 1024 * 1024);
    meshes.forEach(mesh => {
      expect(mesh.positions.length).toBe(mesh.normals.length);
      expect(Math.max(...mesh.indices)).toBeLessThan(mesh.positions.length / 3);
    });
  });

  it('mantém a regra de pintura: proporcional ao maior, piso de 28%, zero sem treino', () => {
    expect(zoneIntensity(0, 10)).toBe(0);
    expect(zoneIntensity(1, 10)).toBe(0.28);
    expect(zoneIntensity(5, 10)).toBe(0.5);
    expect(zoneIntensity(10, 10)).toBe(1);
  });
});
