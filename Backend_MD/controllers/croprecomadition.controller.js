import axios from "axios";
import dotenv from "dotenv";
import Prediction from "../models/predition.model.js";
import FertilizerRecommendation from "../models/fertilizerRecommendation.model.js";


dotenv.config();
let crop = "" ;
export const cropRecm = async (req, res) => {
  try {
    const { authId, temperature, humidity, rainfall, season } = req.body;

    // 1️⃣ Get soil data from DB
    const predictionData = await Prediction.findOne({ authId: authId });

    console.log(predictionData);
    

    if (!predictionData) {
      return res.status(400).json({
        message: "Upload soil report first"
      });
    }

    const soil = predictionData.soilData;

    // 2️⃣ Convert DB structure → API structure
    const soilData = {
      N: soil.N?.value?.toString(),
      N_unit: soil.N?.unit,

      P: soil.P?.value?.toString(),
      P_unit: soil.P?.unit,

      K: soil.K?.value?.toString(),
      K_unit: soil.K?.unit,

      ph: soil.ph?.value,

      ec: soil.ec?.value?.toString(),
      ec_unit: soil.ec?.unit,

      oc: soil.oc?.value?.toString(),
      oc_unit: soil.oc?.unit,

      S: soil.S?.value?.toString(),
      S_unit: soil.S?.unit,

      Zn: soil.Zn?.value?.toString(),
      Zn_unit: soil.Zn?.unit,

      Fe: soil.Fe?.value?.toString(),
      Fe_unit: soil.Fe?.unit,

      Mn: soil.Mn?.value?.toString(),
      Mn_unit: soil.Mn?.unit,

      Cu: soil.Cu?.value?.toString(),
      Cu_unit: soil.Cu?.unit,

      B: soil.B?.value?.toString(),
      B_unit: soil.B?.unit,

      // Weather Inputs
      temperature,
      humidity,
      rainfall,
      season
    };
  console.log( soilData);
  console.log( "Soile data");

  console.log(process.env.CROP_RECOMMEND_API);
  
    // 3️⃣ Send data to ML API
    const fastApiRes = await axios.post(
      process.env.CROP_RECOMMEND_API,
      soilData
    );
    

    const result = fastApiRes.data;

    console.log(result);
    crop =result.recommended_crop;
     
    // 4️⃣ Save prediction in DB
    await Prediction.updateOne(
      { authId: authId },
      { prediction: result }
    );

    // 5️⃣ Return response
    res.status(200).json({
      message: "Crop recommendation generated",
      recommendation: result
    });

  } catch (error) {
    console.error("Crop Recommendation Error:", error.message);

    res.status(500).json({
      message: "Failed to get crop recommendation",
      error: error.message
    });
  }
};




export const fertilizerRecm = async (req, res) => {
  try {

    const { authId } = req.body;

    // 1️⃣ Get soil report
    const predictionData = await Prediction.findOne({ authId: authId });
    
    if (!predictionData) {
      return res.status(400).json({
        message: "Upload soil report first"
      });
    }

    const soil = predictionData.soilData;
    
    
    

    // 2️⃣ Send NPK to Fertilizer API
    const fertilizer = await axios.post(
      process.env.FERLTER_RECOMMEND_API,
      {
        crop: crop,
        current_N: soil.N?.value,
        current_P: soil.P?.value,
        current_K: soil.K?.value
      }
    );

    const result = fertilizer.data;

    // 3️⃣ Save result to database
    const saveData = new FertilizerRecommendation({
      authID: authId,

      cropAnalyzed: result.crop_analyzed,

      soilGapAnalysis: {
        targetRequired: result.soil_gap_analysis.target_required,

        currentSoil: result.soil_gap_analysis.current_soil,

        deficitToFill: result.soil_gap_analysis.deficit_to_fill
      },

      fertilizerRecommendation: result.fertilizer_recommendation
    });

    await saveData.save();

    // 4️⃣ Response to frontend
    res.status(200).json({
      message: "Fertilizer recommendation generated",
      data: result
    });

  } catch (error) {

    console.error("Fertilizer Recommendation Error:", error.message);

    res.status(500).json({
      message: "Failed to generate fertilizer recommendation",
      error: error.message
    });

  }
};

