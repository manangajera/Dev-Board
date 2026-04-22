import mongoose from "mongoose";

const sessionSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    project_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true,
      index: true
    },
    duration_minutes: {
      type: Number,
      required: true,
      min: 1,
    },
    mood: {
      type: Number,
      min: 1,
      max: 5,
    },
    notes: {
      type: String,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);
sessionSchema.index({ notes: "text" });

const Session = mongoose.model("Session", sessionSchema);
export default Session;
