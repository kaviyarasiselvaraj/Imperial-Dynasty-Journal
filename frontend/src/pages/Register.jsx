import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Crown,
  ArrowRight,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  Sparkles,
} from "lucide-react";
import "./Register.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const email = formData.email.trim().toLowerCase();
    const password = formData.password;

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!emailPattern.test(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 6) {
      setError("Password must contain at least 6 characters.");
      return;
    }

    if (!/[A-Z]/.test(password)) {
      setError("Password must contain at least one capital letter (A-Z).");
      return;
    }

    if (!formData.username.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://imperial-dynasty-journal.onrender.com/api/auth/register",
        {
          username: formData.username.trim(),
          email,
          password,
        }
      );

      if (response.data.success) {
        alert("Welcome to Imperial Dynasty! Please sign in.");
        navigate("/login");
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create your account. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-shell">
        <section className="register-showcase">
          <Link to="/" className="register-logo">
            <Crown size={29} strokeWidth={1.5} />
            <span>
              IMPERIAL
              <small>DYNASTY JOURNAL</small>
            </span>
          </Link>

          <div className="showcase-content">
            <span className="showcase-eyebrow">
              <Sparkles size={14} />
              THE ART OF GREAT STORIES
            </span>

            <h1>
              Every great
              <br />
              story begins
              <br />
              <em>with a voice.</em>
            </h1>

            <p>
              Discover thoughtful perspectives, share your ideas,
              and become part of a community that values the
              power of storytelling.
            </p>

            <div className="showcase-divider" />

            <span className="showcase-quote">
              READ. REFLECT. CREATE.
            </span>
          </div>

          <div className="showcase-footer">
            AN INDEPENDENT JOURNAL OF IDEAS & INSPIRATION
          </div>
        </section>

        <section className="register-form-panel">
          <div className="register-form-inner">
            <div className="register-topline">
              <span>MEMBERSHIP</span>
              <span>01 / 02</span>
            </div>

            <div className="register-heading">
              <span className="register-kicker">JOIN THE JOURNAL</span>
              <h2>
                Create your <em>account.</em>
              </h2>
              <p>
                Your space for stories, ideas and inspiration
                starts here.
              </p>
            </div>

            {error && (
              <div className="register-error">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="register-form">
              <div className="register-field">
                <label htmlFor="username">YOUR NAME</label>
                <div className="register-input-wrap">
                  <UserRound size={18} />
                  <input
                    id="username"
                    type="text"
                    name="username"
                    placeholder="Enter your username"
                    value={formData.username}
                    onChange={handleChange}
                    autoComplete="username"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="email">EMAIL ADDRESS</label>
                <div className="register-input-wrap">
                  <Mail size={18} />
                  <input
                    id="email"
                    type="email"
                    name="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={handleChange}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label htmlFor="password">PASSWORD</label>
                <div className="register-input-wrap">
                  <LockKeyhole size={18} />
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Minimum 6 characters, one capital letter"
                    value={formData.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    minLength={6}
                    required
                  />

                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>
                </div>

                <p className="password-hint">
                  Minimum 6 characters and at least one capital letter.
                </p>
              </div>

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                <span>
                  {loading ? "CREATING YOUR ACCOUNT..." : "CREATE ACCOUNT"}
                </span>
                <ArrowRight size={19} />
              </button>
            </form>

            <div className="register-signin">
              Already a member?
              <Link to="/login">Sign in</Link>
            </div>

            <div className="register-bottom">
              <Link to="/">← Back to homepage</Link>
              <span>IMPERIAL DYNASTY © 2026</span>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

export default Register;