
const express = require("express");
const Comment = require("../models/Comment");
const Blog = require("../models/Blog");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

// Get comments for a blog
router.get("/:blogId", async (req, res) => {
    try {
        const comments = await Comment.find({
            blog: req.params.blogId
        })
            .populate("author", "username")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            comments
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Add comment
router.post("/:blogId", protect, async (req, res) => {
    try {
        const { content } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                success: false,
                message: "Comment cannot be empty"
            });
        }

        const blog = await Blog.findById(req.params.blogId);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        const comment = await Comment.create({
            content,
            author: req.user.id,
            blog: req.params.blogId
        });

        await comment.populate("author", "username");

        res.status(201).json({
            success: true,
            message: "Comment added successfully",
            comment
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// Delete own comment
router.delete("/:id", protect, async (req, res) => {
    try {
        const comment = await Comment.findById(req.params.id);

        if (!comment) {
            return res.status(404).json({
                success: false,
                message: "Comment not found"
            });
        }

        if (comment.author.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this comment"
            });
        }

        await Comment.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Comment deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
