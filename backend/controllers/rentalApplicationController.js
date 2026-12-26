
const mongoose = require("mongoose");
const RentalApplication = require("../models/RentalApplication");
const Property = require("../models/Property");
const Notification = require("../models/Notification");

// Safely create a notification without affecting the main operation
const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error);
    }
};

// Submit rental application
const createRentalApplication = async (req, res) => {
    try {
        const {
            propertyId,
            message,
            moveInDate,
            numberOfOccupants
        } = req.body;

        if (!propertyId || !message?.trim() || !moveInDate || !numberOfOccupants) {
            return res.status(400).json({
                success: false,
                message: "Property, message, move-in date and number of occupants are required"
            });
        }

        if (!mongoose.isValidObjectId(propertyId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const occupants = Number(numberOfOccupants);

        if (!Number.isInteger(occupants) || occupants < 1 || occupants > 20) {
            return res.status(400).json({
                success: false,
                message: "Number of occupants must be between 1 and 20"
            });
        }

        const parsedMoveInDate = new Date(moveInDate);

        if (Number.isNaN(parsedMoveInDate.getTime())) {
            return res.status(400).json({
                success: false,
                message: "Invalid move-in date"
            });
        }

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        if (parsedMoveInDate < today) {
            return res.status(400).json({
                success: false,
                message: "Move-in date cannot be in the past"
            });
        }

        const property = await Property.findOne({
            _id: propertyId,
            status: "available"
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property is not available for rental"
            });
        }

        if (property.owner.toString() === req.user._id.toString()) {
            return res.status(403).json({
                success: false,
                message: "You cannot apply for your own property"
            });
        }

        const existingApplication = await RentalApplication.findOne({
            property: propertyId,
            tenant: req.user._id,
            status: { $in: ["pending", "approved"] }
        });

        if (existingApplication) {
            return res.status(409).json({
                success: false,
                message: "You already have an active application for this property"
            });
        }

        const application = await RentalApplication.create({
            property: propertyId,
            tenant: req.user._id,
            owner: property.owner,
            message: message.trim(),
            moveInDate: parsedMoveInDate,
            numberOfOccupants: occupants
        });

        await createNotification({
            recipient: property.owner,
            sender: req.user._id,
            type: "rental_application",
            title: "New Rental Application",
            message: `${req.user.name} submitted a rental application for ${property.title}.`,
            relatedModel: "RentalApplication",
            relatedId: application._id
        });

        return res.status(201).json({
            success: true,
            message: "Rental application submitted successfully",
            application
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "You already have an active application for this property"
            });
        }

        console.error("Create Rental Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit rental application"
        });
    }
};

// Get tenant's applications
const getMyRentalApplications = async (req, res) => {
    try {
        const applications = await RentalApplication.find({
            tenant: req.user._id
        })
            .populate({
                path: "property",
                select: "title propertyType rentAmount rentFrequency address images status"
            })
            .populate("owner", "name email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: applications.length,
            applications
        });

    } catch (error) {
        console.error("Get Tenant Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental applications"
        });
    }
};

// Get applications received by owner
const getOwnerRentalApplications = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        const allowedStatuses = [
            "pending",
            "approved",
            "rejected",
            "withdrawn"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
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

        const [applications, totalApplications] = await Promise.all([
            RentalApplication.find(filter)
                .populate("tenant", "name email phone")
                .populate("property", "title propertyType rentAmount rentFrequency address")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            RentalApplication.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: applications.length,
            totalApplications,
            currentPage,
            totalPages: Math.ceil(totalApplications / pageLimit),
            applications
        });

    } catch (error) {
        console.error("Get Owner Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve received applications"
        });
    }
};

// Get single application details
const getRentalApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const application = await RentalApplication.findOne({
            _id: id,
            $or: [
                { tenant: req.user._id },
                { owner: req.user._id }
            ]
        })
            .populate("tenant", "name email phone")
            .populate("owner", "name email phone")
            .populate("property", "title propertyType rentAmount rentFrequency address images");

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Rental application not found"
            });
        }

        return res.status(200).json({
            success: true,
            application
        });

    } catch (error) {
        console.error("Get Rental Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental application"
        });
    }
};

