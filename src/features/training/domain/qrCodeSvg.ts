import { UG_AUTHORITY_URL } from './trainingProfile';

export interface QrSvgData {
  readonly viewBoxSize: number;
  readonly pathD: string;
}

interface QrVersionSpec {
  readonly version: 4 | 5 | 6;
  readonly size: number;
  readonly totalCodewords: number;
  readonly ecPerBlock: number;
  readonly blocks: number;
  readonly dataPerBlock: number;
  readonly alignmentCenters: readonly number[];
}

// ISO/IEC 18004 ECC Level M specs for Versions 4, 5 and 6 (byte capacity up to 106 bytes)
const QR_VERSIONS_M: readonly QrVersionSpec[] = [
  { version: 4, size: 33, totalCodewords: 100, ecPerBlock: 18, blocks: 2, dataPerBlock: 32, alignmentCenters: [6, 26] },
  { version: 5, size: 37, totalCodewords: 134, ecPerBlock: 24, blocks: 2, dataPerBlock: 43, alignmentCenters: [6, 30] },
  { version: 6, size: 41, totalCodewords: 172, ecPerBlock: 16, blocks: 4, dataPerBlock: 27, alignmentCenters: [6, 34] },
];

// ECC Level M = 00 -> precomputed 15-bit masked format codes for masks 0..7
const FORMAT_BITS_M: readonly number[] = [
  0x5412, 0x5125, 0x5e7c, 0x5b4b, 0x45f9, 0x40ce, 0x4f97, 0x4aa0,
];

function gfMultiply(x: number, y: number): number {
  let z = 0;
  for (let i = 7; i >= 0; i -= 1) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d);
    z ^= ((y >>> i) & 1) * x;
  }
  return z;
}

function buildReedSolomonDivisor(degree: number): Uint8Array {
  const result = new Uint8Array(degree);
  result[degree - 1] = 1;
  let root = 1;
  for (let i = 0; i < degree; i += 1) {
    for (let j = 0; j < degree; j += 1) {
      result[j] = gfMultiply(result[j], root);
      if (j + 1 < degree) {
        result[j] ^= result[j + 1];
      }
    }
    root = gfMultiply(root, 0x02);
  }
  return result;
}

function computeReedSolomonRemainder(data: Uint8Array, divisor: Uint8Array): Uint8Array {
  const result = new Uint8Array(divisor.length);
  for (const byte of data) {
    const factor = byte ^ result[0];
    result.copyWithin(0, 1);
    result[divisor.length - 1] = 0;
    for (let i = 0; i < divisor.length; i += 1) {
      result[i] ^= gfMultiply(divisor[i], factor);
    }
  }
  return result;
}

function pushBits(target: number[], value: number, bitLength: number): void {
  for (let i = bitLength - 1; i >= 0; i -= 1) {
    target.push((value >>> i) & 1);
  }
}

function encodeByteDataCodewords(bytes: Uint8Array, totalDataCodewords: number): Uint8Array {
  const bits: number[] = [];
  pushBits(bits, 0b0100, 4); // Byte mode indicator
  pushBits(bits, bytes.length, 8); // Character count for Versions 1..9
  for (const b of bytes) {
    pushBits(bits, b, 8);
  }

  const maxBits = totalDataCodewords * 8;
  const terminatorLength = Math.min(4, maxBits - bits.length);
  pushBits(bits, 0, terminatorLength);

  while (bits.length % 8 !== 0) {
    bits.push(0);
  }

  let padToggle = 0;
  while (bits.length < maxBits) {
    pushBits(bits, padToggle === 0 ? 0xec : 0x11, 8);
    padToggle ^= 1;
  }

  const out = new Uint8Array(totalDataCodewords);
  for (let i = 0; i < totalDataCodewords; i += 1) {
    let byte = 0;
    for (let b = 0; b < 8; b += 1) {
      byte = (byte << 1) | bits[i * 8 + b];
    }
    out[i] = byte;
  }
  return out;
}

