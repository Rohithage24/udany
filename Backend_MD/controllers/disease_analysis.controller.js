import axios from "axios";
import FormData from "form-data";
import dotenv from "dotenv";
import cloudinary from "../middlewares/cloudinary.js";
import DiseaseAnalysis from "../models/disease_analysis.js";

dotenv.config();


// Upload buffer directly to Cloudinary
const uploadToCloudinary = (buffer, folder, publicId) => {
  return new Promise((resolve, reject) => {

    const stream = cloudinary.uploader.upload_stream(
      {
        folder: folder,
        public_id: publicId,
        resource_type: "image",
        overwrite: true,
        unique_filename: false
      },
      (error, result) => {
        if (error) return reject(error);
        resolve(result);
      }
    );

    stream.end(buffer);

  });
};




// Controller
const uploadImage = async (req, res) => {

  try {

    if (!req.file) {
      return res.status(400).json({
        message: "No image uploaded"
      });
    }

    // // STEP 1 : Upload image to Cloudinary
    // const cloudinaryResult = await uploadToCloudinary(
    //   req.file.buffer,
    //   "disease_reports",
    //   `disease_${Date.now()}`
    // );

    // const cloudinaryUrl = cloudinaryResult.secure_url;
    // const cloudinaryPublicId = cloudinaryResult.public_id;



    // STEP 2 : Send image to FastAPI
    const formData = new FormData();

    formData.append("file", req.file.buffer, {
      filename: req.file.originalname,
      contentType: req.file.mimetype
    });

    const fastApiResponse = await axios.post(
      process.env.FETCH_disease_DATA,
      formData,
      {
        headers: formData.getHeaders()
      }
    );



    const report = fastApiResponse.data;


console.log(report);

    // STEP 3 : Save report to MongoDB
    // const newReport = new DiseaseAnalysis({

    //   imagePath: "IMG",//cloudinaryUrl,
    //   cloudinaryPublicId: cloudinaryPublicId,

    //   crop: report.crop,
    //   disease: report.disease,
    //   confidence: report.confidence,
    //   treatment: report.treatment,
    //   precautions: report.precautions

    // });

    // await newReport.save();



    // STEP 4 : Send response
    return res.status(200).json({

      message: "Image uploaded and analyzed successfully",

      imageUrl: "img/",//cloudinaryUrl,

      analysis: report

    });

  } catch (error) {

    console.error("Upload Error:", error);

    return res.status(500).json({
      message: "Server error",
      error: error.message
    });

  }

};

export default uploadImage;







// import axios from "axios";
// import FormData from "form-data";
// import dotenv from "dotenv";
// import cloudinary from "../middlewares/cloudinary.js";
// // import disease_analysis from "../model/disease_analysis.js";

// dotenv.config();

// // ── Helper: upload buffer directly to Cloudinary (no temp file) ──
// const uploadToCloudinary = (buffer, folder, publicId) => {
//   return new Promise((resolve, reject) => {
//     const stream = cloudinary.uploader.upload_stream(
//       {
//         folder,
//         public_id:       publicId,
//         unique_filename: false,
//         overwrite:       true,
//         resource_type:   "image",
//       },
//       (error, result) => {
//         if (error) return reject(error);
//         resolve(result);
//       }
//     );
//     stream.end(buffer); // push buffer into stream
//   });
// };

// // ----------------- UPLOAD IMAGE -----------------
// const uploadImage = async (req, res) => {
//   console.log(req.body);
  
//   try {
//     if (!req.file) {
//       return res.status(400).json({ message: "No file uploaded" });
//     }

//     // ── Step 1: Upload buffer to Cloudinary ──
//     const cloudinaryRes = req.file
//       ? await uploadToCloudinary(
//           req.file.buffer,
//           "disease_reports",
//           `disease_analysis_${Date.now()}`
//         )
//       : null;

//     const cloudinaryUrl   = cloudinaryRes.secure_url;  // https URL
//     const cloudinaryPubId = cloudinaryRes.public_id;   // for future delete

//   //  ── Step 2: Send image buffer to FastAPI for disease analysis ──
//     const formData = new FormData();
//     formData.append("file", req.file.buffer, {
//       filename:    req.file.originalname,
//       contentType: req.file.mimetype,
//     });
//     const fastApiRes = await axios.post(
//       process.env.FETCH_disease_DATA,
//       formData,
//       { headers: formData.getHeaders() }
//     );
    

    
    

//     const Report = fastApiRes.json();

//     console.log(Report);
    
//   //  ── Step 3: Save report to MongoDB ──
//     const disease_analysis = new disease_analysis({
//       imagePath:               cloudinaryUrl,
//       cloudinaryPublicId:      cloudinaryPubId,
//       crop:                 fastApiRes.data.crop,
//       disease:                fastApiRes.data.disease,
//       confidence:              fastApiRes.data.confidence,
//       treatment:               fastApiRes.data.treatment,
//       precautions:          fastApiRes.data.precautions,
     
//     });
//     await disease_analysis.save();

//     res.status(200).json({
//       message:  "Image uploaded successfully",
//       imageUrl: cloudinaryUrl,
//       publicId: cloudinaryPubId,
//       Report
//     });

//   } catch (err) {
//     console.error("Upload error:", err.message);
//     res.status(500).json({ message: "Upload failed", error: err.message });
//   }
// };

// export default uploadImage;