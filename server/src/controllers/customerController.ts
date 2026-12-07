
import { z } from "zod";
import mongoose from "mongoose";
import type { Request, Response } from "express";
import Customer from "../models/Customer";

// Validation schema
const customerSchema = z.object({
  customerName: z
    .string()
    .trim()
    .min(2, "Customer name must contain at least 2 characters"),

  companyName: z.string().trim().optional(),

  email: z
    .string()
    .trim()
    .email("Invalid email address")
    .optional()
    .or(z.literal("")),

  phone: z.string().trim().optional(),

  customerType: z.enum(["individual", "business"]).optional(),

  address: z.object({
    street: z.string().trim().optional(),
    city: z.string().trim().optional(),
    state: z.string().trim().optional(),
    postalCode: z.string().trim().optional(),
    country: z.string().trim().optional(),
  }).optional(),

  notes: z.string().trim().optional(),
});

// CREATE CUSTOMER
export const createCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const validation = customerSchema.safeParse(req.body);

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

    const customer = await Customer.create({
      ...validation.data,
      createdBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Customer created successfully",
      customer,
    });
  } catch (error: unknown) {
    console.error("Create customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET ALL CUSTOMERS
export const getCustomers = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const customers = await Customer.find()
      .populate("createdBy", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: customers.length,
      customers,
    });
  } catch (error: unknown) {
    console.error("Get customers error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// GET CUSTOMER BY ID
export const getCustomerById = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
      return;
    }

    const customer = await Customer.findById(id)
      .populate("createdBy", "name email");

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      customer,
    });
  } catch (error: unknown) {
    console.error("Get customer by ID error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE CUSTOMER
export const updateCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
      return;
    }

    const updateSchema = customerSchema.partial();

    const validation = updateSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.flatten().fieldErrors,
      });
      return;
    }

    if (Object.keys(validation.data).length === 0) {
      res.status(400).json({
        success: false,
        message: "Please provide at least one field to update",
      });
      return;
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      { $set: validation.data },
      {
        new: true,
        runValidators: true,
      }
    ).populate("createdBy", "name email");

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Customer updated successfully",
      customer,
    });
  } catch (error: unknown) {
    console.error("Update customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// UPDATE CUSTOMER STATUS
export const updateCustomerStatus = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
      return;
    }

    const statusSchema = z.object({
      isActive: z.boolean(),
    });

    const validation = statusSchema.safeParse(req.body);

    if (!validation.success) {
      res.status(400).json({
        success: false,
        message: "Please provide a valid isActive value",
      });
      return;
    }

    const customer = await Customer.findByIdAndUpdate(
      id,
      { isActive: validation.data.isActive },
      { new: true, runValidators: true }
    );

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: `Customer ${customer.isActive ? "activated" : "deactivated"} successfully`,
      customer,
    });
  } catch (error: unknown) {
    console.error("Update customer status error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// DELETE CUSTOMER
export const deleteCustomer = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const id = req.params.id;

    if (!id || typeof id !== "string" || !mongoose.Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid customer ID",
      });
      return;
    }

    const customer = await Customer.findByIdAndDelete(id);

    if (!customer) {
      res.status(404).json({
        success: false,
        message: "Customer not found",
      });
      return;
    }

    res.status(200).json({
      success: true,
      message: "Customer deleted successfully",
    });
  } catch (error: unknown) {
    console.error("Delete customer error:", error);

    res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};
