
// Minimal browser shims so GLTFExporter runs headless in Node.
globalThis.FileReader = class {
  readAsArrayBuffer(blob) { blob.arrayBuffer().then((b) => { this.result = b; this.onloadend?.(); }); }
  readAsDataURL(blob) { blob.arrayBuffer().then((b) => { this.result = "data:application/octet-stream;base64," + Buffer.from(b).toString("base64"); this.onloadend?.(); }); }
};
import * as THREE from "three";
import { GLTFExporter } from "three/examples/jsm/exporters/GLTFExporter.js";
import { createStarCoreGeometry, createStarYarnGeometry, createStarRimGeometry, createStarHandleGeometry, createStarAnchorGeometries } from "../components/three/starBagGeometry.ts";
import { writeFileSync, mkdirSync } from "node:fs";

const root = new THREE.Group(); root.name = "etoile-star-bag";
const mat = (color, rough=0.9) => new THREE.MeshPhysicalMaterial({ color, roughness: rough, metalness: 0 });
const core = new THREE.Mesh(createStarCoreGeometry(20, 140), mat(0x8a7a63, 0.95)); core.name = "star-core";
const yarns = createStarYarnGeometry("product");
const yl = new THREE.Mesh(yarns.light, mat(0xece0ca)); yl.name = "yarn-light";
const yd = new THREE.Mesh(yarns.dark, mat(0x37302a)); yd.name = "yarn-dark";
const rim = new THREE.Mesh(createStarRimGeometry("product"), mat(0x37302a)); rim.name = "braided-rim";
const handles = new THREE.Mesh(createStarHandleGeometry("product"), mat(0xd9c9a8)); handles.name = "braided-handles";
const anchors = createStarAnchorGeometries();
const al = new THREE.Mesh(anchors.left, mat(0xd9c9a8)); al.name = "anchor-left";
const ar = new THREE.Mesh(anchors.right, mat(0xd9c9a8)); ar.name = "anchor-right";
root.add(core, yl, yd, rim, handles, al, ar);
root.updateMatrixWorld(true);
mkdirSync("public/models", { recursive: true });
const exporter = new GLTFExporter();
const result = await exporter.parseAsync(root, { binary: true });
writeFileSync("public/models/etoile-star.glb", Buffer.from(result));
console.log("GLB bytes:", (result).byteLength);
