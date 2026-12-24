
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

// Get public available properties with search, filters and pagination
const getPublicProperties = async (req, res) => {
    try {
        const {
            search,
            city,
            district,
            propertyType,
            minRent,
            maxRent,
            rentFrequency,
            bedrooms,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(1, parseInt(page, 10) || 1);
        const pageLimit = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));

        const filter = {
            status: "available"
        };

        if (search?.trim()) {
            filter.$or = [
                { title: { $regex: search.trim(), $options: "i" } },
                { description: { $regex: search.trim(), $options: "i" } },
                { "address.city": { $regex: search.trim(), $options: "i" } },
                { "address.district": { $regex: search.trim(), $options: "i" } }
            ];
        }

        if (city?.trim()) {
            filter["address.city"] = {
                $regex: `^${city.trim()}$`,
                $options: "i"
            };
        }

        if (district?.trim()) {
            filter["address.district"] = {
                $regex: `^${district.trim()}$`,
                $options: "i"
            };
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

        if (rentFrequency) {
            const allowedFrequencies = [
                "daily",
                "weekly",
                "monthly",
                "yearly"
            ];

            if (!allowedFrequencies.includes(rentFrequency)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid rent frequency"
                });
            }

            filter.rentFrequency = rentFrequency;
        }

        if (minRent !== undefined || maxRent !== undefined) {
            filter.rentAmount = {};

            if (minRent !== undefined) {
                const minimum = Number(minRent);

                if (!Number.isFinite(minimum) || minimum < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid minimum rent amount"
                    });
                }

                filter.rentAmount.$gte = minimum;
            }

            if (maxRent !== undefined) {
                const maximum = Number(maxRent);

                if (!Number.isFinite(maximum) || maximum < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid maximum rent amount"
                    });
                }

                filter.rentAmount.$lte = maximum;
            }

            if (
                filter.rentAmount.$gte !== undefined &&
                filter.rentAmount.$lte !== undefined &&
                filter.rentAmount.$gte > filter.rentAmount.$lte
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Minimum rent cannot exceed maximum rent"
                });
            }
        }

        if (bedrooms !== undefined) {
            const bedroomCount = Number(bedrooms);

            if (!Number.isInteger(bedroomCount) || bedroomCount < 0) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid bedroom count"
                });
            }

            filter.bedrooms = { $gte: bedroomCount };
        }

        const skip = (currentPage - 1) * pageLimit;

        const [properties, totalProperties] = await Promise.all([
            Property.find(filter)
                .populate("owner", "name")
                .sort({ isFeatured: -1, createdAt: -1 })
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
        console.error("Get Public Properties Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve available properties"
        });
    }
};

// Get public property details and increment views
const getPublicPropertyById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid property ID"
            });
        }

        const property = await Property.findOneAndUpdate(
            {
                _id: id,
                status: "available"
            },
            {
                $inc: { views: 1 }
            },
            {
                new: true,
                runValidators: true
            }
        ).populate("owner", "name");

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found or is not available"
            });
        }

        return res.status(200).json({
            success: true,
            message: "Property details retrieved successfully",
            property
        });

    } catch (error) {
        console.error("Get Public Property Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property details"
        });
    }
};

module.exports = {
    createProperty,
    getMyProperties,
    getMyPropertyById,
    updateProperty,
    deleteProperty,
    getPublicProperties,
    getPublicPropertyById
};
