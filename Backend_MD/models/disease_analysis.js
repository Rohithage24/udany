import mongoose from "mongoose";

const diseaseAnalysisSchema = new mongoose.Schema(
  {
    imagePath: {
      type: String,
      required: true
    },

    cloudinaryPublicId: {
      type: String,
      required: true
    },

    crop: {
      type: String,
      required: true
    },

    disease: {
      type: String,
      required: true
    },

    confidence: {
      type: Number,
      required: true
    },

    treatment: {
      type: String,
      required: true
    },

    precautions: {
      type: [String], // array of precautions
      default: []
    }

  },
  {
    timestamps: true
  }
);

const DiseaseAnalysis = mongoose.model(
  "DiseaseAnalysis",
  diseaseAnalysisSchema
);

export default DiseaseAnalysis;