
const mongoose = require("mongoose");

const rentalApplicationSchema = new mongoose.Schema(
    {
        property: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Property",
            required: true,
            index: true
        },

        tenant: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1500
        },

        moveInDate: {
            type: Date,
            required: true
        },

        numberOfOccupants: {
            type: Number,
            required: true,
            min: 1,
            max: 20
        },

        status: {
            type: String,
            enum: ["pending", "approved", "rejected", "withdrawn"],
            default: "pending",
            index: true
        },

        ownerResponse: {
            type: String,
            trim: true,
            maxlength: 1000,
            default: ""
        },

        reviewedAt: {
            type: Date,
            default: null
        }
    },
    {
        timestamps: true
    }
);

// Prevent multiple active applications from the same tenant
// for the same property.
rentalApplicationSchema.index(
    { property: 1, tenant: 1 },
    {
        unique: true,
        partialFilterExpression: {
            status: { $in: ["pending", "approved"] }
        }
    }
);

module.exports = mongoose.model(
    "RentalApplication",
    rentalApplicationSchema
);
