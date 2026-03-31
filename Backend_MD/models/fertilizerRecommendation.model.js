import mongoose from "mongoose";

const fertilizerSchema = new mongoose.Schema({
  authID: {
    type: String,
    required: true
  },

  cropAnalyzed: {
    type: String
  },

  soilGapAnalysis: {
    targetRequired: {
      N: Number,
      P: Number,
      K: Number
    },

    currentSoil: {
      N: Number,
      P: Number,
      K: Number
    },

    deficitToFill: {
      N_missing_kg_ha: Number,
      P_missing_kg_ha: Number,
      K_missing_kg_ha: Number
    }
  },

  fertilizerRecommendation: [String]

}, { timestamps: true });

export default mongoose.model(
  "FertilizerRecommendation",
  fertilizerSchema
);