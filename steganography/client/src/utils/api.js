/**
 * API utility — communicates with the Node.js backend.
 */
import axios from "axios";

const BASE_URL = process.env.REACT_APP_API_URL || "http://localhost:3001";

/**
 * Encode a message into an image.
 * @param {File}   imageFile - Cover image file
 * @param {string} message   - Secret message
 * @param {string} key       - Encryption key
 * @param {string} mode      - 'dl' or 'lsb'
 */
export async function encodeImage(imageFile, message, key = "", mode = "dl") {
  const formData = new FormData();
  formData.append("image", imageFile);
  formData.append("message", message);
  formData.append("key", key);
  formData.append("mode", mode);

  const response = await axios.post(`${BASE_URL}/api/encode`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });
  return response.data;
}

/**
 * Decode a hidden message from a stego image.
 * @param {File}   imageFile - Stego image file
 * @param {string} key       - Decryption key
 * @param {string} mode      - 'dl' or 'lsb'
 */
export async function decodeImage(imageFile, key = "", mode = "dl") {
  const formData = new FormData();
  formData.append("image", imageFile);
  formData.append("key", key);
  formData.append("mode", mode);

  const response = await axios.post(`${BASE_URL}/api/decode`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000,
  });
  return response.data;
}

/**
 * Check backend + AI service health.
 */
export async function checkHealth() {
  const response = await axios.get(`${BASE_URL}/api/health`, { timeout: 5000 });
  return response.data;
}
