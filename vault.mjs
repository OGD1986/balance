// Local encrypted vault primitive. No network requests.
const enc=new TextEncoder(),dec=new TextDecoder();
const bytes=x=>Array.from(new Uint8Array(x));
async function key(password,salt){
 if(typeof password!=='string'||password.length<12)throw new Error('Use at least 12 characters');
 const base=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:600000,hash:'SHA-256'},base,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function seal(data,password){
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const k=await key(password,salt);
 const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},k,enc.encode(JSON.stringify(data)));
 return {version:1,salt:bytes(salt),iv:bytes(iv),ciphertext:bytes(ciphertext)};
}
export async function unseal(v,password){
 if(v.version!==1||v.salt?.length!==16||v.iv?.length!==12||!Array.isArray(v.ciphertext))throw new Error('Invalid vault');
 const k=await key(password,new Uint8Array(v.salt));
 return JSON.parse(dec.decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:new Uint8Array(v.iv)},k,new Uint8Array(v.ciphertext))));
}
