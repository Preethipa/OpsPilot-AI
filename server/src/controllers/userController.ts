
import type { Request, Response } from "express";
import mongoose from "mongoose";

import User, { UserRole } from "../models/User";
import WorkOrder from "../models/WorkOrder";
import Counter from "../models/Counter";

// --------------------------------------------------
// CONSTANTS & HELPERS
// --------------------------------------------------

const activeWorkOrderStatuses = [
  "assigned",
  "in_progress",
  "on_hold",
] as const;

const isValidId = (id: string): boolean =>
  mongoose.Types.ObjectId.isValid(id);

const getParamId = (req: Request): string =>
  String(req.params.id ?? "");

const isDuplicateKeyError = (error: unknown): boolean =>
  typeof error === "object" &&
  error !== null &&
  "code" in error &&
  (error as { code?: number }).code === 11000;

// --------------------------------------------------
// GENERATE TECHNICIAN ID
// --------------------------------------------------

const generateTechnicianId = async (): Promise<string> => {
  const counterId = "technicianId";

  const existingCounter = await Counter.findById(counterId)
    .select("sequence")
    .lean();

  if (!existingCounter) {
    const existingTechnicians = await User.find({
      role: "technician",
      employeeId: /^TECH-\d+$/i,
    })
      .select("employeeId")
      .lean();

    const highestExistingNumber = existingTechnicians.reduce(
      (highest, technician) => {
        const match = technician.employeeId?.match(/^TECH-(\d+)$/i);
        const number = match ? Number(match[1]) : 0;

        return Math.max(highest, number);
      },
      0
    );

    try {
      await Counter.create({
        _id: counterId,
        sequence: highestExistingNumber,
      });
    } catch (error) {
      // Another concurrent request may have initialized the counter.
      if (!isDuplicateKeyError(error)) {
        throw error;
      }
    }
  }

  const counter = await Counter.findByIdAndUpdate(
    counterId,
    { $inc: { sequence: 1 } },
    { new: true }
  );

  if (!counter) {
    throw new Error("Failed to generate technician ID.");
  }

  return `TECH-${String(counter.sequence).padStart(3, "0")}`;
};

// --------------------------------------------------
// TECHNICIAN INPUT SANITIZATION
// --------------------------------------------------

const safeUserFields = [
  "name",
  "email",
  "phone",
  "specialization",
  "skills",
  "experienceYears",
  "joiningDate",
  "notes",
] as const;

const sanitizeTechnicianInput = (
  body: Record<string, unknown>
) => {
  const data: Record<string, unknown> = {};

  for (const field of safeUserFields) {
    if (body[field] !== undefined) {
      data[field] = body[field];
    }
  }

  if (typeof data.name === "string") {
    data.name = data.name.trim();
  }

  if (typeof data.email === "string") {
    data.email = data.email.trim().toLowerCase();
  }

  if (typeof data.skills === "string") {
    data.skills = data.skills
      .split(",")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  if (Array.isArray(data.skills)) {
    data.skills = data.skills
      .filter((skill): skill is string => typeof skill === "string")
      .map((skill) => skill.trim())
      .filter(Boolean);
  }

  if (data.experienceYears !== undefined) {
    data.experienceYears = Number(data.experienceYears);
  }

  if (data.joiningDate === "") {
    delete data.joiningDate;
  }

  return data;
};

// --------------------------------------------------
// TECHNICIAN INPUT VALIDATION
// --------------------------------------------------

const validateTechnicianInput = (
  data: Record<string, unknown>,
  creating = false
) => {
  if (creating && !data.name) {
    return "Technician name is required.";
  }

  if (creating && !data.email) {
    return "Email address is required.";
  }

  if (
    data.name !== undefined &&
    (typeof data.name !== "string" ||
      data.name.trim().length < 2)
  ) {
    return "Name must contain at least 2 characters.";
  }

  if (
    data.email !== undefined &&
    (typeof data.email !== "string" ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email))
  ) {
    return "Please provide a valid email address.";
  }

  if (
    data.experienceYears !== undefined &&
    (!Number.isFinite(data.experienceYears) ||
      Number(data.experienceYears) < 0)
  ) {
    return "Experience years must be zero or greater.";
  }

  if (
    data.skills !== undefined &&
    (!Array.isArray(data.skills) ||
      data.skills.some((skill) => typeof skill !== "string"))
  ) {
    return "Skills must be a list of text values.";
  }

  if (
    data.joiningDate !== undefined &&
    Number.isNaN(new Date(String(data.joiningDate)).getTime())
  ) {
    return "Please provide a valid joining date.";
  }

  return null;
};

