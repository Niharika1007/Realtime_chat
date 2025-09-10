import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      unique: true, // each room name is unique
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // links to User model
      required: true,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Room", roomSchema);
