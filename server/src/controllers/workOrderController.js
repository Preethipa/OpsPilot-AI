
const { z } = require("zod");
const mongoose = require("mongoose");

const WorkOrder = require("../models/WorkOrder");
const Customer = require("../models/Customer");
const Asset = require("../models/Asset");
const User = require("../models/User");

// Validation schema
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

  assignedTechnician: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid technician ID"
  ).optional(),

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

// Generate a unique work order number
const generateWorkOrderNumber = () => {
  const date = new Date();
  const year = date.getFullYear();
  const randomNumber = Math.floor(100000 + Math.random() * 900000);

  return `WO-${year}-${Date.now()}-${randomNumber}`;
};

// CREATE WORK ORDER
const createWorkOrder = async (req, res) => {
  try {
    const validation = workOrderSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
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
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    if (!existingCustomer.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot create a work order for an inactive customer",
      });
    }

    // Check asset
    const existingAsset = await Asset.findById(asset);

    if (!existingAsset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    // Ensure asset belongs to the selected customer
    //This prevents accidentally creating a work order for Customer A using an asset belonging to Customer B.
    if (existingAsset.customer.toString() !== customer) {
      return res.status(400).json({
        success: false,
        message: "The selected asset does not belong to this customer",
      });
    }

    if (existingAsset.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Cannot create a work order for an inactive or unavailable asset",
      });
    }

    // Validate assigned technician, if provided
    if (assignedTechnician) {
      const technician = await User.findById(assignedTechnician);

      if (!technician) {
        return res.status(404).json({
          success: false,
          message: "Technician not found",
        });
      }
      //Only active users with the technician role can be assigned.
      if (technician.role !== "technician") {
        return res.status(400).json({
          success: false,
          message: "Selected user is not a technician",
        });
      }

      if (!technician.isActive) {
        return res.status(400).json({
          success: false,
          message: "Cannot assign work to an inactive technician",
        });
      }
    }

    // Generate work order number
    const workOrderNumber = generateWorkOrderNumber();

    const workOrder = await WorkOrder.create({
      workOrderNumber,
      title,
      description,
      customer,
      asset,
      assignedTechnician: assignedTechnician || null,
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

    return res.status(201).json({
      success: true,
      message: "Work order created successfully",
      workOrder: populatedWorkOrder,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Work order number already exists. Please try again.",
      });
    }

    console.error("Create work order error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL WORK ORDERS
const getWorkOrders = async (req, res) => {
  try {
    const filter = {};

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

    return res.status(200).json({
      success: true,
      count: workOrders.length,
      workOrders,
    });
  } catch (error) {
    console.error("Get work orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const getWorkOrderById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
    }

    const filter = { _id: id };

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
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    return res.status(200).json({
      success: true,
      workOrder,
    });
  } catch (error) {
    console.error("Get work order by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const updateWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
    }

    const updateSchema = workOrderSchema.partial();

    const validation = updateSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const updateData = validation.data;

    if (Object.keys(updateData).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
    }

    const existingWorkOrder = await WorkOrder.findById(id);

    if (!existingWorkOrder) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    // Prevent changing completed or cancelled work orders
    if (["completed", "cancelled"].includes(existingWorkOrder.status)) {
      return res.status(400).json({
        success: false,
        message: "Completed or cancelled work orders cannot be edited",
      });
    }

    const customerId = updateData.customer || existingWorkOrder.customer;
    const assetId = updateData.asset || existingWorkOrder.asset;

    // Validate customer
    const customer = await Customer.findById(customerId);

    if (!customer || !customer.isActive) {
      return res.status(400).json({
        success: false,
        message: "Customer does not exist or is inactive",
      });
    }

    // Validate asset and customer relationship
    const asset = await Asset.findById(assetId);

    if (!asset || asset.customer.toString() !== customerId.toString()) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset or asset does not belong to this customer",
      });
    }

    if (asset.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Selected asset is not active",
      });
    }

    // Validate technician if provided
    if (updateData.assignedTechnician) {
      const technician = await User.findById(
        updateData.assignedTechnician
      );

      if (
        !technician ||
        technician.role !== "technician" ||
        !technician.isActive
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive technician",
        });
      }
    }

    // Update status based on technician assignment
    if (updateData.assignedTechnician && existingWorkOrder.status === "open") {
      updateData.status = "assigned";
    }

    const workOrder = await WorkOrder.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer", "customerName companyName email phone")
      .populate("asset", "assetName assetCode category location status")
      .populate("assignedTechnician", "name email role")
      .populate("createdBy", "name email");

    return res.status(200).json({
      success: true,
      message: "Work order updated successfully",
      workOrder,
    });
  } catch (error) {
    console.error("Update work order error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const assignTechnician = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
    }

    const assignmentSchema = z.object({
      assignedTechnician: z.string().regex(
        /^[0-9a-fA-F]{24}$/,
        "Invalid technician ID"
      ),
    });

    const validation = assignmentSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Invalid technician ID",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    if (["completed", "cancelled"].includes(workOrder.status)) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign a completed or cancelled work order",
      });
    }

    const technician = await User.findById(
      validation.data.assignedTechnician
    );

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: "Technician not found",
      });
    }

    if (technician.role !== "technician") {
      return res.status(400).json({
        success: false,
        message: "Selected user is not a technician",
      });
    }

    if (!technician.isActive) {
      return res.status(400).json({
        success: false,
        message: "Cannot assign work to an inactive technician",
      });
    }

    workOrder.assignedTechnician = technician._id;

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

    return res.status(200).json({
      success: true,
      message: "Technician assigned successfully",
      workOrder,
    });
  } catch (error) {
    console.error("Assign technician error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const updateWorkOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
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
      return res.status(400).json({
        success: false,
        message: "Invalid work order status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    const newStatus = validation.data.status;
    const currentStatus = workOrder.status;

    // Technicians can only update their own assigned work orders
    if (
      req.user.role === "technician" &&
      workOrder.assignedTechnician?.toString() !== req.user._id.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You can only update your assigned work orders",
      });
    }

    // Define allowed transitions
    const allowedTransitions = {
      open: ["assigned", "cancelled"],
      assigned: ["in_progress", "cancelled"],
      in_progress: ["on_hold", "completed"],
      on_hold: ["in_progress", "cancelled"],
      completed: [],
      cancelled: [],
    };

    if (!allowedTransitions[currentStatus].includes(newStatus)) {
      return res.status(400).json({
        success: false,
        message: `Cannot change status from ${currentStatus} to ${newStatus}`,
      });
    }

    // Require an assigned technician before starting work
    if (newStatus === "in_progress" && !workOrder.assignedTechnician) {
      return res.status(400).json({
        success: false,
        message: "Assign a technician before starting work",
      });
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

    return res.status(200).json({
      success: true,
      message: "Work order status updated successfully",
      workOrder,
    });
  } catch (error) {
    console.error("Update work order status error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const deleteWorkOrder = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid work order ID",
      });
    }

    const workOrder = await WorkOrder.findById(id);

    if (!workOrder) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    if (workOrder.status === "in_progress") {
      return res.status(400).json({
        success: false,
        message: "Cannot delete a work order that is in progress",
      });
    }

    await WorkOrder.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "Work order deleted successfully",
    });
  } catch (error) {
    console.error("Delete work order error:", error);

    return res.status(500).json({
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
