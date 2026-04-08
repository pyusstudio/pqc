import * as crypto from 'node:crypto';
import { bundle, unbundle } from './utils';

export interface HybridSigKeyPair {
  publicKey: Buffer;
  privateKey: Buffer;
}


export async function generateHybridSigKeyPair(pqcAlgorithm: 'ml-dsa-65' | 'slh-dsa-sha2-128f' = 'ml-dsa-65'): Promise<HybridSigKeyPair> {
  return new Promise((resolve, reject) => {
    try {
      const ed25519 = crypto.generateKeyPairSync('ed25519', {
        publicKeyEncoding: { type: 'spki', format: 'der' },
        privateKeyEncoding: { type: 'pkcs8', format: 'der' }
      });
      
      const pqc = crypto.generateKeyPairSync(pqcAlgorithm as any, {
        publicKeyEncoding: { type: 'spki', format: 'der' },
        privateKeyEncoding: { type: 'pkcs8', format: 'der' }
      });
      
      resolve({
         publicKey: bundle(Buffer.from(pqcAlgorithm), ed25519.publicKey, pqc.publicKey),
         privateKey: bundle(Buffer.from(pqcAlgorithm), ed25519.privateKey, pqc.privateKey)
      });
    } catch (error) {
       reject(error);
    }
  });
}

export async function signHybrid(message: Buffer | string, privateKeyDer: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    try {
      const parts = unbundle(privateKeyDer);
      if (parts.length !== 3) throw new Error("Invalid private key bundle");
      const [pqcAlgBuf, ed25519PrivDer, pqcPrivDer] = parts;
      
      const msgBuf = Buffer.isBuffer(message) ? message : Buffer.from(message, 'utf8');
      
      const ed25519Priv = crypto.createPrivateKey({ key: ed25519PrivDer, format: 'der', type: 'pkcs8' });
      const edSig = crypto.sign(null, msgBuf, ed25519Priv);
      
      const pqcPriv = crypto.createPrivateKey({ key: pqcPrivDer, format: 'der', type: 'pkcs8' });
      const pqcSig = crypto.sign(null, msgBuf, pqcPriv);
      
      resolve(bundle(edSig, pqcSig));
    } catch (e) {
      reject(e);
    }
  });
}

export async function verifyHybrid(message: Buffer | string, signature: Buffer, publicKeyDer: Buffer): Promise<boolean> {
  return new Promise((resolve, reject) => {
    try {
      const msgBuf = Buffer.isBuffer(message) ? message : Buffer.from(message, 'utf8');
      
      const keyParts = unbundle(publicKeyDer);
      if (keyParts.length !== 3) throw new Error("Invalid public key bundle");
      const [_, ed25519PubDer, pqcPubDer] = keyParts;
      
      const sigParts = unbundle(signature);
      if (sigParts.length !== 2) throw new Error("Invalid signature bundle");
      const [edSig, pqcSig] = sigParts;
      
      const ed25519Pub = crypto.createPublicKey({ key: ed25519PubDer, format: 'der', type: 'spki' });
      const isEdValid = crypto.verify(null, msgBuf, ed25519Pub, edSig);
      if (!isEdValid) return resolve(false);
      
      const pqcPub = crypto.createPublicKey({ key: pqcPubDer, format: 'der', type: 'spki' });
      const isPqcValid = crypto.verify(null, msgBuf, pqcPub, pqcSig);
      
      resolve(isPqcValid);
    } catch (e) {
      reject(e);
    }
  });
}
