
import type { Request, Response } from "express";
import mongoose, { Types } from "mongoose";
import { z } from "zod";

import WorkOrder from "../models/WorkOrder";
import Customer from "../models/Customer";
import Asset from "../models/Asset";
import User from "../models/User";

import type { IWorkOrder, WorkOrderStatus } from "../models/WorkOrder";

// ============================================
// VALIDATION SCHEMA
// ============================================

const workOrderSchema = z.object({
  title: z.string().trim().min(3, "Title must contain at least 3 characters"),

  description: z.string().trim().optional(),

  customer: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid customer ID"
  ),

  asset: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid asset ID"
  ),

  assignedTechnician: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid technician ID")
    .optional(),

  serviceType: z.enum([
    "installation",
    "maintenance",
    "repair",
    "inspection",
  ]),

  priority: z.enum(["low", "medium", "high", "urgent"]).optional(),

  scheduledDate: z.coerce.date().optional(),
  dueDate: z.coerce.date().optional(),
});

// ============================================
// HELPER FUNCTIONS
// ============================================

const generateWorkOrderNumber = (): string => {
  const date = new Date();
  const year = date.getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `WO-${year}-${Date.now()}-${randomNumber}`;
};

const isDuplicateKeyError = (
  error: unknown
): error is { code: number } => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: unknown }).code === 11000
  );
};

// ============================================
// CREATE WORK ORDER
// ============================================

