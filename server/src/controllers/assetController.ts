
import { z } from "zod";
import mongoose from "mongoose";
import type { Request, Response } from "express";

import Asset from "../models/Asset";
import Customer from "../models/Customer";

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

  assetCode: z.string().trim().min(2, "Asset code is required"),

  customer: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid customer ID"
  ),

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
      assetCode,
      customer,
      category,
      manufacturer,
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

    // Check duplicate asset code
    const existingAsset = await Asset.findOne({
      assetCode: assetCode.toUpperCase(),
    });

    if (existingAsset) {
      res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
      return;
    }

    // Create asset
    const asset = await Asset.create({
      assetName,
      assetCode,
      customer,
      category,
      manufacturer,
      model,
      serialNumber,
      purchaseDate,
      warrantyExpiry,
      location,
      description,
      createdBy: req.user._id,
    });

    const populatedAsset = await Asset.findById(asset._id)
      .populate("customer", "customerName companyName email phone")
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
export const getAssets = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const assets = await Asset.find()
      .populate("customer", "customerName companyName email phone")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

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

    const asset = await Asset.findById(id)
      .populate("customer", "customerName companyName email phone")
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

    // Normalize asset code
    if (updateData.assetCode) {
      updateData.assetCode = updateData.assetCode.toUpperCase();

      // Exclude the current asset when checking duplicates
      const existingAsset = await Asset.findOne({
        assetCode: updateData.assetCode,
        _id: { $ne: id },
      });

      if (existingAsset) {
        res.status(409).json({
          success: false,
          message: "Asset code already exists",
        });
        return;
      }
    }

    // Check customer existence if customer is being updated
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
    }

    const asset = await Asset.findByIdAndUpdate(
      id,
      { $set: updateData },
      {
        new: true,
        runValidators: true,
      }
    )
      .populate("customer", "customerName companyName email phone")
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

    const asset = await Asset.findByIdAndUpdate(
      id,
      { status: validation.data.status },
      { new: true, runValidators: true }
    );

    if (!asset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Asset status updated successfully",
      asset,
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

    const asset = await Asset.findByIdAndDelete(id);

    if (!asset) {
      res.status(404).json({
        success: false,
        message: "Asset not found",
      });
      return;
    }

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
