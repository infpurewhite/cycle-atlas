import * as THREE from 'three';

export interface CrossSectionSample {
  y: number;
  rx: number;
  rz: number;
}

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = clamp((x - edge0) / (edge1 - edge0), 0, 1);
  return t * t * (3 - 2 * t);
}

/**
 * Outer silhouette of the uterus + cervix from vaginal cuff (t=0, y=-1.92)
 * up to rounded uterine fundus apex (t=1, y=+1.66).
 */
export function getUterusOuterSample(t: number): CrossSectionSample {
  const y = lerp(-1.92, 1.66, t);

  let rx = 0.44;
  let zRatio = 0.82;

  if (t < 0.14) {
    // Upper vaginal vault / ectocervix cuff
    const u = t / 0.14;
    rx = lerp(0.56, 0.43, smoothstep(0, 1, u));
    zRatio = lerp(0.84, 0.82, u);
  } else if (t < 0.36) {
    // Cervical neck (cylindrical)
    const u = (t - 0.14) / 0.22;
    rx = lerp(0.43, 0.48, smoothstep(0, 1, u));
    zRatio = lerp(0.82, 0.76, u);
  } else if (t < 0.82) {
    // Uterine body widening toward tubal horns
    const u = (t - 0.36) / 0.46;
    const curve = Math.sin(u * Math.PI * 0.52);
    rx = lerp(0.48, 1.14, curve);
    zRatio = lerp(0.76, 0.62, u);
  } else {
    // Rounded dome of the fundus curving smoothly to apex
    const u = (t - 0.82) / 0.18;
    const dome = Math.cos(u * Math.PI * 0.5);
    rx = 1.14 * dome;
    zRatio = 0.62;
  }

  return { y, rx, rz: rx * zRatio };
}

/**
 * Inner wall of the myometrium (where the endometrial basal layer attaches).
 * Below t = 0.36 it narrows into the endocervical canal.
 */
export function getMyometriumInnerSample(
  t: number,
  cervixOpenness: number
): CrossSectionSample {
  const y = lerp(-1.92, 1.38, t);

  const canalHalfWidth = lerp(0.065, 0.135, cervixOpenness);
  let rx = canalHalfWidth;
  let zRatio = 0.82;

  if (t < 0.34) {
    // Endocervical canal (gently spindle-shaped)
    const u = t / 0.34;
    const midBulge = Math.sin(u * Math.PI) * 0.045;
    rx = canalHalfWidth + midBulge;
    zRatio = 0.82;
  } else if (t < 0.84) {
    // Triangular-pear uterine cavity wall
    const u = (t - 0.34) / 0.5;
    rx = lerp(canalHalfWidth, 0.76, Math.pow(u, 0.78));
    zRatio = lerp(0.78, 0.56, u);
  } else {
    // Dome of the uterine cavity ceiling
    const u = (t - 0.84) / 0.16;
    const dome = Math.cos(u * Math.PI * 0.5);
    rx = 0.76 * dome;
    zRatio = 0.56;
  }

  return { y, rx, rz: rx * zRatio };
}

/**
 * Endometrium spans only the uterine body & fundus (from internal os y=-0.68 to y=+1.37).
 * Outer wall hugs the myometrium cavity; inner lumen shrinks inward as thicknessMm grows.
 */
export function getEndometriumOuterSample(t: number): CrossSectionSample {
  const mappedT = lerp(0.355, 0.998, t);
  const base = getMyometriumInnerSample(mappedT, 0.35);
  return {
    y: base.y,
    rx: Math.max(0.002, base.rx - 0.004),
    rz: Math.max(0.002, base.rz - 0.004),
  };
}

export function getEndometriumInnerSample(
  t: number,
  thicknessMm: number
): CrossSectionSample {
  const outer = getEndometriumOuterSample(t);
  // Map 2.2 mm .. 14.6 mm -> 0.08 .. 0.76 inward filling ratio
  const fillFraction = clamp((thicknessMm - 1.8) / 14.2, 0.06, 0.82);

  // Taper lining smoothly near internal cervical os (t=0) and at apex (t=1)
  const bottomTaper = smoothstep(0, 0.16, t);
  const topTaper = 1 - smoothstep(0.92, 1.0, t) * 0.25;
  const localFill = fillFraction * bottomTaper * topTaper;

  // Inner lumen narrows dramatically as lining thickens, staying strictly inside outer wall to apex
  const rx = Math.min(
    outer.rx * 0.96,
    Math.max(0.001, outer.rx * (1 - localFill * 0.88))
  );
  const rz = Math.min(
    outer.rz * 0.96,
    Math.max(0.001, outer.rz * (1 - localFill * 0.92))
  );

  // Ceiling also lowers slightly as lining grows thick
  const yCeilingDrop = t > 0.75 ? smoothstep(0.75, 1.0, t) * localFill * 0.26 : 0;
  return {
    y: outer.y - yCeilingDrop,
    rx,
    rz,
  };
}

