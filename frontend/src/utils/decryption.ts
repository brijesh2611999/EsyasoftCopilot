// decryption.ts
const PREFIX_SIZE = 16;
const IV_SIZE = 16;
const IV = new Uint8Array(IV_SIZE).fill(0);

export async function decryptAES256(cipherText: string): Promise<string> {
  try {
    const secretKey = import.meta.env.VITE_SECRET_KEY || "";
    
    if (secretKey.length !== 32) {
      throw new Error('Secret key must be exactly 32 characters for AES-256');
    }

    const encoder = new TextEncoder();
    
    // Convert Base64 to Uint8Array
    const fullBytes = Uint8Array.from(atob(cipherText), c => c.charCodeAt(0));

    // Strip the 16-byte prefix of zeros
    const cipherBytes = fullBytes.slice(PREFIX_SIZE);

    // Use key directly as ASCII/UTF8 bytes (MUST match encryption)
    const keyData = encoder.encode(secretKey);
    
    const cryptoKey = await crypto.subtle.importKey(
      'raw',
      keyData,
      { name: 'AES-CBC' },
      false,
      ['decrypt']
    );

    // Decrypt
    const decryptedBuffer = await crypto.subtle.decrypt(
      { name: 'AES-CBC', iv: IV },
      cryptoKey,
      cipherBytes
    );

    return new TextDecoder().decode(decryptedBuffer);
  } catch (error) {
    console.error('[EsyaSecure] Decryption failed:', error);
    throw error;
  }
}
