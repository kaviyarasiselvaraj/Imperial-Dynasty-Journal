
import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

import {
  ArrowLeft,
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  Heading2,
  Quote,
  ImagePlus,
  Save,
  Eye,
  X,
  LoaderCircle,
  Feather,
} from "lucide-react";

import "./EditBlog.css";

const API = "https://imperial-dynasty-journal.onrender.com/api/blogs";
const SERVER = "https://imperial-dynasty-journal.onrender.com";

const categories = [
  "Technology",
  "Culture",
  "Lifestyle",
  "Entertainment",
  "Education",
  "Travel",
  "Business",
  "Health",
  "Science",
  "General",
];

function EditBlog() {
  const { id } = useParams();
  const navigate = useNavigate();
  const editorRef = useRef(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("General");
  const [tags, setTags] = useState("");
  const [content, setContent] = useState("");
  const [status, setStatus] = useState("published");

  const [coverImage, setCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const token = localStorage.getItem("token");

  // LOAD EXISTING BLOG
  useEffect(() => {
    const fetchBlog = async () => {
      if (!token) {
        navigate("/login");
        return;
      }

      try {
        setLoading(true);
        setError("");

        const response = await axios.get(
          `${API}/manage/${id}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const blog =
          response.data.blog ||
          response.data.data ||
          response.data;

        setTitle(blog.title || "");
        setSubtitle(blog.subtitle || "");
        setCategory(blog.category || "General");

        setTags(
          Array.isArray(blog.tags)
            ? blog.tags.join(", ")
            : blog.tags || ""
        );

        setContent(blog.content || "");
        setStatus(blog.status || "published");

        if (blog.coverImage) {
          const imageUrl = blog.coverImage.startsWith("http")
            ? blog.coverImage
            : `${SERVER}${blog.coverImage.startsWith("/") ? "" : "/"}${blog.coverImage}`;

          setImagePreview(imageUrl);
        }
      } catch (err) {
        console.error("Blog loading error:", err);

        setError(
          err.response?.data?.message ||
          "Unable to load this story. Please try again."
        );
      } finally {
        setLoading(false);
      }
    };

    fetchBlog();
  }, [id, token, navigate]);

  // LOAD CONTENT INTO EDITOR AFTER FETCHING
  useEffect(() => {
    if (!loading && editorRef.current) {
      editorRef.current.innerHTML = content;
    }
  }, [loading]);

  // EDITOR CONTENT CHANGE
  const handleContentChange = () => {
    if (editorRef.current) {
      setContent(editorRef.current.innerHTML);
    }
  };

  // EDITOR TOOLBAR
  const applyFormat = (command, value = null) => {
    if (!editorRef.current) return;

    editorRef.current.focus();

    document.execCommand(command, false, value);

    handleContentChange();
  };

  // COVER IMAGE UPLOAD
  const handleImageChange = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5 MB.");
      return;
    }

    setError("");
    setCoverImage(file);

    const previewUrl = URL.createObjectURL(file);
    setImagePreview(previewUrl);
  };

  // REMOVE NEW COVER IMAGE
  const removeImage = () => {
    setCoverImage(null);
    setImagePreview("");
  };

  // CALCULATE READING TIME
  const getReadingTime = () => {
    const plainText = content.replace(/<[^>]*>/g, " ");
    const words = plainText.trim().split(/\s+/).filter(Boolean).length;

    return `${Math.max(1, Math.ceil(words / 200))} min read`;
  };

  // SAVE BLOG
  const handleSave = async (newStatus = status) => {
    if (!title.trim()) {
      setError("Please enter a story title.");
      return;
    }

    const editorContent = editorRef.current?.innerHTML || content;

    const plainText = editorContent
      .replace(/<[^>]*>/g, " ")
      .trim();

    if (!plainText) {
      setError("Please enter your story content.");
      return;
    }

    if (!token) {
      navigate("/login");
      return;
    }

    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("subtitle", subtitle.trim());
      formData.append("excerpt", subtitle.trim());
      formData.append("category", category);
      formData.append("content", editorContent);
      formData.append(
        "tags",
        JSON.stringify(
          tags
            .split(",")
            .map((tag) => tag.trim())
            .filter(Boolean)
        )
      );
      formData.append("status", newStatus);
      formData.append("readingTime", getReadingTime());

      if (coverImage) {
        formData.append("coverImage", coverImage);
      }

      const response = await axios.put(
        `${API}/${id}`,
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setStatus(newStatus);
      setSuccess(
        response.data.message || "Story updated successfully!"
      );

      setTimeout(() => {
        navigate("/my-stories");
      }, 1200);
    } catch (err) {
      console.error("Blog update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update your story. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="editor-loading">
        <LoaderCircle size={30} className="loading-spinner" />
        <p>Loading your story...</p>
      </div>
    );
  }

  return (
    <div className="editor-page">

      {/* HEADER */}
      <header className="editor-header">
        <Link to="/" className="editor-brand">
          <Feather size={25} />
          <span>IMPERIAL DYNASTY</span>
        </Link>

        <Link to="/my-stories" className="back-to-journal">
          <ArrowLeft size={17} />
          Back to My Stories
        </Link>
      </header>

      {/* PAGE CONTENT */}
      <main className="editor-layout">

        {/* INTRO */}
        <div className="editor-intro">
          <span className="editor-eyebrow">
            THE IMPERIAL JOURNAL
          </span>

          <h1>Polish Your Story.</h1>

          <p>
            Refine your words, update your details, and keep
            your story ready for the world.
          </p>
        </div>

        {error && (
          <div className="editor-error">
            <span>{error}</span>
            <button
              type="button"
              onClick={() => setError("")}
              aria-label="Close error"
            >
              <X size={17} />
            </button>
          </div>
        )}

        {success && (
          <div className="editor-success">
            {success}
          </div>
        )}

        <div className="editor-form">

          {/* MAIN EDITOR */}
          <section className="editor-main">

            <div className="editor-section-heading">
              <h2>Story Details</h2>
              <p>
                Choose a clear title and create engaging content.
              </p>
            </div>

            {/* STORY TITLE */}
            <div className="editor-field">
              <label htmlFor="story-title">
                STORY TITLE
              </label>

              <input
                id="story-title"
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Choose a clear and engaging title."
                maxLength={150}
                required
              />

              <div className="editor-input-info">
                <span>Make your headline memorable.</span>
                <span>{title.length}/150</span>
              </div>
            </div>

            {/* SUBTITLE */}
            <div className="editor-field">
              <label htmlFor="story-subtitle">
                SUBTITLE
              </label>

              <input
                id="story-subtitle"
                type="text"
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="Write a short introduction to your story."
              />
            </div>

            {/* STORY CONTENT */}
            <div className="editor-field">
              <label htmlFor="story-content">
                STORY CONTENT
              </label>

              <div className="editor-content-wrapper">

                {/* TOOLBAR */}
                <div className="editor-toolbar">

                  <button
                    type="button"
                    title="Bold"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("bold")}
                  >
                    <Bold size={17} />
                  </button>

                  <button
                    type="button"
                    title="Italic"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("italic")}
                  >
                    <Italic size={17} />
                  </button>

                  <button
                    type="button"
                    title="Underline"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("underline")}
                  >
                    <Underline size={17} />
                  </button>

                  <span className="toolbar-divider" />

                  <button
                    type="button"
                    title="Heading"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("formatBlock", "h2")}
                  >
                    <Heading2 size={18} />
                  </button>

                  <button
                    type="button"
                    title="Bullet List"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("insertUnorderedList")}
                  >
                    <List size={18} />
                  </button>

                  <button
                    type="button"
                    title="Numbered List"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("insertOrderedList")}
                  >
                    <ListOrdered size={18} />
                  </button>

                  <button
                    type="button"
                    title="Quote"
                    onMouseDown={(e) => e.preventDefault()}
                    onClick={() => applyFormat("formatBlock", "blockquote")}
                  >
                    <Quote size={18} />
                  </button>

                </div>

                {/* EDITABLE CONTENT */}
                <div
                  id="story-content"
                  ref={editorRef}
                  className="rich-editor"
                  contentEditable
                  suppressContentEditableWarning
                  onInput={handleContentChange}
                  data-placeholder="Start writing your story here..."
                />
              </div>

              <p className="editor-help">
                Use the toolbar to format your story and make it
                easier to read.
              </p>
            </div>

          </section>

          {/* SIDEBAR */}
          <aside className="editor-panel">

            {/* CATEGORY */}
            <div className="editor-panel-section">
              <h3 className="editor-panel-heading">
                Story Category
              </h3>

              <label htmlFor="story-category">
                CATEGORY
              </label>

              <select
                id="story-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                {categories.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>

            {/* TAGS */}
            <div className="editor-panel-section">
              <h3 className="editor-panel-heading">
                Story Tags
              </h3>

              <label htmlFor="story-tags">
                TAGS
              </label>

              <input
                id="story-tags"
                type="text"
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="Tamil cinema, Movies, Reviews"
              />

              <p className="editor-help">
                Separate multiple tags with commas.
              </p>
            </div>

            {/* COVER IMAGE */}
            <div className="editor-panel-section">
              <h3 className="editor-panel-heading">
                Cover Image
              </h3>

              <label className="cover-upload-label">
                {imagePreview ? (
                  <div className="cover-preview">
                    <img
                      src={imagePreview}
                      alt="Story cover preview"
                    />

                    <button
                      type="button"
                      className="cover-remove"
                      onClick={removeImage}
                      title="Remove cover image"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ) : (
                  <div className="cover-empty">
                    <ImagePlus size={30} />
                    <span>Upload Cover Image</span>
                    <small>JPG, PNG or WEBP · Max 5 MB</small>
                  </div>
                )}

                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp,image/gif"
                  onChange={handleImageChange}
                  hidden
                />
              </label>
            </div>

            {/* STORY STATUS */}
            <div className="editor-panel-section">
              <h3 className="editor-panel-heading">
                Publishing Status
              </h3>

              <label htmlFor="story-status">
                STATUS
              </label>

              <select
                id="story-status"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            {/* READING TIME */}
            <div className="editor-reading-info">
              <Eye size={17} />
              <span>
                Estimated reading time: {getReadingTime()}
              </span>
            </div>

            {/* ACTION BUTTONS */}
            <div className="editor-actions">

              <button
                type="button"
                className="editor-save-button"
                onClick={() => handleSave(status)}
                disabled={saving}
              >
                {saving ? (
                  <>
                    <LoaderCircle size={17} className="loading-spinner" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={17} />
                    Save Changes
                  </>
                )}
              </button>

              <button
                type="button"
                className="editor-draft-button"
                onClick={() => handleSave("draft")}
                disabled={saving}
              >
                Save as Draft
              </button>

            </div>

            <p className="editor-save-note">
              Your changes will be saved to your journal.
            </p>

          </aside>

        </div>
      </main>
    </div>
  );
}

export default EditBlog;
