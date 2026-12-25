
const mongoose = require("mongoose");

const propertyInspectionSchema = new mongoose.Schema(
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

        requestedBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        },

        inspectionType: {
            type: String,
            enum: [
                "routine",
                "move_in",
                "move_out",
                "maintenance",
                "follow_up",
                "other"
            ],
            required: true
        },

        purpose: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1500
        },

        scheduledDate: {
            type: Date,
            required: true
        },

        timeSlot: {
            type: String,
            required: true,
            trim: true,
            maxlength: 100
        },

        status: {
            type: String,
            enum: [
                "requested",
                "approved",
                "rescheduled",
                "rejected",
                "completed",
                "cancelled"
            ],
            default: "requested",
            index: true
        },

        ownerNotes: {
            type: String,
            trim: true,
            maxlength: 1500,
            default: ""
        },

        tenantResponse: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        inspectionReport: {
            type: String,
            trim: true,
            maxlength: 3000,
            default: ""
        },

        findings: {
            type: [String],
            default: []
        },

        completedAt: {
            type: Date,
            default: null
        },

        cancelledAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

propertyInspectionSchema.index({
    owner: 1,
    status: 1
});

propertyInspectionSchema.index({
    tenant: 1,
    status: 1
});

propertyInspectionSchema.index({
    property: 1,
    scheduledDate: 1
});

propertyInspectionSchema.index({
    rentalAgreement: 1,
    scheduledDate: -1
});

module.exports = mongoose.model(
    "PropertyInspection",
    propertyInspectionSchema
);
