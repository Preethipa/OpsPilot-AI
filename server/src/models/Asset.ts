
import mongoose, { Schema, Types } from "mongoose";

export type AssetStatus =
  | "active"
  | "under_maintenance"
  | "inactive"
  | "retired";

export interface IAsset {
  assetName: string;
  assetCode: string;
  customer: Types.ObjectId;
  category: string;
  manufacturer?: string | undefined;
  model?: string | undefined;
  serialNumber?: string | undefined;
  purchaseDate?: Date | undefined;
  warrantyExpiry?: Date | undefined;
  location?: string | undefined;
  description?: string | undefined;
  status: AssetStatus;
  createdBy: Types.ObjectId;
  assignedTechnician?: Types.ObjectId | undefined;
}

const assetSchema = new Schema<IAsset>(
  {
    assetName: {
      type: String,
      required: [true, "Asset name is required"],
      trim: true,
    },

    assetCode: {
      type: String,
      required: [true, "Asset code is required"],
      unique: true,
      uppercase: true,
      trim: true,
    },

    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },

    assignedTechnician: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    category: {
      type: String,
      required: [true, "Asset category is required"],
      trim: true,
    },

    manufacturer: {
      type: String,
      trim: true,
    },

    model: {
      type: String,
      trim: true,
    },

    serialNumber: {
      type: String,
      trim: true,
    },

    purchaseDate: {
      type: Date,
    },

    warrantyExpiry: {
      type: Date,
    },

    location: {
      type: String,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: ["active", "under_maintenance", "inactive", "retired"],
      default: "active",
    },

    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

const Asset = mongoose.model<IAsset>("Asset", assetSchema);

export default Asset;
