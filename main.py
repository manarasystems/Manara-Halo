import base64
import datetime
import json
import os
import time
from io import BytesIO

import mysql.connector
import openai
import requests
from PIL import Image
from dotenv import load_dotenv
from flask import Flask, request, jsonify, send_from_directory, abort, send_file
from flask_cors import CORS, cross_origin
from mysql.connector import Error
from openai import OpenAI

load_dotenv()
app = Flask(__name__)

CORS(app, supports_credentials=True, resources={r"/*": {"origins": "*"}},
     allow_headers=["Content-Type", "Authorization"])

BASE_URL = os.getenv("BASE_URL")

GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
local_sod_file_directory = os.path.join(BASE_DIR, "uploads", "sod")

print("Current Working Directory:", os.getcwd())

if not os.path.exists(local_sod_file_directory):
    os.makedirs(local_sod_file_directory)

logs_sod_file_directory = os.path.join(BASE_DIR, "logs")

if not os.path.exists(logs_sod_file_directory):
    os.makedirs(logs_sod_file_directory)

MEGABYTE = (2 ** 10) ** 2
app.config['MAX_CONTENT_LENGTH'] = 20 * MEGABYTE
app.config['MAX_FORM_MEMORY_SIZE'] = 20 * MEGABYTE


def get_ai_db_connection():
    return mysql.connector.connect(
        host=os.getenv("DB_HOST"),
        port=int(os.getenv("DB_PORT")),
        user=os.getenv("DB_USER"),
        password=os.getenv("DB_PASSWORD"),
        database=os.getenv("AI_DB_DATABASE")
    )

def get_video_client():
    return OpenAI(
        api_key=os.getenv("OPENAI_API_KEY_VIDEO")
    )


def create_directories():
    required_dirs = [
        os.path.join(BASE_DIR, "uploads"),
        os.path.join(BASE_DIR, "uploads", "sod"),
        os.path.join(BASE_DIR, "downloads"),
        os.path.join(BASE_DIR, "logs"),
        os.path.join(BASE_DIR, "videos"),
    ]

    for directory in required_dirs:
        os.makedirs(directory, exist_ok=True)


def get_openai_client():
    api_key = os.getenv("OPENAI_API_KEY_MAIN")
    return openai.OpenAI(api_key=api_key)


def createGenerationPrompte(image_urls, text, prompt_file="sodbotprompt.txt"):
    client = get_openai_client()

    user_content = []

    with open(prompt_file, "r") as file:
        sodbot_prompt = file.read().strip()

    messages = [
        {
            "role": "system",
            "content": sodbot_prompt
        },
        {
            "role": "user",
            "content": text
        }
    ]

    for image_url in image_urls:
        user_content.append({
            "type": "image_url",
            "image_url": {
                "url": image_url
            }
        })

    messages.append({
        "role": "user",
        "content": user_content
    })

    response = client.chat.completions.create(
        model="gpt-5.2",
        messages=messages,
        temperature=0.1
    )

    return response.choices[0].message.content.strip()


create_directories();


@app.route('/', methods=['GET'])
def home():
    return "hello"


@app.errorhandler(413)
def too_large(e):
    return jsonify({"error": "File too large. Maximum upload is 20 MB."}), 413


