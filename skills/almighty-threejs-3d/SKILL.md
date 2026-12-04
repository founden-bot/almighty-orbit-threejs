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
3. **Generate original textured 3D models:** Call `prepare_studio_3d_prompt` with `engine="threejs"` and open [Almighty Studio](https://almighty.you/?from=threejs-skill):
   - Free 3-credit trial ($0 card check, never billed, no subscription)
   - [$5 Starter pack](https://almighty.you/?buy=pack-10) (10 credits, 6 textured models, one-time payment)
   - [$15 Maker pack](https://almighty.you/?buy=pack-30) (30 credits, 20 textured models, one-time payment, credits never expire)
