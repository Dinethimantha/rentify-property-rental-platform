
const mongoose = require("mongoose");
const Property = require("../models/Property");

const escapeRegex = (value) => {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
};

const validateNumericField = (value, fieldName, minimum = 0) => {
    const number = Number(value);

    if (
        value === null ||
        value === "" ||
        !Number.isFinite(number) ||
        number < minimum
    ) {
        return `${fieldName} must be a valid number greater than or equal to ${minimum}.`;
    }

    return null;
};

const validatePropertyData = (data) => {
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
    } = data;

    if (title !== undefined) {
        if (
            typeof title !== "string" ||
            !title.trim() ||
            title.trim().length > 150
        ) {
            return "Title must contain 1 to 150 characters.";
        }
    }

    if (description !== undefined) {
        if (
            typeof description !== "string" ||
            !description.trim() ||
            description.trim().length > 3000
        ) {
            return "Description must contain 1 to 3000 characters.";
        }
    }

    if (propertyType !== undefined) {
        const allowedTypes = [
            "house",
            "apartment",
            "room",
            "annex",
            "commercial",
            "land"
        ];

        if (!allowedTypes.includes(propertyType)) {
            return "Invalid property type.";
        }
    }

    if (rentAmount !== undefined) {
        const error = validateNumericField(rentAmount, "Rental amount", 1);
        if (error) return error;
    }

    if (securityDeposit !== undefined) {
        const error = validateNumericField(
            securityDeposit,
            "Security deposit",
            0
        );
        if (error) return error;
    }

    if (bedrooms !== undefined) {
        const error = validateNumericField(bedrooms, "Bedrooms", 0);
        if (error) return error;
    }

    if (bathrooms !== undefined) {
        const error = validateNumericField(bathrooms, "Bathrooms", 0);
        if (error) return error;
    }

    if (area !== undefined) {
        const error = validateNumericField(area, "Area", 0);
        if (error) return error;
    }

    if (rentFrequency !== undefined) {
        const allowedFrequencies = [
            "daily",
            "weekly",
            "monthly",
            "yearly"
        ];

        if (!allowedFrequencies.includes(rentFrequency)) {
            return "Invalid rent frequency.";
        }
    }

    if (address !== undefined) {
        if (
            !address ||
            typeof address !== "object" ||
            Array.isArray(address)
        ) {
            return "Address must be a valid object.";
        }

        const allowedAddressFields = [
            "street",
            "city",
            "district",
            "province",
            "country"
        ];

        if (Object.keys(address).some(
            (key) => !allowedAddressFields.includes(key)
        )) {
            return "Invalid address field.";
        }

        for (const field of allowedAddressFields) {
            if (
                address[field] !== undefined &&
                (
                    typeof address[field] !== "string" ||
                    address[field].trim().length > 150
                )
            ) {
                return `Invalid address ${field}.`;
            }
        }
    }

    if (location !== undefined) {
        if (
            !location ||
            typeof location !== "object" ||
            Array.isArray(location)
        ) {
            return "Location must be a valid object.";
        }

        if (
            Object.keys(location).some(
                (key) => !["latitude", "longitude"].includes(key)
            )
        ) {
            return "Invalid location field.";
        }

        const { latitude, longitude } = location;

        if (latitude !== undefined && latitude !== null) {
            const number = Number(latitude);

            if (!Number.isFinite(number) || number < -90 || number > 90) {
                return "Latitude must be between -90 and 90.";
            }
        }

        if (longitude !== undefined && longitude !== null) {
            const number = Number(longitude);

            if (!Number.isFinite(number) || number < -180 || number > 180) {
                return "Longitude must be between -180 and 180.";
            }
        }
    }

    if (amenities !== undefined) {
        if (
            !Array.isArray(amenities) ||
            amenities.length > 30 ||
            amenities.some(
                (item) =>
                    typeof item !== "string" ||
                    !item.trim() ||
                    item.trim().length > 100
            )
        ) {
            return "Amenities must be an array containing up to 30 valid items.";
        }
    }

    if (images !== undefined) {
        if (
            !Array.isArray(images) ||
            images.length > 20 ||
            images.some(
                (item) =>
                    typeof item !== "string" ||
                    !item.trim() ||
                    item.trim().length > 2048
            )
        ) {
            return "Images must be an array containing up to 20 valid image references.";
        }
    }

    return null;
};

