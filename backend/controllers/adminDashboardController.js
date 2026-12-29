
const Property = require("../models/Property");
const User = require("../models/User");
const RentalApplication = require("../models/RentalApplication");
const RentPayment = require("../models/RentPayment");
const Notification = require("../models/Notification");

const getAdminDashboard = async (req, res) => {
    try {
        const now = new Date();

        const monthStart = new Date(
            now.getFullYear(),
            now.getMonth(),
            1
        );

        const nextMonthStart = new Date(
            now.getFullYear(),
            now.getMonth() + 1,
            1
        );

        const [
            totalProperties,
            availableProperties,
            pendingProperties,
            rentedProperties,
            totalUsers,
            totalTenants,
            totalOwners,
            activeUsers,
            pendingApplications,
            approvedApplications,
            rejectedApplications,
            monthlyRevenueResult,
            unreadNotifications,
            recentNotifications
        ] = await Promise.all([
            Property.countDocuments(),

            Property.countDocuments({
                status: "available"
            }),

            Property.countDocuments({
                status: "pending"
            }),

            Property.countDocuments({
                status: "rented"
            }),

            User.countDocuments({
                role: { $in: ["owner", "tenant"] }
            }),

            User.countDocuments({
                role: "tenant"
            }),

            User.countDocuments({
                role: "owner"
            }),

            User.countDocuments({
                isActive: true,
                role: { $in: ["owner", "tenant"] }
            }),

            RentalApplication.countDocuments({
                status: "pending"
            }),

            RentalApplication.countDocuments({
                status: "approved"
            }),

            RentalApplication.countDocuments({
                status: "rejected"
            }),

            RentPayment.aggregate([
                {
                    $match: {
                        status: "paid",
                        paymentDate: {
                            $gte: monthStart,
                            $lt: nextMonthStart
                        }
                    }
                },
                {
                    $group: {
                        _id: null,
                        total: {
                            $sum: "$amount"
                        }
                    }
                }
            ]),

            Notification.countDocuments({
                isRead: false
            }),

            Notification.find()
                .sort({ createdAt: -1 })
                .limit(5)
                .populate("sender", "name email")
                .populate("recipient", "name email")
                .lean()
        ]);

        const monthlyRevenue =
            monthlyRevenueResult.length > 0
                ? monthlyRevenueResult[0].total
                : 0;

        return res.status(200).json({
            success: true,
            dashboard: {
                statistics: {
                    totalProperties,
                    availableProperties,
                    pendingProperties,
                    rentedProperties,
                    totalUsers,
                    totalTenants,
                    totalOwners,
                    activeUsers,
                    pendingApplications,
                    approvedApplications,
                    rejectedApplications,
                    monthlyRevenue,
                    unreadNotifications
                },

                recentActivities: recentNotifications
            }
        });

    } catch (error) {
        console.error("Admin Dashboard Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load admin dashboard data"
        });
    }
};

module.exports = {
    getAdminDashboard
};
