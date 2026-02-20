// // import CryptoJS from "crypto-js";

// // const SECRET_KEY = import.meta.env.VITE_SECRET_KEY || "";

// // // IV from your C# byte array
// // const IV = CryptoJS.enc.Utf8.parse("Ivan Medvedevved");

// // export function encryptAES256(plainText: string) {

// //   // SHA256 hash of key
// //   const keyHash = CryptoJS.SHA256(
// //     CryptoJS.enc.Utf8.parse(SECRET_KEY)
// //   );

// //   // Encrypt
// //   const encrypted = CryptoJS.AES.encrypt(
// //     CryptoJS.enc.Utf8.parse(plainText),
// //     keyHash,
// //     {
// //       iv: IV,
// //       mode: CryptoJS.mode.CBC,
// //       padding: CryptoJS.pad.Pkcs7
// //     }
// //   );

// //   // Get ciphertext
// //   const ciphertext = encrypted.ciphertext;

// //   // Create 16 zero bytes
// //   const zeroBytes = CryptoJS.lib.WordArray.create([0, 0, 0, 0], 16);

// //   // Prepend zero bytes
// //   const finalResult = zeroBytes.concat(ciphertext);

// //   // Convert to Base64
// //   return CryptoJS.enc.Base64.stringify(finalResult);
// // }


// import CryptoJS from "crypto-js";

// const SECRET_KEY = import.meta.env.VITE_SECRET_KEY as string;

// if (!SECRET_KEY) {
//   throw new Error("VITE_SECRET_KEY is missing");
// }

// /**
//  * EXACT IV from C# byte array:
//  * {73,118,97,110,32,77,101,100,118,101,100,101,118,118,101,100}
//  * ASCII → "Ivan Medvedvved"
//  */
// const IV = CryptoJS.enc.Utf8.parse("Ivan Medvedvved");

// export function encryptAES256(plainText: string): string {
//   if (!plainText) return "";

//   // Same as: SHA256.Create().ComputeHash(key) in C#
//   const key = CryptoJS.SHA256(SECRET_KEY);

//   // AES-256-CBC-PKCS7 (matches .NET)
//   const encrypted = CryptoJS.AES.encrypt(
//     CryptoJS.enc.Utf8.parse(plainText),
//     key,
//     {
//       iv: IV,
//       mode: CryptoJS.mode.CBC,
//       padding: CryptoJS.pad.Pkcs7,
//     }
//   );

//   // C# returns Base64(cipherBytes)
//   return CryptoJS.enc.Base64.stringify(encrypted.ciphertext);
// }






const PREFIX_SIZE = 16;
const IV_SIZE = 16;
/**
 * Encrypts a string using AES-256-CBC to match the Esyasoft.Data.Encryption.Decryption.exe behavior.
 * 
 * Logic:
 * 1. Key: Direct ASCII bytes (must be 32 chars).
 * 2. IV: 16 bytes of Zeros.
 * 3. Prefix: 16 bytes of Zeros prepended to ciphertext.
 * 4. Algorithm: AES-256-CBC.
 * 
 * @param plainText - The text to encrypt
 * @param secretKey - The 32-character secret key
 * @returns A promise that resolves to a Base64 encoded ciphertext with prefix
 */
const secretKey = import.meta.env.VITE_SECRET_KEY || "";
export async function encryptAES256(plainText: string): Promise<string> {
    try {
        if (secretKey.length !== 32) {
            throw new Error('Secret key must be exactly 32 characters for AES-256');
        }

        const encoder = new TextEncoder();

        // Use key directly as ASCII/UTF8 bytes (32 bytes)
        const keyData = encoder.encode(secretKey);

        // Zero IV (16 bytes)
        const iv = new Uint8Array(IV_SIZE).fill(0);

        const cryptoKey = await crypto.subtle.importKey(
            'raw',
            keyData,
            { name: 'AES-CBC' },
            false,
            ['encrypt']
        );

        // Encrypt the data
        const encryptedBuffer = await crypto.subtle.encrypt(
            {
                name: 'AES-CBC',
                iv: iv
            },
            cryptoKey,
            encoder.encode(plainText)
        );

        // Prepend prefix (16 zero bytes)
        const finalBuffer = new Uint8Array(PREFIX_SIZE + encryptedBuffer.byteLength);
        finalBuffer.set(new Uint8Array(PREFIX_SIZE).fill(0), 0);
        finalBuffer.set(new Uint8Array(encryptedBuffer), PREFIX_SIZE);

        // Convert to Base64
        const binary = String.fromCharCode(...finalBuffer);
        return btoa(binary);
    } catch (error) {
        console.error('[EsyaSecure] Encryption failed:', error);
        throw error;
    }
}