function interleaveWithEc(dataCodewords: Uint8Array, spec: QrVersionSpec): Uint8Array {
  const divisor = buildReedSolomonDivisor(spec.ecPerBlock);
  const dataBlocks: Uint8Array[] = [];
  const ecBlocks: Uint8Array[] = [];

  for (let i = 0; i < spec.blocks; i += 1) {
    const start = i * spec.dataPerBlock;
    const block = dataCodewords.subarray(start, start + spec.dataPerBlock);
    dataBlocks.push(block);
    ecBlocks.push(computeReedSolomonRemainder(block, divisor));
  }

  const out = new Uint8Array(spec.totalCodewords);
  let cursor = 0;
  for (let col = 0; col < spec.dataPerBlock; col += 1) {
    for (let blk = 0; blk < spec.blocks; blk += 1) {
      out[cursor] = dataBlocks[blk][col];
      cursor += 1;
    }
  }
  for (let col = 0; col < spec.ecPerBlock; col += 1) {
    for (let blk = 0; blk < spec.blocks; blk += 1) {
      out[cursor] = ecBlocks[blk][col];
      cursor += 1;
    }
  }
  return out;
}

function setupFunctionPatterns(size: number, alignmentCenters: readonly number[]): {
  modules: boolean[][];
  isFunction: boolean[][];
} {
  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const isFunction: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  const setFn = (row: number, col: number, dark: boolean): void => {
    modules[row][col] = dark;
    isFunction[row][col] = true;
  };

  const drawFinder = (topRow: number, leftCol: number): void => {
    for (let dy = -1; dy <= 7; dy += 1) {
      for (let dx = -1; dx <= 7; dx += 1) {
        const r = topRow + dy;
        const c = leftCol + dx;
        if (r < 0 || r >= size || c < 0 || c >= size) continue;
        const dist = Math.max(Math.abs(dx - 3), Math.abs(dy - 3));
        setFn(r, c, dist !== 2 && dist !== 4);
      }
    }
  };

  const drawAlignment = (centerRow: number, centerCol: number): void => {
    for (let dy = -2; dy <= 2; dy += 1) {
      for (let dx = -2; dx <= 2; dx += 1) {
        setFn(centerRow + dy, centerCol + dx, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
      }
    }
  };

  // Timing patterns
  for (let i = 0; i < size; i += 1) {
    setFn(6, i, i % 2 === 0);
    setFn(i, 6, i % 2 === 0);
  }

  // Three 7x7 finder patterns with 1-module white separator
  drawFinder(0, 0);
  drawFinder(0, size - 7);
  drawFinder(size - 7, 0);

  // Alignment patterns (skipping corners occupied by finders)
  for (let i = 0; i < alignmentCenters.length; i += 1) {
    for (let j = 0; j < alignmentCenters.length; j += 1) {
      if (
        (i === 0 && j === 0) ||
        (i === 0 && j === alignmentCenters.length - 1) ||
        (i === alignmentCenters.length - 1 && j === 0)
      ) {
        continue;
      }
      drawAlignment(alignmentCenters[i], alignmentCenters[j]);
    }
  }

  // Reserve format info strips & dark module
  setFn(size - 8, 8, true);
  for (let i = 0; i < 9; i += 1) {
    if (i !== 6) {
      isFunction[8][i] = true;
      isFunction[i][8] = true;
    }
  }
  for (let i = 0; i < 8; i += 1) {
    isFunction[8][size - 1 - i] = true;
    if (i < 7) isFunction[size - 1 - i][8] = true;
  }

  return { modules, isFunction };
}

function drawCodewords(
  modules: boolean[][],
  isFunction: boolean[][],
  codewords: Uint8Array,
): void {
  const size = modules.length;
  let bitIndex = 0;
  const totalBits = codewords.length * 8;

  for (let right = size - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let vert = 0; vert < size; vert += 1) {
      for (let j = 0; j < 2; j += 1) {
        const col = right - j;
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        if (!isFunction[row][col] && bitIndex < totalBits) {
          const byteVal = codewords[bitIndex >>> 3];
          modules[row][col] = ((byteVal >>> (7 - (bitIndex & 7))) & 1) !== 0;
          bitIndex += 1;
        }
      }
    }
  }
}

function applyMask(modules: boolean[][], isFunction: boolean[][], mask: number): void {
  const size = modules.length;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (isFunction[r][c]) continue;
      let invert = false;
      switch (mask) {
        case 0: invert = (r + c) % 2 === 0; break;
        case 1: invert = r % 2 === 0; break;
        case 2: invert = c % 3 === 0; break;
        case 3: invert = (r + c) % 3 === 0; break;
        case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
        case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
        case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
        default: break;
      }
      if (invert) modules[r][c] = !modules[r][c];
    }
  }
}

