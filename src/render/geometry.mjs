import * as THREE from '../../vendor/three/three.module.min.mjs?v=176';

// The lesson close-up and the thrower's view share a contact point,
// shaft direction and roll when the player takes over a visit.
export function poseStudyDart(mesh,pose) {
  const {x,y,dx,dy,roll}=pose;
  mesh.position.set(x,y,0);
  if(Number.isFinite(pose.entryPitch)){
    mesh.rotation.set(pose.entryPitch,pose.entryYaw,pose.entryRoll);
    return;
  }
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,0,1),
    new THREE.Vector3(dx,dy,1).normalize());
  mesh.rotateZ(roll);
}

/**
 * Pure zero-dependency static BufferGeometry merger for Three.js r160.
 * - Normalizes indexed vs non-indexed geometries and bakes optional Matrix4 transforms.
 * - Preserves position, normal, uv, and optional per-entry vertex colors (`vertexColors = true`).
 * - Supports both single-material merges (`useGroups = false`) and multi-material
 *   grouped merges (`useGroups = true`).
 */
export function mergeStaticGeometries(entries, opts = {}) {
  const useGroups = typeof opts === 'boolean' ? opts : !!opts.useGroups;
  const includeColors = typeof opts === 'object' && !!opts.vertexColors;

  const prepared = [];
  let totalVerts = 0;
  const tmpColor = new THREE.Color();

  for (let i = 0; i < entries.length; i++) {
    const entry = entries[i];
    const srcGeo = entry && entry.geometry ? entry.geometry : entry;
    if (!srcGeo || !srcGeo.attributes || !srcGeo.attributes.position) continue;

    let g = srcGeo.index ? srcGeo.toNonIndexed() : srcGeo.clone();
    if (entry && entry.matrix) {
      g.applyMatrix4(entry.matrix);
    }
    if (!g.attributes.normal) {
      g.computeVertexNormals();
    }

    const posAttr = g.attributes.position;
    const count = posAttr.count;
    const normAttr = g.attributes.normal;
    const uvAttr = g.attributes.uv;
    const materialIndex = (entry && typeof entry.materialIndex === 'number') ? entry.materialIndex : i;

    let colorRGB = null;
    if (includeColors) {
      tmpColor.set(entry && entry.color !== undefined ? entry.color : 0xffffff);
      colorRGB = [tmpColor.r, tmpColor.g, tmpColor.b];
    }

    prepared.push({ g, posAttr, normAttr, uvAttr, count, materialIndex, colorRGB });
    totalVerts += count;
  }

  const positions = new Float32Array(totalVerts * 3);
  const normals = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);
  const colors = includeColors ? new Float32Array(totalVerts * 3) : null;

  const merged = new THREE.BufferGeometry();
  let offset = 0;

  for (const item of prepared) {
    const { g, posAttr, normAttr, uvAttr, count, materialIndex, colorRGB } = item;
    for (let v = 0; v < count; v++) {
      const i3 = (offset + v) * 3;
      const i2 = (offset + v) * 2;
      positions[i3]     = posAttr.getX(v);
      positions[i3 + 1] = posAttr.getY(v);
      positions[i3 + 2] = posAttr.getZ(v);

      normals[i3]     = normAttr.getX(v);
      normals[i3 + 1] = normAttr.getY(v);
      normals[i3 + 2] = normAttr.getZ(v);

      if (uvAttr) {
        uvs[i2]     = uvAttr.getX(v);
        uvs[i2 + 1] = uvAttr.getY(v);
      }
      if (colors && colorRGB) {
        colors[i3]     = colorRGB[0];
        colors[i3 + 1] = colorRGB[1];
        colors[i3 + 2] = colorRGB[2];
      }
    }
    if (useGroups) {
      merged.addGroup(offset, count, materialIndex);
    }
    offset += count;
    g.dispose();
  }

  merged.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  merged.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  merged.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
  if (colors) {
    merged.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  merged.computeBoundingSphere();
  return merged;
}

/**
 * Helper to construct a Matrix4 from position, euler rotation, and optional scale.
 */
export function makeTransformMatrix(pos = [0, 0, 0], rot = [0, 0, 0], scale = [1, 1, 1]) {
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0] || 0, rot[1] || 0, rot[2] || 0, 'XYZ'));
  m.compose(
    new THREE.Vector3(pos[0] || 0, pos[1] || 0, pos[2] || 0),
    q,
    new THREE.Vector3(scale[0] ?? 1, scale[1] ?? 1, scale[2] ?? 1)
  );
  return m;
}

// Strip spider. Width here is visual only. The wire's crest follows the
// scoring line to the centre of each ring, including through intersections.
export function spider({radius=0,length=0}){
  // A thin folded strip with a polished apex, slightly heavier at the
  // two bulls. Each radial continues past the double and sinks back into
  // the outer bed. Both ends and the spine follow the same sector line.
  const w=!radius?.0046:radius<.3?.005:.00395;
  const contour=[
    [-w,-.001],[-w,.004],[-w*.82,.007],[-.00072,.0108],
    [.00072,.0108],[w*.82,.007],[w,.004],[w,-.001]
  ];
  const end=length*.5;
  const tab=[[end+.089,-.012,.58],[end+.078,-.004,.89],[end+.056,-.0007,1],
    [end,0,1],[-end,0,1]];
  const steps=radius?(radius>1?288:radius>.3?192:96):tab.length-1;
  const mesh=new THREE.PlaneGeometry(1,1,contour.length-1,steps);
  const points=mesh.attributes.position;
  for(let i=0;i<=steps;i++){
    const a=Math.PI*2*i/steps;
    for (let j=0;j<contour.length;j++){
      const [u,h]=contour[j],r=radius+u,n=i*contour.length+j;
      if(radius)points.setXYZ(n,r*Math.sin(a),r*Math.cos(a),h);
      else points.setXYZ(n,u*tab[i][2],tab[i][0],h+tab[i][1]-.00018);
    }
  }
  mesh.computeVertexNormals();
  return mesh;
}
