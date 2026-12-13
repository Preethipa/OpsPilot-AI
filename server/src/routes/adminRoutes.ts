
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

interface RecentWorkOrderResult {
  _id: mongoose.Types.ObjectId;
  workOrderNumber: string;
  title: string;
  customer: {
    customerName: string;
  } | null;
  asset: {
    assetName: string;
    assetCode: string;
  } | null;
  assignedTechnician: {
    name: string;
  } | null;
  priority: "low" | "medium" | "high" | "urgent";
  status: string;
  createdAt: Date;
}

type DashboardPeriod =
  | "all"
  | "today"
  | "last7days"
  | "last30days"
  | "thisyear";

const getDashboardDateFilter = (
  period: DashboardPeriod,
  timezoneOffset: number
) => {
  if (period === "all") {
    return {};
  }

  const now = new Date();
  const localNow = new Date(
    now.getTime() - timezoneOffset * 60_000
  );

  const localStart = new Date(
    Date.UTC(
      localNow.getUTCFullYear(),
      localNow.getUTCMonth(),
      localNow.getUTCDate()
    )
  );

  let start: Date;
  let end: Date;

  switch (period) {
    case "today":
      start = localStart;
      end = new Date(localStart.getTime() + 86400000);
      break;

    case "last7days":
      start = new Date(localStart.getTime() - 6 * 86400000);
      end = new Date(localStart.getTime() + 86400000);
      break;

    case "last30days":
      start = new Date(localStart.getTime() - 29 * 86400000);
      end = new Date(localStart.getTime() + 86400000);
      break;

    case "thisyear":
      start = new Date(
        Date.UTC(localNow.getUTCFullYear(), 0, 1)
      );
      end = new Date(
        Date.UTC(localNow.getUTCFullYear() + 1, 0, 1)
      );
      break;
  }

  const offset = timezoneOffset * 60_000;

  return {
    createdAt: {
      $gte: new Date(start.getTime() + offset),
      $lt: new Date(end.getTime() + offset),
    },
  };
};


// Admin Dashboard
router.get(
  "/dashboard",
  protect,
  authorize("admin"),
  async (req: Request, res: Response): Promise<void> => {
    try {
      const allowedPeriods: DashboardPeriod[] = [
        "all",
        "today",
        "last7days",
        "last30days",
        "thisyear",
      ];

      const requestedPeriod = req.query.period;

      const period: DashboardPeriod =
        typeof requestedPeriod === "string" &&
          allowedPeriods.includes(requestedPeriod as DashboardPeriod)
          ? (requestedPeriod as DashboardPeriod)
          : "all";

      const timezoneOffsetValue = Number(req.query.timezoneOffset);

      const timezoneOffset = Number.isFinite(timezoneOffsetValue)
        ? Math.max(-720, Math.min(840, timezoneOffsetValue))
        : 0;

      const dateFilter = getDashboardDateFilter(
        period,
        timezoneOffset
      );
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
      const recentWorkOrders = await WorkOrder.find(dateFilter)
        .select(
          "workOrderNumber title customer asset assignedTechnician priority status createdAt"
        )
        .sort({ createdAt: -1 })
        .limit(5)
        .populate<{ customer: RecentWorkOrderResult["customer"] }>(
          "customer",
          "customerName"
        )
        .populate<{ asset: RecentWorkOrderResult["asset"] }>(
          "asset",
          "assetName assetCode"
        )
        .populate<{
          assignedTechnician: RecentWorkOrderResult["assignedTechnician"];
        }>("assignedTechnician", "name")
        .lean<RecentWorkOrderResult[]>();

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
        priorityResults
      ] = await Promise.all([
        Asset.countDocuments(),

        Customer.countDocuments(),

        WorkOrder.countDocuments(dateFilter),

        User.countDocuments({
          role: "technician",
          isActive: true,
        }),

        WorkOrder.countDocuments({ ...dateFilter, status: "open" }),

        WorkOrder.countDocuments({ ...dateFilter, status: "assigned" }),

        WorkOrder.countDocuments({ ...dateFilter, status: "in_progress" }),

        WorkOrder.countDocuments({ ...dateFilter, status: "completed" }),

        WorkOrder.countDocuments({
          dueDate: {
            $lt: new Date(new Date().toISOString().slice(0, 10)),
          },
          status: { $nin: ["completed", "cancelled"] },
        }),

        WorkOrder.countDocuments({ ...dateFilter, status: "on_hold" }),

        WorkOrder.countDocuments({ ...dateFilter, status: "cancelled" }),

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
        // Work order priority counts
        WorkOrder.aggregate<{
          _id: "low" | "medium" | "high" | "urgent";
          count: number;
        }>([
          {
            $match: dateFilter,
          },
          {
            $group: {
              _id: "$priority",
              count: { $sum: 1 },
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

      const workOrderPriority = {
        low: priorityResults.find((item) => item._id === "low")?.count ?? 0,
        medium: priorityResults.find((item) => item._id === "medium")?.count ?? 0,
        high: priorityResults.find((item) => item._id === "high")?.count ?? 0,
        urgent: priorityResults.find((item) => item._id === "urgent")?.count ?? 0,
      };
      // Dashboard API response
      res.status(200).json({
        success: true,
        message: "Admin dashboard data fetched successfully",
        period,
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
        workOrderPriority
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
