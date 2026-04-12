import os
import re
import json
from flask import Flask, request, jsonify, render_template
from doctr.io import DocumentFile
from doctr.models import ocr_predictor

app = Flask(__name__)

OUTPUT_FOLDER = "output"
os.makedirs(OUTPUT_FOLDER, exist_ok=True)

print("Starting OCR system...")
OCR_MODEL = ocr_predictor(pretrained=True)


# =========================================================
# CONFIGURATION
# =========================================================

# --- Long/specific inline keywords (Pass 1) ---
PARAM_KEYWORDS_SPECIFIC = {
    "ph": [
        "ph value", "ph (1:2.5)", "ph(1:2.5)", "ph (1:5)", "soil ph",
        "reaction (ph)", "ph range", "soil reaction"
    ],
    "oc": [
        "organic carbon", "organic matter", "humus matter", "hm%"
    ],
    "N": [
        "available nitrogen", "total kjeldahl nitrogen", "kjeldahl nitrogen",
        "nitrogen (as n)", "nitrogen as n", "no3-n", "ammoniacal nitrogen"
    ],
    "P": [
        "available phosphorus", "available phosphorous",
        "phosphorus (as p)", "phosphorus as p",
        "phosphorous (as p)", "phosphorous as p",
        "phosphate (as p)", "p2o5"
    ],
    "K": [
        "available potassium", "potassium (as k)", "potassium as k", "k2o"
    ],
    "S": [
        "available sulphur", "available sulfur", "sulphur (%)",
        "sulfur (%)", "sulphur (s)", "sulfur (s)"
    ],
    "ec": [
        "electrical conductivity", "ec (ds/m)", "ec (ms/cm)",
        "ec (1:2.5)", "ec(1:2.5)", "ec (1:5)"
    ],
    "Zn": [
        "available zinc", "zinc (as zn)", "zinc as zn", "dtpa zinc"
    ],
    "Fe": [
        "available iron", "iron (as fe)", "iron as fe", "dtpa iron"
    ],
    "Mn": [
        "available manganese", "manganese (as mn)", "manganese as mn",
        "dtpa manganese"
    ],
    "Cu": [
        "available copper", "copper (as cu)", "copper as cu", "dtpa copper"
    ],
    "B": [
        "available boron", "boron (as b)", "boron as b", "hot water boron"
    ]
}

# --- Short fallback keywords (Pass 2, used only if still "0") ---
PARAM_KEYWORDS_FALLBACK = {
    "ph":  ["ph"],
    "oc":  ["organic matter", "organic carbon"],
    "N":   ["nitrogen"],
    "P":   ["phosphorus", "phosphorous"],
    "K":   ["potassium"],
    "S":   ["sulphur", "sulfur"],
    "ec":  ["conductivity"],
    "Zn":  ["zinc"],
    "Fe":  ["iron"],
    "Mn":  ["manganese"],
    "Cu":  ["copper"],
    "B":   ["boron"]
}

# --- Column header aliases for TABLE-style reports ---
# Maps header text (lowered) -> parameter key
COLUMN_HEADER_MAP = {
    "ph":     "ph",
    "p-i":    "P",
    "k-i":    "K",
    "s-i":    "S",
    "zn-i":   "Zn",
    "cu-i":   "Cu",
    "mn-i":   "Mn",
    "mn-al1": "Mn",
    "no3-n":  "N",
    "hm%":    "oc",
    "p2o5":   "P",
    "k2o":    "K",
    "ec":     "ec",
    "n":      "N",
    "p":      "P",
    "k":      "K",
    "s":      "S",
    "zn":     "Zn",
    "fe":     "Fe",
    "mn":     "Mn",
    "cu":     "Cu",
    "b":      "B",
    "oc":     "oc",
    "om":     "oc",
}

# --- Valid value ranges for sanity checking ---
PARAM_RANGES = {
    "ph":  (0.0,  14.0),
    "ec":  (0.0,  20.0),
    "oc":  (0.0,  50.0),
    "N":   (0.0,  5000.0),
    "P":   (0.0,  5000.0),
    "K":   (0.0,  5000.0),
    "S":   (0.0,  2000.0),
    "Zn":  (0.0,  500.0),
    "Fe":  (0.0,  500.0),
    "Mn":  (0.0,  1000.0),
    "Cu":  (0.0,  200.0),
    "B":   (0.0,  100.0),
}

# Units - longest first to avoid partial matches
UNITS = ["kg/ha", "mg/kg", "mg/gm", "g/kg", "ds/m", "ms/cm", "meq/100", "ppm", "%"]

