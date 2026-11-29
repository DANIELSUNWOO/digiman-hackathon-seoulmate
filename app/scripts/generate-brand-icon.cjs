const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const APP_ROOT = path.resolve(__dirname, "..");
const SRC_PATH = path.join(
  APP_ROOT,
  "assets",
  "design-v5",
  "logo",
  "app-icon-final-1024.png",
);
const OUT_PATH = path.join(APP_ROOT, "assets", "brand", "app-icon-release.png");

const SIZE = 1024;
const BG = { r: 71, g: 126, b: 255 }; // #477EFF
// Opaque interior bounding region containing the entire white S + yellow pin logo.
const CROP_BOX = { x0: 240, y0: 96, x1: 750, y1: 810 };
// Visual center compensation while keeping combined (S + pin) geometry intact.
const SHIFT_X = 24;
const SHIFT_Y = 32;

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makeChunk(type, data) {
  const typeBuf = Buffer.from(type, "ascii");
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, crcInput, crcBuf]);
}

function decodePngRgba(filePath) {
  const buf = fs.readFileSync(filePath);
  const sig = buf.subarray(0, 8);
  const expectedSig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  if (!sig.equals(expectedSig)) {
    throw new Error(`Invalid PNG signature: ${filePath}`);
  }
  let pos = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  const idat = [];
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos);
    const type = buf.toString("ascii", pos + 4, pos + 8);
    const data = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      width = data.readUInt32BE(0);
      height = data.readUInt32BE(4);
      bitDepth = data[8];
      colorType = data[9];
    } else if (type === "IDAT") {
      idat.push(data);
    }
    pos += 12 + len;
  }
  if (width !== SIZE || height !== SIZE || bitDepth !== 8 || colorType !== 6) {
    throw new Error(
      `Unexpected source PNG format: ${width}x${height} bitDepth=${bitDepth} colorType=${colorType}`,
    );
  }
  const bpp = 4;
  const stride = width * bpp;
  const raw = zlib.inflateSync(Buffer.concat(idat));
  const out = Buffer.alloc(height * stride);
  for (let y = 0; y < height; y += 1) {
    const filter = raw[y * (stride + 1)];
    const row = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const dst = out.subarray(y * stride, (y + 1) * stride);
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null;
    for (let i = 0; i < stride; i += 1) {
      const a = i >= bpp ? dst[i - bpp] : 0;
      const b = prev ? prev[i] : 0;
      const c = prev && i >= bpp ? prev[i - bpp] : 0;
      let val = row[i];
      if (filter === 1) val = (val + a) & 255;
      else if (filter === 2) val = (val + b) & 255;
      else if (filter === 3) val = (val + ((a + b) >> 1)) & 255;
      else if (filter === 4) {
        const p = a + b - c;
        const pa = Math.abs(p - a);
        const pb = Math.abs(p - b);
        const pc = Math.abs(p - c);
        const pr = pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
        val = (val + pr) & 255;
      }
      dst[i] = val;
    }
  }
  return out;
}

function encodePngRgb(rgb, width, height) {
  const bpp = 3;
  const stride = width * bpp;
  const scanlines = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    scanlines[rowStart] = 1; // Sub filter for compact lossless PNG output
    const srcStart = y * stride;
    for (let x = 0; x < stride; x += 1) {
      const left = x >= bpp ? rgb[srcStart + x - bpp] : 0;
      scanlines[rowStart + 1 + x] = (rgb[srcStart + x] - left) & 255;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // RGB without alpha
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(scanlines, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makeChunk("IHDR", ihdr),
    makeChunk("IDAT", compressed),
    makeChunk("IEND", Buffer.alloc(0)),
  ]);
}

