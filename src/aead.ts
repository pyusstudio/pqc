import * as crypto from 'node:crypto';
import { encapsulateHybrid, decapsulateHybrid } from './kem';
import { bundle, unbundle } from './utils';


export async function encryptHybrid(message: Buffer | string, recipientHybridPublicKey: Buffer): Promise<Buffer> {
  const { sharedSecret, ciphertext } = await encapsulateHybrid(recipientHybridPublicKey);
  
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', sharedSecret.subarray(0, 32), iv);
  
  const msgBuf = Buffer.isBuffer(message) ? message : Buffer.from(message, 'utf8');
  const encrypted1 = cipher.update(msgBuf);
  const encrypted2 = cipher.final();
  const authTag = cipher.getAuthTag();
  
  return bundle(ciphertext, iv, authTag, Buffer.concat([encrypted1, encrypted2]));
}

export async function decryptHybrid(encryptedBundle: Buffer, recipientHybridPrivateKey: Buffer): Promise<Buffer> {
  const parts = unbundle(encryptedBundle);
  if (parts.length !== 4) throw new Error("Invalid encrypted bundle structure");
  
  const [hybridCiphertext, iv, authTag, payload] = parts;
  
  const sharedSecret = await decapsulateHybrid(recipientHybridPrivateKey, hybridCiphertext);
  
  const decipher = crypto.createDecipheriv('aes-256-gcm', sharedSecret.subarray(0, 32), iv);
  decipher.setAuthTag(authTag);
  
  const decrypted1 = decipher.update(payload);
  const decrypted2 = decipher.final();
  
  return Buffer.concat([decrypted1, decrypted2]);
}
