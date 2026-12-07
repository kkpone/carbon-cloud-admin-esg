import CryptoJS from 'crypto-js';
/**
 * @description 数据加密 aes
 * 接口数据加密后 key 统一为 requestData
 */

const keyStr = 'astop@092211&co2';
const AESKey = CryptoJS.enc.Utf8.parse(keyStr);
const AESOptions = {
  mode: CryptoJS.mode.ECB,
  padding: CryptoJS.pad.Pkcs7,
};

export const encrypt = (msg: string): string => {
  const srcs = CryptoJS.enc.Utf8.parse(msg);
  const result = CryptoJS.AES.encrypt(srcs, AESKey, AESOptions);
  const base64 = CryptoJS.enc.Base64;
  return result.ciphertext.toString(base64);
};