// Approve or reject application
const reviewRentalApplication = async (req, res) => {
    let session;

    try {
        const { id } = req.params;
        const { status, ownerResponse = "" } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be approved or rejected"
            });
        }

        if (typeof ownerResponse !== "string" || ownerResponse.length > 1000) {
            return res.status(400).json({
                success: false,
                message: "Owner response cannot exceed 1000 characters"
            });
        }

        session = await mongoose.startSession();

        let autoRejectedCount = 0;
        let selectedApplication = null;
        let autoRejectedApplications = [];

        await session.withTransaction(async () => {
            const application = await RentalApplication.findOne({
                _id: id,
                owner: req.user._id
            }).session(session);

            if (!application) {
                const error = new Error("Rental application not found");
                error.statusCode = 404;
                throw error;
            }

            if (application.status !== "pending") {
                const error = new Error("Only pending applications can be reviewed");
                error.statusCode = 400;
                throw error;
            }

            const reviewedAt = new Date();

            if (status === "approved") {
                // Mark property as rented only if it is still available
                const property = await Property.findOneAndUpdate(
                    {
                        _id: application.property,
                        owner: req.user._id,
                        status: "available"
                    },
                    {
                        $set: {
                            status: "rented"
                        }
                    },
                    {
                        new: true,
                        runValidators: true,
                        session
                    }
                );

                if (!property) {
                    const error = new Error(
                        "This property is no longer available. It may already be rented or another application has been approved."
                    );
                    error.statusCode = 409;
                    throw error;
                }

                // Approve selected application
                application.status = "approved";
                application.ownerResponse = ownerResponse.trim();
                application.reviewedAt = reviewedAt;

                await application.save({ session });

                selectedApplication = {
                    _id: application._id,
                    tenant: application.tenant,
                    property: application.property,
                    status: "approved"
                };

                // Get other pending applications before rejecting them
                autoRejectedApplications = await RentalApplication.find({
                    property: application.property,
                    _id: { $ne: application._id },
                    status: "pending"
                })
                    .select("_id tenant")
                    .session(session)
                    .lean();

                // Automatically reject other pending applications
                const otherApplications = await RentalApplication.updateMany(
                    {
                        property: application.property,
                        _id: { $ne: application._id },
                        status: "pending"
                    },
                    {
                        $set: {
                            status: "rejected",
                            ownerResponse: "This property is no longer available because another rental application has been approved.",
                            reviewedAt
                        }
                    },
                    {
                        session
                    }
                );

                autoRejectedCount = otherApplications.modifiedCount;

            } else {
                // Reject only the selected application
                application.status = "rejected";
                application.ownerResponse = ownerResponse.trim();
                application.reviewedAt = reviewedAt;

                await application.save({ session });

                selectedApplication = {
                    _id: application._id,
                    tenant: application.tenant,
                    property: application.property,
                    status: "rejected"
                };
            }
        });

        // Send notifications after successful transaction
        if (selectedApplication) {
            const property = await Property.findById(
                selectedApplication.property
            ).select("title");

            const propertyTitle = property?.title || "the property";

            await createNotification({
                recipient: selectedApplication.tenant,
                sender: req.user._id,
                type: "rental_application",
                title: status === "approved"
                    ? "Rental Application Approved"
                    : "Rental Application Rejected",
                message: status === "approved"
                    ? `Your rental application for ${propertyTitle} has been approved.`
                    : `Your rental application for ${propertyTitle} has been rejected.${ownerResponse.trim() ? ` Owner response: ${ownerResponse.trim()}` : ""}`,
                relatedModel: "RentalApplication",
                relatedId: selectedApplication._id
            });

            // Notify tenants whose applications were automatically rejected
            if (status === "approved" && autoRejectedApplications.length > 0) {
                await Promise.all(
                    autoRejectedApplications.map((otherApplication) =>
                        createNotification({
                            recipient: otherApplication.tenant,
                            sender: req.user._id,
                            type: "rental_application",
                            title: "Rental Application Rejected",
                            message: `Your rental application for ${propertyTitle} was automatically rejected because another application for this property was approved.`,
                            relatedModel: "RentalApplication",
                            relatedId: otherApplication._id
                        })
                    )
                );
            }
        }

        const updatedApplication = await RentalApplication.findById(id)
            .populate("tenant", "name email phone")
            .populate("owner", "name email phone")
            .populate("property", "title propertyType rentAmount rentFrequency address status");

        return res.status(200).json({
            success: true,
            message: status === "approved"
                ? "Rental application approved and property marked as rented successfully"
                : "Rental application rejected successfully",
            application: updatedApplication,
            ...(status === "approved" && { autoRejectedCount })
        });

    } catch (error) {
        console.error("Review Rental Application Error:", error);

        return res.status(error.statusCode || 500).json({
            success: false,
            message: error.message || "Failed to review rental application"
        });

    } finally {
        if (session) {
            await session.endSession();
        }
    }
};

// Tenant withdraws pending application
const withdrawRentalApplication = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const application = await RentalApplication.findOne({
            _id: id,
            tenant: req.user._id
        });

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Rental application not found"
            });
        }

        if (application.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending applications can be withdrawn"
            });
        }

        application.status = "withdrawn";
        application.reviewedAt = new Date();

        await application.save();

        return res.status(200).json({
            success: true,
            message: "Rental application withdrawn successfully",
            application
        });

    } catch (error) {
        console.error("Withdraw Rental Application Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to withdraw rental application"
        });
    }
};

module.exports = {
    createRentalApplication,
    getMyRentalApplications,
    getOwnerRentalApplications,
    getRentalApplicationById,
    reviewRentalApplication,
    withdrawRentalApplication
};