# Patterns that indicate a noise/metadata row to skip
NOISE_PATTERNS = [
    r"\(\d{3}\)\s*\d{3}[-.\s]\d{4}",    # US phone  (919) 733-2655
    r"\b\d{3}[-.\s]\d{3}[-.\s]\d{4}\b", # 919-733-2655
    r"\bphone\b", r"\btel\b", r"\bfax\b",
    r"\bwww\.", r"http",
    r"\breport\s+no\b", r"\bjob\s+id\b", r"\bulr\b",
    r"\d{2}[./]\d{2}[./]\d{4}",          # dates  10/11/2011
    r"\d{4}[./]\d{2}[./]\d{2}",          # dates  2019-05-10
]


# =========================================================
# UTILITIES
# =========================================================

def is_noise_row(text):
    """Return True if the row is a phone/date/URL/ID line to skip."""
    lower = text.lower()
    for pat in NOISE_PATTERNS:
        if re.search(pat, lower):
            return True
    return False


def is_valid(key, value_str):
    """Return True if numeric value is within a sensible range for that key."""
    try:
        v = float(value_str)
    except ValueError:
        return False
    lo, hi = PARAM_RANGES.get(key, (0, 1e9))
    return lo <= v <= hi


def extract_value_after(text, pos):
    """
    Extract first sensible number in `text` starting at `pos`.
    Skips 4-digit year-like numbers (1900-2099) and huge numbers.
    """
    snippet = text[pos:]
    # Prefer decimal
    m = re.search(r"\b(\d{1,5}\.\d+)", snippet)
    if m:
        return m.group(1)
    # Integer - skip years and huge numbers
    for m in re.finditer(r"\b(\d+)\b", snippet):
        val = m.group(1)
        if len(val) == 4 and 1900 <= int(val) <= 2099:
            continue
        if len(val) > 6:
            continue
        return val
    return None


def extract_unit(text):
    lower = text.lower()
    for u in UNITS:
        if u in lower:
            return u
    return ""


# =========================================================
# ROW GROUPING
# =========================================================

def group_words_into_rows(words, threshold=0.012):
    rows = []
    for word, box in words:
        y_center = (box[1] + box[3]) / 2
        placed = False
        for row in rows:
            if abs(row["y"] - y_center) < threshold:
                row["words"].append((word, box))
                placed = True
                break
        if not placed:
            rows.append({"y": y_center, "words": [(word, box)]})
    rows.sort(key=lambda r: r["y"])
    return rows


def build_row_text(row):
    sorted_words = sorted(row["words"], key=lambda w: w[1][0])
    return " ".join(w[0] for w in sorted_words)


# =========================================================
# TABLE-STYLE EXTRACTION
# Detects a header row with known column names, then maps
# numeric values in the next rows to those columns by x-position.
# =========================================================

def try_table_extraction(rows):
    """
    Scan every row; if it looks like a column header row (>=3 known headers),
    read the row(s) below and assign values by x-position proximity.
    Returns a partial dict (only keys confidently found).
    """
    result = {}

    for i, row in enumerate(rows):
        sorted_words = sorted(row["words"], key=lambda w: w[1][0])

        # Build candidate header list: (x_center, header_token)
        headers = []
        for word, box in sorted_words:
            token = word.strip().lower().rstrip(".,:()")
            if token in COLUMN_HEADER_MAP:
                x_c = (box[0] + box[2]) / 2
                headers.append((x_c, token))

        if len(headers) < 3:
            continue  # not enough columns to be a header row

        # Look at next 1-3 rows for numeric values
        for j in range(i + 1, min(i + 4, len(rows))):
            value_row = rows[j]
            row_text = build_row_text(value_row)
            if is_noise_row(row_text):
                continue

            sorted_vals = sorted(value_row["words"], key=lambda w: w[1][0])

            for val_word, val_box in sorted_vals:
                val_clean = val_word.strip().replace(",", ".")
                # Must look numeric (allows decimals)
                if not re.match(r"^\d[\d.]*$", val_clean):
                    continue

                val_x = (val_box[0] + val_box[2]) / 2

                # Find closest header column
                best = min(headers, key=lambda h: abs(h[0] - val_x))
                if abs(best[0] - val_x) > 0.06:
                    continue  # too far away

                param_key = COLUMN_HEADER_MAP[best[1]]
                if param_key not in result and is_valid(param_key, val_clean):
                    result[param_key] = val_clean

    return result


