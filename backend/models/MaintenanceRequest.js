
const mongoose = require("mongoose");

const maintenanceRequestSchema = new mongoose.Schema(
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

        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: true,
            trim: true,
            maxlength: 2000
        },

        category: {
            type: String,
            enum: [
                "plumbing",
                "electrical",
                "structural",
                "appliance",
                "cleaning",
                "pest_control",
                "other"
            ],
            required: true
        },

        priority: {
            type: String,
            enum: ["low", "medium", "high", "urgent"],
            default: "medium"
        },

        images: {
            type: [String],
            default: []
        },

        status: {
            type: String,
            enum: [
                "submitted",
                "under_review",
                "approved",
                "rejected",
                "in_progress",
                "resolved",
                "closed"
            ],
            default: "submitted",
            index: true
        },

        ownerResponse: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        resolvedAt: {
            type: Date,
            default: null
        },

        closedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

maintenanceRequestSchema.index({
    owner: 1,
    status: 1
});

maintenanceRequestSchema.index({
    tenant: 1,
    status: 1
});

maintenanceRequestSchema.index({
    property: 1,
    createdAt: -1
});

module.exports = mongoose.model(
    "MaintenanceRequest",
    maintenanceRequestSchema
);