@app.route('/generate-video', methods=['POST'])
@cross_origin()
def generate_video():
    openai_api_key = os.getenv("OPENAI_API_KEY_VIDEO")

    url = request.form.get("url")
    if not url:
        return jsonify({"error": "Missing 'url' parameter"}), 400

    try:
        res = requests.get(url, stream=True)
        if res.status_code != 200:
            return jsonify({"error": f"Failed to download image: {res.status_code}"}), 400

        img = Image.open(BytesIO(res.content)).convert("RGBA")
        bg = Image.new("RGBA", (1280, 720), (0, 0, 0, 0))
        img.thumbnail((720, 720), Image.Resampling.LANCZOS)
        paste_x = (1280 - img.width) // 2
        paste_y = (720 - img.height) // 2
        bg.paste(img, (paste_x, paste_y), img)

        temp_file = BytesIO()
        bg.save(temp_file, format="PNG")
        temp_file.seek(0)
        temp_file.name = "input_reference.png"

        headers = {"Authorization": f"Bearer {openai_api_key}"}
        files = {
            "prompt": (None, "make this item rotate"),
            "model": (None, "sora-2"),
            "size": (None, "1280x720"),
            "seconds": (None, "4"),
            "input_reference": ("input_reference.png", temp_file, "image/png")
        }

        response = requests.post("https://api.openai.com/v1/videos", headers=headers, files=files)
        if response.status_code == 200:
            return jsonify(response.json()), 200
        else:
            return jsonify({"error": response.text}), response.status_code

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/video-status/<job_id>', methods=['GET'])
def check_video_status(job_id):
    client = get_video_client()

    try:
        video = client.videos.retrieve(job_id)

        response = {
            "status": video.status,
            "progress": getattr(video, "progress", 0)
        }

        return jsonify(response)

    except Exception as e:
        return jsonify({"error": str(e)}), 500


@app.route('/get-video/<job_id>/<gen_id>', methods=['GET'])
def get_video(job_id, gen_id):
    client = get_video_client()

    try:
        video = client.videos.retrieve(job_id)
        if video.status != "completed":
            return jsonify({"error": f"Video is not ready. Current status: {video.status}"}), 400

        content = client.videos.download_content(video.id, variant="video")

        os.makedirs("videos", exist_ok=True)
        video_path = os.path.join("videos", f"{job_id}.mp4")
        with open(video_path, "wb") as f:
            f.write(content.read())

        try:
            conn = get_ai_db_connection()
            cursor = conn.cursor()

            update_query = """
                           UPDATE SODLogs
                           SET generatedVideo = %s
                           WHERE gen_id = %s
                           """
            cursor.execute(update_query, (job_id, gen_id))
            conn.commit()
            cursor.close()
            conn.close()
            print(f"Updated generatedVideo for gen_id {gen_id} with job_id {job_id}")

        except mysql.connector.Error as e:
            print(f"MySQL Error while updating generatedVideo: {e}")

        return send_file(video_path, mimetype="video/mp4")

    except Exception as e:
        return jsonify({"error": str(e)}), 500


def image_file_to_data_uri(path, mime="image/png"):
    with open(path, "rb") as f:
        b64 = base64.b64encode(f.read()).decode("utf-8")
    return f"data:{mime};base64,{b64}"


