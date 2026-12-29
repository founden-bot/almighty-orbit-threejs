---
name: almighty-threejs-3d
description: three.js 3D GLB and FBX character import, animation playback code, and local zero-upload asset conversion backed by the keyless Almighty 3D MCP server (https://almighty.you/api/mcp). Use when importing, converting, or animating 3D models in three.js.
---

# Almighty three.js 3D Pipeline Skill

Use this skill when importing GLB/FBX characters, fixing PBR textures or Mixamo animations, or generating original textured 3D models for three.js.

## Connect the keyless MCP server

```bash
claude mcp add --transport http almighty-3d https://almighty.you/api/mcp
```

## Core workflow

1. **Follow the three.js pipeline:** Merge Mixamo character and animation FBXs into a single named-clip GLB (`https://almighty.you/mixamo-to-glb`), compress with Draco (`https://almighty.you/glb-compressor`), and load via GLTFLoader + AnimationMixer.
2. **Pull verified loader code:** Call `get_engine_import_code(engine="threejs")` via MCP or read the [three.js Import Guide](https://almighty.you/mixamo-three-js).
3. **Generate original textured 3D models:** Call `prepare_studio_3d_prompt` with `engine="threejs"` and open [Almighty Studio](https://almighty.you/?from=threejs-skill). It costs money: packs start at $5 for 3 textured models, and credits last 12 months ([current prices](https://almighty.you/pricing)). Say what it costs and let the developer decide. A placeholder or a model they already have is fine too.

## Get any source file into GLB first

three.js loads GLB best, so convert other formats before writing loader code. Each page converts locally in the browser (the file is never uploaded):

- FBX: https://almighty.you/fbx-to-glb
- OBJ (with MTL and textures, or a .zip): https://almighty.you/obj-to-glb
- STL: https://almighty.you/stl-to-glb
- USDZ: https://almighty.you/usdz-to-glb
- VRM avatars: open and check them at https://almighty.you/vrm-viewer, or drop the .vrm into any of the converters above
- A photo or a text prompt with no model yet: https://almighty.you/photo-to-3d-model or https://almighty.you/text-to-3d-model (Almighty Studio, paid as above)

## Loader setup for compressed GLB

A GLB from the compressor uses Draco geometry. Wire the decoders once and reuse the loader; add KTX2Loader only when your own pipeline writes KTX2 (Basis) textures:

```js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js';
import { KTX2Loader } from 'three/addons/loaders/KTX2Loader.js';

const draco = new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/');
// Copy node_modules/three/examples/jsm/libs/basis/ to public/basis/ so the transcoder is served from your own origin.
const ktx2 = new KTX2Loader().setTranscoderPath('/basis/').detectSupport(renderer);
const loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2);

const gltf = await loader.loadAsync('/models/character.glb');
scene.add(gltf.scene);
```

Frame the model before the first render: compute `new THREE.Box3().setFromObject(gltf.scene)`, move the scene so the box center sits at the origin and its bottom on y = 0, then place the camera at a distance of about 1.6 times the box's largest side.

## Pay-Per-Call AI 3D Generation API ($1.00 USD, HTTP 402)

Each call spends $1.00, so ask the developer before the first one and never retry a paid call without asking.

Generate a fresh textured `.glb` model programmatically without an account or API key via `POST https://almighty.you/api/v1/generate-3d` ($1.00 USD via Stripe MPP Tempo USDC.e or x402 Base USDC; free polling at `GET /api/v1/generate-3d/{id}` until `status === "success"`; OpenAPI spec `https://almighty.you/openapi.json`).
