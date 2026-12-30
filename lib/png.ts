/**
 * 零依赖 PNG 编解码（8-bit 非隔行；解码支持 RGB/RGBA/灰度；编码输出 RGB）。
 * 借助 Workers / 现代浏览器内置的 CompressionStream / DecompressionStream 完成 zlib 压缩。
 */

export interface DecodedPng {
  width: number;
  height: number;
  /** RGBA 像素数据 */
  data: Uint8ClampedArray;
}

function concatBytes(parts: Uint8Array[]): Uint8Array {
  let total = 0;
  for (const part of parts) total += part.length;
  const out = new Uint8Array(total);
  let offset = 0;
  for (const part of parts) {
    out.set(part, offset);
    offset += part.length;
  }
  return out;
}

async function inflateZlib(data: Uint8Array): Promise<Uint8Array> {
  const ds = new DecompressionStream("deflate");
  const source = new Blob([data as unknown as BlobPart]).stream();
  const buffer = await new Response(source.pipeThrough(ds)).arrayBuffer();
  return new Uint8Array(buffer);
}

export async function decodePng(png: Uint8Array): Promise<DecodedPng> {
  const signature = [137, 80, 78, 71, 13, 10, 26, 10];
  if (png.length < 33) throw new Error("Invalid PNG: too short");
  for (let i = 0; i < 8; i += 1) {
    if (png[i] !== signature[i]) throw new Error("Invalid PNG signature");
  }

  const view = new DataView(png.buffer, png.byteOffset, png.byteLength);
  let offset = 8;
  let width = 0;
  let height = 0;
  let bitDepth = 0;
  let colorType = 0;
  let interlace = 0;
  const idatParts: Uint8Array[] = [];

  while (offset + 8 <= png.length) {
    const length = view.getUint32(offset);
    const type = String.fromCharCode(png[offset + 4], png[offset + 5], png[offset + 6], png[offset + 7]);
    const dataStart = offset + 8;
    if (type === "IHDR") {
      width = view.getUint32(dataStart);
      height = view.getUint32(dataStart + 4);
      bitDepth = png[dataStart + 8];
      colorType = png[dataStart + 9];
      interlace = png[dataStart + 12];
    } else if (type === "IDAT") {
      idatParts.push(png.subarray(dataStart, dataStart + length));
    } else if (type === "IEND") {
      break;
    }
    offset = dataStart + length + 4;
  }

  if (!width || !height) throw new Error("Invalid PNG: missing IHDR");
  if (bitDepth !== 8 || interlace !== 0) throw new Error("Unsupported PNG format (need 8-bit non-interlaced)");
  const channels = colorType === 6 ? 4 : colorType === 2 ? 3 : colorType === 4 ? 2 : colorType === 0 ? 1 : 0;
  if (!channels) throw new Error(`Unsupported PNG color type ${colorType}`);

  const raw = await inflateZlib(concatBytes(idatParts));
  const stride = width * channels;
  if (raw.length < (stride + 1) * height) throw new Error("Corrupted PNG: truncated pixel data");

  const out = new Uint8ClampedArray(width * height * 4);
  let prev = new Uint8Array(stride);
  let cur = new Uint8Array(stride);
  let pos = 0;

  for (let y = 0; y < height; y += 1) {
    const filter = raw[pos];
    pos += 1;
    for (let x = 0; x < stride; x += 1) {
      const rawByte = raw[pos + x];
      const left = x >= channels ? cur[x - channels] : 0;
      const up = prev[x];
      const upLeft = x >= channels ? prev[x - channels] : 0;
      let value: number;
      switch (filter) {
        case 0:
          value = rawByte;
          break;
        case 1:
          value = rawByte + left;
          break;
        case 2:
          value = rawByte + up;
          break;
        case 3:
          value = rawByte + ((left + up) >> 1);
          break;
        case 4: {
          const p = left + up - upLeft;
          const pa = Math.abs(p - left);
          const pb = Math.abs(p - up);
          const pc = Math.abs(p - upLeft);
          const predictor = pa <= pb && pa <= pc ? left : pb <= pc ? up : upLeft;
          value = rawByte + predictor;
          break;
        }
        default:
          throw new Error(`Unsupported PNG filter ${filter}`);
      }
      cur[x] = value & 0xff;
    }
    pos += stride;

    const rowBase = y * width * 4;
    if (channels === 4) {
      out.set(cur, rowBase);
    } else if (channels === 3) {
      for (let px = 0; px < width; px += 1) {
        const si = px * 3;
        const di = rowBase + px * 4;
        out[di] = cur[si];
        out[di + 1] = cur[si + 1];
        out[di + 2] = cur[si + 2];
        out[di + 3] = 255;
      }
    } else if (channels === 2) {
      for (let px = 0; px < width; px += 1) {
        const di = rowBase + px * 4;
        const gray = cur[px * 2];
        out[di] = gray;
        out[di + 1] = gray;
        out[di + 2] = gray;
        out[di + 3] = cur[px * 2 + 1];
      }
    } else {
      for (let px = 0; px < width; px += 1) {
        const di = rowBase + px * 4;
        const gray = cur[px];
        out[di] = gray;
        out[di + 1] = gray;
        out[di + 2] = gray;
        out[di + 3] = 255;
      }
    }

    const swap = prev;
    prev = cur;
    cur = swap;
  }

  return { width, height, data: out };
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let c = 0xffffffff;
  for (let i = 0; i < bytes.length; i += 1) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Uint8Array): Uint8Array {
  const out = new Uint8Array(12 + data.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, data.length);
  for (let i = 0; i < 4; i += 1) out[4 + i] = type.charCodeAt(i);
  out.set(data, 8);
  view.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
  return out;
}

/** 将不透明 RGBA 像素编码为 8-bit RGB PNG（体积更小）。 */
export async function encodePngRgb(width: number, height: number, rgba: Uint8ClampedArray): Promise<Uint8Array> {
  const stride = width * 3;
  const raw = new Uint8Array((stride + 1) * height);
  let o = 0;
  for (let y = 0; y < height; y += 1) {
    raw[o] = 0;
    o += 1;
    let i = y * width * 4;
    for (let x = 0; x < width; x += 1) {
      raw[o] = rgba[i];
      raw[o + 1] = rgba[i + 1];
      raw[o + 2] = rgba[i + 2];
      o += 3;
      i += 4;
    }
  }

  const cs = new CompressionStream("deflate");
  const compressedPromise = new Response(cs.readable).arrayBuffer();
  const writer = cs.writable.getWriter();
  await writer.write(raw as unknown as BufferSource);
  await writer.close();
  const compressed = new Uint8Array(await compressedPromise);

  const ihdr = new Uint8Array(13);
  const ihdrView = new DataView(ihdr.buffer);
  ihdrView.setUint32(0, width);
  ihdrView.setUint32(4, height);
  ihdr[8] = 8;
  ihdr[9] = 2;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const parts = [
    new Uint8Array([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", compressed),
    pngChunk("IEND", new Uint8Array(0)),
  ];
  return concatBytes(parts);
}
