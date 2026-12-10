
import express from "express";
import type { Request, Response } from "express";
import mongoose from "mongoose";

import { protect, authorize } from "../middleware/authMiddleware";
import Asset from "../models/Asset";
import Customer from "../models/Customer";
import WorkOrder from "../models/WorkOrder";
import User from "../models/User";

const router = express.Router();

interface TechnicianWorkloadResult {
  _id: mongoose.Types.ObjectId;
  activeWorkOrders: number;
}

interface TechnicianResult {
  _id: mongoose.Types.ObjectId;
  name: string;
}

// Admin Dashboard
router.get(
  "/dashboard",
  protect,
  authorize("admin"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const now = new Date();

      const startDate = new Date(
        Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11, 1)
      );

      // Monthly work order analytics
      const monthlyWorkOrderResults = await WorkOrder.aggregate<{
        _id: { year: number; month: number };
        count: number;
      }>([
        {
          $match: {
            createdAt: { $gte: startDate },
          },
        },
        {
          $group: {
            _id: {
              year: { $year: "$createdAt" },
              month: { $month: "$createdAt" },
            },
            count: { $sum: 1 },
          },
        },
        {
          $sort: {
            "_id.year": 1,
            "_id.month": 1,
          },
        },
      ]);

      const monthlyWorkOrders = Array.from({ length: 12 }, (_, index) => {
        const date = new Date(
          Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 11 + index, 1)
        );

        const year = date.getUTCFullYear();
        const month = date.getUTCMonth() + 1;

        const existingMonth = monthlyWorkOrderResults.find(
          (item) => item._id.year === year && item._id.month === month
        );

        return {
          year,
          month,
          count: existingMonth?.count ?? 0,
        };
      });

      // Recent work orders
      const recentWorkOrders = await WorkOrder.find()
        .select(
          "workOrderNumber title customer asset assignedTechnician priority status createdAt"
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .populate<{ customer: { customerName: string } | null }>(
          "customer",
          "customerName"
        )
        .populate<{
          asset: { assetName: string; assetCode: string } | null;
        }>("asset", "assetName assetCode")
        .populate<{ assignedTechnician: { name: string } | null }>(
          "assignedTechnician",
          "name"
        )
        .lean();

      // Fetch dashboard statistics and technician workload
      const [
        totalAssets,
        totalCustomers,
        totalWorkOrders,
        activeTechnicians,
        openWorkOrders,
        assignedWorkOrders,
        inProgressWorkOrders,
        completedWorkOrders,
        overdueWorkOrders,
        onHoldWorkOrders,
        cancelledWorkOrders,
        technicians,
        technicianWorkloadResults,
      ] = await Promise.all([
        Asset.countDocuments(),

        Customer.countDocuments(),

        WorkOrder.countDocuments(),

        User.countDocuments({
          role: "technician",
          isActive: true,
        }),

        WorkOrder.countDocuments({ status: "open" }),

        WorkOrder.countDocuments({ status: "assigned" }),

        WorkOrder.countDocuments({ status: "in_progress" }),

        WorkOrder.countDocuments({ status: "completed" }),

        WorkOrder.countDocuments({
          dueDate: {
            $lt: new Date(new Date().toISOString().slice(0, 10)),
          },
          status: { $nin: ["completed", "cancelled"] },
        }),

        WorkOrder.countDocuments({ status: "on_hold" }),

        WorkOrder.countDocuments({ status: "cancelled" }),

        // Get active technicians
        User.find({
          role: "technician",
          isActive: true,
        })
          .select("_id name")
          .lean<TechnicianResult[]>(),

        // Get active work orders assigned to each technician
        WorkOrder.aggregate<TechnicianWorkloadResult>([
          {
            $match: {
              assignedTechnician: { $ne: null },
              status: { $nin: ["completed", "cancelled"] },
            },
          },
          {
            $group: {
              _id: "$assignedTechnician",
              activeWorkOrders: { $sum: 1 },
            },
          },
        ]),
      ]);

      // Format technician workload
      const technicianWorkload = technicians.map((technician) => ({
        technicianId: technician._id.toString(),
        technicianName: technician.name,
        activeWorkOrders:
          technicianWorkloadResults.find(
            (item) =>
              item._id.toString() === technician._id.toString()
          )?.activeWorkOrders ?? 0,
      }));

      // Dashboard API response
      res.status(200).json({
        success: true,
        message: "Admin dashboard data fetched successfully",

        user: {
          id: req.user?._id,
          name: req.user?.name,
          role: req.user?.role,
        },

        stats: {
          totalAssets,
          totalCustomers,
          totalWorkOrders,
          activeTechnicians,
          overdueWorkOrders,
        },

        workOrderStatus: {
          open: openWorkOrders,
          assigned: assignedWorkOrders,
          inProgress: inProgressWorkOrders,
          onHold: onHoldWorkOrders,
          completed: completedWorkOrders,
          cancelled: cancelledWorkOrders,
        },

        monthlyWorkOrders,

        recentWorkOrders: recentWorkOrders.map((workOrder) => ({
          id: workOrder._id.toString(),
          workOrderNumber: workOrder.workOrderNumber,
          title: workOrder.title,
          customerName:
            workOrder.customer?.customerName ?? "Unknown Customer",
          assetName: workOrder.asset?.assetName ?? "Unknown Asset",
          assetCode: workOrder.asset?.assetCode ?? "",
          assignedTechnicianName:
            workOrder.assignedTechnician?.name ?? "Unassigned",
          priority: workOrder.priority,
          status: workOrder.status,
          createdAt: workOrder.createdAt,
        })),

        technicianWorkload,
      });
    } catch (error: unknown) {
      console.error("Admin dashboard error:", error);

      res.status(500).json({
        success: false,
        message: "Failed to fetch admin dashboard data",
      });
    }
  }
);

export default router;
