import mongoose from "mongoose";

const nutrientSchema = {
  value: Number,
  unit: String
};

const PredictionSchema = new mongoose.Schema({
  soilData: {
    N: nutrientSchema,
    P: nutrientSchema,
    K: nutrientSchema,
    ph: nutrientSchema,
    ec: nutrientSchema,
    oc: nutrientSchema,
    S: nutrientSchema,
    Zn: nutrientSchema,
    Fe: nutrientSchema,
    Mn: nutrientSchema,
    Cu: nutrientSchema,
    B: nutrientSchema
  },

  userInputs: {
    crop: String,
    area: Number,
  },

  prediction: Object,

  soilReportId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SoilReport",
  },

  authId: { type: String, required: true },

  imageUrl: String,

  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model("Prediction", PredictionSchema);