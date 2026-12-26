
const mongoose = require("mongoose");

const PropertyInspection = require("../models/PropertyInspection");
const RentalAgreement = require("../models/RentalAgreement");
const Notification = require("../models/Notification");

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

const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error);
    }
};

const populateInspection = (query) => {
    return query
        .populate("rentalAgreement")
        .populate("property")
        .populate("owner", "name email phone")
        .populate("tenant", "name email phone")
        .populate("requestedBy", "name email");
};

const getPagination = (query) => {
    const page = Number(query.page || 1);
    const limit = Number(query.limit || 10);

    if (
        !Number.isInteger(page) ||
        page < 1 ||
        !Number.isInteger(limit) ||
        limit < 1 ||
        limit > 100
    ) {
        return null;
    }

    return {
        page,
        limit,
        skip: (page - 1) * limit
    };
};

const isValidFutureDate = (value) => {
    const date = new Date(value);

    return (
        !Number.isNaN(date.getTime()) &&
        date.getTime() > Date.now()
    );
};

// Create inspection request or owner-scheduled inspection
const createInspection = async (req, res) => {
    try {
        const {
            agreementId,
            inspectionType,
            purpose,
            scheduledDate,
            timeSlot
        } = req.body;

        if (!agreementId || !mongoose.isValidObjectId(agreementId)) {
            return res.status(400).json({
                success: false,
                message: "A valid rental agreement ID is required"
            });
        }

        if (
            !inspectionType ||
            !VALID_INSPECTION_TYPES.includes(inspectionType)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection type"
            });
        }

        if (
            typeof purpose !== "string" ||
            !purpose.trim() ||
            purpose.trim().length > 1500
        ) {
            return res.status(400).json({
                success: false,
                message: "Purpose is required and must not exceed 1500 characters"
            });
        }

        if (
            typeof timeSlot !== "string" ||
            !timeSlot.trim() ||
            timeSlot.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "A valid inspection time slot is required"
            });
        }

        if (!scheduledDate || !isValidFutureDate(scheduledDate)) {
            return res.status(400).json({
                success: false,
                message: "Inspection date must be a valid future date"
            });
        }

        const agreement = await RentalAgreement.findById(agreementId);

        if (!agreement) {
            return res.status(404).json({
                success: false,
                message: "Rental agreement not found"
            });
        }

        if (agreement.status !== "accepted") {
            return res.status(400).json({
                success: false,
                message: "Inspections can only be created for accepted rental agreements"
            });
        }

        const userId = req.user._id.toString();
        const ownerId = agreement.owner.toString();
        const tenantId = agreement.tenant.toString();

        if (userId !== ownerId && userId !== tenantId) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to create an inspection for this agreement"
            });
        }

        const inspection = await PropertyInspection.create({
            rentalAgreement: agreement._id,
            property: agreement.property,
            owner: agreement.owner,
            tenant: agreement.tenant,
            requestedBy: req.user._id,
            inspectionType,
            purpose: purpose.trim(),
            scheduledDate: new Date(scheduledDate),
            timeSlot: timeSlot.trim(),
            status: req.user.role === "owner" ? "approved" : "requested"
        });

        if (req.user.role === "tenant") {
            await createNotification({
                recipient: agreement.owner,
                sender: req.user._id,
                type: "property_inspection",
                title: "New Property Inspection Request",
                message: `${req.user.name} requested a ${inspectionType.replace("_", " ")} inspection. Purpose: ${purpose.trim()}`,
                relatedModel: "PropertyInspection",
                relatedId: inspection._id
            });
        } else {
            await createNotification({
                recipient: agreement.tenant,
                sender: req.user._id,
                type: "property_inspection",
                title: "Property Inspection Scheduled",
                message: `Your property owner scheduled a ${inspectionType.replace("_", " ")} inspection for ${new Date(scheduledDate).toLocaleDateString()}. Time: ${timeSlot.trim()}.`,
                relatedModel: "PropertyInspection",
                relatedId: inspection._id
            });
        }

        const populatedInspection = await populateInspection(
            PropertyInspection.findById(inspection._id)
        );

        return res.status(201).json({
            success: true,
            message:
                req.user.role === "owner"
                    ? "Property inspection scheduled successfully"
                    : "Property inspection request submitted successfully",
            inspection: populatedInspection
        });
    } catch (error) {
        console.error("Create Inspection Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create property inspection"
        });
    }
};

