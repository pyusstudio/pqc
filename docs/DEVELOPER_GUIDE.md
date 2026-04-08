`# Developer Guide

Welcome to the internal mechanics of `open-pqc-hybrid`. This document is for developers actively modifying the source code, debugging network latency, and expanding the library's protocol compatibility.

## The Theory of Hybridization

The core security principle behind this library is that classical encryption (ECDH / ECDSA) and quantum-resistant encryption (Lattice-based ML-KEM/ML-DSA or Hash-based SLH-DSA) are fused together at the buffer level.

If a mathematician or a cryptanalyst eventually compromises the underlying mathematical lattice structures of ML-KEM, the intercepted data remains secure solely protected by the underlying X25519 cryptography.

## Codebase Map

- **`src/kem.ts`**: Handles **Hybrid Key Encapsulation**. The most complex mathematical interaction happens here.
  - *Mechanic:* `generateHybridKemKeyPair` outputs a bundled pair containing keys for `x25519` and `ml-kem-768`.
  - *Shared Derivation:* During encapsulation, `pqcShared` and `classicalShared` sequences are concatenated and passed through a `sha256` hashing function acting as our KDF (Key Derivation Function). This guarantees cryptographic mixture.
- **`src/sig.ts`**: Handles **Hybrid Signatures**. 
  - *Mechanic:* We support varying algorithms like `ml-dsa-65` and `slh-dsa-sha2-128f`. Because algorithms have diverse properties, the `buffer` prefixes the algorithm name first, followed by the classical and post-quantum payloads.
- **`src/aead.ts`**: Encapsulates AES-256-GCM authenticated encryption utilizing native symmetric operations built upon the KEM shared secret.

## Buffer Bundling Architecture

To gracefully transmit multiple keys over a network as a single entity without relying on massive JSON dependencies or brittle string parsers, we use deterministic byte-length framing.

Internal Functions:
- `bundle(...buffers: Buffer[])`: Iterates through the given Buffers. For each buffer, it constructs a precise `4-byte Big Endian Uint32` header specifying the buffer's length, immediately followed by the buffer's binary data.
- `unbundle(data: Buffer)`: Iterates sequentially over the `Uint32` headers extracting absolute slices. **If you expand this implementation**, always ensure you add safety boundary checks; otherwise, malformed network packets can crash the VM via array bounds panic.

## Handling Native Asynchrony

PQC introduces drastically unequal CPU burdens. For example, validating an `ML-DSA-65` signature is nearly instantly computed, whereas signing with `SLH-DSA` takes orders of magnitude longer.

Because functions within `node:crypto` execute synchronously in the JS thread when directly invoked, we wrap `generateKeyPairSync` and `diffieHellman` loops in immediate top-level Promises to enable the engine to interleave operations during complex batch invocations.

When making modifications to `src/*`, strictly avoid dropping the `async/Promise` wrappings!
