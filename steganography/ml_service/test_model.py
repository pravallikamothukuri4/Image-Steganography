import base64
import requests
import json
import os

# Helper to read file as base64
def get_b64(path):
    with open(path, 'rb') as f:
        return base64.b64encode(f.read()).decode('utf-8')

test_img = 'test_image.png'
if not os.path.exists(test_img):
    # Try parent directory if running from ml_service
    test_img = '../../test_image.png'

if not os.path.exists(test_img):
    print(f"Error: Could not find {test_img}")
    exit(1)

print(f"Using image: {test_img}")
img_b64 = get_b64(test_img)
# Use a slightly more complex message for verification
payload_encode = {
    'image': img_b64,
    'message': 'This is a grayscale image',
    'mode': 'dl'
}
try:
    resp_encode = requests.post('http://localhost:5001/encode', json=payload_encode)
    res_encode = resp_encode.json()

    if res_encode.get('status') == 'success':
        psnr = res_encode['metrics']['psnr']
        print(f"Encode Success! PSNR: {psnr}dB")
        stego_b64 = res_encode['stego_image']
        
        # 2. Test Decode
        payload_decode = {
            'image': stego_b64,
            'mode': 'dl'
        }
        resp_decode = requests.post('http://localhost:5001/decode', json=payload_decode)
        res_decode = resp_decode.json()
        decoded_msg = res_decode.get('message')
        print(f"Decoded Message: {decoded_msg}")
    else:
        print(f"Encode Failed: {res_encode}")
except Exception as e:
    print(f"Request failed: {e}")
