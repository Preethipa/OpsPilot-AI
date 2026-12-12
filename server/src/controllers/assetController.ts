
import { z } from "zod";
import mongoose from "mongoose";
import type { Request, Response } from "express";

import Asset from "../models/Asset";
import Customer from "../models/Customer";
import WorkOrder from "../models/WorkOrder";
import Counter from "../models/Counter";
import { generateAssetCode } from "../utils/generateAssetCode";
import User from "../models/User";

// Check MongoDB duplicate key error
const isDuplicateKeyError = (
  error: unknown
): error is { code: number } => {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
};

// Asset validation schema
const assetSchema = z.object({
  assetName: z.string().trim().min(2, "Asset name is required"),

  customer: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid customer ID"
  ),

  assignedTechnician: z
  .string()
  .regex(/^[0-9a-fA-F]{24}$/, "Invalid technician ID")
  .nullable()
  .optional(),

  category: z.string().trim().min(2, "Category is required"),

  manufacturer: z.string().trim().optional(),
  model: z.string().trim().optional(),
  serialNumber: z.string().trim().optional(),

  purchaseDate: z.coerce.date().optional(),
  warrantyExpiry: z.coerce.date().optional(),

  location: z.string().trim().optional(),
  description: z.string().trim().optional(),
  
});



// CREATE ASSET

