
import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Routes, Route, Link, useNavigate } from "react-router-dom";

import {
  Crown,
  Search,
  Menu,
  X,
  ArrowUpRight,
  ArrowRight,
  Sparkles,
  Clock3,
  Feather,
  BookOpen,
  CalendarDays,
} from "lucide-react";

import Login from "./pages/Login";
import Register from "./pages/Register";
import CreateBlog from "./pages/CreateBlog";
import BlogDetails from "./pages/BlogDetails";
import MyStories from "./pages/MyStories";
import EditBlog from "./pages/EditBlog";

import "./App.css";

const API_URL = "https://imperial-dynasty-journal.onrender.com/api/blogs";
const BACKEND_URL = "https://imperial-dynasty-journal.onrender.com";

const categories = [
  "All",
  "Technology",
  "Culture",
  "Lifestyle",
  "Entertainment",
  "Education",
  "Travel",
  "Business",
  "Health",
  "Science",
];

const categoryImages = {
  technology:
    "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1000&q=85",
  culture:
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1000&q=85",
  lifestyle:
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=85",
  entertainment:
    "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=1000&q=85",
  education:
    "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=1000&q=85",
  travel:
    "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1000&q=85",
  business:
    "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=1000&q=85",
  health:
    "https://images.unsplash.com/photo-1505751172876-fa1923c5c528?w=1000&q=85",
  science:
    "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=1000&q=85",
};