// Create new property
const createProperty = async (req, res) => {
    try {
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

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            Object.keys(req.body).some(
                (field) => !allowedFields.includes(field)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid property fields provided."
            });
        }

        const {
            title,
            description,
            propertyType,
            rentAmount,
            address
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
                message: "Please provide all required property details."
            });
        }

        const validationError = validatePropertyData(req.body);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const property = await Property.create({
            ...req.body,
            owner: req.user._id
        });

        return res.status(201).json({
            success: true,
            message: "Property submitted successfully. Awaiting admin approval.",
            property
        });

    } catch (error) {
        console.error("Create Property Error:", error);

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid property details provided."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to create property."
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
            message: "Failed to retrieve properties."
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
                message: "Invalid property ID."
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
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
            message: "Failed to retrieve property."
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
                message: "Invalid property ID."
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

        if (
            !req.body ||
            typeof req.body !== "object" ||
            Array.isArray(req.body) ||
            Object.keys(req.body).some(
                (field) => !allowedFields.includes(field)
            )
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid property fields provided."
            });
        }

        const updates = {};

        allowedFields.forEach((field) => {
            if (req.body[field] !== undefined) {
                updates[field] = req.body[field];
            }
        });

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({
                success: false,
                message: "No valid property details provided for update."
            });
        }

        const validationError = validatePropertyData(updates);

        if (validationError) {
            return res.status(400).json({
                success: false,
                message: validationError
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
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

        if (error.name === "ValidationError" || error.name === "CastError") {
            return res.status(400).json({
                success: false,
                message: "Invalid property details provided."
            });
        }

        return res.status(500).json({
            success: false,
            message: "Failed to update property."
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
                message: "Invalid property ID."
            });
        }

        const property = await Property.findOne({
            _id: id,
            owner: req.user._id
        });

        if (!property) {
            return res.status(404).json({
                success: false,
                message: "Property not found."
            });
        }

        await property.deleteOne();

        return res.status(200).json({
            success: true,
            message: "Property deleted successfully."
        });

    } catch (error) {
        console.error("Delete Property Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to delete property."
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

        const currentPage = Number(page);
        const pageLimit = Number(limit);

        if (
            !Number.isInteger(currentPage) ||
            currentPage < 1 ||
            currentPage > 1000000 ||
            !Number.isInteger(pageLimit) ||
            pageLimit < 1 ||
            pageLimit > 50
        ) {
            return res.status(400).json({
                success: false,
                message: "Invalid pagination values."
            });
        }

        const filter = {
            status: "available"
        };

        if (search !== undefined) {
            if (typeof search !== "string" || search.length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Search must not exceed 100 characters."
                });
            }

            const safeSearch = escapeRegex(search.trim());

            if (safeSearch) {
                filter.$or = [
                    { title: { $regex: safeSearch, $options: "i" } },
                    { description: { $regex: safeSearch, $options: "i" } },
                    { "address.city": { $regex: safeSearch, $options: "i" } },
                    { "address.district": { $regex: safeSearch, $options: "i" } }
                ];
            }
        }

        if (city !== undefined) {
            if (typeof city !== "string" || city.trim().length > 100) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid city filter."
                });
            }

            filter["address.city"] = {
                $regex: `^${escapeRegex(city.trim())}$`,
                $options: "i"
            };
        }

        if (district !== undefined) {
            if (
                typeof district !== "string" ||
                district.trim().length > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid district filter."
                });
            }

            filter["address.district"] = {
                $regex: `^${escapeRegex(district.trim())}$`,
                $options: "i"
            };
        }

        if (propertyType !== undefined) {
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
                    message: "Invalid property type."
                });
            }

            filter.propertyType = propertyType;
        }

        if (rentFrequency !== undefined) {
            const allowedFrequencies = [
                "daily",
                "weekly",
                "monthly",
                "yearly"
            ];

            if (!allowedFrequencies.includes(rentFrequency)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid rent frequency."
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
                        message: "Invalid minimum rent amount."
                    });
                }

                filter.rentAmount.$gte = minimum;
            }

            if (maxRent !== undefined) {
                const maximum = Number(maxRent);

                if (!Number.isFinite(maximum) || maximum < 0) {
                    return res.status(400).json({
                        success: false,
                        message: "Invalid maximum rent amount."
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
                    message: "Minimum rent cannot exceed maximum rent."
                });
            }
        }

        if (bedrooms !== undefined) {
            const bedroomCount = Number(bedrooms);

            if (
                !Number.isInteger(bedroomCount) ||
                bedroomCount < 0 ||
                bedroomCount > 100
            ) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid bedroom count."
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
            message: "Failed to retrieve available properties."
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
                message: "Invalid property ID."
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
                message: "Property not found or is not available."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Property details retrieved successfully.",
            property
        });

    } catch (error) {
        console.error("Get Public Property Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve property details."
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
