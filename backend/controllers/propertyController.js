
const mongoose = require("mongoose");
const Property = require("../models/Property");

// Create new property
const createProperty = async (req, res) => {
    try {
        const {
            title,
            description,
            propertyType,
            rentAmount,
            rentFrequency,
            securityDeposit,
            bedrooms,
            bathrooms,
            area,
            address,
            location,
            amenities,
            images
        } = req.body;

        if (
            !title ||
            !description ||
            !propertyType ||
            rentAmount === undefined ||
            !address?.city ||
            !address?.district ||
            !address?.province
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all required property details"
            });
        }

        if (Number(rentAmount) <= 0 || !Number.isFinite(Number(rentAmount))) {
            return res.status(400).json({
                success: false,
                message: "Rental amount must be greater than zero"
            });
        }

        const property = await Property.create({
            owner: req.user._id,
            title,
            description,
            propertyType,
            rentAmount,
            rentFrequency,
            securityDeposit,
            bedrooms,
            bathrooms,
            area,
            address,
            location,
            amenities,
            images
        });

        return res.status(201).json({
            success: true,
            message: "Property submitted successfully. Awaiting admin approval.",
            property
        });

    } catch (error) {
        console.error("Create Property Error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create property"
        });
    }
};

// Get owner's properties
const getMyProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            owner: req.user._id
        }).sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });

    } catch (error) {
        console.error("Get My Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve properties"
        });
    }
};

// Get single owner's property
const getMyPropertyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        return res.status(200).json({
            success: true,
            property
        });

    } catch (error) {
        console.error("Get Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property"
        });
    }
};

// Update owner's property
const updateProperty = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "propertyType",
            "rentAmount",
            "rentFrequency",
            "securityDeposit",
            "bedrooms",
            "bathrooms",
            "area",
            "address",
            "location",
            "amenities",
            "images"
        ];

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid property details provided for update"
            });
        }

        if (
            updates.rentAmount !== undefined &&
            (
                !Number.isFinite(Number(updates.rentAmount)) ||
                Number(updates.rentAmount) <= 0
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Rental amount must be greater than zero"
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        Object.assign(property, updates);

        // Updated properties must be reviewed again
        property.status = "pending";
        property.rejectionReason = "";

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property updated successfully. Awaiting admin approval.",
            property
        });

    } catch (error) {
        console.error("Update Property Error:", error);

        if (error.name === "ValidationError") {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update property"
        });
    }
};

// Delete owner's property
const deleteProperty = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        await property.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Property deleted successfully"
        });

    } catch (error) {
        console.error("Delete Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete property"
        });
    }
};

module.exports = {
    createProperty,
    getMyProperties,
    getMyPropertyById,
    updateProperty,
    deleteProperty
};
