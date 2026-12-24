
const mongoose = require("mongoose");
const Property = require("../models/Property");

// Get all properties
const getAllProperties = async (req, res) => {
    try {
        const {
            status,
            propertyType,
            search,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {};

        if (status) {
            const allowedStatuses = [
                "pending",
                "available",
                "rented",
                "rejected",
                "unavailable"
            ];

            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid property status"
                });
            }

            filter.status = status;
        }

        if (propertyType) {
            const allowedTypes = [
                "house",
                "apartment",
                "room",
                "annex",
                "commercial",
                "land"
            ];

            if (!allowedTypes.includes(propertyType)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid property type"
                });
            }

            filter.propertyType = propertyType;
        }

        if (search?.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { "address.city": { $regex: search.trim(), $options: "i" } },
                { "address.district": { $regex: search.trim(), $options: "i" } }
            ];
        }

        const skip = (currentPage - 1) * pageLimit;

        const [properties, totalProperties] = await Promise.all([
            Property.find(filter)
                .populate("owner", "name email phone")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            Property.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: properties.length,
            totalProperties,
            currentPage,
            totalPages: Math.ceil(totalProperties / pageLimit),
            properties
        });

    } catch (error) {
        console.error("Get All Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve properties"
        });
    }
};

// Get pending properties
const getPendingProperties = async (req, res) => {
    try {
        const properties = await Property.find({
            status: "pending"
        })
            .populate("owner", "name email phone")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: properties.length,
            properties
        });

    } catch (error) {
        console.error("Get Pending Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve pending properties"
        });
    }
};

// Get single property details for admin
const getAdminPropertyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findById(id)
            .populate("owner", "name email phone");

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
        console.error("Get Admin Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property details"
        });
    }
};

// Approve property
const approveProperty = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findById(id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (property.status !== "pending" && property.status !== "rejected") {
            return res.status(400).json({
                success: false,
                message: "Only pending or rejected properties can be approved"
            });
        }

        property.status = "available";
        property.rejectionReason = "";

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property approved successfully",
            property
        });

    } catch (error) {
        console.error("Approve Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to approve property"
        });
    }
};

// Reject property
const rejectProperty = async (req, res) => {
    try {
        const { id } = req.params;
        const { reason } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        if (!reason?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Rejection reason is required"
            });
        }

        const property = await Property.findById(id);

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found"
            });
        }

        if (property.status !== "pending") {
            return res.status(400).json({
                success: false,
                message: "Only pending properties can be rejected"
            });
        }

        property.status = "rejected";
        property.rejectionReason = reason.trim();

        await property.save();

        return res.status(200).json({
            success: true,
            message: "Property rejected successfully",
            property
        });

    } catch (error) {
        console.error("Reject Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to reject property"
        });
    }
};

module.exports = {
    getAllProperties,
    getPendingProperties,
    getAdminPropertyById,
    approveProperty,
    rejectProperty
};