// Get tenant inspections
const getTenantInspections = async (req, res) => {
    try {
        const { status } = req.query;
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

        const filter = {
            tenant: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const [inspections, total] = await Promise.all([
            populateInspection(
                PropertyInspection.find(filter)
                    .sort({ scheduledDate: -1 })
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
        console.error("Get Tenant Inspections Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve tenant inspections"
        });
    }
};

// Get owner inspections
const getOwnerInspections = async (req, res) => {
    try {
        const { status } = req.query;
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

        const filter = {
            owner: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const [inspections, total] = await Promise.all([
            populateInspection(
                PropertyInspection.find(filter)
                    .sort({ scheduledDate: -1 })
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
        console.error("Get Owner Inspections Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve owner inspections"
        });
    }
};

// Get a single inspection
const getInspectionById = async (req, res) => {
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

        const userId = req.user._id.toString();

        if (
            inspection.owner._id.toString() !== userId &&
            inspection.tenant._id.toString() !== userId
        ) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this inspection"
            });
        }

        return res.status(200).json({
            success: true,
            inspection
        });
    } catch (error) {
        console.error("Get Inspection Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property inspection"
        });
    }
};

// Update inspection status, schedule and related notes
const updateInspectionStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            status,
            scheduledDate,
            timeSlot,
            ownerNotes,
            tenantResponse,
            inspectionReport,
            findings
        } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection ID"
            });
        }

        if (!VALID_STATUSES.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid inspection status"
            });
        }

        const inspection = await PropertyInspection.findById(id);

        if (!inspection) {
            return res.status(404).json({
                success: false,
                message: "Property inspection not found"
            });
        }

        const userId = req.user._id.toString();
        const isOwner = inspection.owner.toString() === userId;
        const isTenant = inspection.tenant.toString() === userId;

        if (!isOwner && !isTenant) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to update this inspection"
            });
        }

        if (isOwner && req.user.role !== "owner") {
            return res.status(403).json({
                success: false,
                message: "Only the property owner can manage this inspection"
            });
        }

        if (isTenant && req.user.role !== "tenant") {
            return res.status(403).json({
                success: false,
                message: "Only the tenant can manage this inspection"
            });
        }

        if (isTenant && status !== "cancelled") {
            return res.status(403).json({
                success: false,
                message: "Tenants can only cancel their inspection requests"
            });
        }

        if (isOwner && status === "cancelled") {
            return res.status(400).json({
                success: false,
                message: "Only tenants can cancel an inspection"
            });
        }

        const allowedTransitions = {
            requested: ["approved", "rescheduled", "rejected"],
            approved: ["rescheduled", "rejected", "completed"],
            rescheduled: ["approved", "rejected", "completed"],
            rejected: [],
            completed: [],
            cancelled: []
        };

        if (!allowedTransitions[inspection.status].includes(status)) {
            return res.status(400).json({
                success: false,
                message: `Cannot change inspection status from ${inspection.status} to ${status}`
            });
        }

        if (
            scheduledDate !== undefined ||
            timeSlot !== undefined ||
            status === "rescheduled"
        ) {
            if (
                !scheduledDate ||
                !isValidFutureDate(scheduledDate)
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid future inspection date is required"
                });
            }

            if (
                typeof timeSlot !== "string" ||
                !timeSlot.trim() ||
                timeSlot.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "A valid inspection time slot is required"
                });
            }

            inspection.scheduledDate = new Date(scheduledDate);
            inspection.timeSlot = timeSlot.trim();
        }

        if (ownerNotes !== undefined) {
            if (
                !isOwner ||
                typeof ownerNotes !== "string" ||
                ownerNotes.length > 1500
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid owner notes"
                });
            }

            inspection.ownerNotes = ownerNotes.trim();
        }

        if (tenantResponse !== undefined) {
            if (
                !isTenant ||
                typeof tenantResponse !== "string" ||
                tenantResponse.length > 1000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid tenant response"
                });
            }

            inspection.tenantResponse = tenantResponse.trim();
        }

        if (inspectionReport !== undefined) {
            if (
                !isOwner ||
                typeof inspectionReport !== "string" ||
                inspectionReport.length > 3000
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid inspection report"
                });
            }

            inspection.inspectionReport = inspectionReport.trim();
        }

        if (findings !== undefined) {
            if (
                !isOwner ||
                !Array.isArray(findings) ||
                findings.length > 30 ||
                findings.some(
                    (finding) =>
                        typeof finding !== "string" ||
                        !finding.trim() ||
                        finding.trim().length > 500
                )
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid inspection findings"
                });
            }

            inspection.findings = findings.map(
                (finding) => finding.trim()
            );
        }

        inspection.status = status;

        if (status === "completed") {
            inspection.completedAt = new Date();
        }

        if (status === "cancelled") {
            inspection.cancelledAt = new Date();
        }

        await inspection.save();

        if (isTenant && status === "cancelled") {
            await createNotification({
                recipient: inspection.owner,
                sender: req.user._id,
                type: "property_inspection",
                title: "Property Inspection Cancelled",
                message: `The tenant cancelled the property inspection request for ${inspection.purpose}.`,
                relatedModel: "PropertyInspection",
                relatedId: inspection._id
            });
        }

        if (isOwner) {
            const statusMessages = {
                approved: {
                    title: "Property Inspection Approved",
                    message: "Your property inspection request has been approved."
                },
                rescheduled: {
                    title: "Property Inspection Rescheduled",
                    message: `Your property inspection has been rescheduled to ${inspection.scheduledDate.toLocaleDateString()} at ${inspection.timeSlot}.`
                },
                rejected: {
                    title: "Property Inspection Rejected",
                    message: "Your property inspection request has been rejected."
                },
                completed: {
                    title: "Property Inspection Completed",
                    message: "Your property inspection has been marked as completed."
                }
            };

            const notificationDetails = statusMessages[status];

            if (notificationDetails) {
                await createNotification({
                    recipient: inspection.tenant,
                    sender: req.user._id,
                    type: "property_inspection",
                    title: notificationDetails.title,
                    message: notificationDetails.message +
                        (inspection.ownerNotes
                            ? ` Owner notes: ${inspection.ownerNotes}`
                            : ""),
                    relatedModel: "PropertyInspection",
                    relatedId: inspection._id
                });
            }
        }

        const updatedInspection = await populateInspection(
            PropertyInspection.findById(inspection._id)
        );

        return res.status(200).json({
            success: true,
            message: "Property inspection updated successfully",
            inspection: updatedInspection
        });
    } catch (error) {
        console.error("Update Inspection Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to update property inspection"
        });
    }
};

module.exports = {
    createInspection,
    getTenantInspections,
    getOwnerInspections,
    getInspectionById,
    updateInspectionStatus
};
