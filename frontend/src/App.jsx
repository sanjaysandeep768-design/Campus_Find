
import { Routes, Route, useNavigate } from "react-router-dom";
import { Search, Package, ShieldCheck, ArrowRight } from "lucide-react";
import Login from "./pages/Login";
import Register from "./pages/Register";
import StudentDashboard from "./pages/StudentDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import "./App.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="app">
      <nav className="navbar">
        <div className="logo">
          <Package size={28} />
          <span>CampusFind</span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#features">Features</a>
        </div>

        <div className="nav-buttons">
          <button className="login-btn" onClick={() => navigate("/login")}>
            Login
          </button>
          <button className="register-btn" onClick={() => navigate("/register")}>
            Register
          </button>
        </div>
      </nav>

      <main>
        <section className="hero" id="home">
          <div className="hero-content">
            <span className="tag">YOUR CAMPUS LOST & FOUND PLATFORM</span>

            <h1>
              Lost Something?
              <br />
              <span>Find It Here.</span>
            </h1>

            <p>
              A smarter way to report lost belongings, discover
              found items and reconnect students with their
              valuable possessions.
            </p>

            <div className="hero-buttons">
              <button
                className="primary-btn"
                onClick={() => navigate("/login")}
              >
                Explore Items <ArrowRight size={18} />
              </button>

              <button
                className="secondary-btn"
                onClick={() => navigate("/login")}
              >
                Report an Item
              </button>
            </div>
          </div>

          <div className="hero-visual">
            <div className="visual-icon">
              <Search size={65} />
            </div>
            <div className="floating-card card-one">
              <Package size={22} />
              <span>Lost items, found faster</span>
            </div>
            <div className="floating-card card-two">
              <ShieldCheck size={22} />
              <span>Safe campus community</span>
            </div>
          </div>
        </section>

        <section className="features" id="features">
          <div className="section-heading">
            <span>HOW IT WORKS</span>
            <h2>Everything in one place</h2>
          </div>

          <div className="feature-grid">
            <div className="feature-card">
              <Search size={30} />
              <h3>Find Items</h3>
              <p>Search for belongings reported by other students.</p>
            </div>
            <div className="feature-card">
              <Package size={30} />
              <h3>Report Items</h3>
              <p>Report lost or found items across your campus.</p>
            </div>
            <div className="feature-card">
              <ShieldCheck size={30} />
              <h3>Claim Securely</h3>
              <p>Submit claims and verify ownership of belongings.</p>
            </div>
          </div>
        </section>
      </main>

      <footer>
        <div className="logo">
          <Package size={22} />
          <span>CampusFind</span>
        </div>
        <p>Making campus life easier, one found item at a time.</p>
      </footer>
    </div>
  );
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/student-dashboard" element={<StudentDashboard />} />
      <Route path="/admin-dashboard" element={<AdminDashboard />} />
    </Routes>
  );
}

export default App;