function drawFormatBits(modules: boolean[][], mask: number): void {
  const size = modules.length;
  const bits = FORMAT_BITS_M[mask];
  const bitAt = (index: number): boolean => ((bits >>> index) & 1) !== 0;

  for (let i = 0; i <= 5; i += 1) modules[8][i] = bitAt(i);
  modules[8][7] = bitAt(6);
  modules[8][8] = bitAt(7);
  modules[7][8] = bitAt(8);
  for (let i = 9; i < 15; i += 1) modules[14 - i][8] = bitAt(i);

  for (let i = 0; i < 7; i += 1) modules[size - 1 - i][8] = bitAt(i);
  for (let i = 7; i < 15; i += 1) modules[8][size - 15 + i] = bitAt(i);
  modules[size - 8][8] = true;
}

function getPenaltyScore(modules: boolean[][]): number {
  const size = modules.length;
  let penalty = 0;

  // Adjacent modules in row/column
  for (let r = 0; r < size; r += 1) {
    let runColor = false;
    let runLen = 0;
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }
  for (let c = 0; c < size; c += 1) {
    let runColor = false;
    let runLen = 0;
    for (let r = 0; r < size; r += 1) {
      if (modules[r][c] === runColor) {
        runLen += 1;
        if (runLen === 5) penalty += 3;
        else if (runLen > 5) penalty += 1;
      } else {
        runColor = modules[r][c];
        runLen = 1;
      }
    }
  }

  // 2x2 blocks of same color
  for (let r = 0; r < size - 1; r += 1) {
    for (let c = 0; c < size - 1; c += 1) {
      const color = modules[r][c];
      if (color === modules[r][c + 1] && color === modules[r + 1][c] && color === modules[r + 1][c + 1]) {
        penalty += 3;
      }
    }
  }

  // Balance of dark/light modules
  let darkCount = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (modules[r][c]) darkCount += 1;
    }
  }
  const total = size * size;
  const k = Math.ceil(Math.abs(darkCount * 20 - total * 10) / total) - 1;
  penalty += Math.max(0, k) * 10;

  return penalty;
}

export function buildCertificateVerificationUrl(folio: string): string {
  return `${UG_AUTHORITY_URL}?folio=${encodeURIComponent(folio)}`;
}

export function encodeQrMatrix(text: string): readonly (readonly boolean[])[] {
  const bytes = new TextEncoder().encode(text);
  const spec = QR_VERSIONS_M.find((candidate) => bytes.length <= candidate.blocks * candidate.dataPerBlock - 2);
  if (!spec) {
    throw new RangeError(`QR payload exceeds local Version 6-M byte capacity (${bytes.length} bytes).`);
  }

  const dataCodewords = encodeByteDataCodewords(bytes, spec.blocks * spec.dataPerBlock);
  const fullCodewords = interleaveWithEc(dataCodewords, spec);
  const { modules, isFunction } = setupFunctionPatterns(spec.size, spec.alignmentCenters);
  drawCodewords(modules, isFunction, fullCodewords);

  let bestMask = 0;
  let minPenalty = Number.POSITIVE_INFINITY;
  for (let mask = 0; mask < 8; mask += 1) {
    applyMask(modules, isFunction, mask);
    drawFormatBits(modules, mask);
    const score = getPenaltyScore(modules);
    if (score < minPenalty) {
      minPenalty = score;
      bestMask = mask;
    }
    applyMask(modules, isFunction, mask);
  }

  applyMask(modules, isFunction, bestMask);
  drawFormatBits(modules, bestMask);
  return Object.freeze(modules.map((row) => Object.freeze([...row])));
}

export function qrMatrixToSvgPath(
  matrix: readonly (readonly boolean[])[],
  quietZone = 4,
): QrSvgData {
  const size = matrix.length;
  const viewBoxSize = size + quietZone * 2;
  const parts: string[] = [];

  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (matrix[r][c]) {
        parts.push(`M${c + quietZone},${r + quietZone}h1v1h-1z`);
      }
    }
  }

  return Object.freeze({
    viewBoxSize,
    pathD: parts.join(''),
  });
}
