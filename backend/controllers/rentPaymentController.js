
const mongoose = require("mongoose");

const RentPayment = require("../models/RentPayment");
const RentalAgreement = require("../models/RentalAgreement");
const Notification = require("../models/Notification");

const ALLOWED_STATUSES = [
    "pending",
    "submitted",
    "paid",
    "rejected",
    "overdue"
];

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

    return !Number.isNaN(new Date(value).getTime());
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

// Create rent payment record
const createRentPayment = async (req, res) => {
    try {
        const {
            agreementId,
            billingPeriodStart,
            billingPeriodEnd,
            dueDate
        } = req.body || {};

        if (
            typeof agreementId !== "string" ||
            !agreementId.trim() ||
            !billingPeriodStart ||
            !billingPeriodEnd ||
            !dueDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Agreement ID, billing period start, billing period end and due date are required"
            });
        }

        if (!mongoose.isValidObjectId(agreementId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        if (
            !isValidDate(billingPeriodStart) ||
            !isValidDate(billingPeriodEnd) ||
            !isValidDate(dueDate)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid dates"
            });
        }

        const startDate = new Date(billingPeriodStart);
        const endDate = new Date(billingPeriodEnd);
        const paymentDueDate = new Date(dueDate);

        if (endDate <= startDate) {
            return res.status(400).json({
                success: false,
                message: "Billing period end date must be after start date"
            });
        }

        const agreement = await RentalAgreement.findOne({
            _id: agreementId,
            owner: req.user._id,
            status: "accepted"
        }).populate("property", "title");

        if (!agreement || !agreement.property) {
            return res.status(404).json({
                success: false,
                message: "Accepted rental agreement not found"
            });
        }

        if (
            startDate < agreement.startDate ||
            endDate > agreement.endDate
        ) {
            return res.status(400).json({
                success: false,
                message: "Billing period must be within the rental agreement period"
            });
        }

        // Prevent overlapping billing periods for the same agreement.
        const existingPayment = await RentPayment.findOne({
            rentalAgreement: agreement._id,
            billingPeriodStart: { $lt: endDate },
            billingPeriodEnd: { $gt: startDate }
        });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: "A rent payment record already exists for this billing period"
            });
        }

        // Amount and user details are taken from trusted database records.
        const payment = await RentPayment.create({
            rentalAgreement: agreement._id,
            property: agreement.property._id,
            owner: agreement.owner,
            tenant: agreement.tenant,
            amount: agreement.rentAmount,
            billingPeriodStart: startDate,
            billingPeriodEnd: endDate,
            dueDate: paymentDueDate
        });

        await createNotification({
            recipient: agreement.tenant,
            sender: req.user._id,
            type: "rent_payment",
            title: "New Rent Payment Due",
            message: `A rent payment of ${agreement.rentAmount} has been created for ${agreement.property.title}. Payment is due on ${paymentDueDate.toLocaleDateString()}.`,
            relatedModel: "RentPayment",
            relatedId: payment._id
        });

        const populatedPayment = await RentPayment.findById(
            payment._id
        )
            .populate("property", "title address")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone")
            .populate(
                "rentalAgreement",
                "rentAmount rentFrequency startDate endDate"
            );

        return res.status(201).json({
            success: true,
            message: "Rent payment record created successfully",
            payment: populatedPayment
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                success: false,
                message: "A rent payment record already exists for this billing period"
            });
        }

        console.error("Create Rent Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create rent payment record"
        });
    }
};

// Get rent payments created by owner
const getOwnerRentPayments = async (req, res) => {
    try {
        const {
            status,
            page = "1",
            limit = "10"
        } = req.query;

        if (
            status &&
            !ALLOWED_STATUSES.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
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

        const [payments, totalPayments] = await Promise.all([
            RentPayment.find(filter)
                .populate("property", "title address")
                .populate("tenant", "name email phone")
                .sort({ dueDate: 1 })
                .skip(skip)
                .limit(pagination.limit),

            RentPayment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage: pagination.page,
            totalPages: Math.ceil(
                totalPayments / pagination.limit
            ),
            payments
        });

    } catch (error) {
        console.error("Get Owner Rent Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payments"
        });
    }
};

// Get rent payments received by tenant
const getTenantRentPayments = async (req, res) => {
    try {
        const {
            status,
            page = "1",
            limit = "10"
        } = req.query;

        if (
            status &&
            !ALLOWED_STATUSES.includes(status)
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid payment status"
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

        const [payments, totalPayments] = await Promise.all([
            RentPayment.find(filter)
                .populate("property", "title address")
                .populate("owner", "name email phone")
                .sort({ dueDate: 1 })
                .skip(skip)
                .limit(pagination.limit),

            RentPayment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage: pagination.page,
            totalPages: Math.ceil(
                totalPayments / pagination.limit
            ),
            payments
        });

    } catch (error) {
        console.error("Get Tenant Rent Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payments"
        });
    }
};

