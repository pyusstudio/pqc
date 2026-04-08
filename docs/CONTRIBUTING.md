# Contributing to `open-pqc-hybrid`

Thank you for your interest in contributing to the future of Post-Quantum Cryptography in Node.js! Open-source collaboration is essential for building mathematically sound, robust cryptographic tooling.

## Code of Conduct

By participating in this project, you agree to maintain a welcoming, respectful environment. We strictly prohibit harassment of any form. Please communicate constructively.

## Getting Started

1. **Fork the repository** on GitHub.
2. **Clone your fork** locally.
3. **Install dependencies:**
   ```bash
   npm install
   ```
4. **Create a branch** for your feature or bug fix:
   ```bash
   git switch -c feature/my-new-pqc-algorithm
   ```

## Development Workflow

This library exclusively leverages the native capabilities of `node:crypto` in Node.js v24.7.0+.

### 1. Architectural Rules
- **No Blocking Operations:** Do not introduce heavy synchronous cryptographic code. All new functions must be asynchronous (returning a `Promise`) or explicitly designed for lightweight parallel operations to avoid Event Loop starvation.
- **Strict Buffer Handling:** Cross-platform serialization relies on the custom length-prefixing `bundle(..)` logic in this library. Do not rely on loose string concatenations or custom padding logic, as that can introduce parse-time race conditions.
- **Fail-Safe Fallbacks:** Any newly proposed cryptographic algorithm *must* be partnered with a mathematically distinct protocol in a hybrid nature. We do not merge PRs attempting to replace classical cryptography natively entirely, as per defense-in-depth principles.

### 2. Testing Constraints
Every piece of logic you introduce must be fully unit-tested. 

Run the vitest suite via:
```bash
npm run test
```
*Note: Your local environment must be running Node.js v24.7.0 or higher for the lattice algorithms to generate successfully!*

### 3. Submitting your PR

1. Ensure the code is strictly typed using TypeScript.
2. Build the project to confirm there are no compilation errors:
   ```bash
   npm run build
   ```
3. Submit a Pull Request targeting the `main` branch. Provide a comprehensive summary, including benchmark diffs if modifying existing mathematical or buffering logic.