function measureLogo(
  buf,
  bpp,
  box = { x0: 0, y0: 0, x1: SIZE - 1, y1: SIZE - 1 },
) {
  let minX = SIZE;
  let maxX = -1;
  let minY = SIZE;
  let maxY = -1;
  let count = 0;
  let sumX = 0;
  let sumY = 0;
  let wSum = 0;
  let wSumX = 0;
  let wSumY = 0;

  for (let y = box.y0; y <= box.y1; y += 1) {
    for (let x = box.x0; x <= box.x1; x += 1) {
      const off = (y * SIZE + x) * bpp;
      const dist = Math.hypot(
        buf[off] - BG.r,
        buf[off + 1] - BG.g,
        buf[off + 2] - BG.b,
      );
      if (dist > 15) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
        count += 1;
        sumX += x;
        sumY += y;
        wSum += dist;
        wSumX += x * dist;
        wSumY += y * dist;
      }
    }
  }

  return {
    minX,
    maxX,
    minY,
    maxY,
    leftMargin: minX,
    rightMargin: SIZE - 1 - maxX,
    topMargin: minY,
    bottomMargin: SIZE - 1 - maxY,
    bboxCenterX: +((minX + maxX) / 2).toFixed(2),
    bboxCenterY: +((minY + maxY) / 2).toFixed(2),
    comX: +(sumX / count).toFixed(2),
    comY: +(sumY / count).toFixed(2),
    wComX: +(wSumX / wSum).toFixed(2),
    wComY: +(wSumY / wSum).toFixed(2),
    count,
  };
}

function main() {
  const srcRgba = decodePngRgba(SRC_PATH);
  for (let y = CROP_BOX.y0; y <= CROP_BOX.y1; y += 1) {
    for (let x = CROP_BOX.x0; x <= CROP_BOX.x1; x += 1) {
      const alpha = srcRgba[(y * SIZE + x) * 4 + 3];
      if (alpha !== 255) {
        throw new Error(
          `Expected opaque pixel inside crop box at (${x}, ${y}), got alpha=${alpha}`,
        );
      }
    }
  }

  if (
    CROP_BOX.x0 + SHIFT_X < 0 ||
    CROP_BOX.x1 + SHIFT_X >= SIZE ||
    CROP_BOX.y0 + SHIFT_Y < 0 ||
    CROP_BOX.y1 + SHIFT_Y >= SIZE
  ) {
    throw new Error("Shift pushes crop box outside 1024x1024 bounds");
  }

  const before = measureLogo(srcRgba, 4, CROP_BOX);

  const dstRgb = Buffer.alloc(SIZE * SIZE * 3);
  for (let i = 0; i < SIZE * SIZE; i += 1) {
    dstRgb[i * 3] = BG.r;
    dstRgb[i * 3 + 1] = BG.g;
    dstRgb[i * 3 + 2] = BG.b;
  }

  for (let y = CROP_BOX.y0; y <= CROP_BOX.y1; y += 1) {
    for (let x = CROP_BOX.x0; x <= CROP_BOX.x1; x += 1) {
      const srcOff = (y * SIZE + x) * 4;
      const dstOff = ((y + SHIFT_Y) * SIZE + (x + SHIFT_X)) * 3;
      dstRgb[dstOff] = srcRgba[srcOff];
      dstRgb[dstOff + 1] = srcRgba[srcOff + 1];
      dstRgb[dstOff + 2] = srcRgba[srcOff + 2];
    }
  }

  const after = measureLogo(dstRgb, 3);
  if (after.count !== before.count) {
    throw new Error(
      `Logo pixel count mismatch after shift: before=${before.count}, after=${after.count}`,
    );
  }

  const pngBytes = encodePngRgb(dstRgb, SIZE, SIZE);
  fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });
  fs.writeFileSync(OUT_PATH, pngBytes);

  console.log(
    JSON.stringify(
      {
        shift: { x: SHIFT_X, y: SHIFT_Y },
        before,
        after,
        output: OUT_PATH,
        bytes: pngBytes.length,
      },
      null,
      2,
    ),
  );
}

main();