export interface ThickShellOptions {
  rows: number;
  cols: number;
  cutaway: boolean;
  getOuter: (t: number) => CrossSectionSample;
  getInner: (t: number) => CrossSectionSample;
}

/**
 * Builds a watertight thick-walled anatomical shell (full 360° or posterior cutaway)
 * with properly wound outward normals on outer wall, inner cavity, bottom ring, and cut caps.
 */
export function buildThickShellGeometry(
  options: ThickShellOptions
): THREE.BufferGeometry {
  const geometry = new THREE.BufferGeometry();
  const { rows, cols, cutaway } = options;

  const rCount = rows + 1;
  const cCount = cols + 1;

  // Vertex groups:
  // 0: outer surface (rCount * cCount)
  // 1: inner surface (rCount * cCount)
  // 2: bottom ring cap (2 * cCount)
  // 3 (if cutaway): left cap (2 * rCount) + right cap (2 * rCount)
  const surfVerts = rCount * cCount;
  const bottomVerts = 2 * cCount;
  const cutCapVerts = cutaway ? 4 * rCount : 0;
  const totalVerts = surfVerts * 2 + bottomVerts + cutCapVerts;

  const positions = new Float32Array(totalVerts * 3);
  const uvs = new Float32Array(totalVerts * 2);

  const indices: number[] = [];

  // Outer surface triangles (CCW looking from outside)
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const v00 = i * cCount + j;
      const v10 = (i + 1) * cCount + j;
      const v11 = (i + 1) * cCount + (j + 1);
      const v01 = i * cCount + (j + 1);
      indices.push(v00, v10, v11, v00, v11, v01);
    }
  }

  // Inner surface triangles (reversed winding so normals point into lumen)
  const innerOffset = surfVerts;
  for (let i = 0; i < rows; i++) {
    for (let j = 0; j < cols; j++) {
      const v00 = innerOffset + i * cCount + j;
      const v10 = innerOffset + (i + 1) * cCount + j;
      const v11 = innerOffset + (i + 1) * cCount + (j + 1);
      const v01 = innerOffset + i * cCount + (j + 1);
      indices.push(v00, v01, v11, v00, v11, v10);
    }
  }

  // Bottom ring cap triangles (facing -Y)
  const bottomOffset = surfVerts * 2;
  for (let j = 0; j < cols; j++) {
    const o0 = bottomOffset + j;
    const o1 = bottomOffset + j + 1;
    const n0 = bottomOffset + cCount + j;
    const n1 = bottomOffset + cCount + j + 1;
    indices.push(o0, o1, n1, o0, n1, n0);
  }

  // Cutaway flat cross-section caps (facing +Z)
  if (cutaway) {
    const leftOffset = bottomOffset + bottomVerts;
    for (let i = 0; i < rows; i++) {
      const o0 = leftOffset + i;
      const o1 = leftOffset + i + 1;
      const n0 = leftOffset + rCount + i;
      const n1 = leftOffset + rCount + i + 1;
      indices.push(o0, n0, n1, o0, n1, o1);
    }

    const rightOffset = leftOffset + 2 * rCount;
    for (let i = 0; i < rows; i++) {
      const o0 = rightOffset + i;
      const o1 = rightOffset + i + 1;
      const n0 = rightOffset + rCount + i;
      const n1 = rightOffset + rCount + i + 1;
      indices.push(o0, o1, n1, o0, n1, n0);
    }
  }

  geometry.setIndex(indices);
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));

  updateThickShellGeometry(geometry, options);
  return geometry;
}

/**
 * Updates vertex coordinates in-place without allocating new buffers.
 */