// --------------------------------------------------
// GET /users
// ADMIN ONLY
// --------------------------------------------------

export const getUsers = async (
  _req: Request,
  res: Response
) => {
  try {
    const users = await User.find()
      .select("-password")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get users error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch users.",
    });
  }
};

// --------------------------------------------------
// GET /users/technicians
// ADMIN AND MANAGER
// --------------------------------------------------

export const getTechnicians = async (
  req: Request,
  res: Response
) => {
  try {
    const { status, search, sort = "newest" } = req.query;

    const filter: Record<string, unknown> = {
      role: "technician",
    };

    if (status === "active") {
      filter.isActive = true;
    }

    if (status === "inactive") {
      filter.isActive = false;
    }

    if (typeof search === "string" && search.trim()) {
      const searchRegex = new RegExp(
        search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
        "i"
      );

      filter.$or = [
        { name: searchRegex },
        { email: searchRegex },
        { employeeId: searchRegex },
        { specialization: searchRegex },
      ];
    }

    const sortOptions: Record<string, 1 | -1> =
      sort === "oldest"
        ? { createdAt: 1 }
        : sort === "name"
          ? { name: 1 }
          : { createdAt: -1 };

    const technicians = await User.find(filter)
      .select("-password")
      .sort(sortOptions)
      .lean();

    const technicianIds = technicians.map(
      (technician) => technician._id
    );

    const workload = await WorkOrder.aggregate([
      {
        $match: {
          assignedTechnician: { $in: technicianIds },
        },
      },
      {
        $group: {
          _id: "$assignedTechnician",
          totalAssigned: { $sum: 1 },
          activeWorkOrders: {
            $sum: {
              $cond: [
                {
                  $in: [
                    "$status",
                    [...activeWorkOrderStatuses],
                  ],
                },
                1,
                0,
              ],
            },
          },
          completedWorkOrders: {
            $sum: {
              $cond: [
                { $eq: ["$status", "completed"] },
                1,
                0,
              ],
            },
          },
        },
      },
    ]);

    const workloadMap = new Map(
      workload.map((item) => [String(item._id), item])
    );

    const users = technicians.map((technician) => {
      const stats = workloadMap.get(String(technician._id));
      const activeWorkOrders = stats?.activeWorkOrders ?? 0;

      return {
        ...technician,
        workload: {
          totalAssigned: stats?.totalAssigned ?? 0,
          activeWorkOrders,
          completedWorkOrders:
            stats?.completedWorkOrders ?? 0,
        },
        availability: !technician.isActive
          ? "inactive"
          : activeWorkOrders > 0
            ? "busy"
            : "available",
      };
    });

    return res.status(200).json({
      success: true,
      count: users.length,
      users,
    });
  } catch (error) {
    console.error("Get technicians error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch technicians.",
    });
  }
};

// --------------------------------------------------
// GET /users/:id/technician
// ADMIN AND MANAGER
// --------------------------------------------------

