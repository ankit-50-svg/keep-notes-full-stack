const Label = require("../models/label");

// ==========================================
// CREATE LABEL
// ==========================================

const createLabel = async (req, res) => {

    try {

        const { name } = req.body;

        if (!name || !name.trim()) {
            return res.status(400).json({
                success: false,
                message: "Label name is required."
            });
        }

        const label = await Label.create({
            name: name.trim(),

            // IMPORTANT:
            // This comes from JWT
            userId: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Label created successfully.",
            label
        });

    } catch (error) {

        console.error("Create Label Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while creating label."
        });
    }
};


// ==========================================
// GET MY LABELS
// ==========================================

const getLabels = async (req, res) => {

    try {

        const labels = await Label.find({
            userId: req.user.id
        }).sort({
            createdAt: -1
        });

        res.json({
            success: true,
            labels
        });

    } catch (error) {

        console.error("Get Labels Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while fetching labels."
        });
    }
};


// ==========================================
// DELETE LABEL
// ==========================================

const deleteLabel = async (req, res) => {

    try {

        const { id } = req.params;

        const label = await Label.findOneAndDelete({
            _id: id,

            // IMPORTANT:
            // User can delete ONLY their own label
            userId: req.user.id
        });

        if (!label) {

            return res.status(404).json({
                success: false,
                message: "Label not found."
            });
        }

        res.json({
            success: true,
            message: "Label deleted successfully."
        });

    } catch (error) {

        console.error("Delete Label Error:", error);

        res.status(500).json({
            success: false,
            message: "Server error while deleting label."
        });
    }
};


module.exports = {
    createLabel,
    getLabels,
    deleteLabel
};