
const mongoose = require("mongoose");
const RentalAgreement = require("../models/RentalAgreement");

const allowedStatuses = [
    "pending_tenant",
    "accepted",
    "rejected",
    "terminated",
    "expired"
];

// Get all rental agreements for admin
const getAllAdminAgreements = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        const currentPage = Math.max(
            1,
            parseInt(page, 10) || 1
        );

        const pageLimit = Math.min(
            50,
            Math.max(1, parseInt(limit, 10) || 10)
        );

        const filter = {};

        if (status) {
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid rental agreement status"
                });
            }

            filter.status = status;
        }

        const totalAgreements = await RentalAgreement.countDocuments(filter);

        const agreements = await RentalAgreement.find(filter)
            .populate(
                "property",
                "title propertyType rentAmount rentFrequency securityDeposit address"
            )
            .populate(
                "owner",
                "name email phone"
            )
            .populate(
                "tenant",
                "name email phone"
            )
            .populate(
                "rentalApplication",
                "message moveInDate numberOfOccupants"
            )
            .sort({ createdAt: -1 })
            .skip((currentPage - 1) * pageLimit)
            .limit(pageLimit);

        return res.status(200).json({
            success: true,
            count: agreements.length,
            totalAgreements,
            currentPage,
            totalPages: Math.ceil(totalAgreements / pageLimit),
            agreements
        });
    } catch (error) {
        console.error("Get Admin Agreements Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental agreements",
            error: error.message
        });
    }
};

// Get single rental agreement details for admin
const getAdminAgreementById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid rental agreement ID"
            });
        }

        const agreement = await RentalAgreement.findById(id)
            .populate(
                "property",
                "title description propertyType rentAmount rentFrequency securityDeposit bedrooms bathrooms area address images amenities"
            )
            .populate(
                "owner",
                "name email phone profileImage"
            )
            .populate(
                "tenant",
                "name email phone profileImage"
            )
            .populate(
                "rentalApplication",
                "message moveInDate numberOfOccupants status createdAt"
            );

        if (!agreement) {
            return res.status(404).json({
                success: false,
                message: "Rental agreement not found"
            });
        }

        return res.status(200).json({
            success: true,
            agreement
        });
    } catch (error) {
        console.error("Get Admin Agreement Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental agreement details",
            error: error.message
        });
    }
};

module.exports = {
    getAllAdminAgreements,
    getAdminAgreementById
};
