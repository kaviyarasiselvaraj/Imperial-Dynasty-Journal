
import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Crown,
  ArrowLeft,
  Send,
  Feather,
  FileText,
  ImagePlus,
  X,
  Bold,
  Italic,
  Heading2,
  List,
  ListOrdered,
  Quote,
  Eye,
  Clock,
  Save,
} from "lucide-react";
import "./CreateBlog.css";

function CreateBlog() {
  const navigate = useNavigate();
  const editorRef = useRef(null);
  const imageRef = useRef(null);

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Technology");
  const [content, setContent] = useState("");
  const [tags, setTags] = useState("");
  const [coverImage, setCoverImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState("");

  const words = content.trim()
    ? content.trim().split(/\s+/).length
    : 0;

  const readingTime = Math.max(1, Math.ceil(words / 200));

  const handleImage = (event) => {
    const file = event.target.files?.[0];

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
    setImagePreview(URL.createObjectURL(file));
  };

  const formatText = (command) => {
    editorRef.current?.focus();
    document.execCommand(command, false, null);
    setContent(editorRef.current?.innerHTML || "");
  };

  const insertBlock = (tag) => {
    editorRef.current?.focus();
    document.execCommand("formatBlock", false, tag);
    setContent(editorRef.current?.innerHTML || "");
  };

  const handleEditorInput = () => {
    setContent(editorRef.current?.innerHTML || "");
  };

  const handleSubmit = async (event, status) => {
    event.preventDefault();
    setError("");

    const token = localStorage.getItem("token");

    if (!token) {
      setError("Please sign in before saving your story.");
      return;
    }

    const plainContent = editorRef.current?.innerText?.trim() || "";

    if (title.trim().length < 5) {
      setError("Your title must contain at least 5 characters.");
      return;
    }

    if (plainContent.length < 20) {
      setError("Your story must contain at least 20 characters.");
      return;
    }

    try {
      setPublishing(true);

      const formData = new FormData();

      formData.append("title", title.trim());
      formData.append("subtitle", subtitle.trim());
      formData.append("excerpt", plainContent.slice(0, 180));
      formData.append("category", category);
      formData.append("content", plainContent);
      formData.append(
        "tags",
        JSON.stringify(
          tags.split(",").map((tag) => tag.trim()).filter(Boolean)
        )
      );
      formData.append("status", status);

      if (coverImage) {
        formData.append("coverImage", coverImage);
      }

      const response = await fetch("https://imperial-dynasty-journal.onrender.com/api/blogs", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to save your story.");
      }

      navigate(status === "draft" ? "/create-blog" : "/");
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setPublishing(false);
    }
  };

  return (
    <main className="editor-page">
      <header className="editor-header">
        <Link to="/" className="editor-brand">
          <span className="brand-crown"><Crown size={27} /></span>
          <span className="brand-name">IMPERIAL</span>
          <span className="brand-subtitle">DYNASTY JOURNAL</span>
        </Link>

        <Link to="/" className="back-link">
          <ArrowLeft size={16} />
          Back to Journal
        </Link>
      </header>

      <section className="editor-intro">
        <span className="eyebrow">
          <Feather size={14} />
          THE AUTHOR'S DESK
        </span>

        <h1>Craft Your <em>Story.</em></h1>

        <p>
          Every great idea deserves a beautiful place to be told.
          Take your time, find your voice, and share something meaningful.
        </p>
      </section>

      <section className="editor-layout">
        <form
          className="story-form"
          onSubmit={(event) => handleSubmit(event, "published")}
        >
          <div className="form-heading">
            <div>
              <span className="section-kicker">NEW MANUSCRIPT</span>
              <h2>Your next story begins here.</h2>
            </div>
            <FileText size={25} />
          </div>

          <div className="form-group">
            <label>COVER IMAGE</label>

            <div
              className="cover-upload"
              onClick={() => imageRef.current?.click()}
            >
              {imagePreview ? (
                <img src={imagePreview} alt="Cover preview" />
              ) : (
                <div className="cover-placeholder">
                  <ImagePlus size={32} />
                  <strong>Choose your story cover</strong>
                  <span>JPG, PNG, WEBP · Maximum 5 MB</span>
                </div>
              )}
            </div>

            <input
              ref={imageRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              hidden
              onChange={handleImage}
            />

            {imagePreview && (
              <button
                type="button"
                className="remove-image"
                onClick={() => {
                  setCoverImage(null);
                  setImagePreview("");
                  if (imageRef.current) imageRef.current.value = "";
                }}
              >
                <X size={14} /> Remove image
              </button>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="story-title">STORY TITLE</label>
            <input
              id="story-title"
              type="text"
              placeholder="Give your story a memorable title..."
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              maxLength={120}
              required
            />
            <span className="field-note">
              {title.length}/120 characters
            </span>
          </div>

          <div className="form-group">
            <label htmlFor="story-subtitle">SUBTITLE</label>
            <input
              id="story-subtitle"
              type="text"
              placeholder="A captivating introduction to your story..."
              value={subtitle}
              onChange={(event) => setSubtitle(event.target.value)}
              maxLength={200}
            />
          </div>

          <div className="form-group">
            <label htmlFor="story-category">CHOOSE CATEGORY</label>
            <select
              id="story-category"
              value={category}
              onChange={(event) => setCategory(event.target.value)}
            >
              <option>Technology</option>
              <option>Culture</option>
              <option>Lifestyle</option>
              <option>Entertainment</option>
              <option>Education</option>
              <option>Travel</option>
              <option>Business</option>
              <option>Health</option>
              <option>Science</option>
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="story-tags">TAGS</label>
            <input
              id="story-tags"
              type="text"
              placeholder="Technology, AI, Innovation..."
              value={tags}
              onChange={(event) => setTags(event.target.value)}
            />
            <span className="field-note">
              Separate each tag with a comma.
            </span>
          </div>

          <div className="form-group">
            <div className="label-row">
              <label>YOUR STORY</label>
              <span className="field-note">{words} words</span>
            </div>

            <div className="editor-toolbar">
              <button type="button" title="Bold" onClick={() => formatText("bold")}>
                <Bold size={17} />
              </button>
              <button type="button" title="Italic" onClick={() => formatText("italic")}>
                <Italic size={17} />
              </button>
              <button type="button" title="Heading" onClick={() => insertBlock("h2")}>
                <Heading2 size={18} />
              </button>
              <button type="button" title="Bullet list" onClick={() => formatText("insertUnorderedList")}>
                <List size={18} />
              </button>
              <button type="button" title="Numbered list" onClick={() => formatText("insertOrderedList")}>
                <ListOrdered size={18} />
              </button>
              <button type="button" title="Quote" onClick={() => insertBlock("blockquote")}>
                <Quote size={17} />
              </button>
            </div>

            <div
              ref={editorRef}
              className="rich-editor"
              contentEditable
              suppressContentEditableWarning
              data-placeholder="Begin writing your story here...

Share your thoughts, experiences, ideas, and perspectives. A great story starts with your words."
              onInput={handleEditorInput}
            />
          </div>

          <div className="writing-stats">
            <span><FileText size={15} /> {words} words</span>
            <span><Clock size={15} /> {readingTime} min read</span>
            <span><Eye size={15} /> Preview your story after publishing</span>
          </div>

          {error && <p className="editor-error">{error}</p>}

          <div className="publish-row">
            <button
              type="button"
              className="draft-button"
              disabled={publishing}
              onClick={(event) => handleSubmit(event, "draft")}
            >
              <Save size={16} />
              Save Draft
            </button>

            <button type="submit" disabled={publishing}>
              {publishing ? "Saving..." : "Publish Story"}
              <Send size={16} />
            </button>
          </div>
        </form>

        <aside className="writing-aside">
          <span className="aside-number">01 / THE ART OF WRITING</span>
          <div className="aside-rule" />

          <h3>
            Ideas become timeless when they are <em>shared.</em>
          </h3>

          <p>
            This is your space. Write about what inspires you,
            what you have learned, or what the world should know.
          </p>

          <div className="aside-quote">
            “The first draft is just you telling yourself the story.”
            <span>— TERRY PRATCHETT</span>
          </div>

          <div className="aside-bottom">
            <Crown size={19} />
            <span>IMPERIAL DYNASTY JOURNAL</span>
          </div>
        </aside>
      </section>

      <footer className="editor-footer">
        <span>© 2026 IMPERIAL DYNASTY JOURNAL</span>
        <span>AN INDEPENDENT JOURNAL OF IDEAS & INSPIRATION</span>
      </footer>
    </main>
  );
}

export default CreateBlog;
