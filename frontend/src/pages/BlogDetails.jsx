
import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  MessageCircle,
  Send,
  User,
  Clock,
  Eye,
  CalendarDays,
  Share2,
  Crown,
  Copy,
  Check,
} from "lucide-react";
import "./BlogDetails.css";

const API_URL = "https://imperial-dynasty-journal.onrender.com/api";
const SERVER_URL = "https://imperial-dynasty-journal.onrender.com";

function BlogDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [blog, setBlog] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [copied, setCopied] = useState(false);

  const token = localStorage.getItem("token");

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setMessage("");

      try {
        const [blogResponse, commentResponse] = await Promise.all([
          axios.get(`${API_URL}/blogs/${id}`),
          axios.get(`${API_URL}/comments/${id}`),
        ]);

        setBlog(blogResponse.data.blog || blogResponse.data);
        setComments(commentResponse.data.comments || []);
      } catch (error) {
        console.error("Article loading error:", error);
        setMessage(
          error.response?.data?.message || "Unable to load this article."
        );
        setBlog(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    if (!commentText.trim()) return;

    try {
      const response = await axios.post(
        `${API_URL}/comments/${id}`,
        { content: commentText.trim() },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setCommentText("");
      setMessage("Your comment has been posted.");

      if (response.data.comment) {
        setComments((previous) => [
          response.data.comment,
          ...previous,
        ]);
      } else {
        const updated = await axios.get(`${API_URL}/comments/${id}`);
        setComments(updated.data.comments || []);
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to post comment."
      );
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setMessage("Unable to copy the article link.");
    }
  };

  const formatDate = (date) => {
    if (!date) return "";

    return new Date(date).toLocaleDateString("en-US", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="blog-loading">
        <Crown size={30} />
        <p>Preparing your reading experience...</p>
      </div>
    );
  }

  if (!blog) {
    return (
      <div className="blog-loading">
        <p>{message || "Article not found."}</p>
        <button onClick={() => navigate("/")}>Back to Journal</button>
      </div>
    );
  }

  const authorName =
    typeof blog.author === "object"
      ? blog.author?.username
      : blog.author;

  const coverImage = blog.coverImage
    ? blog.coverImage.startsWith("http")
      ? blog.coverImage
      : `${SERVER_URL}${blog.coverImage}`
    : "";

  const wordCount = blog.content?.trim()
    ? blog.content.trim().split(/\s+/).length
    : 0;

  const readingTime =
    blog.readingTime || Math.max(1, Math.ceil(wordCount / 200));

  return (
    <main className="blog-details-page">
      <header className="article-topbar">
        <Link to="/" className="article-brand">
          <Crown size={23} />
          <span>IMPERIAL</span>
          <small>DYNASTY JOURNAL</small>
        </Link>

        <button
          className="article-back"
          onClick={() => navigate("/")}
        >
          <ArrowLeft size={16} />
          Back to Journal
        </button>
      </header>

      <div className="article-reading-container">
        <article className="blog-article">
          <div className="article-heading">
            <span className="article-category">
              {blog.category || "General"}
            </span>

            <h1>{blog.title}</h1>

            {blog.subtitle && (
              <p className="article-subtitle">{blog.subtitle}</p>
            )}

            <div className="article-meta">
              <div className="article-author">
                <span className="author-icon">
                  <User size={18} />
                </span>

                <div>
                  <strong>{authorName || "Anonymous"}</strong>
                  <small>Journal Contributor</small>
                </div>
              </div>

              <span className="meta-item">
                <CalendarDays size={15} />
                {formatDate(blog.createdAt)}
              </span>

              <span className="meta-item">
                <Clock size={15} />
                {readingTime} min read
              </span>

              <span className="meta-item">
                <Eye size={15} />
                {blog.views || 0} views
              </span>
            </div>
          </div>

          {coverImage && (
            <div className="article-cover">
              <img src={coverImage} alt={blog.title} />
            </div>
          )}

          <div className="article-body">
            {blog.content}
          </div>

          {blog.tags?.length > 0 && (
            <div className="article-tags">
              <span>EXPLORE TOPICS</span>
              <div>
                {blog.tags.map((tag, index) => (
                  <span className="article-tag" key={`${tag}-${index}`}>
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="article-share">
            <div>
              <strong>Enjoyed this story?</strong>
              <p>Share this article with someone who would love it.</p>
            </div>

            <button onClick={handleShare}>
              {copied ? <Check size={17} /> : <Copy size={17} />}
              {copied ? "Copied" : "Copy Link"}
            </button>
          </div>
        </article>

        <section className="comments-section">
          <div className="comments-heading">
            <span className="section-kicker">JOIN THE CONVERSATION</span>
            <h2>
              Discussion <span>({comments.length})</span>
            </h2>
            <p>Thoughtful conversations make great stories even better.</p>
          </div>

          <form
            className="comment-form"
            onSubmit={handleCommentSubmit}
          >
            <textarea
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
              placeholder={
                token
                  ? "Share your thoughts on this story..."
                  : "Sign in to join the discussion..."
              }
              rows={4}
            />

            <button type="submit">
              <Send size={16} />
              Post Comment
            </button>
          </form>

          {message && (
            <p className="comment-message">{message}</p>
          )}

          <div className="comments-list">
            {comments.length === 0 ? (
              <p className="no-comments">
                No comments yet. Be the first to share your thoughts.
              </p>
            ) : (
              comments.map((comment) => (
                <div className="comment-card" key={comment._id}>
                  <div className="comment-avatar">
                    <User size={19} />
                  </div>

                  <div className="comment-content">
                    <div className="comment-user">
                      <strong>
                        {comment.author?.username || "Anonymous"}
                      </strong>
                      <span>{formatDate(comment.createdAt)}</span>
                    </div>

                    <p>{comment.content}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      <footer className="article-footer">
        <Crown size={20} />
        <span>IMPERIAL DYNASTY JOURNAL</span>
        <small>AN INDEPENDENT JOURNAL OF IDEAS & INSPIRATION</small>
      </footer>
    </main>
  );
}

export default BlogDetails;
