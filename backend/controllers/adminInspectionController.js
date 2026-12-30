
const mongoose = require("mongoose");

const PropertyInspection = require("../models/PropertyInspection");

const VALID_INSPECTION_TYPES = [
    "routine",
    "move_in",
    "move_out",
    "maintenance",
    "follow_up",
    "other"
];

const VALID_STATUSES = [
    "requested",
    "approved",
    "rescheduled",
    "rejected",
    "completed",
    "cancelled"
];

const getPagination = (query) => {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 50
    ) {
        return null;
    }

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

const populateInspection = (query) => {
    return query
        .populate("rentalAgreement")
        .populate("property")
        .populate("owner", "name email phone")
        .populate("tenant", "name email phone")
        .populate("requestedBy", "name email");
};

// Get all inspections for admin
const getAllAdminInspections = async (req, res) => {
    try {
        const { status, inspectionType } = req.query;
        const pagination = getPagination(req.query);

        if (!pagination) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        if (status && !VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection status"
            });
        }

        if (
            inspectionType &&
            !VALID_INSPECTION_TYPES.includes(inspectionType)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection type"
            });
        }

        const filter = {};

        if (status) {
            filter.status = status;
        }

        if (inspectionType) {
            filter.inspectionType = inspectionType;
        }

        const [inspections, total] = await Promise.all([
            populateInspection(
                PropertyInspection.find(filter)
                    .sort({ createdAt: -1 })
                    .skip(pagination.skip)
                    .limit(pagination.limit)
            ),
            PropertyInspection.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: inspections.length,
            total,
            currentPage: pagination.page,
            totalPages: Math.ceil(total / pagination.limit),
            inspections
        });
    } catch (error) {
        console.error("Get All Admin Inspections Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property inspections"
        });
    }
};

// Get a single inspection for admin
const getAdminInspectionById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection ID"
            });
        }

        const inspection = await populateInspection(
            PropertyInspection.findById(id)
        );

        if (!inspection) {
            return res.status(404).json({
                success: false,
                message: "Property inspection not found"
            });
        }

        return res.status(200).json({
            success: true,
            inspection
        });
    } catch (error) {
        console.error("Get Admin Inspection By ID Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property inspection"
        });
    }
};

module.exports = {
    getAllAdminInspections,
    getAdminInspectionById
};
