
import mongoose, { Schema, Types } from "mongoose";
import type { UserRole } from "./User";

export type WorkOrderActivityType =
  | "created"
  | "updated"
  | "technician_assigned"
  | "status_changed";

export interface IWorkOrderActivityChange {
  field: string;
  oldValue?: string;
  newValue?: string;
}

export interface IWorkOrderActivity {
  workOrder: Types.ObjectId;
  action: WorkOrderActivityType;
  description: string;
  performedBy: Types.ObjectId;
  performedByName: string;
  performedByRole: UserRole;
  changes: IWorkOrderActivityChange[];
  createdAt: Date;
}

const activityChangeSchema = new Schema<IWorkOrderActivityChange>(
  {
    field: {
      type: String,
      required: true,
    },
    oldValue: {
      type: String,
    },
    newValue: {
      type: String,
    },
  },
  { _id: false }
);

const workOrderActivitySchema = new Schema<IWorkOrderActivity>(
  {
    workOrder: {
      type: Schema.Types.ObjectId,
      ref: "WorkOrder",
      required: true,
    },

    action: {
      type: String,
      enum: [
        "created",
        "updated",
        "technician_assigned",
        "status_changed",
      ],
      required: true,
    },

    description: {
      type: String,
      required: true,
      trim: true,
    },

    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Store snapshots so historical activities remain readable
    // even if a user's profile changes later.
    performedByName: {
      type: String,
      required: true,
    },

    performedByRole: {
      type: String,
      enum: ["admin", "manager", "technician"],
      required: true,
    },

    changes: {
      type: [activityChangeSchema],
      default: [],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Efficient chronological activity lookup per work order
workOrderActivitySchema.index({
  workOrder: 1,
  createdAt: -1,
});

const WorkOrderActivity = mongoose.model<IWorkOrderActivity>(
  "WorkOrderActivity",
  workOrderActivitySchema
);

export default WorkOrderActivity;
