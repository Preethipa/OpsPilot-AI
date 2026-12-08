
import {
  Box,
  Typography,
  Avatar,
  CircularProgress,
} from "@mui/material";

import {
  AddCircleOutlineRounded,
  EditOutlined,
  PersonAddAlt1Rounded,
  AutorenewRounded,
  HistoryRounded,
} from "@mui/icons-material";

import type {
  WorkOrderActivity,
} from "../../types/workOrder.types";

interface ActivityTimelineProps {
  activities: WorkOrderActivity[];
  loading?: boolean;
}

const getActivityIcon = (action: WorkOrderActivity["action"]) => {
  switch (action) {
    case "created":
      return <AddCircleOutlineRounded />;

    case "updated":
      return <EditOutlined />;

    case "technician_assigned":
      return <PersonAddAlt1Rounded />;

    case "status_changed":
      return <AutorenewRounded />;

    default:
      return <HistoryRounded />;
  }
};

const getActivityColor = (
  action: WorkOrderActivity["action"]
) => {
  switch (action) {
    case "created":
      return "#059669";

    case "updated":
      return "#2563EB";

    case "technician_assigned":
      return "#7C3AED";

    case "status_changed":
      return "#D97706";

    default:
      return "#64748B";
  }
};

const formatDate = (date: string) => {
  return new Date(date).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const formatFieldName = (field: string) => {
  return field
    .replace(/([A-Z])/g, " $1")
    .replace(/_/g, " ")
    .replace(/^./, (char) => char.toUpperCase());
};

const ActivityTimeline = ({
  activities,
  loading = false,
}: ActivityTimelineProps) => {
  return (
    <Box>
      {loading ? (
        <Box
          sx={{
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            py: 4,
          }}
        >
          <CircularProgress size={24} />
        </Box>
      ) : activities.length === 0 ? (
        <Box sx={{ textAlign: "center", py: 4 }}>
          <HistoryRounded
            sx={{
              fontSize: 32,
              color: "#94A3B8",
              mb: 1,
            }}
          />

          <Typography
            sx={{
              fontSize: 13,
              fontWeight: 600,
              color: "text.secondary",
            }}
          >
            No activity recorded yet
          </Typography>

          <Typography
            sx={{
              fontSize: 11,
              color: "text.secondary",
              mt: 0.5,
            }}
          >
            Work order activities will appear here.
          </Typography>
        </Box>
      ) : (
        <Box>
          {activities.map((activity, index) => {
            const color = getActivityColor(activity.action);

            return (
              <Box
                key={activity._id}
                sx={{
                  display: "flex",
                  gap: 1.5,
                  position: "relative",
                  pb:
                    index === activities.length - 1
                      ? 0
                      : 2.5,
                }}
              >
                {/* Timeline line */}
                {index !== activities.length - 1 && (
                  <Box
                    sx={{
                      position: "absolute",
                      left: "15px",
                      top: "34px",
                      bottom: 0,
                      width: "1px",
                      bgcolor: "divider",
                    }}
                  />
                )}

                {/* Activity icon */}
                <Avatar
                  sx={{
                    width: 32,
                    height: 32,
                    bgcolor: `${color}15`,
                    color,
                    zIndex: 1,
                    "& .MuiSvgIcon-root": {
                      fontSize: 18,
                    },
                  }}
                >
                  {getActivityIcon(activity.action)}
                </Avatar>

                {/* Activity details */}
                <Box
                  sx={{
                    flex: 1,
                    minWidth: 0,
                  }}
                >
                  <Box
                    sx={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      gap: 1,
                      flexWrap: "wrap",
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 12,
                        fontWeight: 700,
                        color: "text.primary",
                      }}
                    >
                      {activity.description}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 10,
                        color: "text.secondary",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {formatDate(activity.createdAt)}
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 0.75,
                      mt: 0.5,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: 11,
                        fontWeight: 600,
                        color: "text.secondary",
                      }}
                    >
                      {activity.performedByName}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: 10,
                        color: "text.secondary",
                      }}
                    >
                      · {activity.performedByRole}
                    </Typography>
                  </Box>

                  {/* Changed field details */}
                  {activity.changes.length > 0 && (
                    <Box
                      sx={{
                        mt: 1,
                        p: 1,
                        borderRadius: 1,
                        bgcolor: "action.hover",
                      }}
                    >
                      {activity.changes.map(
                        (change, changeIndex) => (
                          <Box
                            key={`${change.field}-${changeIndex}`}
                            sx={{
                              display: "flex",
                              flexWrap: "wrap",
                              gap: 0.5,
                              mb:
                                changeIndex ===
                                activity.changes.length - 1
                                  ? 0
                                  : 0.75,
                            }}
                          >
                            <Typography
                              sx={{
                                fontSize: 10,
                                fontWeight: 700,
                                color: "text.secondary",
                              }}
                            >
                              {formatFieldName(change.field)}:
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 10,
                                color: "text.secondary",
                              }}
                            >
                              {change.oldValue || "—"}
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 10,
                                color: "text.secondary",
                              }}
                            >
                              →
                            </Typography>

                            <Typography
                              sx={{
                                fontSize: 10,
                                fontWeight: 600,
                                color: "text.primary",
                              }}
                            >
                              {change.newValue || "—"}
                            </Typography>
                          </Box>
                        )
                      )}
                    </Box>
                  )}
                </Box>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
};

export default ActivityTimeline;