export function updateThickShellGeometry(
  geometry: THREE.BufferGeometry,
  options: ThickShellOptions
): void {
  const { rows, cols, cutaway, getOuter, getInner } = options;
  const rCount = rows + 1;
  const cCount = cols + 1;

  const posAttr = geometry.getAttribute('position') as THREE.BufferAttribute;
  const uvAttr = geometry.getAttribute('uv') as THREE.BufferAttribute;
  const pos = posAttr.array as Float32Array;
  const uv = uvAttr.array as Float32Array;

  const thetaStart = cutaway ? Math.PI : 0;
  const thetaSpan = cutaway ? Math.PI : Math.PI * 2;

  const outerSamples: CrossSectionSample[] = new Array(rCount);
  const innerSamples: CrossSectionSample[] = new Array(rCount);
  for (let i = 0; i < rCount; i++) {
    const t = i / rows;
    outerSamples[i] = getOuter(t);
    innerSamples[i] = getInner(t);
  }

  const writeVertex = (
    idx: number,
    x: number,
    y: number,
    z: number,
    u: number,
    v: number
  ) => {
    const p = idx * 3;
    pos[p] = x;
    pos[p + 1] = y;
    pos[p + 2] = z;
    const tIdx = idx * 2;
    uv[tIdx] = u;
    uv[tIdx + 1] = v;
  };

  // Outer surface
  for (let i = 0; i < rCount; i++) {
    const s = outerSamples[i];
    const v = i / rows;
    for (let j = 0; j < cCount; j++) {
      const u = j / cols;
      const theta = thetaStart + u * thetaSpan;
      const x = s.rx * Math.cos(theta);
      const z = s.rz * Math.sin(theta);
      writeVertex(i * cCount + j, x, s.y, z, u, v);
    }
  }

  // Inner surface
  const innerOffset = rCount * cCount;
  for (let i = 0; i < rCount; i++) {
    const s = innerSamples[i];
    const v = i / rows;
    for (let j = 0; j < cCount; j++) {
      const u = j / cols;
      const theta = thetaStart + u * thetaSpan;
      const x = s.rx * Math.cos(theta);
      const z = s.rz * Math.sin(theta);
      writeVertex(innerOffset + i * cCount + j, x, s.y, z, u, v);
    }
  }

  // Bottom ring vertices
  const bottomOffset = innerOffset * 2;
  const oBot = outerSamples[0];
  const nBot = innerSamples[0];
  for (let j = 0; j < cCount; j++) {
    const u = j / cols;
    const theta = thetaStart + u * thetaSpan;
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    writeVertex(bottomOffset + j, oBot.rx * c, oBot.y, oBot.rz * s, u, 0);
    writeVertex(bottomOffset + cCount + j, nBot.rx * c, nBot.y, nBot.rz * s, u, 1);
  }

  // Cutaway cap vertices (theta = pi and theta = 2*pi)
  if (cutaway) {
    const leftOffset = bottomOffset + 2 * cCount;
    const rightOffset = leftOffset + 2 * rCount;
    for (let i = 0; i < rCount; i++) {
      const v = i / rows;
      const os = outerSamples[i];
      const ns = innerSamples[i];
      // Left side (cos(pi) = -1, sin(pi) = 0)
      writeVertex(leftOffset + i, -os.rx, os.y, 0, 0, v);
      writeVertex(leftOffset + rCount + i, -ns.rx, ns.y, 0, 1, v);
      // Right side (cos(2*pi) = +1, sin(2*pi) = 0)
      writeVertex(rightOffset + i, os.rx, os.y, 0, 0, v);
      writeVertex(rightOffset + rCount + i, ns.rx, ns.y, 0, 1, v);
    }
  }

  posAttr.needsUpdate = true;
  uvAttr.needsUpdate = true;
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
}

/**
 * Generates the smooth 3D curve for the Fallopian Tube (side = +1 right, -1 left)
 * from uterine horn out over the ovary down to the fimbriae tip.
 */
export function createFallopianCurve(side: 1 | -1): THREE.CatmullRomCurve3 {
  return new THREE.CatmullRomCurve3([
    new THREE.Vector3(side * 0.86, 1.06, 0.0),
    new THREE.Vector3(side * 1.55, 1.26, -0.02),
    new THREE.Vector3(side * 2.42, 1.38, 0.02),
    new THREE.Vector3(side * 3.18, 1.12, 0.06),
    new THREE.Vector3(side * 3.16, 0.62, 0.10),
    new THREE.Vector3(side * 2.84, 0.42, 0.12),
  ]);
}
