
import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import {
    BookOpen,
    FileText,
    Eye,
    Edit3,
    Trash2,
    Plus,
    ArrowUpRight,
    Clock3,
    CalendarDays,
    PenLine,
    Send,
    RefreshCw
} from "lucide-react";
import "./MyStories.css";

const API = "https://imperial-dynasty-journal.onrender.com/api/blogs";
const BACKEND = "https://imperial-dynasty-journal.onrender.com";

function MyStories() {
    const navigate = useNavigate();

    const [blogs, setBlogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [activeTab, setActiveTab] = useState("all");

    const token = localStorage.getItem("token");

    const fetchBlogs = async () => {
        try {
            setLoading(true);
            setError("");

            if (!token) {
                navigate("/login");
                return;
            }

            const response = await axios.get(`${API}/my-blogs`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBlogs(response.data.blogs || []);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                "Unable to load your stories. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchBlogs();
    }, []);

    const deleteBlog = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to permanently delete this story?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(`${API}/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setBlogs((previous) =>
                previous.filter((blog) => blog._id !== id)
            );
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to delete this story."
            );
        }
    };

    const publishDraft = async (blog) => {
        try {
            const formData = new FormData();

            formData.append("status", "published");

            await axios.put(`${API}/${blog._id}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            fetchBlogs();
        } catch (err) {
            alert(
                err.response?.data?.message ||
                "Unable to publish this story."
            );
        }
    };

    const filteredBlogs = blogs.filter((blog) => {
        if (activeTab === "published") {
            return blog.status === "published";
        }

        if (activeTab === "drafts") {
            return blog.status === "draft";
        }

        return true;
    });

    const publishedCount = blogs.filter(
        (blog) => blog.status === "published"
    ).length;

    const draftCount = blogs.filter(
        (blog) => blog.status === "draft"
    ).length;

    const totalViews = blogs.reduce(
        (total, blog) => total + (blog.views || 0),
        0
    );

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    };

    const getImage = (blog) => {
        if (blog.coverImage) {
            return blog.coverImage.startsWith("http")
                ? blog.coverImage
                : `${BACKEND}${blog.coverImage}`;
        }

        return "https://images.unsplash.com/photo-1455390582262-044cdead277a?w=900";
    };

    return (
        <main className="my-stories-page">

            <header className="dashboard-topbar">
                <Link to="/" className="dashboard-brand">
                    <span className="dashboard-brand-icon">ID</span>
                    <span>
                        IMPERIAL
                        <small>DYNASTY JOURNAL</small>
                    </span>
                </Link>

                <Link to="/" className="back-to-journal">
                    Back to Journal <ArrowUpRight size={16} />
                </Link>
            </header>

            <section className="dashboard-container">

                <div className="dashboard-heading">
                    <div>
                        <span className="dashboard-eyebrow">
                            THE WRITER'S DESK
                        </span>

                        <h1>My Stories<span>.</span></h1>

                        <p>
                            Your ideas, your words, your published legacy.
                            Manage every story from one place.
                        </p>
                    </div>

                    <Link to="/create-blog" className="new-story-button">
                        <Plus size={18} />
                        Write a Story
                    </Link>
                </div>

                <section className="dashboard-stats">

                    <div className="dashboard-stat">
                        <div className="stat-icon">
                            <BookOpen size={21} />
                        </div>
                        <span>Total Stories</span>
                        <strong>{blogs.length}</strong>
                    </div>

                    <div className="dashboard-stat">
                        <div className="stat-icon">
                            <FileText size={21} />
                        </div>
                        <span>Published</span>
                        <strong>{publishedCount}</strong>
                    </div>

                    <div className="dashboard-stat">
                        <div className="stat-icon">
                            <PenLine size={21} />
                        </div>
                        <span>Drafts</span>
                        <strong>{draftCount}</strong>
                    </div>

                    <div className="dashboard-stat">
                        <div className="stat-icon">
                            <Eye size={21} />
                        </div>
                        <span>Total Views</span>
                        <strong>{totalViews.toLocaleString()}</strong>
                    </div>

                </section>

                <section className="stories-management">

                    <div className="stories-management-header">
                        <div>
                            <span className="dashboard-eyebrow">
                                YOUR COLLECTION
                            </span>
                            <h2>All your writing</h2>
                        </div>

                        <button
                            className="refresh-button"
                            onClick={fetchBlogs}
                            title="Refresh stories"
                        >
                            <RefreshCw size={17} />
                        </button>
                    </div>

                    <div className="stories-tabs">
                        <button
                            className={activeTab === "all" ? "active" : ""}
                            onClick={() => setActiveTab("all")}
                        >
                            All Stories <span>{blogs.length}</span>
                        </button>

                        <button
                            className={activeTab === "published" ? "active" : ""}
                            onClick={() => setActiveTab("published")}
                        >
                            Published <span>{publishedCount}</span>
                        </button>

                        <button
                            className={activeTab === "drafts" ? "active" : ""}
                            onClick={() => setActiveTab("drafts")}
                        >
                            Drafts <span>{draftCount}</span>
                        </button>
                    </div>

                    {loading ? (
                        <div className="dashboard-message">
                            <RefreshCw className="loading-icon" size={25} />
                            <p>Gathering your stories...</p>
                        </div>
                    ) : error ? (
                        <div className="dashboard-message error">
                            <p>{error}</p>
                            <button onClick={fetchBlogs}>Try Again</button>
                        </div>
                    ) : filteredBlogs.length === 0 ? (
                        <div className="empty-stories">
                            <div className="empty-stories-icon">
                                <BookOpen size={30} />
                            </div>

                            <h3>
                                {activeTab === "drafts"
                                    ? "No drafts yet"
                                    : activeTab === "published"
                                    ? "No published stories yet"
                                    : "Your writing journey starts here"}
                            </h3>

                            <p>
                                Your next great story is waiting to be written.
                            </p>

                            <Link to="/create-blog">
                                <Plus size={17} /> Create Your First Story
                            </Link>
                        </div>
                    ) : (
                        <div className="my-stories-list">

                            {filteredBlogs.map((blog) => (
                                <article
                                    className="my-story-card"
                                    key={blog._id}
                                >
                                    <img
                                        src={getImage(blog)}
                                        alt={blog.title}
                                        className="my-story-image"
                                    />

                                    <div className="my-story-content">

                                        <div className="my-story-meta">
                                            <span className="story-category">
                                                {blog.category}
                                            </span>

                                            <span
                                                className={`story-status ${
                                                    blog.status === "draft"
                                                        ? "draft"
                                                        : "published"
                                                }`}
                                            >
                                                {blog.status}
                                            </span>
                                        </div>

                                        <h3>{blog.title}</h3>

                                        <p className="my-story-excerpt">
                                            {blog.excerpt ||
                                                blog.content
                                                    ?.replace(/<[^>]*>/g, "")
                                                    .slice(0, 150)}
                                        </p>

                                        <div className="my-story-details">
                                            <span>
                                                <CalendarDays size={14} />
                                                {formatDate(blog.updatedAt || blog.createdAt)}
                                            </span>

                                            <span>
                                                <Clock3 size={14} />
                                                {blog.readingTime || 1} min read
                                            </span>

                                            {blog.status === "published" && (
                                                <span>
                                                    <Eye size={14} />
                                                    {blog.views || 0} views
                                                </span>
                                            )}
                                        </div>

                                    </div>

                                    <div className="my-story-actions">

                                        {blog.status === "published" && (
                                            <Link
                                                to={`/blogs/${blog._id}`}
                                                className="story-action view-action"
                                                title="View story"
                                            >
                                                <Eye size={17} />
                                            </Link>
                                        )}

                                        <Link
                                            to={`/edit-blog/${blog._id}`}
                                            className="story-action edit-action"
                                            title="Edit story"
                                        >
                                            <Edit3 size={17} />
                                        </Link>

                                        {blog.status === "draft" && (
                                            <button
                                                className="story-action publish-action"
                                                title="Publish story"
                                                onClick={() => publishDraft(blog)}
                                            >
                                                <Send size={17} />
                                            </button>
                                        )}

                                        <button
                                            className="story-action delete-action"
                                            title="Delete story"
                                            onClick={() => deleteBlog(blog._id)}
                                        >
                                            <Trash2 size={17} />
                                        </button>

                                    </div>
                                </article>
                            ))}

                        </div>
                    )}

                </section>

                <footer className="dashboard-footer">
                    IMPERIAL DYNASTY JOURNAL
                    <span>EVERY STORY LEAVES A LEGACY.</span>
                </footer>

            </section>
        </main>
    );
}

export default MyStories;