// Get a single rent payment
const getRentPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        // Only the relevant owner or tenant can access this payment.
        const payment = await RentPayment.findOne({
            _id: id,
            $or: [
                { owner: req.user._id },
                { tenant: req.user._id }
            ]
        })
            .populate("rentalAgreement")
            .populate("property")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone");

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Rent payment not found"
            });
        }

        return res.status(200).json({
            success: true,
            payment
        });

    } catch (error) {
        console.error("Get Rent Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payment"
        });
    }
};

// Tenant submits payment details
const submitRentPayment = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            paymentMethod,
            transactionReference = ""
        } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        if (
            !["bank_transfer", "cash", "online"].includes(paymentMethod)
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid payment method"
            });
        }

        if (
            typeof transactionReference !== "string" ||
            transactionReference.trim().length > 100
        ) {
            return res.status(400).json({
                success: false,
                message: "Transaction reference cannot exceed 100 characters"
            });
        }

        if (
            paymentMethod === "bank_transfer" &&
            !transactionReference.trim()
        ) {
            return res.status(400).json({
                success: false,
                message: "Transaction reference is required for bank transfers"
            });
        }

        // Atomic update prevents simultaneous submissions.
        const payment = await RentPayment.findOneAndUpdate(
            {
                _id: id,
                tenant: req.user._id,
                status: "pending"
            },
            {
                $set: {
                    paymentMethod,
                    transactionReference: transactionReference.trim(),
                    status: "submitted"
                }
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!payment) {
            const existingPayment = await RentPayment.findOne({
                _id: id,
                tenant: req.user._id
            }).select("status");

            if (!existingPayment) {
                return res.status(404).json({
                    success: false,
                    message: "Rent payment not found"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Only pending rent payments can be submitted"
            });
        }

        await createNotification({
            recipient: payment.owner,
            sender: req.user._id,
            type: "rent_payment",
            title: "Rent Payment Submitted",
            message: `The tenant has submitted a rent payment of ${payment.amount}. Please verify the payment.`,
            relatedModel: "RentPayment",
            relatedId: payment._id
        });

        return res.status(200).json({
            success: true,
            message: "Rent payment submitted successfully. Awaiting owner verification.",
            payment
        });

    } catch (error) {
        console.error("Submit Rent Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to submit rent payment"
        });
    }
};

// Owner verifies or rejects submitted payment
const reviewRentPayment = async (req, res) => {
    try {
        const { id } = req.params;

        const {
            status,
            ownerResponse = ""
        } = req.body || {};

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        if (
            status !== "paid" &&
            status !== "rejected"
        ) {
            return res.status(400).json({
                success: false,
                message: "Status must be paid or rejected"
            });
        }

        if (
            typeof ownerResponse !== "string" ||
            ownerResponse.trim().length > 1000
        ) {
            return res.status(400).json({
                success: false,
                message: "Owner response cannot exceed 1000 characters"
            });
        }

        const now = new Date();

        const updateData = {
            status,
            ownerResponse: ownerResponse.trim()
        };

        if (status === "paid") {
            updateData.paymentDate = now;
            updateData.verifiedAt = now;
        } else {
            updateData.paymentDate = null;
            updateData.verifiedAt = null;
        }

        // Atomic update prevents multiple reviews of the same submission.
        const payment = await RentPayment.findOneAndUpdate(
            {
                _id: id,
                owner: req.user._id,
                status: "submitted"
            },
            {
                $set: updateData
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!payment) {
            const existingPayment = await RentPayment.findOne({
                _id: id,
                owner: req.user._id
            }).select("status");

            if (!existingPayment) {
                return res.status(404).json({
                    success: false,
                    message: "Rent payment not found"
                });
            }

            return res.status(400).json({
                success: false,
                message: "Only submitted rent payments can be reviewed"
            });
        }

        await createNotification({
            recipient: payment.tenant,
            sender: req.user._id,
            type: "rent_payment",
            title: status === "paid"
                ? "Rent Payment Confirmed"
                : "Rent Payment Rejected",
            message: status === "paid"
                ? `Your rent payment of ${payment.amount} has been verified successfully.`
                : `Your rent payment of ${payment.amount} has been rejected.${payment.ownerResponse ? ` Owner response: ${payment.ownerResponse}` : ""}`,
            relatedModel: "RentPayment",
            relatedId: payment._id
        });

        return res.status(200).json({
            success: true,
            message: status === "paid"
                ? "Rent payment verified successfully"
                : "Rent payment rejected successfully",
            payment
        });

    } catch (error) {
        console.error("Review Rent Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to review rent payment"
        });
    }
};

module.exports = {
    createRentPayment,
    getOwnerRentPayments,
    getTenantRentPayments,
    getRentPaymentById,
    submitRentPayment,
    reviewRentPayment
};
