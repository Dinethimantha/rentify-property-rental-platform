
const mongoose = require("mongoose");
const RentalApplication = require("../models/RentalApplication");

// Get all rental applications for admin
const getAllAdminApplications = async (req, res) => {
    try {
        const {
            status,
            page = 1,
            limit = 10
        } = req.query;

        const allowedStatuses = [
            "pending",
            "approved",
            "rejected",
            "withdrawn"
        ];

        if (status && !allowedStatuses.includes(status)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application status"
            });
        }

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
            filter.status = status;
        }

        const skip = (currentPage - 1) * pageLimit;

        const [applications, totalApplications] = await Promise.all([
            RentalApplication.find(filter)
                .populate("tenant", "name email phone")
                .populate("owner", "name email phone")
                .populate(
                    "property",
                    "title propertyType rentAmount rentFrequency address images status"
                )
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(pageLimit),

            RentalApplication.countDocuments(filter)
        ]);

        return res.status(200).json({
            success: true,
            count: applications.length,
            totalApplications,
            currentPage,
            totalPages: Math.ceil(totalApplications / pageLimit),
            applications
        });

    } catch (error) {
        console.error("Get All Admin Applications Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve rental applications"
        });
    }
};

// Get individual application details for admin
const getAdminApplicationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                success: false,
                message: "Invalid application ID"
            });
        }

        const application = await RentalApplication.findById(id)
            .populate("tenant", "name email phone")
            .populate("owner", "name email phone")
            .populate(
                "property",
                "title description propertyType rentAmount rentFrequency securityDeposit bedrooms bathrooms area address amenities images status"
            );

        if (!application) {
            return res.status(404).json({
                success: false,
                message: "Rental application not found"
            });
        }

        return res.status(200).json({
            success: true,
            application
        });

    } catch (error) {
        console.error("Get Admin Application Details Error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to retrieve application details"
        });
    }
};

module.exports = {
    getAllAdminApplications,
    getAdminApplicationById
};
