import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const file = resolve("public/models/orbit.glb");
const buf = readFileSync(file);
if (buf.readUInt32LE(0) !== 0x46546c67) throw new Error("Not a valid GLB binary");

const jsonLen = buf.readUInt32LE(12);
const jsonType = buf.readUInt32LE(16);
if (jsonType !== 0x4e4f534a) throw new Error("Missing JSON chunk");

const gltf = JSON.parse(buf.subarray(20, 20 + jsonLen).toString("utf8"));
const skins = gltf.skins ?? [];
const joints = skins[0]?.joints?.length ?? 0;
const clips = (gltf.animations ?? []).map((a) => a.name);

if (skins.length < 1 || joints < 1) throw new Error("Expected a skinned character skeleton");
for (const expected of ["Idle", "Wave"]) {
  if (!clips.includes(expected)) throw new Error(`Missing expected clip: ${expected}`);
}

console.log(`PASS: orbit.glb (${buf.byteLength} bytes, ${joints} joints, clips: ${clips.join(", ")})`);
