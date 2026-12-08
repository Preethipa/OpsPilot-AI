
import mongoose from "mongoose";
import WorkOrderActivity, {
  type WorkOrderActivityType,
  type IWorkOrderActivityChange,
} from "../models/WorkOrderActivity";
import type { UserDocument } from "../models/User";

interface LogWorkOrderActivityParams {
  workOrderId: string;
  action: WorkOrderActivityType;
  description: string;
  performedBy: UserDocument;
  changes?: IWorkOrderActivityChange[];
}

export const logWorkOrderActivity = async ({
  workOrderId,
  action,
  description,
  performedBy,
  changes = [],
}: LogWorkOrderActivityParams): Promise<void> => {
  await WorkOrderActivity.create({
    workOrder: new mongoose.Types.ObjectId(workOrderId),
    action,
    description,
    performedBy: performedBy._id,
    performedByName: performedBy.name,
    performedByRole: performedBy.role,
    changes,
  });
};