function getPlainText(content = "") {
  return content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

function getReadTime(content = "") {
  const words = getPlainText(content).split(/\s+/).filter(Boolean).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}

function formatDate(date) {
  if (!date) return "Recently published";

  return new Date(date).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function getImage(blog) {
  if (blog?.coverImage) {
    if (blog.coverImage.startsWith("http")) return blog.coverImage;

    return `${BACKEND_URL}${blog.coverImage.startsWith("/") ? "" : "/"}${blog.coverImage}`;
  }

  return (
    categoryImages[blog?.category?.toLowerCase()] ||
    "https://images.unsplash.com/photo-1519681393784-d120267933ba?w=1000&q=85"
  );
}

function HomePage() {
  const [blogs, setBlogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [token, setToken] = useState(localStorage.getItem("token"));

  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setToken(null);
    setMenuOpen(false);

    navigate("/");
  };

  useEffect(() => {
    const fetchBlogs = async () => {
      try {
        const response = await axios.get(API_URL);

        if (response.data.success) {
          setBlogs(response.data.blogs || []);
        } else {
          setError("Unable to load stories right now.");
        }
      } catch (err) {
        console.error("Blog fetching error:", err);
        setError("Unable to connect to the journal server.");
      } finally {
        setLoading(false);
      }
    };

    fetchBlogs();
  }, []);

  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchesCategory =
        selectedCategory === "All" ||
        blog.category?.toLowerCase() === selectedCategory.toLowerCase();

      const searchableText = [
        blog.title,
        blog.subtitle,
        blog.excerpt,
        getPlainText(blog.content || ""),
        blog.category,
        blog.author?.username,
        ...(blog.tags || []),
      ]
        .join(" ")
        .toLowerCase();

      const matchesSearch = searchableText.includes(
        searchTerm.trim().toLowerCase()
      );

      return matchesCategory && matchesSearch;
    });
  }, [blogs, selectedCategory, searchTerm]);

  const featuredBlog = filteredBlogs[0];
  const remainingBlogs = filteredBlogs.slice(1);

  const scrollToStories = () => {
    document.getElementById("stories")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });

    setMenuOpen(false);
  };

  // Search submit: scroll directly to the Stories section
  const handleSearchSubmit = (e) => {
    e.preventDefault();

    setSearchOpen(false);

    setTimeout(() => {
      document.getElementById("stories")?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }, 100);
  };

  const handleSearchToggle = () => {
    const willOpen = !searchOpen;
    setSearchOpen(willOpen);

    if (willOpen) {
      setTimeout(() => {
        document.getElementById("journal-search")?.focus();
      }, 100);
    }
  };

  return (
    <div className="app">
      <div className="top-strip">
        <span>AN INDEPENDENT JOURNAL OF IDEAS & INSPIRATION</span>
        <span>EST. MMXXVI</span>
      </div>

      <header className="navbar">
        <Link to="/" className="brand">
          <div className="brand-icon">
            <Crown size={25} />
          </div>

          <div>
            <h1>IMPERIAL</h1>
            <span>DYNASTY JOURNAL</span>
          </div>
        </Link>

        <nav className={`nav-links ${menuOpen ? "nav-open" : ""}`}>
          <a href="#home" onClick={() => setMenuOpen(false)}>
            Home
          </a>

          <a href="#stories" onClick={() => setMenuOpen(false)}>
            Stories
          </a>

          <a href="#categories" onClick={() => setMenuOpen(false)}>
            Categories
          </a>

          <a href="#about" onClick={() => setMenuOpen(false)}>
            About Us
          </a>
        </nav>

        <div className="nav-actions">
          <button
            className="search-btn"
            aria-label="Toggle search"
            onClick={handleSearchToggle}
          >
            {searchOpen ? <X size={19} /> : <Search size={19} />}
          </button>

          {token ? (
            <>
              <Link to="/my-stories" className="login-btn">
                My Stories
              </Link>

              <button
                type="button"
                className="login-btn"
                onClick={handleLogout}
              >
                Logout
              </button>
            </>
          ) : (
            <Link to="/login" className="login-btn">
              Sign In
            </Link>
          )}

          <Link to="/create-blog" className="write-btn">
            Start Writing <ArrowUpRight size={15} />
          </Link>

          <button
            className="mobile-menu"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X size={23} /> : <Menu size={23} />}
          </button>
        </div>
      </header>

      {searchOpen && (
        <form className="search-panel" onSubmit={handleSearchSubmit}>
          <Search size={20} />

          <input
            id="journal-search"
            type="search"
            placeholder="Search stories, topics and authors..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />

          {searchTerm && (
            <button
              type="button"
              onClick={() => setSearchTerm("")}
            >
              Clear
            </button>
          )}

          <button type="submit">
            Search
          </button>
        </form>
      )}

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <div className="eyebrow">
              <span className="eyebrow-line"></span>
              <Sparkles size={14} />
              <span>THE ART OF GREAT STORYTELLING</span>
            </div>

            <h2>
              Stories That
              <br />
              <span>Transcend</span>
              <br />
              Time.
            </h2>

            <p className="hero-description">
              A refined collection of ideas, perspectives and stories
              for those who appreciate the extraordinary.
            </p>

            <div className="hero-actions">
              <button className="gold-button" onClick={scrollToStories}>
                Explore Stories <ArrowUpRight size={17} />
              </button>

              <a href="#about" className="text-button">
                Discover Our World <ArrowRight size={16} />
              </a>
            </div>

            <div className="hero-stats">
              <div>
                <strong>{String(blogs.length).padStart(2, "0")}</strong>
                <span>Published Stories</span>
              </div>

              <div>
                <strong>∞</strong>
                <span>Ideas to Explore</span>
              </div>

              <div>
                <strong>01</strong>
                <span>Royal Experience</span>
              </div>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-image-frame">
              <img
                src="/imperial-hero.jpg"
                alt="Imperial Dynasty Journal — a warm editorial library with antique books, an open journal, a fountain pen and a golden globe"
                className="hero-main-image"
              />
            </div>
          </div>

          <div className="hero-bottom-label">
            <span>01 / 04</span>
            <span className="bottom-line"></span>
            <span>THE JOURNAL</span>
          </div>
        </section>

        <section className="marquee">
          <span>✦</span>
          <p>ART</p>
          <span>✦</span>
          <p>CULTURE</p>
          <span>✦</span>
          <p>INNOVATION</p>
          <span>✦</span>
          <p>LIFESTYLE</p>
          <span>✦</span>
          <p>INSPIRATION</p>
          <span>✦</span>
        </section>

        <section className="stories-section" id="stories">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                THE EDITOR'S SELECTION
              </span>

              <h2>
                Featured <span>Stories</span>
              </h2>
            </div>

            <span className="view-all">
              {filteredBlogs.length} Stories Found
              <BookOpen size={17} />
            </span>
          </div>

          {searchTerm.trim() && (
            <p className="search-results-label">
              Showing {filteredBlogs.length} result(s) for "{searchTerm}"
            </p>
          )}

          <div className="category-filters">
            {categories.map((category) => (
              <button
                key={category}
                className={
                  selectedCategory === category ? "filter-active" : ""
                }
                onClick={() => setSelectedCategory(category)}
              >
                {category}
              </button>
            ))}
          </div>

          {loading ? (
            <p className="loading-message">
              Discovering stories...
            </p>
          ) : error ? (
            <p className="error-message">{error}</p>
          ) : filteredBlogs.length === 0 ? (
            <div className="empty-stories">
              <BookOpen size={34} />

              <h3>No stories found</h3>

              <p>
                Try another search or category to discover more stories.
              </p>

              <button
                className="gold-button"
                onClick={() => {
                  setSearchTerm("");
                  setSelectedCategory("All");
                }}
              >
                Clear Filters <ArrowRight size={16} />
              </button>
            </div>
          ) : (
            <>
              <div className="featured-story">
                <Link
                  to={`/blogs/${featuredBlog._id}`}
                  className="featured-image"
                >
                  <img
                    src={getImage(featuredBlog)}
                    alt={featuredBlog.title}
                  />

                  <span className="featured-label">
                    EDITOR'S FEATURE
                  </span>
                </Link>

                <div className="featured-content">
                  <span className="section-kicker">
                    {featuredBlog.category || "GENERAL"}
                  </span>

                  <h3>{featuredBlog.title}</h3>

                  {featuredBlog.subtitle && (
                    <h4>{featuredBlog.subtitle}</h4>
                  )}

                  <p>
                    {getPlainText(
                      featuredBlog.excerpt || featuredBlog.content
                    ).slice(0, 260)}
                    {getPlainText(
                      featuredBlog.excerpt || featuredBlog.content
                    ).length > 260
                      ? "..."
                      : ""}
                  </p>

                  <div className="story-meta">
                    <span>
                      By {featuredBlog.author?.username || "Journal Contributor"}
                    </span>

                    <span>•</span>

                    <span>{getReadTime(featuredBlog.content)}</span>
                  </div>

                  <div className="featured-bottom">
                    <span>
                      <CalendarDays size={14} />
                      {formatDate(featuredBlog.createdAt)}
                    </span>

                    <Link
                      to={`/blogs/${featuredBlog._id}`}
                      className="read-link"
                    >
                      Read Full Story <ArrowUpRight size={17} />
                    </Link>
                  </div>
                </div>
              </div>

              {remainingBlogs.length > 0 && (
                <div className="stories-grid">
                  {remainingBlogs.map((blog, index) => (
                    <article className="story-card" key={blog._id}>
                      <Link
                        to={`/blogs/${blog._id}`}
                        className="story-image"
                      >
                        <img
                          src={getImage(blog)}
                          alt={blog.title}
                        />

                        <span className="story-number">
                          {String(index + 2).padStart(2, "0")}
                        </span>

                        <span className="story-category">
                          {blog.category || "General"}
                        </span>
                      </Link>

                      <div className="story-content">
                        <div className="story-meta">
                          <span>
                            {blog.author?.username || "Journal Contributor"}
                          </span>

                          <span>•</span>

                          <span>{getReadTime(blog.content)}</span>
                        </div>

                        <h3>{blog.title}</h3>

                        <p>
                          {getPlainText(
                            blog.excerpt || blog.content
                          ).slice(0, 150)}
                          {getPlainText(
                            blog.excerpt || blog.content
                          ).length > 150
                            ? "..."
                            : ""}
                        </p>

                        <Link
                          to={`/blogs/${blog._id}`}
                          className="read-link"
                        >
                          Read Article <ArrowRight size={16} />
                        </Link>

                        <div className="story-date">
                          <Clock3 size={13} />
                          {formatDate(blog.createdAt)}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </>
          )}
        </section>

        <section className="quote-section" id="about">
          <Feather size={25} />

          <p>
            "A great story does more than capture a moment.
            It makes that moment timeless."
          </p>

          <span>THE IMPERIAL PHILOSOPHY</span>
        </section>

        <section className="categories-section" id="categories">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                EXPLORE YOUR INTERESTS
              </span>

              <h2>
                Discover <span>Perspectives</span>
              </h2>
            </div>
          </div>

          <div className="category-grid">
            {categories
              .filter((category) => category !== "All")
              .map((category, index) => (
                <button
                  type="button"
                  className="category-item"
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    scrollToStories();
                  }}
                >
                  <span>{String(index + 1).padStart(2, "0")}</span>
                  <strong>{category}</strong>
                  <ArrowUpRight size={19} />
                </button>
              ))}
          </div>
        </section>

        <section className="newsletter">
          <span className="section-kicker">
            THE IMPERIAL LETTER
          </span>

          <h2>
            A World of Ideas, <span>Delivered.</span>
          </h2>

          <p>
            Thoughtful stories. Fresh perspectives. A journal worth opening.
          </p>

          <p className="newsletter-note">
            Our newsletter subscription service is coming soon.
          </p>
        </section>
      </main>

      <footer className="footer">
        <Link to="/" className="brand footer-brand">
          <div className="brand-icon">
            <Crown size={24} />
          </div>

          <div>
            <h1>IMPERIAL</h1>
            <span>DYNASTY JOURNAL</span>
          </div>
        </Link>

        <p>Where timeless stories find their place.</p>

        <span className="copyright">
          © 2026 IMPERIAL DYNASTY. ALL RIGHTS RESERVED.
        </span>
      </footer>
    </div>
  );
}

function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="blog-loading">
      <Crown size={35} />

      <h2>Page Not Found</h2>

      <p>The page you are looking for does not exist.</p>

      <button onClick={() => navigate("/")}>
        Back to Home
      </button>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/create-blog" element={<CreateBlog />} />
      <Route path="/my-stories" element={<MyStories />} />
      <Route path="/edit-blog/:id" element={<EditBlog />} />
      <Route path="/blogs/:id" element={<BlogDetails />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}

export default App;