@app.route('/edit-image', methods=['POST'])
def edit_image():
    print("Received request to /edit-image")

    editImageIndex = request.form.get('editImageIndex')
    editImageIndex = int(editImageIndex) if editImageIndex is not None else None
    userID = request.form.get('userID')
    mask_file = request.files.get("mask")
    platform = request.form.get('platform')

    engine = request.form.get('engine', 'default')

    selected_model = "gpt-image-1.5"
    file_prefix = "gen15_"

    if engine == 'creative':
        selected_model = "gpt-image-1"
        file_prefix = "gen_"
    elif engine == 'strict':
        selected_model = "gemini-3-pro-image-preview"
        file_prefix = "gem3_"

    print(f"UserID: {userID} | Engine: {engine} | Model: {selected_model}")

    client = get_openai_client()
    ct = datetime.datetime.now()
    ts = ct.timestamp()

    item_info_str = request.form.get('itemInfo', '{}')
    item_info = json.loads(item_info_str)

    keys_to_exclude = [
        "typeError", "typeErrorText", "sizeError", "sizeErrorText", "metalTypeError", "metalTypeErrorText",
        "centerStoneShapeError", "centerStoneShapeErrorText", "centerStoneDescError", "centerStoneDescErrorText",
        "sideStone", "sideStoneError", "sideStoneErrorText", "budget", "budgetError", "budgetErrorText",
        "displayCenterStoneFields", "itemReferenceError", "itemReferenceErrorText", "itemReferenceErrorText",
        "images", "imagesError", "imagesErrorText", "additionalInfoError", "additionalInfoErrorText",
        "displayAllValues", "generating", "generatingVersion", "generatingPrompt", "centerStoneDesc", "size",
        "mainInformationFieldLocked",
        "validItemReference", "categoryLocked"
    ]

    item_references = item_info.get("itemReferences", [])
    additionalInfo = item_info.get("additionalInfo", "")
    editInformation = item_info.get("editInformation", "")

    images_to_edit = []
    image_urls = []
    api_image_inputs = []

    if editImageIndex is None:
        keys_to_exclude.extend(
            ["editInformation", "editInformationError", "editInformationErrorText", "generatedImages"])
        for ref in item_references:
            item_number = ref.get("itemNumber")
            if item_number:
                image_url = f"https://images.gabrielny.com/assets/{item_number.upper()}-1.jpg"
                response = requests.get(image_url)
                if response.status_code == 200:
                    ref_image_path = os.path.join(local_sod_file_directory, f"{ts}_{item_number.upper()}_reference.jpg")
                    with open(ref_image_path, "wb") as img_file:
                        img_file.write(response.content)
                    images_to_edit.append(open(ref_image_path, "rb"))
                    image_urls.append(image_url)

                    api_image_inputs.append(
                        image_file_to_data_uri(ref_image_path, mime="image/jpeg")
                    )

        if 'uploadedfiles' in request.files:
            uploaded_files = request.files.getlist('uploadedfiles')
            for idx, file in enumerate(uploaded_files):
                if file.mimetype in ['image/jpeg', 'image/png']:
                    upload_file_path = os.path.join(local_sod_file_directory, f"{ts}_uploaded_{idx}.png")
                    file.save(upload_file_path)
                    images_to_edit.append(open(upload_file_path, "rb"))
                    image_urls.append(f"{BASE_URL}/uploads/sod/{ts}_uploaded_{idx}.png")

                    api_image_inputs.append(
                        image_file_to_data_uri(upload_file_path, mime="image/png")
                    )
    else:
        image_name = item_info["generatedImages"][editImageIndex]["imageName"]
        raw_image_name = image_name.replace(".png", "_raw.png")
        raw_image_path = os.path.join(local_sod_file_directory, raw_image_name)
        if os.path.exists(raw_image_path):
            target_path = raw_image_path
        else:
            target_path = os.path.join(local_sod_file_directory, image_name)

        images_to_edit.append(open(target_path, "rb"))
        image_urls.append(f"{BASE_URL}/uploads/sod/{image_name}")

        api_image_inputs.append(
            image_file_to_data_uri(target_path, mime="image/png")
        )

        keys_to_exclude.extend(["additionalInfo", "additionalInfoError", "additionalInfoErrorText", "generatedImages"])

    item_info = {k: v for k, v in item_info.items() if v not in ("", []) and k not in keys_to_exclude}

    image_urls_text = "\n".join(image_urls)
    message = f'''Reference image URLs:\n{image_urls_text}\n\n{json.dumps(item_info)}'''

    if mask_file and editImageIndex is not None:
        prompt_file = os.path.join(BASE_DIR, "sodpromptwmask.txt")
        print("Using Mask Prompt")
    else:
        if engine in ['default', 'strict']:
            prompt_file = os.path.join(BASE_DIR, "haloprompt15.txt")
            print(f"Using Halo Prompt 1.5 (Engine: {engine})")
        else:
            prompt_file = os.path.join(BASE_DIR, "sodbotprompt.txt")
            print("Using Standard Sodbot Prompt")

    promptres = createGenerationPrompte(api_image_inputs, message, prompt_file=prompt_file)

    print("prompt generated: ", promptres);

    if not promptres or isinstance(promptres, (tuple, dict)):
        return jsonify({"error": f"Failed to generate prompt: {promptres}"}), 400

    if not images_to_edit and editImageIndex is None:
        return jsonify({"error": "No image provided"}), 400

    time.sleep(1)
    image_file = images_to_edit[0]

    class GeminiImageAdapter:
        def __init__(self, b64_data): self.b64_json = b64_data

    class GeminiResultAdapter:
        def __init__(self, data_list): self.data = data_list

    if mask_file and editImageIndex is not None:
        print("Processing with Mask...")
        mask_pil = Image.open(mask_file)

        mask_buffer = BytesIO()
        mask_pil.save(mask_buffer, format="PNG")
        mask_buffer.seek(0)
        mask_buffer.name = "mask.png"

        image_file.seek(0)

        if engine == 'strict':
            print("Calling Gemini API (Requests Mode - With Mask)...")

            image_file.seek(0)
            img_b64 = api_image_inputs[0].split(",")[1]

            mask_buffer.seek(0)
            mask_b64 = base64.b64encode(mask_buffer.read()).decode('utf-8')

            url = f"https://generativelanguage.googleapis.com/v1beta/models/{selected_model}:generateContent"
            headers = {
                "x-goog-api-key": GOOGLE_API_KEY,
                "Content-Type": "application/json"
            }

            payload = {
                "contents": [{
                    "parts": [
                        {"text": promptres},
                        {"inline_data": {"mime_type": "image/png", "data": img_b64}},
                        {"inline_data": {"mime_type": "image/png", "data": mask_b64}}
                    ]
                }],
                "generationConfig": {
                    "responseModalities": ["IMAGE"],
                    "imageConfig": {
                        "aspectRatio": "1:1",
                        "imageSize": "4K"
                    }
                }
            }

            try:
                response = requests.post(url, headers=headers, json=payload)

                if response.status_code != 200:
                    return jsonify(
                        {"error": f"Gemini API Error {response.status_code}: {response.text}"}), response.status_code

                data = response.json()

                gemini_data = []
                if "candidates" in data:
                    for candidate in data["candidates"]:
                        if "content" in candidate and "parts" in candidate["content"]:
                            for part in candidate["content"]["parts"]:
                                if "inlineData" in part:
                                    gemini_data.append(GeminiImageAdapter(part["inlineData"]["data"]))

                if not gemini_data:
                    return jsonify({"error": f"Gemini success but no image data found. Response: {data}"}), 500

                result = GeminiResultAdapter(gemini_data)

            except Exception as e:
                return jsonify({"error": f"Gemini Request Failed: {str(e)}"}), 500

        else:
            result = client.images.edit(
                model=selected_model,
                image=image_file,
                mask=mask_buffer,
                prompt=promptres,
                n=2,
                size="1024x1024",
                quality="high"
            )

        image_urls_out = []
        for idx, img_data in enumerate(result.data):
            image_bytes = base64.b64decode(img_data.b64_json)

            raw_path = os.path.join(local_sod_file_directory, f"{file_prefix}{ts}_v{idx + 1}_raw.png")
            with open(raw_path, "wb") as f: f.write(image_bytes)

            edited_image = Image.open(raw_path).convert("RGBA")
            watermark_filename = "halo.png" if platform and platform.lower() == "halo" else "corner_watermark.png"
            corner_watermark = Image.open(watermark_filename).convert("RGBA")

            scale_factor = 0.25 if platform and platform.lower() == "halo" else 0.30
            target_w = int(edited_image.width * scale_factor)
            target_h = int(target_w * (corner_watermark.height / corner_watermark.width))
            corner_watermark = corner_watermark.resize((target_w, target_h), Image.Resampling.LANCZOS)

            pos = (edited_image.width - corner_watermark.width - 10, edited_image.height - corner_watermark.height - 10)
            edited_image.paste(corner_watermark, pos, corner_watermark)

            final_path = os.path.join(local_sod_file_directory, f"{file_prefix}{ts}_v{idx + 1}.png")
            edited_image.save(final_path, format="PNG")

            image_urls_out.append(f"{file_prefix}{ts}_v{idx + 1}.png")

        for img in images_to_edit: img.close()

        try:
            conn = get_ai_db_connection()
            cursor = conn.cursor()

            insert_query = """INSERT INTO SODLogs (datetime, userID, info, generatedImage, generatedPrompt, \
                                                   `references`, `mainReferences`, generatedVideo, fullData, edit, \
                                                   estimatedPrice, gen_id, source) \
                              VALUES (NOW(), %s, %s, %s, %s, %s, %s, %s, %s, %s, NULL, %s, %s)"""

            for url_out in image_urls_out:
                values = (userID, editInformation if editImageIndex is not None else additionalInfo, url_out, promptres,
                          image_urls_text, image_urls_text, None, json.dumps(item_info),
                          -1 if editImageIndex is None else editImageIndex, str(ts), "halo")
                cursor.execute(insert_query, values)
                cursor.execute("SELECT LAST_INSERT_ID()")
                child_id = cursor.fetchone()[0]

                get_root = f"WITH RECURSIVE parent_chain AS (SELECT id, `references`, generatedImage FROM SODLogs WHERE id = {child_id} UNION ALL SELECT p.id, p.`references`, p.generatedImage FROM SODLogs p INNER JOIN parent_chain pc ON pc.`references` LIKE CONCAT('%', p.generatedImage, '%')) SELECT `references` FROM parent_chain ORDER BY id ASC LIMIT 1"
                cursor.execute(get_root)
                root = cursor.fetchone()
                if root:
                    cursor.execute("UPDATE SODLogs SET mainReferences = %s WHERE id = %s", (root[0], child_id))

            conn.commit()
            cursor.close()
            conn.close()
        except Exception as e:
            print(f"DB Error: {e}")

        return jsonify({"gen_id": ts, "images": image_urls_out, "status": "success"})

    else:
        print("Processing without Mask...")
        image_file.seek(0)

        if engine == 'strict':
            print("Calling Gemini API (Requests Mode - No Mask)...")

            img_b64 = api_image_inputs[0].split(",")[1]

            url = f"https://generativelanguage.googleapis.com/v1beta/models/{selected_model}:generateContent"
            headers = {
                "x-goog-api-key": GOOGLE_API_KEY,
                "Content-Type": "application/json"
            }

            payload = {
                "contents": [{
                    "parts": [
                        {"text": promptres},
                        {"inline_data": {"mime_type": "image/png", "data": img_b64}}
                    ]
                }],
                "generationConfig": {
                    "responseModalities": ["IMAGE"],
                    "imageConfig": {
                        "aspectRatio": "1:1",
                        "imageSize": "4K"
                    }
                }
            }

            try:
                response = requests.post(url, headers=headers, json=payload)

                if response.status_code != 200:
                    return jsonify(
                        {"error": f"Gemini API Error {response.status_code}: {response.text}"}), response.status_code

                data = response.json()

                gemini_data = []
                if "candidates" in data:
                    for candidate in data["candidates"]:
                        if "content" in candidate and "parts" in candidate["content"]:
                            for part in candidate["content"]["parts"]:
                                if "inlineData" in part:
                                    gemini_data.append(GeminiImageAdapter(part["inlineData"]["data"]))

                if not gemini_data:
                    return jsonify({"error": f"Gemini success but no image data found. Response: {data}"}), 500

                result = GeminiResultAdapter(gemini_data)
            except Exception as e:
                return jsonify({"error": f"Gemini Request Failed: {str(e)}"}), 500
        else:
            result = client.images.edit(
                model=selected_model,
                image=image_file,
                prompt=promptres,
                size="1024x1024",
                quality="high"
            )

        image_bytes = base64.b64decode(result.data[0].b64_json)

        raw_path = os.path.join(local_sod_file_directory, f"{file_prefix}{ts}_raw.png")
        with open(raw_path, "wb") as f:
            f.write(image_bytes)

        edited_image = Image.open(raw_path).convert("RGBA")
        watermark_filename = "halo.png" if platform and platform.lower() == "halo" else "corner_watermark.png"
        corner_watermark = Image.open(watermark_filename).convert("RGBA")

        scale_factor = 0.25 if platform and platform.lower() == "halo" else 0.30
        target_w = int(edited_image.width * scale_factor)
        target_h = int(target_w * (corner_watermark.height / corner_watermark.width))
        corner_watermark = corner_watermark.resize((target_w, target_h), Image.Resampling.LANCZOS)

        pos = (edited_image.width - corner_watermark.width - 10, edited_image.height - corner_watermark.height - 10)
        edited_image.paste(corner_watermark, pos, corner_watermark)

        final_path = os.path.join(local_sod_file_directory, f"{file_prefix}{ts}.png")
        edited_image.save(final_path, format="PNG")

        image_url = f"{file_prefix}{ts}.png"

        for img in images_to_edit: img.close()

        try:
            conn = get_ai_db_connection()
            cursor = conn.cursor()

            insert_query = """INSERT INTO SODLogs (datetime, userID, info, generatedImage, generatedPrompt, \
                                                   `references`, `mainReferences`, generatedVideo, fullData, edit, \
                                                   estimatedPrice, gen_id, source) \
                              VALUES (NOW(), %s, %s, %s, %s, %s, %s, %s, %s, %s, NULL, %s, %s)"""

            values = (userID, editInformation if editImageIndex is not None else additionalInfo, image_url, promptres,
                      image_urls_text, image_urls_text, None, json.dumps(item_info),
                      -1 if editImageIndex is None else editImageIndex, str(ts), "halo")
            cursor.execute(insert_query, values)
            cursor.execute("SELECT LAST_INSERT_ID()")
            child_id = cursor.fetchone()[0]

            get_root = f"WITH RECURSIVE parent_chain AS (SELECT id, `references`, generatedImage FROM SODLogs WHERE id = {child_id} UNION ALL SELECT p.id, p.`references`, p.generatedImage FROM SODLogs p INNER JOIN parent_chain pc ON pc.`references` LIKE CONCAT('%', p.generatedImage, '%')) SELECT `references` FROM parent_chain ORDER BY id ASC LIMIT 1"
            cursor.execute(get_root)
            root = cursor.fetchone()
            if root:
                cursor.execute("UPDATE SODLogs SET mainReferences = %s WHERE id = %s", (root[0], child_id))

            conn.commit()
            cursor.close()
            conn.close()
        except Exception as e:
            print(f"DB Error: {e}")

        return jsonify({"gen_id": ts, "image": image_url})


