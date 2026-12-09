// Leitor mínimo de GLB (só o que o boneco usa: POSITION, NORMAL e índices por malha).
// Evita carregar uma biblioteca 3D inteira no celular e na TV.
export interface GlbMesh { name: string; positions: Float32Array; normals: Float32Array; indices: Uint16Array | Uint32Array }

export function parseGlb(buffer: ArrayBuffer): GlbMesh[] {
  const data = new DataView(buffer);
  if (data.getUint32(0, true) !== 0x46546c67) throw new Error('Arquivo não é GLB');
  const jsonLength = data.getUint32(12, true);
  const gltf = JSON.parse(new TextDecoder().decode(new Uint8Array(buffer, 20, jsonLength)));
  const binStart = 20 + jsonLength + 8;
  const read = (index: number) => {
    const accessor = gltf.accessors[index];
    const view = gltf.bufferViews[accessor.bufferView];
    const offset = binStart + (view.byteOffset || 0) + (accessor.byteOffset || 0);
    const size = accessor.count * (accessor.type === 'VEC3' ? 3 : 1);
    if (accessor.componentType === 5126) return new Float32Array(buffer.slice(offset, offset + size * 4));
    if (accessor.componentType === 5123) return new Uint16Array(buffer.slice(offset, offset + size * 2));
    return new Uint32Array(buffer.slice(offset, offset + size * 4));
  };
  return gltf.meshes.map((mesh: { name: string; primitives: { attributes: { POSITION: number; NORMAL: number }; indices: number }[] }) => {
    const primitive = mesh.primitives[0];
    return {
      name: mesh.name,
      positions: read(primitive.attributes.POSITION) as Float32Array,
      normals: read(primitive.attributes.NORMAL) as Float32Array,
      indices: read(primitive.indices) as Uint16Array | Uint32Array,
    };
  });
}
