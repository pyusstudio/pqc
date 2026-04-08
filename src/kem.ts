import * as crypto from 'node:crypto';
import { bundle, unbundle } from './utils';

export interface HybridKemKeyPair {
  publicKey: Buffer;
  privateKey: Buffer;
}

export interface HybridCiphertext {
  sharedSecret: Buffer;
  ciphertext: Buffer;
}


export async function generateHybridKemKeyPair(): Promise<HybridKemKeyPair> {
  return new Promise((resolve, reject) => {
    try {
      const x25519 = crypto.generateKeyPairSync('x25519', {
        publicKeyEncoding: { type: 'spki', format: 'der' },
        privateKeyEncoding: { type: 'pkcs8', format: 'der' }
      });
      
      const mlkem = crypto.generateKeyPairSync('ml-kem-768' as any, {
        publicKeyEncoding: { type: 'spki', format: 'der' },
        privateKeyEncoding: { type: 'pkcs8', format: 'der' }
      });
      
      resolve({
        publicKey: bundle(x25519.publicKey, mlkem.publicKey),
        privateKey: bundle(x25519.privateKey, mlkem.privateKey)
      });
    } catch (err) {
      reject(err);
    }
  });
}

export async function encapsulateHybrid(hybridPublicKey: Buffer): Promise<HybridCiphertext> {
  return new Promise((resolve, reject) => {
    try {
      const [x25519Der, mlkemDer] = unbundle(hybridPublicKey);
      
      const ephemeralX25519 = crypto.generateKeyPairSync('x25519');
      const classicalPeerPub = crypto.createPublicKey({ key: x25519Der, format: 'der', type: 'spki' });
      const classicalShared = crypto.diffieHellman({ privateKey: ephemeralX25519.privateKey, publicKey: classicalPeerPub });
      
      const ephemeralX25519PubDer = ephemeralX25519.publicKey.export({ type: 'spki', format: 'der' });

      const pqcPub = crypto.createPublicKey({ key: mlkemDer, format: 'der', type: 'spki' });
      const { sharedKey: pqcShared, ciphertext: pqcCiphertext } = (crypto as any).encapsulate(pqcPub);
      
      const combinedShared = Buffer.concat([classicalShared, Buffer.from(pqcShared)]);
      const finalSecret = crypto.createHash('sha256').update(combinedShared).digest();
      
      resolve({
        sharedSecret: finalSecret,
        ciphertext: bundle(Buffer.from(ephemeralX25519PubDer), Buffer.from(pqcCiphertext))
      });
    } catch (err) {
        reject(err);
    }
  });
}

export async function decapsulateHybrid(hybridPrivateKey: Buffer, ciphertext: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const [x25519Der, mlkemDer] = unbundle(hybridPrivateKey);
      const [x25519PubDer, pqcCiphertext] = unbundle(ciphertext);
      
      const x25519Priv = crypto.createPrivateKey({ key: x25519Der, format: 'der', type: 'pkcs8' });
      const peerPub = crypto.createPublicKey({ key: x25519PubDer, format: 'der', type: 'spki' });
      const classicalShared = crypto.diffieHellman({ privateKey: x25519Priv, publicKey: peerPub });
      
      const mlkemPriv = crypto.createPrivateKey({ key: mlkemDer, format: 'der', type: 'pkcs8' });
      const pqcShared = (crypto as any).decapsulate(mlkemPriv, pqcCiphertext);
      
      const combinedShared = Buffer.concat([classicalShared, pqcShared]);
      const finalSecret = crypto.createHash('sha256').update(combinedShared).digest();
      
      resolve(finalSecret);
    } catch (err) {
      reject(err);
    }
  });
}