export const createWorkOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized",
      });
      return;
    }

    const validation = workOrderSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const {
      title,
      description,
      customer,
      asset,
      assignedTechnician,
      serviceType,
      priority,
      scheduledDate,
      dueDate,
    } = validation.data;

    // Check customer
    const existingCustomer = await Customer.findById(customer);

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    if (!existingCustomer.isActive) {
      res.status(400).json({
        success: false,
        message: "Cannot create a work order for an inactive customer",
      });
      return;
    }

    // Check asset
    const existingAsset = await Asset.findById(asset);

    if (!existingAsset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    // Ensure asset belongs to selected customer
    if (existingAsset.customer.toString() !== customer) {
      res.status(400).json({
        success: false,
        message: "The selected asset does not belong to this customer",
      });
      return;
    }

    if (existingAsset.status !== "active") {
      res.status(400).json({
        success: false,
        message:
          "Cannot create a work order for an inactive or unavailable asset",
      });
      return;
    }

    // Validate assigned technician
    if (assignedTechnician) {
      const technician = await User.findById(assignedTechnician);

      if (!technician) {
        res.status(404).json({
          success: false,
          message: "Technician not found",
        });
        return;
      }

      if (technician.role !== "technician") {
        res.status(400).json({
          success: false,
          message: "Selected user is not a technician",
        });
        return;
      }

      if (!technician.isActive) {
        res.status(400).json({
          success: false,
          message: "Cannot assign work to an inactive technician",
        });
        return;
      }
    }

    const workOrderNumber = generateWorkOrderNumber();

    const workOrder = await WorkOrder.create({
      workOrderNumber,
      title,
      description,
      customer: new Types.ObjectId(customer),
      asset: new Types.ObjectId(asset),
      assignedTechnician: assignedTechnician
        ? new Types.ObjectId(assignedTechnician)
        : null,
      serviceType,
      priority: priority || "medium",
      scheduledDate,
      dueDate,
      status: assignedTechnician ? "assigned" : "open",
      createdBy: req.user._id,
    });

    const populatedWorkOrder = await WorkOrder.findById(workOrder._id)
      .populate("customer", "customerName companyName email phone")
      .populate("asset", "assetName assetCode category location status")
      .populate("assignedTechnician", "name email role")
      .populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "Work order created successfully",
      workOrder: populatedWorkOrder,
    });
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "Work order number already exists. Please try again.",
      });
      return;
    }

    console.error("Create work order error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// GET ALL WORK ORDERS
// ============================================

export const getWorkOrders = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized",
      });
      return;
    }

    const filter: Record<string, unknown> = {};

    // Technicians can only see their assigned work orders
    if (req.user.role === "technician") {
      filter.assignedTechnician = req.user._id;
    }

    const workOrders = await WorkOrder.find(filter)
      .populate("customer", "customerName companyName email phone")
      .populate("asset", "assetName assetCode category location status")
      .populate("assignedTechnician", "name email role")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: workOrders.length,
      workOrders,
    });
  } catch (error: unknown) {
    console.error("Get work orders error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// GET WORK ORDER BY ID
// ============================================

export const getWorkOrderById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
      return;
    }

    const filter: Record<string, unknown> = {
      _id: id,
    };

    // Technicians can only view their assigned work orders
    if (req.user.role === "technician") {
      filter.assignedTechnician = req.user._id;
    }

    const workOrder = await WorkOrder.findOne(filter)
      .populate("customer", "customerName companyName email phone")
      .populate("asset", "assetName assetCode category location status")
      .populate("assignedTechnician", "name email role")
      .populate("createdBy", "name email");

    if (!workOrder) {
      res.status(404).json({
        success: false,
        message: "Work order not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      workOrder,
    });
  } catch (error: unknown) {
    console.error("Get work order by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// UPDATE WORK ORDER
// ============================================

export const updateWorkOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
      return;
    }

    const updateSchema = workOrderSchema.partial();

    const validation = updateSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const updateData = validation.data;

    if (Object.keys(updateData).length === 0) {
      res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
      return;
    }

    const existingWorkOrder = await WorkOrder.findById(id);

    if (!existingWorkOrder) {
      res.status(404).json({
        success: false,
        message: "Work order not found",
      });
      return;
    }

    // Prevent editing completed or cancelled work orders
    if (["completed", "cancelled"].includes(existingWorkOrder.status)) {
      res.status(400).json({
        success: false,
        message: "Completed or cancelled work orders cannot be edited",
      });
      return;
    }

    const customerId = updateData.customer
      ? new Types.ObjectId(updateData.customer)
      : existingWorkOrder.customer;

    const assetId = updateData.asset
      ? new Types.ObjectId(updateData.asset)
      : existingWorkOrder.asset;

    // Validate customer
    const customer = await Customer.findById(customerId);

    if (!customer || !customer.isActive) {
      res.status(400).json({
        success: false,
        message: "Customer does not exist or is inactive",
      });
      return;
    }

    // Validate asset and customer relationship
    const asset = await Asset.findById(assetId);

    if (
      !asset ||
      asset.customer.toString() !== customerId.toString()
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid asset or asset does not belong to this customer",
      });
      return;
    }

    if (asset.status !== "active") {
      res.status(400).json({
        success: false,
        message: "Selected asset is not active",
      });
      return;
    }

    // Validate technician
    if (updateData.assignedTechnician) {
      const technician = await User.findById(
        updateData.assignedTechnician
      );

      if (
        !technician ||
        technician.role !== "technician" ||
        !technician.isActive
      ) {
        res.status(400).json({
          success: false,
          message: "Invalid or inactive technician",
        });
        return;
      }
    }

    const updateFields: Record<string, unknown> = {
      ...updateData,
    };
    
    //contains the customer ID received from the request.
    if (updateData.customer) { //checks whether a customer ID was provided.
      updateFields.customer = new Types.ObjectId(updateData.customer);
    }

    if (updateData.asset) {
      updateFields.asset = new Types.ObjectId(updateData.asset);
    }

    if (updateData.assignedTechnician) {
      updateFields.assignedTechnician = new Types.ObjectId( //converts the string into a MongoDB ObjectId.
        updateData.assignedTechnician
      );
    }

    // Update status when technician is assigned
    if (
      updateData.assignedTechnician &&
      existingWorkOrder.status === "open"
    ) {
      updateFields.status = "assigned";
    }

    const workOrder = await WorkOrder.findByIdAndUpdate(
      id,
      { $set: updateFields } as mongoose.UpdateQuery<IWorkOrder>,
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer", "customerName companyName email phone")
      .populate("asset", "assetName assetCode category location status")
      .populate("assignedTechnician", "name email role")
      .populate("createdBy", "name email");

    res.status(200).json({
      success: true,
      message: "Work order updated successfully",
      workOrder,
    });
  } catch (error: unknown) {
    console.error("Update work order error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// ASSIGN TECHNICIAN
// ============================================

export const assignTechnician = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
      return;
    }

    const assignmentSchema = z.object({
      assignedTechnician: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid technician ID"
      ),
    });

    const validation = assignmentSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid technician ID",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      res.status(404).json({
        success: false,
        message: "Work order not found",
      });
      return;
    }

    if (["completed", "cancelled"].includes(workOrder.status)) {
      res.status(400).json({
        success: false,
        message: "Cannot assign a completed or cancelled work order",
      });
      return;
    }

    const technician = await User.findById(
      validation.data.assignedTechnician
    );

    if (!technician) {
      res.status(404).json({
        success: false,
        message: "Technician not found",
      });
      return;
    }

    if (technician.role !== "technician") {
      res.status(400).json({
        success: false,
        message: "Selected user is not a technician",
      });
      return;
    }

    if (!technician.isActive) {
      res.status(400).json({
        success: false,
        message: "Cannot assign work to an inactive technician",
      });
      return;
    }

    workOrder.assignedTechnician = technician._id as Types.ObjectId;

    if (workOrder.status === "open") {
      workOrder.status = "assigned";
    }

    await workOrder.save();

    await workOrder.populate([
      { path: "customer", select: "customerName companyName" },
      { path: "asset", select: "assetName assetCode" },
      { path: "assignedTechnician", select: "name email role" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(200).json({
      success: true,
      message: "Technician assigned successfully",
      workOrder,
    });
  } catch (error: unknown) {
    console.error("Assign technician error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// UPDATE WORK ORDER STATUS
// ============================================

//open → assigned → in_progress → on_hold → in_progress → completed
export const updateWorkOrderStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Not authorized",
      });
      return;
    }

    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
      return;
    }

    const statusSchema = z.object({
      status: z.enum([
        "open",
        "assigned",
        "in_progress",
        "on_hold",
        "completed",
        "cancelled",
      ]),
    });

    const validation = statusSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid work order status",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      res.status(404).json({
        success: false,
        message: "Work order not found",
      });
      return;
    }

    const newStatus = validation.data.status;
    const currentStatus = workOrder.status;

    // Technicians can only update their own assigned work orders
    if (
      req.user.role === "technician" &&
      workOrder.assignedTechnician?.toString() !==
      req.user._id.toString()
    ) {
      res.status(403).json({
        success: false,
        message: "You can only update your assigned work orders",
      });
      return;
    }

    // Allowed status transitions
    const allowedTransitions: Record<
      WorkOrderStatus,
      WorkOrderStatus[]
    > = {
      open: ["assigned", "cancelled"],
      assigned: ["in_progress", "cancelled"],
      in_progress: ["on_hold", "completed"],
      on_hold: ["in_progress", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      res.status(400).json({
        success: false,
        message: `Cannot change status from ${currentStatus} to ${newStatus}`,
      });
      return;
    }

    // Require assigned technician before starting work
    if (newStatus === "in_progress" && !workOrder.assignedTechnician) {
      res.status(400).json({
        success: false,
        message: "Assign a technician before starting work",
      });
      return;
    }

    // Update completion date
    if (newStatus === "completed") {
      workOrder.completedAt = new Date();
    }

    workOrder.status = newStatus;

    await workOrder.save();

    await workOrder.populate([
      { path: "customer", select: "customerName companyName" },
      { path: "asset", select: "assetName assetCode" },
      { path: "assignedTechnician", select: "name email role" },
      { path: "createdBy", select: "name email" },
    ]);

    res.status(200).json({
      success: true,
      message: "Work order status updated successfully",
      workOrder,
    });
  } catch (error: unknown) {
    console.error("Update work order status error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// ============================================
// DELETE WORK ORDER
// ============================================

export const deleteWorkOrder = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
      return;
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      res.status(404).json({
        success: false,
        message: "Work order not found",
      });
      return;
    }

    if (workOrder.status === "in_progress") {
      res.status(400).json({
        success: false,
        message: "Cannot delete a work order that is in progress",
      });
      return;
    }

    await WorkOrder.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Work order deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete work order error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createWorkOrder,
  getWorkOrders,
  getWorkOrderById,
  updateWorkOrder,
  assignTechnician,
  updateWorkOrderStatus,
  deleteWorkOrder
};
