
const { z } = require("zod");
const mongoose = require("mongoose");

const Asset = require("../models/Asset");
const Customer = require("../models/Customer");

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
const createAsset = async (req, res) => {
  try {
    const validation = assetSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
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
      return res.status(404).json({
        success: false,
        message: "Customer not found",
      });
    }

    // Check duplicate asset code
    const existingAsset = await Asset.findOne({ //We don't want an asset to reference a customer that doesn't exist.
      assetCode: assetCode.toUpperCase(),
    });

    if (existingAsset) { //Every asset must have a unique internal code, such as AST-001.
      return res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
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

    //This returns customer details rather than only the MongoDB ObjectId.
    const populatedAsset = await Asset.findById(asset._id)
      .populate("customer", "customerName companyName email phone")
      .populate("createdBy", "name email");

    return res.status(201).json({
      success: true,
      message: "Asset created successfully",
      asset: populatedAsset,
    });
  } catch (error) {
    // Handle duplicate asset code race condition
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
    }

    console.error("Create asset error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL ASSETS
const getAssets = async (req, res) => {
  try {
    const assets = await Asset.find()
      .populate("customer", "customerName companyName email phone")
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: assets.length,
      assets,
    });
  } catch (error) {
    console.error("Get assets error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const getAssetById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const asset = await Asset.findById(id)
      .populate("customer", "customerName companyName email phone")
      .populate("createdBy", "name email");

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    return res.status(200).json({
      success: true,
      asset,
    });
  } catch (error) {
    console.error("Get asset by ID error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

const updateAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const validation = assetSchema.partial().safeParse(req.body);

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

    // Normalize asset code
    if (updateData.assetCode) {
      updateData.assetCode = updateData.assetCode.toUpperCase();

      // Check whether another asset already uses this code
      const existingAsset = await Asset.findOne({
        assetCode: updateData.assetCode,
        _id: { $ne: id },
      });

      if (existingAsset) {
        return res.status(409).json({
          success: false,
          message: "Asset code already exists",
        });
      }
    }

    // Check customer existence if customer is being updated
    if (updateData.customer) {
      const existingCustomer = await Customer.findById(
        updateData.customer
      );

      if (!existingCustomer) {
        return res.status(404).json({
          success: false,
          message: "Customer not found",
        });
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
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Asset updated successfully",
      asset,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "Asset code already exists",
      });
    }

    console.error("Update asset error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const updateAssetStatus = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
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
      return res.status(400).json({
        success: false,
        message: "Invalid asset status",
        errors: validation.error.flatten().fieldErrors,
      });
    }

    const asset = await Asset.findByIdAndUpdate(
      id,
      { status: validation.data.status },
      { new: true, runValidators: true }
    );

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Asset status updated successfully",
      asset,
    });
  } catch (error) {
    console.error("Update asset status error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


const deleteAsset = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid asset ID",
      });
    }

    const asset = await Asset.findByIdAndDelete(id);

    if (!asset) {
      return res.status(404).json({
        success: false,
        message: "Asset not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Asset deleted successfully",
    });
  } catch (error) {
    console.error("Delete asset error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};


module.exports = {
  createAsset,
  getAssets,
  getAssetById,
  updateAsset,
  updateAssetStatus,
  deleteAsset
};
