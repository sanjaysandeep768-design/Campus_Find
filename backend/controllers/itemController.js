
import Item from "../models/item.js";

// ===================================
// CREATE LOST OR FOUND ITEM
// ===================================
export const createItem = async (req, res) => {
    try {
        const {
            title,
            description,
            category,
            type,
            location,
            date,
            contact
        } = req.body;

        // Check required fields
        if (
            !title ||
            !description ||
            !category ||
            !type ||
            !location ||
            !date ||
            !contact
        ) {
            return res.status(400).json({
                success: false,
                message: "Please fill all required fields"
            });
        }

        // Validate item type
        if (!["lost", "found"].includes(type)) {
            return res.status(400).json({
                success: false,
                message: "Type must be lost or found"
            });
        }

        // Create item
        const item = await Item.create({
            title,
            description,
            category,
            type,
            location,
            date,
            contact,
            user: req.user._id,
            status: "active"
        });

        return res.status(201).json({
            success: true,
            message: "Item reported successfully",
            item
        });

    } catch (error) {
        console.error("Create Item Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ===================================
// GET ALL LOST AND FOUND ITEMS
// ===================================
export const getItems = async (req, res) => {
    try {
        const { type, category, search } = req.query;

        const filter = {
            status: "active"
        };

        if (type) {
            if (!["lost", "found"].includes(type)) {
                return res.status(400).json({
                    message: "Invalid item type"
                });
            }

            filter.type = type;
        }

        if (category) {
            filter.category = category;
        }

        if (search) {
            filter.$or = [
                {
                    title: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    description: {
                        $regex: search,
                        $options: "i"
                    }
                },
                {
                    location: {
                        $regex: search,
                        $options: "i"
                    }
                }
            ];
        }

        const items = await Item.find(filter)
            .populate("user", "name email")
            .sort({ createdAt: -1 });

        return res.status(200).json({
            success: true,
            count: items.length,
            items
        });

    } catch (error) {
        console.error("Get Items Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ===================================
// GET SINGLE ITEM BY ID
// ===================================
export const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id)
            .populate("user", "name email");

        if (!item) {
            return res.status(404).json({
                success: false,
                message: "Item not found"
            });
        }

        return res.status(200).json({
            success: true,
            item
        });

    } catch (error) {
        console.error("Get Single Item Error:", error);

        return res.status(500).json({
            success: false,
            message: error.message
        });
    }
};


// ===================================
// DELETE ITEM
// ===================================
export const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        // Only item owner can delete
        if (item.user.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot delete this item"
            });
        }

        await Item.findByIdAndDelete(req.params.id);

        return res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });

    } catch (error) {
        console.error("Delete Item Error:", error);

        return res.status(500).json({
            message: error.message
        });
    }
};
