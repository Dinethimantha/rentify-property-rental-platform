
const mongoose = require("mongoose");
const RentalAgreement = require("../models/RentalAgreement");
const RentalApplication = require("../models/RentalApplication");
const Property = require("../models/Property");
const Notification = require("../models/Notification");

// Safely create notification
const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error);
    }
};

// Create rental agreement
const createRentalAgreement = async (req, res) => {
    try {
        const {
            applicationId,
            startDate,
            endDate,
            terms
        } = req.body;

        if (!applicationId || !startDate || !endDate || !terms?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Application, start date, end date and agreement terms are required"
            });
        }

        if (!mongoose.isValidObjectId(applicationId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = new Date(endDate);

        if (
            Number.isNaN(parsedStartDate.getTime()) ||
            Number.isNaN(parsedEndDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement dates"
            });
        }

        if (parsedEndDate <= parsedStartDate) {
            return res.status(400).json({
                success: false,
                message: "Agreement end date must be after start date"
            });
        }

        if (terms.trim().length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Agreement terms cannot exceed 5000 characters"
            });
        }

        const application = await RentalApplication.findOne({
            _id: applicationId,
            owner: req.user._id,
            status: "approved"
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Approved rental application not found"
            });
        }

        const property = await Property.findOne({
            _id: application.property,
            owner: req.user._id,
            status: "rented"
        });

        if (!property) {
            return res.status(400).json({
                success: false,
                message: "Property must be rented before creating an agreement"
            });
        }

        const existingAgreement = await RentalAgreement.findOne({
            rentalApplication: application._id
        });

        if (existingAgreement) {
            return res.status(409).json({
                success: false,
                message: "A rental agreement already exists for this application"
            });
        }

        const agreement = await RentalAgreement.create({
            rentalApplication: application._id,
            property: property._id,
            owner: req.user._id,
            tenant: application.tenant,
            rentAmount: property.rentAmount,
            rentFrequency: property.rentFrequency,
            securityDeposit: property.securityDeposit,
            startDate: parsedStartDate,
            endDate: parsedEndDate,
            terms: terms.trim()
        });

        // Notify tenant about the new agreement
        await createNotification({
            recipient: application.tenant,
            sender: req.user._id,
            type: "rental_agreement",
            title: "New Rental Agreement",
            message: `A rental agreement has been created for ${property.title}. Please review and respond to the agreement.`,
            relatedModel: "RentalAgreement",
            relatedId: agreement._id
        });

        const populatedAgreement = await RentalAgreement.findById(agreement._id)
            .populate("property", "title propertyType rentAmount rentFrequency securityDeposit address")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone");

        return res.status(201).json({
            success: true,
            message: "Rental agreement created successfully",
            agreement: populatedAgreement
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A rental agreement already exists for this application"
            });
        }

        console.error("Create Rental Agreement Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create rental agreement"
        });
    }
};

// Get agreements created by owner
const getOwnerRentalAgreements = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const allowedStatuses = [
            "pending_tenant",
            "accepted",
            "rejected",
            "terminated",
            "expired"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement status"
            });
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {
            owner: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const skip = (currentPage - 1) * pageLimit;

        const [agreements, totalAgreements] = await Promise.all([
            RentalAgreement.find(filter)
                .populate("property", "title propertyType rentAmount rentFrequency address")
                .populate("tenant", "name email phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            RentalAgreement.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: agreements.length,
            totalAgreements,
            currentPage,
            totalPages: Math.ceil(totalAgreements / pageLimit),
            agreements
        });

    } catch (error) {
        console.error("Get Owner Rental Agreements Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental agreements"
        });
    }
};

// Get agreements received by tenant
const getTenantRentalAgreements = async (req, res) => {
    try {
        const { status, page = 1, limit = 10 } = req.query;

        const allowedStatuses = [
            "pending_tenant",
            "accepted",
            "rejected",
            "terminated",
            "expired"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement status"
            });
        }

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {
            tenant: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const skip = (currentPage - 1) * pageLimit;

        const [agreements, totalAgreements] = await Promise.all([
            RentalAgreement.find(filter)
                .populate("property", "title propertyType rentAmount rentFrequency address")
                .populate("owner", "name email phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            RentalAgreement.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: agreements.length,
            totalAgreements,
            currentPage,
            totalPages: Math.ceil(totalAgreements / pageLimit),
            agreements
        });

    } catch (error) {
        console.error("Get Tenant Rental Agreements Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental agreements"
        });
    }
};

// Get single rental agreement
const getRentalAgreementById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        const agreement = await RentalAgreement.findOne({
            _id: id,
            $or: [
                { owner: req.user._id },
                { tenant: req.user._id }
            ]
        })
            .populate("property", "title propertyType rentAmount rentFrequency securityDeposit address images")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone")
            .populate("rentalApplication", "message moveInDate numberOfOccupants");

        if (!agreement) {
            return res.status(404).json({
                success: false,
                message: "Rental agreement not found"
            });
        }

        return res.status(200).json({
            success: true,
            agreement
        });

    } catch (error) {
        console.error("Get Rental Agreement Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental agreement"
        });
    }
};

// Tenant accepts or rejects agreement
const respondToRentalAgreement = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, tenantResponse = "" } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        if (!["accepted", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted or rejected"
            });
        }

        if (
            typeof tenantResponse !== "string" ||
            tenantResponse.length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Tenant response cannot exceed 1000 characters"
            });
        }

        const agreement = await RentalAgreement.findOne({
            _id: id,
            tenant: req.user._id
        });

        if (!agreement) {
            return res.status(404).json({
                success: false,
                message: "Rental agreement not found"
            });
        }

        if (agreement.status !== "pending_tenant") {
            return res.status(400).json({
                success: false,
                message: "Only pending agreements can be accepted or rejected"
            });
        }

        agreement.status = status;
        agreement.tenantResponse = tenantResponse.trim();

        if (status === "accepted") {
            agreement.acceptedAt = new Date();
        } else {
            agreement.rejectedAt = new Date();
        }

        await agreement.save();

        const property = await Property.findById(agreement.property)
            .select("title");

        const propertyTitle = property?.title || "the property";

        // Notify owner about tenant's response
        await createNotification({
            recipient: agreement.owner,
            sender: req.user._id,
            type: "rental_agreement",
            title: status === "accepted"
                ? "Rental Agreement Accepted"
                : "Rental Agreement Rejected",
            message: status === "accepted"
                ? `The tenant has accepted the rental agreement for ${propertyTitle}.`
                : `The tenant has rejected the rental agreement for ${propertyTitle}.${tenantResponse.trim() ? ` Tenant response: ${tenantResponse.trim()}` : ""}`,
            relatedModel: "RentalAgreement",
            relatedId: agreement._id
        });

        const updatedAgreement = await RentalAgreement.findById(agreement._id)
            .populate("property", "title propertyType rentAmount rentFrequency address")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone");

        return res.status(200).json({
            success: true,
            message: `Rental agreement ${status} successfully`,
            agreement: updatedAgreement
        });

    } catch (error) {
        console.error("Respond to Rental Agreement Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to respond to rental agreement"
        });
    }
};

module.exports = {
    createRentalAgreement,
    getOwnerRentalAgreements,
    getTenantRentalAgreements,
    getRentalAgreementById,
    respondToRentalAgreement
};
