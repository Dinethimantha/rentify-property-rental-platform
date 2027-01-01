
const mongoose = require("mongoose");

const rentPaymentSchema = new mongoose.Schema(
    {
        rentalAgreement: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RentalAgreement",
            required: true
        },

        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        amount: {
            type: Number,
            required: true,
            min: 1
        },

        billingPeriodStart: {
            type: Date,
            required: true
        },

        billingPeriodEnd: {
            type: Date,
            required: true
        },

        dueDate: {
            type: Date,
            required: true
        },

        paymentDate: {
            type: Date,
            default: null
        },

        paymentMethod: {
            type: String,
            enum: ["bank_transfer", "cash", "online"],
            default: null
        },

        transactionReference: {
            type: String,
            trim: true,
            default: ""
        },

        status: {
            type: String,
            enum: ["pending", "submitted", "paid", "rejected", "overdue"],
            default: "pending",
            index: true
        },

        ownerResponse: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        verifiedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

rentPaymentSchema.index({
    owner: 1,
    status: 1
});

rentPaymentSchema.index({
    tenant: 1,
    status: 1
});

// Prevent duplicate billing periods for the same agreement.
rentPaymentSchema.index(
    {
        rentalAgreement: 1,
        billingPeriodStart: 1,
        billingPeriodEnd: 1
    },
    {
        unique: true
    }
);

module.exports = mongoose.model(
    "RentPayment",
    rentPaymentSchema
);
