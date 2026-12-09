# Boneco 3D dos músculos

`v3/src/assets/boneco.glb` vem do modelo do Hitem3D (36 MB, 2 milhões de triângulos), reduzido para 40 mil triângulos e dividido nas 11 zonas do `js/modules/muscle-map.js` (uma malha por zona, mais `neutro`).

Para gerar de novo (software livre, sem custo):

```
pip install trimesh fast-simplification pyfqmr scipy numpy
python3 -I scripts/boneco/build.py modelo-original.glb v3/src/assets/boneco.glb 40000
```

As regras de divisão ficam em `segment.py` e valem para esse modelo (pose em A, frente = +z, altura 1). Outro modelo pede novas medidas.
