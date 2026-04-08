export function bundle(...buffers: Buffer[]): Buffer {
  const lengths = buffers.map(b => {
    const lb = Buffer.alloc(4);
    lb.writeUInt32BE(b.length, 0);
    return lb;
  });
  const parts: Buffer[] = [];
  for (let i = 0; i < buffers.length; i++) {
    parts.push(lengths[i], buffers[i]);
  }
  return Buffer.concat(parts);
}

export function unbundle(data: Buffer): Buffer[] {
  const buffers: Buffer[] = [];
  let offset = 0;
  while (offset < data.length) {
    if (offset + 4 > data.length) throw new Error("Invalid bundle: missing length");
    const len = data.readUInt32BE(offset);
    offset += 4;
    if (offset + len > data.length) throw new Error("Invalid bundle: incomplete data");
    buffers.push(data.subarray(offset, offset + len));
    offset += len;
  }
  return buffers;
}
