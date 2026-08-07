/** Decode a base64 string to bytes (Expo / RN friendly — no Node Buffer). */
export function base64ToBytes(b64: string): Uint8Array {
  const cleaned = b64.replace(/\s/g, '');
  const atobFn = globalThis.atob;
  if (typeof atobFn !== 'function') {
    throw new Error('base64 decode unavailable in this runtime');
  }
  const binary = atobFn(cleaned);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
