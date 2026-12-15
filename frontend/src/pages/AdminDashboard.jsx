
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

function AdminDashboard() {
  const [items, setItems] = useState([]);
  const [claims, setClaims] = useState([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [itemsRes, claimsRes] = await Promise.all([
        axios.get(`${API}/items`),
        axios.get(`${API}/claims`, { headers })
      ]);

      const itemData = itemsRes.data;
      const claimData = claimsRes.data;

      setItems(Array.isArray(itemData) ? itemData : itemData.items || []);
      setClaims(Array.isArray(claimData) ? claimData : claimData.claims || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load admin dashboard. Check that you are logged in as an admin.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const updateClaim = async (claimId, status) => {
    const action = status === "approved" ? "approve" : "reject";

    if (!window.confirm(`Are you sure you want to ${action} this claim?`)) {
      return;
    }

    setMessage("");
    setError("");

    try {
      await axios.patch(
        `${API}/claims/${claimId}/status`,
        { status },
        { headers }
      );

      setMessage(`Claim ${status} successfully.`);
      await loadDashboard();
    } catch (err) {
      setError(err.response?.data?.message || `Unable to ${action} claim.`);
    }
  };

  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  const lostItems = items.filter((item) => item.type === "lost");
  const foundItems = items.filter((item) => item.type === "found");
  const pendingClaims = claims.filter((claim) => claim.status === "pending");

  const getClaimItem = (claim) => {
    if (claim.item && typeof claim.item === "object") {
      return claim.item;
    }
    return null;
  };

  const getClaimant = (claim) => {
    if (claim.claimant && typeof claim.claimant === "object") {
      return claim.claimant.name || claim.claimant.email || "Student";
    }
    return "Student";
  };

  return (
    <div className="cf-dashboard">
      <nav className="cf-navbar admin-navbar">
        <h2>CampusFind <span>Admin</span></h2>
        <div>
          <span>Administrator Portal</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="cf-layout">
        <aside className="cf-sidebar admin-sidebar">
          <h3>Admin Menu</h3>
          {[
            ["overview", "Dashboard Overview"],
            ["items", "All Items"],
            ["lost", "Lost Items"],
            ["found", "Found Items"],
            ["claims", "Claim Requests"]
          ].map(([tab, label]) => (
            <button
              key={tab}
              className={activeTab === tab ? "selected" : ""}
              onClick={() => setActiveTab(tab)}
            >
              {label}
              {tab === "claims" && pendingClaims.length > 0 && (
                <span className="cf-count">{pendingClaims.length}</span>
              )}
            </button>
          ))}
          <button className="cf-refresh" onClick={loadDashboard}>Refresh Data</button>
        </aside>

        <main className="cf-main">
          {message && <div className="cf-success">{message}</div>}
          {error && <div className="cf-error">{error}</div>}

          {loading && <p>Loading dashboard...</p>}

          {!loading && activeTab === "overview" && (
            <section>
              <h1>Admin Dashboard</h1>
              <p>Monitor campus lost-and-found activity and student claims.</p>

              <div className="cf-stats-grid">
                <div className="cf-stat-card">
                  <span>Total Items</span>
                  <strong>{items.length}</strong>
                </div>
                <div className="cf-stat-card">
                  <span>Lost Items</span>
                  <strong>{lostItems.length}</strong>
                </div>
                <div className="cf-stat-card">
                  <span>Found Items</span>
                  <strong>{foundItems.length}</strong>
                </div>
                <div className="cf-stat-card">
                  <span>Pending Claims</span>
                  <strong>{pendingClaims.length}</strong>
                </div>
              </div>

              <div className="cf-panel">
                <h2>Recent Claim Requests</h2>
                {pendingClaims.length === 0 ? (
                  <p>No pending claim requests.</p>
                ) : (
                  <div className="cf-table-wrap">
                    <table className="cf-table">
                      <thead>
                        <tr>
                          <th>Item</th>
                          <th>Claimant</th>
                          <th>Message</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {pendingClaims.slice(0, 5).map((claim) => (
                          <tr key={claim._id}>
                            <td>{getClaimItem(claim)?.title || "Item"}</td>
                            <td>{getClaimant(claim)}</td>
                            <td>{claim.message}</td>
                            <td>
                              <button className="cf-approve" onClick={() => updateClaim(claim._id, "approved")}>Approve</button>
                              <button className="cf-reject" onClick={() => updateClaim(claim._id, "rejected")}>Reject</button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </section>
          )}

          {!loading && ["items", "lost", "found"].includes(activeTab) && (
            <section>
              <h1>
                {activeTab === "items" ? "All Reported Items" : activeTab === "lost" ? "Lost Items" : "Found Items"}
              </h1>
              <p>Review items reported by students.</p>

              <div className="cf-table-wrap">
                <table className="cf-table">
                  <thead>
                    <tr>
                      <th>Item</th>
                      <th>Type</th>
                      <th>Category</th>
                      <th>Location</th>
                      <th>Contact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {items
                      .filter((item) => activeTab === "items" || item.type === activeTab)
                      .map((item) => (
                        <tr key={item._id}>
                          <td>{item.title}</td>
                          <td>{item.type}</td>
                          <td>{item.category}</td>
                          <td>{item.location}</td>
                          <td>{item.contact}</td>
                          <td><span className={`cf-status ${item.status}`}>{item.status}</span></td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {!loading && activeTab === "claims" && (
            <section>
              <h1>Student Claim Requests</h1>
              <p>Review each request and approve or reject it.</p>

              {claims.length === 0 ? (
                <div className="cf-empty">No claim requests have been submitted.</div>
              ) : (
                <div className="cf-table-wrap">
                  <table className="cf-table">
                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Student</th>
                        <th>Message</th>
                        <th>Date</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {claims.map((claim) => (
                        <tr key={claim._id}>
                          <td>{getClaimItem(claim)?.title || "Item"}</td>
                          <td>{getClaimant(claim)}</td>
                          <td>{claim.message}</td>
                          <td>{claim.createdAt ? new Date(claim.createdAt).toLocaleDateString() : "-"}</td>
                          <td><span className={`cf-status ${claim.status}`}>{claim.status}</span></td>
                          <td>
                            {claim.status === "pending" ? (
                              <>
                                <button className="cf-approve" onClick={() => updateClaim(claim._id, "approved")}>Approve</button>
                                <button className="cf-reject" onClick={() => updateClaim(claim._id, "rejected")}>Reject</button>
                              </>
                            ) : (
                              <span>Completed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default AdminDashboard;
