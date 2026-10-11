const express = require("express");

const {
    createLabel,
    getLabels,
    deleteLabel
} = require("../controllers/labelcontroller");

const authMiddleware = require("../middleware/authmiddleware");

const router = express.Router();


// Create label
router.post(
    "/",
    authMiddleware,
    createLabel
);


// Get logged-in user's labels
router.get(
    "/",
    authMiddleware,
    getLabels
);


// Delete logged-in user's label
router.delete(
    "/:id",
    authMiddleware,
    deleteLabel
);


module.exports = router;