import * as pqc from '../src/kem';
pqc.generateHybridKemKeyPair().then(kp => {
  console.log("KP PUB:", kp.publicKey);
  console.log("KP PRIV:", kp.privateKey);
  return pqc.encapsulateHybrid(kp.publicKey).then(res => {
     console.log("ENC RES:", res);
  })
}).catch(e => console.error("ERR:", e));
