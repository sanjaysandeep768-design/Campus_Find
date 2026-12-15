
import express from "express";

import {
    createClaim,
    getMyClaims,
    getAllClaims,
    updateClaimStatus
} from "../controllers/claimController.js";

import authMiddleware from "../middleware/authMiddleware.js";
import adminMiddleware from "../middleware/adminMiddleware.js";

const router = express.Router();

// Student routes
router.post("/:itemId", authMiddleware, createClaim);

router.get("/my-claims", authMiddleware, getMyClaims);

// Admin routes
router.get("/", authMiddleware, adminMiddleware, getAllClaims);

router.patch(
    "/:claimId/status",
    authMiddleware,
    adminMiddleware,
    updateClaimStatus
);

export default router;