export const createAsset = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    // Prevent manually supplied asset codes
    if ("assetCode" in req.body) {
      res.status(400).json({
        success: false,
        message: "Asset code is generated automatically. Do not provide it.",
      });
      return;
    }

    const validation = assetSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const {
      assetName,
      customer,
      category,
      manufacturer,
      assignedTechnician,
      model,
      serialNumber,
      purchaseDate,
      warrantyExpiry,
      location,
      description,
    } = validation.data;

    // Check whether customer exists
    const existingCustomer = await Customer.findById(customer);

    if (!existingCustomer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    // Prevent asset creation for inactive customers
    if (!existingCustomer.isActive) {
      res.status(400).json({
        success: false,
        message: "Cannot create an asset for an inactive customer.",
      });
      return;
    }

    // Validate assigned technician
    if (assignedTechnician) {
      const technician = await User.findOne({
        _id: assignedTechnician,
        role: "technician",
        isActive: true,
      }).select("_id");

      if (!technician) {
        res.status(400).json({
          success: false,
          message: "Selected technician is invalid or inactive.",
        });
        return;
      }
    }

    // Generate unique asset code
    const assetCode = await generateAssetCode();

    // Create asset
    const asset = await Asset.create({
      assetName,
      assetCode,
      customer,
      category,
      manufacturer,
      assignedTechnician: assignedTechnician || undefined,
      model,
      serialNumber,
      purchaseDate,
      warrantyExpiry,
      location,
      description,
      createdBy: req.user._id,
    });

    // Populate related information
    const populatedAsset = await Asset.findById(asset._id)
      .populate("customer", "customerName companyName email phone")
      .populate("assignedTechnician", "name email")
      .populate("createdBy", "name email");

    res.status(201).json({
      success: true,
      message: "Asset created successfully",
      asset: populatedAsset,
    });
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
      return;
    }

    console.error("Create asset error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL ASSETS
// GET ALL ASSETS
export const getAssets = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    let assets;

    if (req.user.role === "technician") {
      // Find assets linked to work orders assigned to this technician
      const assignedAssetIds = await WorkOrder.distinct("asset", {
        assignedTechnician: req.user._id,
      });

      assets = await Asset.find({
        _id: { $in: assignedAssetIds },
      })
        .populate("customer", "customerName companyName email phone")
        .populate("assignedTechnician", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    } else {
      // Admin and Manager can view all assets
      assets = await Asset.find()
        .populate("customer", "customerName companyName email phone")
        .populate("assignedTechnician", "name email")
        .populate("createdBy", "name email")
        .sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      count: assets.length,
      assets,
    });
  } catch (error: unknown) {
    console.error("Get assets error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ASSET BY ID
// GET ASSET BY ID
export const getAssetById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
      return;
    }

    if (!req.user) {
      res.status(401).json({
        success: false,
        message: "Authentication required.",
      });
      return;
    }

    const asset = await Asset.findById(id)
      .populate("customer", "customerName companyName email phone")
      .populate("assignedTechnician", "name email")
      .populate("createdBy", "name email");

    if (!asset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    // Technicians can only access assets linked to their assigned work orders
    if (req.user.role === "technician") {
      const assignedWorkOrder = await WorkOrder.exists({
        asset: asset._id,
        assignedTechnician: req.user._id,
      });

      if (!assignedWorkOrder) {
        res.status(403).json({
          success: false,
          message: "You do not have permission to access this asset.",
        });
        return;
      }
    }

    res.status(200).json({
      success: true,
      asset,
    });
  } catch (error: unknown) {
    console.error("Get asset by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE ASSET
export const updateAsset = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
      return;
    }

    const existingAsset = await Asset.findById(id);

    if (!existingAsset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    // Prevent editing retired assets
    if (existingAsset.status === "retired") {
      res.status(400).json({
        success: false,
        message: "Retired assets cannot be edited.",
      });
      return;
    }

    const validation = assetSchema.partial().safeParse(req.body);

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

    // Prevent modification of the automatically generated asset code
    if ("assetCode" in req.body) {
      res.status(400).json({
        success: false,
        message: "Asset code cannot be modified.",
      });
      return;
    }

    // Check customer existence and active status
    if (updateData.customer) {
      const existingCustomer = await Customer.findById(
        updateData.customer
      );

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
          message: "Cannot assign an asset to an inactive customer.",
        });
        return;
      }
    }

    // Validate assigned technician when the field is provided
    if (updateData.assignedTechnician) {
      const technician = await User.findOne({
        _id: updateData.assignedTechnician,
        role: "technician",
        isActive: true,
      }).select("_id");

      if (!technician) {
        res.status(400).json({
          success: false,
          message: "Selected technician is invalid or inactive.",
        });
        return;
      }
    }

    // null is allowed to clear the technician assignment
    const asset = await Asset.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer", "customerName companyName email phone")
      .populate("assignedTechnician", "name email")
      .populate("createdBy", "name email");

    if (!asset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Asset updated successfully",
      asset,
    });
  } catch (error: unknown) {
    if (isDuplicateKeyError(error)) {
      res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
      return;
    }

    console.error("Update asset error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE ASSET STATUS
export const updateAssetStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
      return;
    }

    const statusSchema = z.object({
      status: z.enum([
        "active",
        "under_maintenance",
        "inactive",
        "retired",
      ]),
    });

    const validation = statusSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Invalid asset status",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    // FIND EXISTING ASSET
    const existingAsset = await Asset.findById(id);

    if (!existingAsset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    // PREVENT UPDATES TO RETIRED ASSETS
    if (existingAsset.status === "retired") {
      res.status(400).json({
        success: false,
        message: "Retired assets cannot be updated.",
      });
      return;
    }

    // PREVENT UNNECESSARY STATUS UPDATES
    if (existingAsset.status === validation.data.status) {
      res.status(200).json({
        success: true,
        message: "Asset status is already up to date.",
        asset: existingAsset,
      });
      return;
    }

    const updatedAsset = await Asset.findByIdAndUpdate(
      id,
      { status: validation.data.status },
      { new: true, runValidators: true }
    );

    if (!updatedAsset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Asset status updated successfully",
      asset: updatedAsset,
    });
  } catch (error: unknown) {
    console.error("Update asset status error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE ASSET
export const deleteAsset = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (
      typeof id !== "string" ||
      !mongoose.Types.ObjectId.isValid(id)
    ) {
      res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
      return;
    }

    const asset = await Asset.findById(id);

    if (!asset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    // Check whether asset is linked to any work orders
    const linkedWorkOrder = await WorkOrder.exists({
      asset: asset._id,
    });

    if (linkedWorkOrder) {
      res.status(409).json({
        success: false,
        message:
          "This asset cannot be deleted because it is linked to one or more work orders.",
      });
      return;
    }

    await Asset.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete asset error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

