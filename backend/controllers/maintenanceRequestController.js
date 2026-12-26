
const mongoose = require("mongoose");

const MaintenanceRequest = require("../models/MaintenanceRequest");
const RentalAgreement = require("../models/RentalAgreement");
const Notification = require("../models/Notification");

const VALID_CATEGORIES = [
    "plumbing",
    "electrical",
    "structural",
    "appliance",
    "cleaning",
    "pest_control",
    "other"
];

const VALID_PRIORITIES = [
    "low",
    "medium",
    "high",
    "urgent"
];

const VALID_STATUSES = [
    "submitted",
    "under_review",
    "approved",
    "rejected",
    "in_progress",
    "resolved",
    "closed"
];

const ALLOWED_TRANSITIONS = {
    submitted: ["under_review", "approved", "rejected"],
    under_review: ["approved", "rejected"],
    approved: ["in_progress"],
    in_progress: ["resolved"],
    resolved: ["closed"],
    rejected: [],
    closed: []
};

const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error);
    }
};

const validateImages = (images) => {
    if (images === undefined) {
        return { valid: true, images: [] };
    }

    if (!Array.isArray(images)) {
        return { valid: false };
    }

    if (images.length > 5) {
        return { valid: false };
    }

    const validImages = images.every((image) => {
        if (typeof image !== "string" || !image.trim()) {
            return false;
        }

        try {
            const url = new URL(image);

            return (
                url.protocol === "http:" ||
                url.protocol === "https:"
            );
        } catch {
            return false;
        }
    });

    return {
        valid: validImages,
        images: images.map((image) => image.trim())
    };
};

const getPagination = (page, limit) => {
    const pageNumber = Number(page);
    const limitNumber = Number(limit);

    if (
        !Number.isInteger(pageNumber) ||
        !Number.isInteger(limitNumber) ||
        pageNumber < 1 ||
        limitNumber < 1 ||
        limitNumber > 100
    ) {
        return null;
    }

    return {
        page: pageNumber,
        limit: limitNumber
    };
};

const populateMaintenanceRequest = (query) => {
    return query
        .populate("property", "title address images")
        .populate("tenant", "name email phone")
        .populate("owner", "name email phone")
        .populate("rentalAgreement");
};

const createMaintenanceRequest = async (req, res) => {
    try {
        const {
            agreementId,
            title,
            description,
            category,
            priority,
            images
        } = req.body;

        if (
            !agreementId ||
            !mongoose.Types.ObjectId.isValid(agreementId)
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid rental agreement ID is required"
            });
        }

        const cleanTitle =
            typeof title === "string" ? title.trim() : "";

        const cleanDescription =
            typeof description === "string"
                ? description.trim()
                : "";

        if (!cleanTitle || !cleanDescription || !category) {
            return res.status(400).json({
                success: false,
                message: "Title, description and category are required"
            });
        }

        if (cleanTitle.length > 150) {
            return res.status(400).json({
                success: false,
                message: "Title cannot exceed 150 characters"
            });
        }

        if (cleanDescription.length > 2000) {
            return res.status(400).json({
                success: false,
                message: "Description cannot exceed 2000 characters"
            });
        }

        if (!VALID_CATEGORIES.includes(category)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request category"
            });
        }

        const selectedPriority = priority || "medium";

        if (!VALID_PRIORITIES.includes(selectedPriority)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request priority"
            });
        }

        const imageValidation = validateImages(images);

        if (!imageValidation.valid) {
            return res.status(400).json({
                success: false,
                message: "Images must contain up to 5 valid HTTP or HTTPS URLs"
            });
        }

        const agreement = await RentalAgreement.findById(agreementId);

        if (!agreement) {
            return res.status(404).json({
                success: false,
                message: "Rental agreement not found"
            });
        }

        if (
            agreement.tenant.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to create a request for this agreement"
            });
        }

        if (agreement.status !== "accepted") {
            return res.status(400).json({
                success: false,
                message: "Maintenance requests require an accepted rental agreement"
            });
        }

        const maintenanceRequest = await MaintenanceRequest.create({
            rentalAgreement: agreement._id,
            property: agreement.property,
            tenant: agreement.tenant,
            owner: agreement.owner,
            title: cleanTitle,
            description: cleanDescription,
            category,
            priority: selectedPriority,
            images: imageValidation.images
        });

        await createNotification({
            recipient: agreement.owner,
            sender: req.user._id,
            type: "maintenance_request",
            title: "New Maintenance Request",
            message: `${req.user.name} submitted a maintenance request: ${cleanTitle}. Priority: ${selectedPriority}.`,
            relatedModel: "MaintenanceRequest",
            relatedId: maintenanceRequest._id
        });

        const populatedRequest = await populateMaintenanceRequest(
            MaintenanceRequest.findById(maintenanceRequest._id)
        );

        return res.status(201).json({
            success: true,
            message: "Maintenance request submitted successfully",
            maintenanceRequest: populatedRequest
        });
    } catch (error) {
        console.error("Create Maintenance Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create maintenance request"
        });
    }
};

