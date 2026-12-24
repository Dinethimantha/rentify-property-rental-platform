
const mongoose = require("mongoose");

const propertySchema = new mongoose.Schema(
    {
        owner: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true
        },

        title: {
            type: String,
            required: [true, "Property title is required"],
            trim: true,
            maxlength: 150
        },

        description: {
            type: String,
            required: [true, "Property description is required"],
            trim: true,
            maxlength: 3000
        },

        propertyType: {
            type: String,
            required: true,
            enum: [
                "house",
                "apartment",
                "room",
                "annex",
                "commercial",
                "land"
            ]
        },

        rentAmount: {
            type: Number,
            required: [true, "Rental amount is required"],
            min: 1
        },

        rentFrequency: {
            type: String,
            enum: ["daily", "weekly", "monthly", "yearly"],
            default: "monthly"
        },

        securityDeposit: {
            type: Number,
            default: 0,
            min: 0
        },

        bedrooms: {
            type: Number,
            default: 0,
            min: 0
        },

        bathrooms: {
            type: Number,
            default: 0,
            min: 0
        },

        area: {
            type: Number,
            default: 0,
            min: 0
        },

        address: {
            street: {
                type: String,
                trim: true,
                default: ""
            },
            city: {
                type: String,
                required: true,
                trim: true
            },
            district: {
                type: String,
                required: true,
                trim: true
            },
            province: {
                type: String,
                required: true,
                trim: true
            },
            country: {
                type: String,
                default: "Sri Lanka",
                trim: true
            }
        },

        location: {
            latitude: {
                type: Number,
                default: null
            },
            longitude: {
                type: Number,
                default: null
            }
        },

        amenities: [{
            type: String,
            trim: true
        }],

        images: [{
            type: String,
            trim: true
        }],

        status: {
            type: String,
            enum: [
                "pending",
                "available",
                "rented",
                "rejected",
                "unavailable"
            ],
            default: "pending"
        },

        rejectionReason: {
            type: String,
            default: "",
            trim: true
        },

        isFeatured: {
            type: Boolean,
            default: false
        },

        views: {
            type: Number,
            default: 0,
            min: 0
        }
    },
    {
        timestamps: true
    }
);

propertySchema.index({
    "address.city": 1,
    "address.district": 1,
    status: 1
});

propertySchema.index({
    propertyType: 1,
    rentAmount: 1,
    status: 1
});

const Property = mongoose.model("Property", propertySchema);

module.exports = Property;