export const getTechnicianById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid technician ID.",
      });
    }

    const technician = await User.findOne({
      _id: id,
      role: "technician",
    })
      .select("-password")
      .lean();

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: "Technician not found.",
      });
    }

    const assignedWorkOrders = await WorkOrder.find({
      assignedTechnician: technician._id,
    })
      .populate("customer", "customerName")
      .populate("asset", "name assetName serialNumber")
      .sort({ createdAt: -1 })
      .lean();

    const activeWorkOrders = assignedWorkOrders.filter(
      (workOrder) =>
        activeWorkOrderStatuses.includes(
          workOrder.status as (typeof activeWorkOrderStatuses)[number]
        )
    ).length;

    const completedWorkOrders = assignedWorkOrders.filter(
      (workOrder) => workOrder.status === "completed"
    ).length;

    return res.status(200).json({
      success: true,
      technician: {
        ...technician,
        workload: {
          activeWorkOrders,
          completedWorkOrders,
          totalAssigned:
            activeWorkOrders + completedWorkOrders,
        },
        availability: !technician.isActive
          ? "inactive"
          : activeWorkOrders > 0
            ? "busy"
            : "available",
        assignedWorkOrders,
      },
    });
  } catch (error) {
    console.error("Get technician error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch technician.",
    });
  }
};

// --------------------------------------------------
// POST /users/technicians
// ADMIN ONLY
// --------------------------------------------------

export const createTechnician = async (
  req: Request,
  res: Response
) => {
  try {
    const data = sanitizeTechnicianInput(req.body);

    const validationError = validateTechnicianInput(data, true);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    const password =
      typeof req.body.password === "string"
        ? req.body.password
        : "";

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message:
          "Initial password must contain at least 8 characters.",
      });
    }

    const email = String(data.email);

    const existingEmail = await User.findOne({ email });

    if (existingEmail) {
      return res.status(409).json({
        success: false,
        message: "An account with this email already exists.",
      });
    }

    const employeeId = await generateTechnicianId();

    const technician = await User.create({
      ...data,
      employeeId,
      password,
      role: "technician",
      isActive: true,
    });

    const safeTechnician = await User.findById(technician._id)
      .select("-password")
      .lean();

    return res.status(201).json({
      success: true,
      message: "Technician created successfully.",
      technician: safeTechnician,
    });
  } catch (error) {
    console.error("Create technician error:", error);

    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to create technician.",
    });
  }
};

// --------------------------------------------------
// PUT /users/technicians/:id
// ADMIN ONLY
// --------------------------------------------------

export const updateTechnician = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid technician ID.",
      });
    }

    const data = sanitizeTechnicianInput(req.body);

    const validationError = validateTechnicianInput(data);

    if (validationError) {
      return res.status(400).json({
        success: false,
        message: validationError,
      });
    }

    if (Object.keys(data).length === 0) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const technician = await User.findOne({
      _id: id,
      role: "technician",
    });

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: "Technician not found.",
      });
    }

    if (data.email) {
      const existingEmail = await User.findOne({
        email: data.email,
        _id: { $ne: id },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "An account with this email already exists.",
        });
      }
    }

    Object.assign(technician, data);

    await technician.save();

    const safeTechnician = await User.findById(technician._id)
      .select("-password")
      .lean();

    return res.status(200).json({
      success: true,
      message: "Technician updated successfully.",
      technician: safeTechnician,
    });
  } catch (error) {
    console.error("Update technician error:", error);

    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update technician.",
    });
  }
};

// --------------------------------------------------
// PATCH /users/technicians/:id/status
// ADMIN ONLY
// --------------------------------------------------

export const updateTechnicianStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);
    const { isActive } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid technician ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean value.",
      });
    }

    const objectId = new mongoose.Types.ObjectId(id);

    const technician = await User.findOne({
      _id: objectId,
      role: "technician",
    });

    if (!technician) {
      return res.status(404).json({
        success: false,
        message: "Technician not found.",
      });
    }

    if (!isActive) {
      const activeAssignments =
        await WorkOrder.countDocuments({
          assignedTechnician: objectId,
          status: { $in: [...activeWorkOrderStatuses] },
        });

      if (activeAssignments > 0) {
        return res.status(409).json({
          success: false,
          message:
            "This technician has active work orders. Reassign or complete them before deactivation.",
          activeAssignments,
        });
      }
    }

    technician.isActive = isActive;

    await technician.save();

    return res.status(200).json({
      success: true,
      message: `Technician ${
        isActive ? "activated" : "deactivated"
      } successfully.`,
      technician: {
        _id: technician._id,
        name: technician.name,
        email: technician.email,
        isActive: technician.isActive,
      },
    });
  } catch (error) {
    console.error("Update technician status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update technician status.",
    });
  }
};

