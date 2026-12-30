
const mongoose = require("mongoose");
const RentPayment = require("../models/RentPayment");

const allowedStatuses = [
    "pending",
    "submitted",
    "paid",
    "rejected",
    "overdue"
];

const allowedMethods = [
    "bank_transfer",
    "cash",
    "online"
];

// Get all rent payments for admin
const getAllAdminRentPayments = async (req, res) => {
    try {
        const {
            status,
            paymentMethod,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageLimit = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid rent payment status"
                });
            }

            filter.status = status;
        }

        if (paymentMethod) {
            if (!allowedMethods.includes(paymentMethod)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid payment method"
                });
            }

            filter.paymentMethod = paymentMethod;
        }

        const [payments, totalPayments] = await Promise.all([
            RentPayment.find(filter)
                .populate(
                    "property",
                    "title propertyType rentAmount address"
                )
                .populate(
                    "owner",
                    "name email phone"
                )
                .populate(
                    "tenant",
                    "name email phone"
                )
                .populate(
                    "rentalAgreement",
                    "rentAmount rentFrequency startDate endDate securityDeposit"
                )
                .sort({ createdAt: -1 })
                .skip((currentPage - 1) * pageLimit)
                .limit(pageLimit),

            RentPayment.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: payments.length,
            totalPayments,
            currentPage,
            totalPages: Math.ceil(totalPayments / pageLimit),
            payments
        });
    } catch (error) {
        console.error("Get Admin Rent Payments Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payments",
            error: error.message
        });
    }
};

// Get single rent payment details for admin
const getAdminRentPaymentById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rent payment ID"
            });
        }

        const payment = await RentPayment.findById(id)
            .populate("property")
            .populate(
                "owner",
                "name email phone profileImage"
            )
            .populate(
                "tenant",
                "name email phone profileImage"
            )
            .populate("rentalAgreement")
        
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
        console.error("Get Admin Rent Payment Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rent payment details",
            error: error.message
        });
    }
};

module.exports = {
    getAllAdminRentPayments,
    getAdminRentPaymentById
};
