import AES from "crypto-js/aes";
import enc from "crypto-js/enc-utf8";

const AES_CIPHERTEXT_PREFIX = "U2F";

export interface DecryptResult {
  text: string;
  isEncryptedError: boolean;
}

export const encryptMessage = (plainText: string, secretKey: string): string => {
  return AES.encrypt(plainText, secretKey).toString();
};

export const decryptMessage = (
  payload: string,
  secretKey: string,
): DecryptResult => {
  // Check if payload looks like OpenSSL-salted AES ciphertext (starts with "U2F")
  if (!payload.startsWith(AES_CIPHERTEXT_PREFIX)) {
    return { text: payload, isEncryptedError: false };
  }

  try {
    const bytes = AES.decrypt(payload, secretKey);
    const decrypted = bytes.toString(enc);

    if (decrypted) {
      return { text: decrypted, isEncryptedError: false };
    }

    console.warn("Decryption failed (Wrong Key)");
    return { text: payload, isEncryptedError: true };
  } catch {
    return { text: payload, isEncryptedError: true };
  }
};