@app.route('/uploads/<path:filename>')
def serve_image(filename):
    full_path = os.path.join('uploads', filename)

    if not os.path.isfile(full_path):
        abort(404, description="Image not found")

    directory, file = os.path.split(full_path)
    return send_from_directory(directory, file)


@app.route('/rate', methods=['POST'])
@cross_origin()
def rate():
    data = request.get_json()

    if not data:
        return jsonify({"error": "Missing JSON payload"}), 400

    name = data.get("name")
    rate_value = data.get("rate")

    if not name or not isinstance(rate_value, int):
        return jsonify({"error": "Invalid input. 'name' must be a string and 'rate' must be an integer."}), 400

    return jsonify({"message": f"Thank you, {name}, for rating {rate_value}!"}), 200


@app.route('/upload', methods=["POST"])
@cross_origin()
def upload_image():
    if 'image' not in request.files:
        return {'error': 'No image file provided'}, 400

    image_file = request.files['image']

    if image_file.filename == '':
        return {'error': 'No image selected'}, 400

    if image_file:
        timestamp = datetime.datetime.now().timestamp()
        filename = f'uploaded_image_{timestamp}.jpg'
        upload_path = 'uploads/'
        os.makedirs(upload_path, exist_ok=True)
        filepath = os.path.join(upload_path, filename)
        image_file.save(filepath)
        image_url = f'{BASE_URL}/uploads/{filename}'
        return {'message': f'Image uploaded successfully. Access it at: {image_url}', 'url': image_url,
                'filename': filename}, 201

    return {'error': 'Failed to upload image'}, 500


@app.route('/testdb')
def testDB():
    try:
        conn = get_ai_db_connection()
        if conn.is_connected():
            return "Database connection successful!"
        else:
            return "Failed to connect to database.", 500

    except Error as e:
        return f"Error connecting to database: {str(e)}", 500

    finally:
        if 'conn' in locals() and conn.is_connected():
            conn.close()

if __name__ == '__main__':
    app.run(debug=True, port=8001)
