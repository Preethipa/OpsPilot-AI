
import express from "express";
import type { Request, Response } from "express";

import { protect, authorize } from "../middleware/authMiddleware";
import Asset from "../models/Asset";
import Customer from "../models/Customer";
import WorkOrder from "../models/WorkOrder";
import User from "../models/User";

const router = express.Router();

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


      // Fetch dashboard statistics
      const [
        totalAssets,
        totalCustomers,
        totalWorkOrders,
        activeTechnicians,
        openWorkOrders,
        assignedWorkOrders,
        inProgressWorkOrders,
        completedWorkOrders,
      ] = await Promise.all([ //to execute all eight database queries concurrently rather than waiting for each query sequentially.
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
      ]);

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
        },

        workOrderStatus: {
          open: openWorkOrders,
          assigned: assignedWorkOrders,
          inProgress: inProgressWorkOrders,
          completed: completedWorkOrders,
        },
        monthlyWorkOrders,

        recentWorkOrders: recentWorkOrders.map((workOrder) => ({
          id: workOrder._id.toString(),
          workOrderNumber: workOrder.workOrderNumber,
          title: workOrder.title,
          customerName: workOrder.customer?.customerName ?? "Unknown Customer",
          assetName: workOrder.asset?.assetName ?? "Unknown Asset",
          assetCode: workOrder.asset?.assetCode ?? "",
          assignedTechnicianName:
            workOrder.assignedTechnician?.name ?? "Unassigned",
          priority: workOrder.priority,
          status: workOrder.status,
          createdAt: workOrder.createdAt,
        })),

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
