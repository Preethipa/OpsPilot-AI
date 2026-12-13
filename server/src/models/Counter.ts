
import mongoose, { Schema } from "mongoose";

const counterSchema = new Schema({
  _id: {
    type: String,
    required: true,
  },
  sequence: {
    type: Number,
    default: 0,
    required: true,
  },
});

const Counter = mongoose.model("Counter", counterSchema);

export default Counter;
