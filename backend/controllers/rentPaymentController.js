
const mongoose = require("mongoose");

const RentPayment = require("../models/RentPayment");
const RentalAgreement = require("../models/RentalAgreement");
const Notification = require("../models/Notification");

// Safely create notification
const createNotification = async (data) => {
    try {
        await Notification.create(data);
    } catch (error) {
        console.error("Notification Creation Error:", error);
    }
};

const createRentPayment = async (req, res) => {
    try {
        const { agreementId, billingPeriodStart, billingPeriodEnd, dueDate } = req.body;

        if (!agreementId || !billingPeriodStart || !billingPeriodEnd || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "Agreement ID, billing period start, billing period end and due date are required"
            });
        }

        if (!mongoose.Types.ObjectId.isValid(agreementId)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        const startDate = new Date(billingPeriodStart);
        const endDate = new Date(billingPeriodEnd);
        const paymentDueDate = new Date(dueDate);

        if (
            Number.isNaN(startDate.getTime()) ||
            Number.isNaN(endDate.getTime()) ||
            Number.isNaN(paymentDueDate.getTime())
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide valid dates"
            });
        }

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
        }).populate("property");

        if (!agreement) {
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

        const existingPayment = await RentPayment.findOne({
            rentalAgreement: agreement._id,
            billingPeriodStart: startDate,
            billingPeriodEnd: endDate
        });

        if (existingPayment) {
            return res.status(409).json({
                success: false,
                message: "A rent payment record already exists for this billing period"
            });
        }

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

        const populatedPayment = await RentPayment.findById(payment._id)
            .populate("property", "title address")
            .populate("owner", "name email phone")
            .populate("tenant", "name email phone")
            .populate("rentalAgreement", "rentAmount rentFrequency startDate endDate");

        return res.status(201).json({
            success: true,
            message: "Rent payment record created successfully",
            payment: populatedPayment
        });
    } catch (error) {
        console.error("Create Rent Payment Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to create rent payment record",
            error: error.message
        });
    }
};

const getOwnerRentPayments = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        const filter = {
            owner: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [payments, totalPayments] = await Promise.all([
            RentPayment.find(filter)
                .populate("property", "title address")
                .populate("tenant", "name email phone")
                .sort({ dueDate: 1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            RentPayment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage,
            totalPages: Math.ceil(totalPayments / perPage),
            payments
        });
    } catch (error) {
        console.error("Get Owner Rent Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payments",
            error: error.message
        });
    }
};

const getTenantRentPayments = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        const filter = {
            tenant: req.user._id
        };

        if (status) {
            filter.status = status;
        }

        const currentPage = Math.max(1, Number(page) || 1);
        const perPage = Math.min(100, Math.max(1, Number(limit) || 10));

        const [payments, totalPayments] = await Promise.all([
            RentPayment.find(filter)
                .populate("property", "title address")
                .populate("owner", "name email phone")
                .sort({ dueDate: 1 })
                .skip((currentPage - 1) * perPage)
                .limit(perPage),

            RentPayment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage,
            totalPages: Math.ceil(totalPayments / perPage),
            payments
        });
    } catch (error) {
        console.error("Get Tenant Rent Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payments",
            error: error.message
        });
    }
};

const getRentPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        const payment = await RentPayment.findById(id)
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

        const isOwner = payment.owner._id.toString() === req.user._id.toString();
        const isTenant = payment.tenant._id.toString() === req.user._id.toString();

        if (!isOwner && !isTenant) {
            return res.status(403).json({
                success: false,
                message: "You are not authorized to view this payment"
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
            message: "Failed to retrieve rent payment",
            error: error.message
        });
    }
};

const submitRentPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            paymentMethod,
            transactionReference
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        if (!["bank_transfer", "cash", "online"].includes(paymentMethod)) {
            return res.status(400).json({
                success: false,
                message: "Please provide a valid payment method"
            });
        }

        if (
            paymentMethod === "bank_transfer" &&
            (!transactionReference || !transactionReference.trim())
        ) {
            return res.status(400).json({
                success: false,
                message: "Transaction reference is required for bank transfers"
            });
        }

        const payment = await RentPayment.findOne({
            _id: id,
            tenant: req.user._id,
            status: "pending"
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Pending rent payment not found"
            });
        }

        payment.paymentMethod = paymentMethod;
        payment.transactionReference = transactionReference?.trim() || "";
        payment.status = "submitted";

        await payment.save();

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
            message: "Failed to submit rent payment",
            error: error.message
        });
    }
};

const reviewRentPayment = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            status,
            ownerResponse
        } = req.body;

        if (!mongoose.Types.ObjectId.isValid(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        if (!["paid", "rejected"].includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Status must be paid or rejected"
            });
        }

        const payment = await RentPayment.findOne({
            _id: id,
            owner: req.user._id,
            status: "submitted"
        });

        if (!payment) {
            return res.status(404).json({
                success: false,
                message: "Submitted rent payment not found"
            });
        }

        payment.status = status;
        payment.ownerResponse = ownerResponse?.trim() || "";

        if (status === "paid") {
            payment.paymentDate = new Date();
            payment.verifiedAt = new Date();
        }

        await payment.save();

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
            message: "Failed to review rent payment",
            error: error.message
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
