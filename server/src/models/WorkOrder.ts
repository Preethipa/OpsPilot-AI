
import mongoose, { Schema, Types } from "mongoose";

export type ServiceType =
  | "installation"
  | "maintenance"
  | "repair"
  | "inspection";

export type WorkOrderPriority =
  | "low"
  | "medium"
  | "high"
  | "urgent";

export type WorkOrderStatus =
  | "open"
  | "assigned"
  | "in_progress"
  | "on_hold"
  | "completed"
  | "cancelled";

export interface IWorkOrder {
  workOrderNumber: string;
  title: string;
  description?: string | undefined;
  customer: Types.ObjectId;
  asset: Types.ObjectId;
  assignedTechnician: Types.ObjectId | null;
  serviceType: ServiceType;
  priority: WorkOrderPriority;
  status: WorkOrderStatus;
  scheduledDate?: Date | undefined;
  dueDate?: Date | undefined;
  completedAt: Date | null;
  createdBy: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const workOrderSchema = new Schema<IWorkOrder>(
  {
    workOrderNumber: {
      type: String,
      required: [true, "Work order number is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },

    title: {
      type: String,
      required: [true, "Work order title is required"],
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    customer: {
      type: Schema.Types.ObjectId,
      ref: "Customer",
      required: [true, "Customer is required"],
    },

    asset: {
      type: Schema.Types.ObjectId,
      ref: "Asset",
      required: [true, "Asset is required"],
    },

    assignedTechnician: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },

    serviceType: {
      type: String,
      enum: ["installation", "maintenance", "repair", "inspection"],
      required: [true, "Service type is required"],
    },

    priority: {
      type: String,
      enum: ["low", "medium", "high", "urgent"],
      default: "medium",
    },

    status: {
      type: String,
      enum: [
        "open",
        "assigned",
        "in_progress",
        "on_hold",
        "completed",
        "cancelled",
      ],
      default: "open",
    },

    scheduledDate: {
      type: Date,
    },

    dueDate: {
      type: Date,
    },

    completedAt: {
      type: Date,
      default: null,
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

const WorkOrder = mongoose.model<IWorkOrder>(
  "WorkOrder",
  workOrderSchema
);

export default WorkOrder;
