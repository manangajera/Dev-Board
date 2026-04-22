import mongoose from "mongoose";

const projectSchema = new mongoose.Schema(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
    },
    tech_stack: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["active", "paused", "completed"],
      default: "active",
    },
    color: {
      type: String,
      default: "#6366f1",
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

const Project = mongoose.model("Project", projectSchema);
export default Project;
