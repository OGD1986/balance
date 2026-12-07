import {seal,unseal} from './vault.mjs';
const slot='balance-v3-encrypted-demo';
export function hasVault(){return localStorage.getItem(slot)!==null;}
export async function saveVault(data,password){const envelope=await seal(data,password);localStorage.setItem(slot,JSON.stringify(envelope));}
export async function loadVault(password){const raw=localStorage.getItem(slot);if(raw===null)throw new Error('No saved vault');return unseal(JSON.parse(raw),password);}
export async function readBackup(file,password){if(file.size>20000000)throw new Error('Backup too large');return unseal(JSON.parse(await file.text()),password);}
export function clearVault(){localStorage.removeItem(slot);}
