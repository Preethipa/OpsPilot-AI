
import mongoose from "mongoose";

import WorkOrderActivity, {
  type WorkOrderActivityType,
  type IWorkOrderActivityChange,
} from "../models/WorkOrderActivity";

import User from "../models/User";
import type { UserDocument } from "../models/User";

interface LogWorkOrderActivityParams {
  workOrderId: string;
  action: WorkOrderActivityType;
  description: string;
  performedBy: UserDocument;
  changes?: IWorkOrderActivityChange[];
}

const resolveTechnicianNames = async (
  changes: IWorkOrderActivityChange[]
): Promise<IWorkOrderActivityChange[]> => {
  return Promise.all(
    changes.map(async (change): Promise<IWorkOrderActivityChange> => {
      if (change.field !== "assignedTechnician") {
        return change;
      }

      const resolveName = async (
        value?: string
      ): Promise<string | undefined> => {
        if (!value || value === "Unassigned" || value === "—") {
          return value;
        }

        if (!mongoose.Types.ObjectId.isValid(value)) {
          return value;
        }

        const technician = await User.findById(value).select("name");

        return technician?.name ?? value;
      };

      const oldValue = await resolveName(change.oldValue);
      const newValue = await resolveName(change.newValue);

      return {
        field: change.field,
        ...(oldValue !== undefined && { oldValue }),
        ...(newValue !== undefined && { newValue }),
      };
    })
  );
};

export const logWorkOrderActivity = async ({
  workOrderId,
  action,
  description,
  performedBy,
  changes = [],
}: LogWorkOrderActivityParams): Promise<void> => {
  const resolvedChanges = await resolveTechnicianNames(changes);

  await WorkOrderActivity.create({
    workOrder: new mongoose.Types.ObjectId(workOrderId),
    action,
    description,
    performedBy: performedBy._id,
    performedByName: performedBy.name,
    performedByRole: performedBy.role,
    changes: resolvedChanges,
  });
};
