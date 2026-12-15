
import Claim from "../models/claim.js";
import Item from "../models/item.js";

// STUDENT: Submit a claim request
export const createClaim = async (req, res) => {
    try {
        const { message } = req.body;
        const { itemId } = req.params;

        if (!message || !message.trim()) {
            return res.status(400).json({
                message: "Please enter a claim message"
            });
        }

        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                message: "Item not found"
            });
        }

        if (item.type !== "found" || item.status !== "active") {
            return res.status(400).json({
                message: "This item is not available for claiming"
            });
        }

        // Prevent students from claiming their own found items
        if (item.user.toString() === req.user.id) {
            return res.status(403).json({
                message: "You cannot claim an item you reported"
            });
        }

        const existingClaim = await Claim.findOne({
            item: itemId,
            claimant: req.user.id
        });

        if (existingClaim) {
            return res.status(400).json({
                message: "You have already submitted a claim for this item"
            });
        }

        const claim = await Claim.create({
            item: itemId,
            claimant: req.user.id,
            message: message.trim()
        });

        res.status(201).json({
            message: "Claim request submitted successfully",
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// STUDENT: View own claim requests
export const getMyClaims = async (req, res) => {
    try {
        const claims = await Claim.find({
            claimant: req.user.id
        })
            .populate("item")
            .sort({ createdAt: -1 });

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ADMIN: View all student claim requests
export const getAllClaims = async (req, res) => {
    try {
        const claims = await Claim.find()
            .populate("item")
            .populate("claimant", "name email registerNumber")
            .sort({ createdAt: -1 });

        res.status(200).json(claims);

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// ADMIN: Approve or reject a claim
export const updateClaimStatus = async (req, res) => {
    try {
        const { status } = req.body;
        const { claimId } = req.params;

        if (!["approved", "rejected"].includes(status)) {
            return res.status(400).json({
                message: "Invalid claim status"
            });
        }

        const claim = await Claim.findById(claimId);

        if (!claim) {
            return res.status(404).json({
                message: "Claim request not found"
            });
        }

        if (claim.status !== "pending") {
            return res.status(400).json({
                message: "This claim has already been processed"
            });
        }

        const item = await Item.findById(claim.item);

        if (!item) {
            return res.status(404).json({
                message: "Related item not found"
            });
        }

        if (status === "approved") {
            if (item.status !== "active") {
                return res.status(400).json({
                    message: "This item is no longer available"
                });
            }

            // Approve this claim
            claim.status = "approved";
            item.status = "claimed";

            await item.save();

            // Reject any other pending claims for this item
            await Claim.updateMany(
                {
                    item: item._id,
                    _id: { $ne: claim._id },
                    status: "pending"
                },
                {
                    $set: { status: "rejected" }
                }
            );

        } else {
            claim.status = "rejected";
        }

        await claim.save();

        res.status(200).json({
            message: `Claim ${status} successfully`,
            claim
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};