# =========================================================
# INLINE-STYLE EXTRACTION
# =========================================================

def inline_extraction(rows, extracted):
    """
    For parameters still at "0", find their value inline
    (parameter name and value appear on the same row).
    """

    def _try(key, keywords, text, lower):
        if is_noise_row(text):
            return False
        for kw in keywords:
            pos = lower.find(kw)
            if pos != -1:
                value = extract_value_after(text, pos + len(kw))
                if value and is_valid(key, value):
                    extracted[key] = value
                    unit = extract_unit(text[pos:])
                    if unit:
                        extracted[key + "_unit"] = unit
                    return True
        return False

    # Pass 1 - specific keywords
    for row in rows:
        text  = build_row_text(row)
        lower = text.lower()
        for key, keywords in PARAM_KEYWORDS_SPECIFIC.items():
            if extracted[key] == "0":
                _try(key, keywords, text, lower)

    # Pass 2 - fallback short keywords
    for row in rows:
        text  = build_row_text(row)
        lower = text.lower()
        for key, keywords in PARAM_KEYWORDS_FALLBACK.items():
            if extracted[key] == "0":
                _try(key, keywords, text, lower)


# =========================================================
# UNIT SWEEP
# Second pass to fill units for values that were found but have no unit yet.
# =========================================================

def fill_missing_units(rows, extracted):
    all_keywords = {}
    for k, v in PARAM_KEYWORDS_SPECIFIC.items():
        all_keywords.setdefault(k, []).extend(v)
    for k, v in PARAM_KEYWORDS_FALLBACK.items():
        all_keywords.setdefault(k, []).extend(v)

    for row in rows:
        text  = build_row_text(row)
        lower = text.lower()
        for key in list(extracted.keys()):
            if "_unit" not in key:
                continue
            param = key.replace("_unit", "")
            if extracted[key] != "":
                continue
            for kw in all_keywords.get(param, []):
                pos = lower.find(kw)
                if pos != -1:
                    unit = extract_unit(text[pos:])
                    if unit:
                        extracted[key] = unit
                    break


# =========================================================
# MAIN EXTRACTION PIPELINE
# =========================================================

def extract_parameters(rows):
    extracted = {
        "N":  "0", "N_unit":  "",
        "P":  "0", "P_unit":  "",
        "K":  "0", "K_unit":  "",
        "ph": "0", "ph_unit": "",
        "ec": "0", "ec_unit": "",
        "oc": "0", "oc_unit": "",
        "S":  "0", "S_unit":  "",
        "Zn": "0", "Zn_unit": "",
        "Fe": "0", "Fe_unit": "",
        "Mn": "0", "Mn_unit": "",
        "Cu": "0", "Cu_unit": "",
        "B":  "0", "B_unit":  ""
    }

    # Step 1: Table-based extraction (column-header style reports like NCDA)
    table_result = try_table_extraction(rows)
    for key, val in table_result.items():
        if key in extracted:
            extracted[key] = val

    # Step 2: Inline extraction for parameters still at "0"
    inline_extraction(rows, extracted)

    # Step 3: Fill any still-missing units
    fill_missing_units(rows, extracted)

    return extracted


# =========================================================
# OCR PROCESSING
# =========================================================

def process_image(file_bytes, filename):
    if filename.lower().endswith(".pdf"):
        doc = DocumentFile.from_pdf(file_bytes)
    else:
        doc = DocumentFile.from_images(file_bytes)

    result = OCR_MODEL(doc)

    words = []
    for page in result.pages:
        for block in page.blocks:
            for line in block.lines:
                for word in line.words:
                    x1, y1 = word.geometry[0]
                    x2, y2 = word.geometry[1]
                    words.append((word.value, (x1, y1, x2, y2)))

    rows = group_words_into_rows(words)
    return extract_parameters(rows)


# =========================================================
# ROUTES
# =========================================================

@app.route("/")
def index():
    return render_template("index.html")


@app.route("/upload", methods=["POST"])
def upload_file():
    if "report_image" not in request.files:
        return jsonify({"error": "No file"}), 400

    file = request.files["report_image"]
    extracted = process_image(file.read(), file.filename)

    out_name = os.path.splitext(file.filename)[0] + ".json"
    with open(os.path.join(OUTPUT_FOLDER, out_name), "w") as f:
        json.dump(extracted, f, indent=4)

    return jsonify({"message": "Success", "data": extracted})


if __name__ == "__main__":
    app.run(debug=True)