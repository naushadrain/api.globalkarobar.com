import mongoose from "mongoose";
import constants from "../../constants";

const counterSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  seq: { type: Number, default: 0 },
});

export const CounterModel = mongoose.model(constants.DB.COUNTER, counterSchema);
