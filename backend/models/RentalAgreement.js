
const mongoose = require("mongoose");

const rentalAgreementSchema = new mongoose.Schema(
    {
        rentalApplication: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "RentalApplication",
            required: true,
            unique: true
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

        rentAmount: {
            type: Number,
            required: true,
            min: 1
        },

        rentFrequency: {
            type: String,
            enum: ["daily", "weekly", "monthly", "yearly"],
            required: true
        },

        securityDeposit: {
            type: Number,
            default: 0,
            min: 0
        },

        startDate: {
            type: Date,
            required: true
        },

        endDate: {
            type: Date,
            required: true
        },

        terms: {
            type: String,
            required: true,
            trim: true,
            maxlength: 5000
        },

        status: {
            type: String,
            enum: [
                "pending_tenant",
                "accepted",
                "rejected",
                "terminated",
                "expired"
            ],
            default: "pending_tenant",
            index: true
        },

        tenantResponse: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        acceptedAt: {
            type: Date,
            default: null
        },

        rejectedAt: {
            type: Date,
            default: null
        },

        terminatedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

rentalAgreementSchema.index({ owner: 1, status: 1 });
rentalAgreementSchema.index({ tenant: 1, status: 1 });
rentalAgreementSchema.index({ property: 1 });

module.exports = mongoose.model(
    "RentalAgreement",
    rentalAgreementSchema
);
