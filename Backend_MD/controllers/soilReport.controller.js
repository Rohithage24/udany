import axios from "axios";
import FormData from "form-data";
import fs from 'fs'
import dotenv from "dotenv";
import cloudinary from "../middlewares/cloudinary.js";
import Prediction from "../models/predition.model.js";

dotenv.config();

const uploadToCloudinary = (buffer, folder, publicId) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        public_id: publicId,
        unique_filename: false,
        overwrite: true,
        resource_type: "image",
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);
  });
};

// ----------------- UPLOAD IMAGE -----------------

const uploadImage = async (req, res) => {
  try {
    const { authID, crop, area } = req.body;

    if (!req.file) {
      return res.status(400).json({ message: "No file uploaded" });
    }

    // // STEP 1: Upload image to Cloudinary
    // const cloudinaryRes = await uploadToCloudinary(
    //   req.file.buffer,
    //   "soil_reports",
    //   `soilReport_${Date.now()}`
    // );

    // const cloudinaryUrl = cloudinaryRes.secure_url;

    // STEP 2: Send image to OCR API
    const formData = new FormData();
      formData.append("report_image", fs.createReadStream(req.file.path));

    formData.append("report_image", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype,
    });

    const fastApiRes = await axios.post(
      process.env.FETCH_SOIL_DATA,
      formData,
      { headers: formData.getHeaders() }
    );

    const soilData = fastApiRes.data.data;

    console.log("Soil OCR Data:", soilData);
        // STEP 2: Save image path (local storage)
    const imageUrl = `/uploads/${req.file.filename}`;

    // STEP 3: Format Soil Data
    const formattedSoilData = {
      N: { value: Number(soilData.N), unit: soilData.N_unit },
      P: { value: Number(soilData.P), unit: soilData.P_unit },
      K: { value: Number(soilData.K), unit: soilData.K_unit },
      ph: { value: Number(soilData.ph), unit: soilData.ph_unit },
      ec: { value: Number(soilData.ec), unit: soilData.ec_unit },
      oc: { value: Number(soilData.oc), unit: soilData.oc_unit },
      S: { value: Number(soilData.S), unit: soilData.S_unit },
      Zn: { value: Number(soilData.Zn), unit: soilData.Zn_unit },
      Fe: { value: Number(soilData.Fe), unit: soilData.Fe_unit },
      Mn: { value: Number(soilData.Mn), unit: soilData.Mn_unit },
      Cu: { value: Number(soilData.Cu), unit: soilData.Cu_unit },
      B: { value: Number(soilData.B), unit: soilData.B_unit },
    };

    // STEP 4: Create or Update Report
    const predictionDoc = await Prediction.findOneAndUpdate(
      { authId: authID },
      {
        soilData: formattedSoilData,
        userInputs: {
          crop,
          area,
        },
        imageUrl: imageUrl, // cloudinaryUrl ,
        createdAt: new Date(),
      },
      {
        new: true,
        upsert: true,
      }
    );

    // STEP 5: Response
    res.status(200).json({
      message: "Soil report saved/updated successfully",
      imageUrl:  "IMG",//cloudinaryUrl
      soilReport: soilData,
      predictionDoc,
    });

  } catch (err) {
    console.error("Upload error:", err);

    res.status(500).json({
      message: "Upload failed",
      error: err.message,
    });
  }
};

export default uploadImage;