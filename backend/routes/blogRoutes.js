
const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const Blog = require("../models/Blog");
const protect = require("../middleware/authMiddleware");

const router = express.Router();

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const uniqueName =
            Date.now() +
            "-" +
            Math.round(Math.random() * 1e9) +
            path.extname(file.originalname).toLowerCase();

        cb(null, uniqueName);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif"
    ];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPG, PNG, WEBP and GIF images are allowed."));
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

const calculateReadingTime = (content = "") => {
    const plainText = content.replace(/<[^>]*>/g, " ");
    const words = plainText.trim().split(/\s+/).filter(Boolean).length;

    return Math.max(1, Math.ceil(words / 200));
};

const deleteCoverImage = (coverImage) => {
    if (!coverImage || coverImage.startsWith("http")) return;

    const imagePath = path.join(
        __dirname,
        "..",
        coverImage.replace(/^\/+/, "")
    );

    if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
    }
};

// GET all published blogs
router.get("/", async (req, res) => {
    try {
        const blogs = await Blog.find({ status: "published" })
            .populate("author", "username")
            .sort({ createdAt: -1 });

        res.json({
            success: true,
            blogs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET logged-in user's blogs, including drafts
router.get("/my-blogs", protect, async (req, res) => {
    try {
        const blogs = await Blog.find({
            author: req.user.id
        })
            .populate("author", "username")
            .sort({ updatedAt: -1 });

        res.json({
            success: true,
            blogs
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

// GET one of the logged-in user's blogs for editing
router.get("/manage/:id", protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "username");

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        if (blog.author._id.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot access this blog"
            });
        }

        res.json({
            success: true,
            blog
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid blog ID"
        });
    }
});

// GET one published blog for public reading
router.get("/:id", async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id)
            .populate("author", "username");

        if (!blog || blog.status !== "published") {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        await Blog.findByIdAndUpdate(blog._id, {
            $inc: { views: 1 }
        });

        blog.views = (blog.views || 0) + 1;

        res.json({
            success: true,
            blog
        });
    } catch (error) {
        res.status(400).json({
            success: false,
            message: "Invalid blog ID or blog not found"
        });
    }
});

// CREATE blog
router.post("/", protect, upload.single("coverImage"), async (req, res) => {
    try {
        const {
            title,
            subtitle,
            excerpt,
            content,
            category,
            tags,
            status
        } = req.body;

        if (!title?.trim() || !content?.trim()) {
            return res.status(400).json({
                success: false,
                message: "Title and content are required"
            });
        }

        const parsedTags = tags ? JSON.parse(tags) : [];

        const blog = await Blog.create({
            title: title.trim(),
            subtitle: subtitle || "",
            excerpt: excerpt || content.substring(0, 180),
            content,
            category: category || "General",
            tags: parsedTags,
            status: status === "draft" ? "draft" : "published",
            coverImage: req.file
                ? `/uploads/${req.file.filename}`
                : "",
            readingTime: calculateReadingTime(content),
            author: req.user.id
        });

        res.status(201).json({
            success: true,
            message: "Blog created successfully",
            blog
        });
    } catch (error) {
        if (req.file) {
            deleteCoverImage(`/uploads/${req.file.filename}`);
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// UPDATE blog
router.put("/:id", protect, upload.single("coverImage"), async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            if (req.file) {
                deleteCoverImage(`/uploads/${req.file.filename}`);
            }

            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        if (blog.author.toString() !== req.user.id) {
            if (req.file) {
                deleteCoverImage(`/uploads/${req.file.filename}`);
            }

            return res.status(403).json({
                success: false,
                message: "You cannot edit this blog"
            });
        }

        const {
            title,
            subtitle,
            excerpt,
            content,
            category,
            tags,
            status
        } = req.body;

        if (title !== undefined) blog.title = title.trim();
        if (subtitle !== undefined) blog.subtitle = subtitle;
        if (excerpt !== undefined) blog.excerpt = excerpt;
        if (content !== undefined) blog.content = content;
        if (category !== undefined) blog.category = category;

        if (tags !== undefined) {
            blog.tags = JSON.parse(tags);
        }

        if (status !== undefined) {
            blog.status = status === "draft" ? "draft" : "published";
        }

        if (req.file) {
            deleteCoverImage(blog.coverImage);
            blog.coverImage = `/uploads/${req.file.filename}`;
        }

        blog.readingTime = calculateReadingTime(blog.content);

        await blog.save();

        res.json({
            success: true,
            message: "Blog updated successfully",
            blog
        });
    } catch (error) {
        if (req.file) {
            deleteCoverImage(`/uploads/${req.file.filename}`);
        }

        res.status(400).json({
            success: false,
            message: error.message
        });
    }
});

// DELETE blog
router.delete("/:id", protect, async (req, res) => {
    try {
        const blog = await Blog.findById(req.params.id);

        if (!blog) {
            return res.status(404).json({
                success: false,
                message: "Blog not found"
            });
        }

        if (blog.author.toString() !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot delete this blog"
            });
        }

        deleteCoverImage(blog.coverImage);

        await Blog.findByIdAndDelete(req.params.id);

        res.json({
            success: true,
            message: "Blog deleted successfully"
        });
    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
});

module.exports = router;
