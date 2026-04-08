# NPM Publishing & Setup Guide

This guide covers the necessary steps to compile, package, and release `open-pqc-hybrid` to the global NPM open-source registry.

## 1. Preparing the Package

Before publishing, your `package.json` requires specific compilation instructions to target CommonJS and modern ES Modules formats simultaneously, making it perfectly isomorphic for downstream backend engineers.

Ensure your `package.json` contains these critical blocks:

```json
{
  "name": "@pyusstudio/pqc-hybrid",
  "version": "1.0.1",
  "description": "Production-ready Post-Quantum & Classical Hybrid cryptography library for Node.js",
  "main": "dist/index.js",
  "types": "dist/index.d.ts",
  "exports": {
    ".": {
      "import": "./dist/index.mjs",
      "require": "./dist/index.js"
    }
  },
  "scripts": {
    "build": "tsup src/index.ts --format cjs,esm --dts --clean",
    "test": "vitest run",
    "prepublishOnly": "npm run build && npm run test"
  },
  "keywords": [
    "post-quantum",
    "pqc",
    "ml-kem",
    "ml-dsa",
    "slh-dsa",
    "crypto",
    "hybrid"
  ],
  "author": "pyusstudio <https://www.npmjs.com/~pyusstudio>",
  "license": "Apache-2.0"
}
```

## 2. Compiling the TyepScript

We recommend using `tsup` for streamlined bundling. If you haven't already:

```bash
npm install -D tsup
```

Run the build script. This will compile `src/` out natively into the `/dist` directory, converting it all into pure Javascript, stripping types safely, and exporting the specific declaration definitions (`.d.ts`).

```bash
npm run build
```

*(Note: Verify that the `dist` directory populates correctly and handles the `kem`, `sig`, and `aead` functionality).*

## 3. NPM Authentication

You must authenticate your NPM account from your local terminal.

```bash
npm login
```
Follow the interactive prompt, submitting your NPM username, password, and optionally a Time-Based One-Time Password (TOTP) if 2FA is enabled.

## 4. Semantic Versioning

Before your first publish—and prior to every subsequent update—manage your semantic version correctly.
- **Patches** (Bug Fixes): `npm version patch` -> `v1.0.1`
- **Minor** (New Cryptographic Algorithms): `npm version minor` -> `v1.1.0`
- **Major** (Breaking changes to Key serialization): `npm version major` -> `v2.0.0`

## 5. Publishing to the Registry

With the package compiled, tests passing, and the semantic version mapped smoothly, execute the publish command:

```bash
npm publish --access public
```

Congratulations! `@pyusstudio/pqc-hybrid` can now be downloaded natively across thousands of development machines globally via `npm i @pyusstudio/pqc-hybrid`.
