
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    registerNumber: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const passwordRules = {
    length: form.password.length >= 8,
    uppercase: /[A-Z]/.test(form.password),
    lowercase: /[a-z]/.test(form.password),
    number: /[0-9]/.test(form.password),
    special: /[^A-Za-z0-9]/.test(form.password)
  };

  const isPasswordValid = Object.values(passwordRules).every(Boolean);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!isPasswordValid) {
      setError("Please satisfy all password requirements.");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        "http://localhost:5000/api/auth/register",
        form
      );

      setSuccess("Registration successful! Redirecting to login...");

      setTimeout(() => {
        navigate("/login");
      }, 1200);
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const Requirement = ({ valid, children }) => (
    <div className={`password-rule ${valid ? "valid" : "invalid"}`}>
      <span>{valid ? "✓" : "✕"}</span>
      {children}
    </div>
  );

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>
        <h1>Create Account</h1>
        <p>Join the CampusFind student community</p>

        {error && <div className="error-message">{error}</div>}
        {success && <div className="success-message">{success}</div>}

        <label>Full Name</label>
        <input
          type="text"
          name="name"
          placeholder="Enter your name"
          value={form.name}
          onChange={handleChange}
          required
        />

        <label>Email Address</label>
        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />

        <label>Register Number</label>
        <input
          type="text"
          name="registerNumber"
          placeholder="Enter your register number"
          value={form.registerNumber}
          onChange={handleChange}
        />

        <label>Password</label>

        <div className="password-wrapper">
          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
            required
          />

          <button
            type="button"
            className="password-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? "🙈" : "👁️"}
          </button>
        </div>

        {form.password.length > 0 && (
          <div className="password-requirements">
            <p>Password must contain:</p>

            <Requirement valid={passwordRules.length}>
              At least 8 characters
            </Requirement>

            <Requirement valid={passwordRules.uppercase}>
              One uppercase letter (A-Z)
            </Requirement>

            <Requirement valid={passwordRules.lowercase}>
              One lowercase letter (a-z)
            </Requirement>

            <Requirement valid={passwordRules.number}>
              One number (0-9)
            </Requirement>

            <Requirement valid={passwordRules.special}>
              One special character (!@#$%)
            </Requirement>
          </div>
        )}

        <button
          className="auth-submit"
          type="submit"
          disabled={loading || !isPasswordValid}
        >
          {loading ? "Creating account..." : "Register"}
        </button>

        <p className="auth-bottom">
          Already registered? <Link to="/login">Login</Link>
        </p>

        <Link className="home-link" to="/">
          Back to Home
        </Link>
      </form>
    </div>
  );
}

export default Register;
