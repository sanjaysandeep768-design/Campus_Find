
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

function Login() {
  const navigate = useNavigate();

  const [loginType, setLoginType] = useState("student");

  const [form, setForm] = useState({
    email: "",
    password: ""
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        form
      );

      const { token, user } = response.data;

      if (user.role !== loginType) {
        setError(
          `This account is not registered as ${loginType}. Please select the correct login type.`
        );
        return;
      }

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      navigate(
        user.role === "admin"
          ? "/admin-dashboard"
          : "/student-dashboard"
      );

    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Login failed. Please check your email and password."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <form className="auth-card" onSubmit={handleSubmit}>

        <h1>Welcome Back</h1>
        <p>Login to your CampusFind account</p>

        {error && (
          <div className="error-message">{error}</div>
        )}

        {/* LOGIN TYPE SELECTION */}

        <div className="login-type-selection">

          <button
            type="button"
            className={`login-type-btn ${
              loginType === "student" ? "active" : ""
            }`}
            onClick={() => setLoginType("student")}
          >
            <span className="role-icon">🎓</span>
            <strong>Student Login</strong>
            <small>Access your student account</small>
          </button>

          <button
            type="button"
            className={`login-type-btn ${
              loginType === "admin" ? "active admin-active" : ""
            }`}
            onClick={() => setLoginType("admin")}
          >
            <span className="role-icon">🛡️</span>
            <strong>Admin Login</strong>
            <small>Manage CampusFind</small>
          </button>

        </div>

        <h3>
          {loginType === "student"
            ? "Student Login"
            : "Admin Login"}
        </h3>

        {/* EMAIL */}

        <label>Email Address</label>

        <input
          type="email"
          name="email"
          placeholder="Enter your email"
          value={form.email}
          onChange={handleChange}
          required
        />

        {/* PASSWORD */}

        <label>Password</label>

        <div className="password-wrapper">

          <input
            type={showPassword ? "text" : "password"}
            name="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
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
            {showPassword ? "🙈" : "👁️"}
          </button>

        </div>

        {/* LOGIN BUTTON */}

        <button
          className="auth-submit"
          type="submit"
          disabled={loading}
        >
          {loading
            ? "Logging in..."
            : `Login as ${
                loginType === "student" ? "Student" : "Admin"
              }`}
        </button>

        {/* REGISTER LINK */}

        {loginType === "student" && (
          <p className="auth-bottom">
            Don't have an account?{" "}
            <Link to="/register">Register</Link>
          </p>
        )}

        <Link className="home-link" to="/">
          Back to Home
        </Link>

      </form>
    </div>
  );
}

export default Login;