const getTenantMaintenanceRequests = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        if (status && !VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request status filter"
            });
        }

        const pagination = getPagination(page, limit);

        if (!pagination) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        const filter = {
            tenant: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const [requests, total] = await Promise.all([
            MaintenanceRequest.find(filter)
                .populate("property", "title address images")
                .populate("owner", "name email phone")
                .sort({ createdAt: -1 })
                .skip((pagination.page - 1) * pagination.limit)
                .limit(pagination.limit),

            MaintenanceRequest.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: requests.length,
            total,
            page: pagination.page,
            totalPages: Math.ceil(total / pagination.limit),
            maintenanceRequests: requests
        });
    } catch (error) {
        console.error("Get Tenant Maintenance Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve maintenance requests"
        });
    }
};

const getOwnerMaintenanceRequests = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        if (status && !VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request status filter"
            });
        }

        const pagination = getPagination(page, limit);

        if (!pagination) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values"
            });
        }

        const filter = {
            owner: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const [requests, total] = await Promise.all([
            MaintenanceRequest.find(filter)
                .populate("property", "title address images")
                .populate("tenant", "name email phone")
                .sort({ createdAt: -1 })
                .skip((pagination.page - 1) * pagination.limit)
                .limit(pagination.limit),

            MaintenanceRequest.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: requests.length,
            total,
            page: pagination.page,
            totalPages: Math.ceil(total / pagination.limit),
            maintenanceRequests: requests
        });
    } catch (error) {
        console.error("Get Owner Maintenance Requests Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve maintenance requests"
        });
    }
};

const getMaintenanceRequestById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request ID"
            });
        }

        const maintenanceRequest = await populateMaintenanceRequest(
            MaintenanceRequest.findById(id)
        );

        if (!maintenanceRequest) {
            return res.status(404).json({
                success: false,
                message: "Maintenance request not found"
            });
        }

        const userId = req.user._id.toString();

        const isTenant =
            maintenanceRequest.tenant._id.toString() === userId;

        const isOwner =
            maintenanceRequest.owner._id.toString() === userId;

        if (!isTenant && !isOwner) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this maintenance request"
            });
        }

        return res.status(200).json({
            success: true,
            maintenanceRequest
        });
    } catch (error) {
        console.error("Get Maintenance Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve maintenance request"
        });
    }
};

const updateMaintenanceRequestStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, ownerResponse } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request ID"
            });
        }

        if (!VALID_STATUSES.includes(status) || status === "submitted") {
            return res.status(400).json({
                success: false,
                message: "Invalid maintenance request status"
            });
        }

        if (
            ownerResponse !== undefined &&
            (
                typeof ownerResponse !== "string" ||
                ownerResponse.trim().length > 1000
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Owner response must be text and cannot exceed 1000 characters"
            });
        }

        const maintenanceRequest = await MaintenanceRequest.findById(id);

        if (!maintenanceRequest) {
            return res.status(404).json({
                success: false,
                message: "Maintenance request not found"
            });
        }

        if (
            maintenanceRequest.owner.toString() !==
            req.user._id.toString()
        ) {
            return res.status(403).json({
                success: false,
                message: "Only the property owner can update this request"
            });
        }

        const currentStatus = maintenanceRequest.status;
        const nextStatuses = ALLOWED_TRANSITIONS[currentStatus] || [];

        if (!nextStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change status from ${currentStatus} to ${status}`
            });
        }

        if (ownerResponse !== undefined) {
            maintenanceRequest.ownerResponse = ownerResponse.trim();
        }

        maintenanceRequest.status = status;

        if (status === "resolved") {
            maintenanceRequest.resolvedAt = new Date();
        }

        if (status === "closed") {
            maintenanceRequest.closedAt = new Date();
        }

        await maintenanceRequest.save();

        const statusMessages = {
            under_review: {
                title: "Maintenance Request Under Review",
                message: `Your maintenance request "${maintenanceRequest.title}" is now under review.`
            },
            approved: {
                title: "Maintenance Request Approved",
                message: `Your maintenance request "${maintenanceRequest.title}" has been approved.`
            },
            rejected: {
                title: "Maintenance Request Rejected",
                message: `Your maintenance request "${maintenanceRequest.title}" has been rejected.`
            },
            in_progress: {
                title: "Maintenance Work Started",
                message: `Work has started on your maintenance request "${maintenanceRequest.title}".`
            },
            resolved: {
                title: "Maintenance Request Resolved",
                message: `Your maintenance request "${maintenanceRequest.title}" has been marked as resolved.`
            },
            closed: {
                title: "Maintenance Request Closed",
                message: `Your maintenance request "${maintenanceRequest.title}" has been closed.`
            }
        };

        const notificationDetails = statusMessages[status];

        await createNotification({
            recipient: maintenanceRequest.tenant,
            sender: req.user._id,
            type: "maintenance_request",
            title: notificationDetails.title,
            message: notificationDetails.message +
                (maintenanceRequest.ownerResponse
                    ? ` Owner response: ${maintenanceRequest.ownerResponse}`
                    : ""),
            relatedModel: "MaintenanceRequest",
            relatedId: maintenanceRequest._id
        });

        const updatedRequest = await populateMaintenanceRequest(
            MaintenanceRequest.findById(maintenanceRequest._id)
        );

        return res.status(200).json({
            success: true,
            message: "Maintenance request updated successfully",
            maintenanceRequest: updatedRequest
        });
    } catch (error) {
        console.error("Update Maintenance Request Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update maintenance request"
        });
    }
};

module.exports = {
    createMaintenanceRequest,
    getTenantMaintenanceRequests,
    getOwnerMaintenanceRequests,
    getMaintenanceRequestById,
    updateMaintenanceRequestStatus
};
