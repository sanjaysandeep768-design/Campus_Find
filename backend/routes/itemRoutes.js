
import express from "express";

import {
    createItem,
    getItems,
    getItemById,
    deleteItem
} from "../controllers/itemController.js";

import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getItems);
router.get("/:id", getItemById);

// Login required
router.post("/", protect, createItem);
router.delete("/:id", protect, deleteItem);

export default router;