// --------------------------------------------------
// GET /users/:id
// ADMIN ONLY
// --------------------------------------------------

export const getUserById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    const user = await User.findById(id).select("-password");

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    return res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    console.error("Get user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch user.",
    });
  }
};

// --------------------------------------------------
// PUT /users/:id
// ADMIN ONLY
// --------------------------------------------------

export const updateUser = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);
    const { name, email } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (name === undefined && email === undefined) {
      return res.status(400).json({
        success: false,
        message: "Provide at least one field to update.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (name !== undefined) {
      user.name = String(name).trim();
    }

    if (email !== undefined) {
      user.email = String(email).trim().toLowerCase();
    }

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User updated successfully.",
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
    });
  } catch (error) {
    console.error("Update user error:", error);

    if (isDuplicateKeyError(error)) {
      return res.status(409).json({
        success: false,
        message: "Email already exists.",
      });
    }

    return res.status(500).json({
      success: false,
      message: "Failed to update user.",
    });
  }
};

// --------------------------------------------------
// PATCH /users/:id/role
// ADMIN ONLY
// --------------------------------------------------

export const changeUserRole = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);
    const { role } = req.body;

    const allowedRoles: UserRole[] = [
      "admin",
      "manager",
      "technician",
    ];

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user role.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    user.role = role;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User role updated successfully.",
    });
  } catch (error) {
    console.error("Change user role error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user role.",
    });
  }
};

// --------------------------------------------------
// PATCH /users/:id/status
// ADMIN ONLY
// --------------------------------------------------

export const updateUserStatus = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);
    const { isActive } = req.body;

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (typeof isActive !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "isActive must be a boolean value.",
      });
    }

    if (String(req.user?._id) === id && !isActive) {
      return res.status(400).json({
        success: false,
        message: "You cannot deactivate your own account.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    if (!isActive && user.role === "technician") {
      const objectId = new mongoose.Types.ObjectId(id);

      const activeAssignments =
        await WorkOrder.countDocuments({
          assignedTechnician: objectId,
          status: { $in: [...activeWorkOrderStatuses] },
        });

      if (activeAssignments > 0) {
        return res.status(409).json({
          success: false,
          message:
            "Reassign or complete the technician's active work orders before deactivation.",
          activeAssignments,
        });
      }
    }

    user.isActive = isActive;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "User status updated successfully.",
    });
  } catch (error) {
    console.error("Update user status error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update user status.",
    });
  }
};

// --------------------------------------------------
// DELETE /users/:id
// ADMIN ONLY
// --------------------------------------------------

export const deleteUser = async (
  req: Request,
  res: Response
) => {
  try {
    const id = getParamId(req);

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid user ID.",
      });
    }

    if (String(req.user?._id) === id) {
      return res.status(400).json({
        success: false,
        message: "You cannot delete your own account.",
      });
    }

    const user = await User.findById(id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found.",
      });
    }

    const objectId = new mongoose.Types.ObjectId(id);

    const assignedWorkOrders =
      await WorkOrder.countDocuments({
        assignedTechnician: objectId,
      });

    if (assignedWorkOrders > 0) {
      return res.status(409).json({
        success: false,
        message:
          "This user is referenced by work orders. Deactivate the account instead of deleting it.",
        assignedWorkOrders,
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "User deleted successfully.",
    });
  } catch (error) {
    console.error("Delete user error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete user.",
    });
  }
};
