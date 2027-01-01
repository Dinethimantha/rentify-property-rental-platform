
const mongoose = require("mongoose");

const RentalAgreement = require("../models/RentalAgreement");
const RentalApplication = require("../models/RentalApplication");
const Property = require("../models/Property");
const Notification = require("../models/Notification");

const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error.message);
    }
};

const isValidDate = (value) => {
    if (
        typeof value !== "string" ||
        !value.trim()
    ) {
        return false;
    }

    const date = new Date(value);

    return !Number.isNaN(date.getTime());
};

const parsePagination = (page, limit) => {
    const parsedPage = Number(page);
    const parsedLimit = Number(limit);

    if (
        !Number.isInteger(parsedPage) ||
        parsedPage < 1 ||
        parsedPage > 1000000
    ) {
        return null;
    }

    if (
        !Number.isInteger(parsedLimit) ||
        parsedLimit < 1 ||
        parsedLimit > 50
    ) {
        return null;
    }

    return {
        page: parsedPage,
        limit: parsedLimit
    };
};

// Create rental agreement
const createRentalAgreement = async (req, res) => {
    try {
        const {
            applicationId,
            startDate,
            endDate,
            terms
        } = req.body || {};

        if (
            typeof applicationId !== "string" ||
            !applicationId.trim() ||
            !startDate ||
            !endDate ||
            typeof terms !== "string" ||
            !terms.trim()
        ) {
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

        if (terms.trim().length > 5000) {
            return res.status(400).json({
                success: false,
                message: "Agreement terms cannot exceed 5000 characters"
            });
        }

        if (
            !isValidDate(startDate) ||
            !isValidDate(endDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement dates"
            });
        }

        const parsedStartDate = new Date(startDate);
        const parsedEndDate = new Date(endDate);

        if (parsedEndDate <= parsedStartDate) {
            return res.status(400).json({
                success: false,
                message: "Agreement end date must be after start date"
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

        await createNotification({
            recipient: application.tenant,
            sender: req.user._id,
            type: "rental_agreement",
            title: "New Rental Agreement",
            message: `A rental agreement has been created for ${property.title}. Please review and respond to the agreement.`,
            relatedModel: "RentalAgreement",
            relatedId: agreement._id
        });

        const populatedAgreement = await RentalAgreement.findById(
            agreement._id
        )
            .populate(
                "property",
                "title propertyType rentAmount rentFrequency securityDeposit address"
            )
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
        const {
            status,
            page = "1",
            limit = "10"
        } = req.query;

        const allowedStatuses = [
            "pending_tenant",
            "accepted",
            "rejected",
            "terminated",
            "expired"
        ];

        if (
            status &&
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement status"
            });
        }

        const pagination = parsePagination(page, limit);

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

        const skip =
            (pagination.page - 1) * pagination.limit;

        const [agreements, totalAgreements] = await Promise.all([
            RentalAgreement.find(filter)
                .populate(
                    "property",
                    "title propertyType rentAmount rentFrequency address"
                )
                .populate("tenant", "name email phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pagination.limit),

            RentalAgreement.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: agreements.length,
            totalAgreements,
            currentPage: pagination.page,
            totalPages: Math.ceil(
                totalAgreements / pagination.limit
            ),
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
        const {
            status,
            page = "1",
            limit = "10"
        } = req.query;

        const allowedStatuses = [
            "pending_tenant",
            "accepted",
            "rejected",
            "terminated",
            "expired"
        ];

        if (
            status &&
            !allowedStatuses.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid agreement status"
            });
        }

        const pagination = parsePagination(page, limit);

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

        const skip =
            (pagination.page - 1) * pagination.limit;

        const [agreements, totalAgreements] = await Promise.all([
            RentalAgreement.find(filter)
                .populate(
                    "property",
                    "title propertyType rentAmount rentFrequency address"
                )
                .populate("owner", "name email phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pagination.limit),

            RentalAgreement.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: agreements.length,
            totalAgreements,
            currentPage: pagination.page,
            totalPages: Math.ceil(
                totalAgreements / pagination.limit
            ),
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
            .populate(
                "property",
                "title propertyType rentAmount rentFrequency securityDeposit address images"
            )
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone")
            .populate(
                "rentalApplication",
                "message moveInDate numberOfOccupants"
            );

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
        const {
            status,
            tenantResponse = ""
        } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        if (
            status !== "accepted" &&
            status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be accepted or rejected"
            });
        }

        if (
            typeof tenantResponse !== "string" ||
            tenantResponse.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Tenant response cannot exceed 1000 characters"
            });
        }

        const updateData = {
            status,
            tenantResponse: tenantResponse.trim()
        };

        if (status === "accepted") {
            updateData.acceptedAt = new Date();
            updateData.rejectedAt = null;
        } else {
            updateData.rejectedAt = new Date();
            updateData.acceptedAt = null;
        }

        const agreement = await RentalAgreement.findOneAndUpdate(
            {
                _id: id,
                tenant: req.user._id,
                status: "pending_tenant"
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!agreement) {
            const existingAgreement = await RentalAgreement.findOne({
                _id: id,
                tenant: req.user._id
            }).select("status");

            if (!existingAgreement) {
                return res.status(404).json({
                    success: false,
                    message: "Rental agreement not found"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Only pending agreements can be accepted or rejected"
            });
        }

        const property = await Property.findById(
            agreement.property
        ).select("title");

        const propertyTitle =
            property?.title || "the property";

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

        const updatedAgreement = await RentalAgreement.findById(
            agreement._id
        )
            .populate(
                "property",
                "title propertyType rentAmount rentFrequency address"
            )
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
