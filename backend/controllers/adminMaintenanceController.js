
const mongoose = require("mongoose");
const MaintenanceRequest = require("../models/MaintenanceRequest");

const VALID_STATUSES = [
    "submitted",
    "under_review",
    "approved",
    "rejected",
    "in_progress",
    "resolved",
    "closed"
];

const VALID_PRIORITIES = [
    "low",
    "medium",
    "high",
    "urgent"
];

const VALID_CATEGORIES = [
    "plumbing",
    "electrical",
    "structural",
    "appliance",
    "cleaning",
    "pest_control",
    "other"
];

const getAllAdminMaintenanceRequests = async (req, res) => {
    try {
        const {
            status,
            priority,
            category,
            page = 1,
            limit = 10
        } = req.query;

        const pageNumber = Number(page);
        const limitNumber = Number(limit);

        if (
            !Number.isInteger(pageNumber) ||
            !Number.isInteger(limitNumber) ||
            pageNumber < 1 ||
            limitNumber < 1 ||
            limitNumber > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        if (status && !VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request status"
            });
        }

        if (priority && !VALID_PRIORITIES.includes(priority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request priority"
            });
        }

        if (category && !VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request category"
            });
        }

        const filter = {};

        if (status) filter.status = status;
        if (priority) filter.priority = priority;
        if (category) filter.category = category;

        const [maintenanceRequests, total] = await Promise.all([
            MaintenanceRequest.find(filter)
                .populate("property", "title address images")
                .populate("tenant", "name email phone")
                .populate("owner", "name email phone")
                .populate("rentalAgreement")
                .sort({ createdAt: -1 })
                .skip((pageNumber - 1) * limitNumber)
                .limit(limitNumber),

            MaintenanceRequest.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: maintenanceRequests.length,
            total,
            currentPage: pageNumber,
            totalPages: Math.ceil(total / limitNumber),
            maintenanceRequests
        });
    } catch (error) {
        console.error("Get Admin Maintenance Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve maintenance requests"
        });
    }
};

const getAdminMaintenanceRequestById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request ID"
            });
        }

        const maintenanceRequest = await MaintenanceRequest.findById(id)
            .populate("property", "title address images")
            .populate("tenant", "name email phone")
            .populate("owner", "name email phone")
            .populate("rentalAgreement");

        if (!maintenanceRequest) {
            return res.status(404).json({
                success: false,
                message: "Maintenance request not found"
            });
        }

        return res.status(200).json({
            success: true,
            maintenanceRequest
        });
    } catch (error) {
        console.error("Get Admin Maintenance Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve maintenance request"
        });
    }
};

module.exports = {
    getAllAdminMaintenanceRequests,
    getAdminMaintenanceRequestById
};
