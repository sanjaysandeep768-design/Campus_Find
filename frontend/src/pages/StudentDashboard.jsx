
import { useEffect, useState } from "react";
import axios from "axios";

const API = "http://localhost:5000/api";

function StudentDashboard() {
  const [activeTab, setActiveTab] = useState("report");
  const [itemType, setItemType] = useState("lost");
  const [items, setItems] = useState([]);
  const [myClaims, setMyClaims] = useState([]);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
    date: "",
    contact: ""
  });

  const [claimMessage, setClaimMessage] = useState("");
  const [selectedItem, setSelectedItem] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Get today's date in YYYY-MM-DD format
  const today = new Date().toLocaleDateString("en-CA");

  const token = localStorage.getItem("token");
  const headers = { Authorization: `Bearer ${token}` };

  // Load all items
  const loadItems = async () => {
    try {
      const res = await axios.get(`${API}/items`);
      const data = res.data;
      setItems(Array.isArray(data) ? data : data.items || []);
    } catch (err) {
      setError("Unable to load items.");
    }
  };

  // Load student's claim requests
  const loadMyClaims = async () => {
    try {
      const res = await axios.get(`${API}/claims/my-claims`, {
        headers
      });

      const data = res.data;
      setMyClaims(Array.isArray(data) ? data : data.claims || []);
    } catch (err) {
      setError("Unable to load your claim requests.");
    }
  };

  useEffect(() => {
    loadItems();
    loadMyClaims();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    // Prevent selecting a future date
    if (name === "date" && value > today) {
      setError("Future dates are not allowed. Please select today or a past date.");
      return;
    }

    setError("");
    setFormData({
      ...formData,
      [name]: value
    });
  };

  // Submit lost/found item
  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");
    setError("");

    // Validate date
    if (!formData.date) {
      setError("Please select the date.");
      return;
    }

    if (formData.date > today) {
      setError("Future dates are not allowed. Please select today or a past date.");
      return;
    }

    setLoading(true);

    try {
      await axios.post(
        `${API}/items`,
        {
          ...formData,
          type: itemType
        },
        { headers }
      );

      setMessage(
        itemType === "lost"
          ? "Lost item reported successfully!"
          : "Found item reported successfully!"
      );

      setFormData({
        title: "",
        description: "",
        category: "",
        location: "",
        date: "",
        contact: ""
      });

      await loadItems();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to report item."
      );
    } finally {
      setLoading(false);
    }
  };

  // Submit claim request
  const submitClaim = async (e) => {
    e.preventDefault();

    if (!selectedItem || !claimMessage.trim()) return;

    setLoading(true);
    setMessage("");
    setError("");

    try {
      await axios.post(
        `${API}/claims/${selectedItem._id}`,
        { message: claimMessage },
        { headers }
      );

      setMessage("Claim request submitted successfully!");
      setSelectedItem(null);
      setClaimMessage("");

      await loadMyClaims();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit claim request."
      );
    } finally {
      setLoading(false);
    }
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  // Display only active found items
  const foundItems = items.filter(
    (item) => item.type === "found" && item.status === "active"
  );

  // Get claimed item name
  const getItemName = (claim) => {
    if (claim.item && typeof claim.item === "object") {
      return claim.item.title || "Item";
    }

    return "Item";
  };

  return (
    <div className="cf-dashboard">

      {/* NAVBAR */}
      <nav className="cf-navbar">
        <h2>CampusFind</h2>

        <div>
          <span>Student Portal</span>
          <button onClick={logout}>Logout</button>
        </div>
      </nav>

      <div className="cf-layout">

        {/* SIDEBAR */}
        <aside className="cf-sidebar">
          <h3>Student Menu</h3>

          <button
            className={activeTab === "report" ? "selected" : ""}
            onClick={() => {
              setActiveTab("report");
              setMessage("");
              setError("");
            }}
          >
            + Report an Item
          </button>

          <button
            className={activeTab === "found" ? "selected" : ""}
            onClick={() => {
              setActiveTab("found");
              setMessage("");
              setError("");
            }}
          >
            Found Items
          </button>

          <button
            className={activeTab === "claims" ? "selected" : ""}
            onClick={() => {
              setActiveTab("claims");
              setMessage("");
              setError("");
            }}
          >
            My Claim Requests
          </button>
        </aside>

        {/* MAIN CONTENT */}
        <main className="cf-main">

          {message && (
            <div className="cf-success">{message}</div>
          )}

          {error && (
            <div className="cf-error">{error}</div>
          )}

          {/* REPORT ITEM SECTION */}
          {activeTab === "report" && (
            <section className="cf-panel">

              <h1>Report an Item</h1>
              <p>
                Tell the campus community about a lost or found item.
              </p>

              <div className="item-type-selection">

                <button
                  type="button"
                  className={
                    itemType === "lost"
                      ? "type-btn active lost"
                      : "type-btn"
                  }
                  onClick={() => {
                    setItemType("lost");
                    setMessage("");
                    setError("");
                  }}
                >
                  I Lost an Item
                </button>

                <button
                  type="button"
                  className={
                    itemType === "found"
                      ? "type-btn active found"
                      : "type-btn"
                  }
                  onClick={() => {
                    setItemType("found");
                    setMessage("");
                    setError("");
                  }}
                >
                  I Found an Item
                </button>

              </div>

              <h3>
                {itemType === "lost"
                  ? "Missing Item Details"
                  : "Found Item Details"}
              </h3>

              <form className="cf-form" onSubmit={handleSubmit}>

                <label>Item Name</label>
                <input
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="Example: College ID Card"
                  required
                />

                <label>Description</label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the item..."
                  required
                />

                <label>Category</label>
                <select
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  required
                >
                  <option value="">Select category</option>
                  <option>Electronics</option>
                  <option>ID Cards</option>
                  <option>Books</option>
                  <option>Accessories</option>
                  <option>Others</option>
                </select>

                <label>
                  {itemType === "lost"
                    ? "Last Seen Location"
                    : "Found Location"}
                </label>

                <input
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="Example: Library"
                  required
                />

                {/* DATE FIELD WITH FUTURE DATE RESTRICTION */}
                <label>
                  {itemType === "lost" ? "Date Lost" : "Date Found"}
                </label>

                <input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleChange}
                  max={today}
                  required
                />

                <small style={{ color: "#64748b" }}>
                  You can select today or any previous date. Future dates are not allowed.
                </small>

                <label>Contact Number</label>
                <input
                  type="tel"
                  name="contact"
                  value={formData.contact}
                  onChange={handleChange}
                  placeholder="Enter contact number"
                  required
                />

                <button
                  className="cf-primary"
                  type="submit"
                  disabled={loading}
                >
                  {loading
                    ? "Submitting..."
                    : `Submit ${itemType === "lost" ? "Lost" : "Found"} Item`}
                </button>

              </form>
            </section>
          )}

          {/* FOUND ITEMS SECTION */}
          {activeTab === "found" && (
            <section>

              <div className="cf-heading">
                <div>
                  <h1>Found Items</h1>
                  <p>Browse items found around your campus.</p>
                </div>

                <button
                  className="cf-secondary"
                  onClick={loadItems}
                >
                  Refresh
                </button>
              </div>

              {foundItems.length === 0 ? (
                <div className="cf-empty">
                  No found items are currently available.
                </div>
              ) : (
                <div className="cf-card-grid">

                  {foundItems.map((item) => (
                    <article
                      className="cf-item-card"
                      key={item._id}
                    >

                      <span className="cf-tag">Found</span>

                      <h3>{item.title}</h3>

                      <p>{item.description}</p>

                      <div className="cf-item-details">
                        <span>Category: {item.category}</span>
                        <span>Location: {item.location}</span>

                        <span>
                          Date:{" "}
                          {item.date
                            ? new Date(item.date).toLocaleDateString()
                            : "Not specified"}
                        </span>
                      </div>

                      <button
                        className="cf-primary"
                        onClick={() => {
                          setSelectedItem(item);
                          setClaimMessage("");
                          setMessage("");
                          setError("");
                        }}
                      >
                        Submit Claim Request
                      </button>

                    </article>
                  ))}

                </div>
              )}
            </section>
          )}

          {/* MY CLAIMS SECTION */}
          {activeTab === "claims" && (
            <section>

              <div className="cf-heading">
                <div>
                  <h1>My Claim Requests</h1>
                  <p>Track the status of your submitted claims.</p>
                </div>

                <button
                  className="cf-secondary"
                  onClick={loadMyClaims}
                >
                  Refresh
                </button>
              </div>

              {myClaims.length === 0 ? (
                <div className="cf-empty">
                  You have not submitted any claim requests yet.
                </div>
              ) : (
                <div className="cf-table-wrap">

                  <table className="cf-table">

                    <thead>
                      <tr>
                        <th>Item</th>
                        <th>Your Message</th>
                        <th>Request Date</th>
                        <th>Status</th>
                      </tr>
                    </thead>

                    <tbody>
                      {myClaims.map((claim) => (
                        <tr key={claim._id}>
                          <td>{getItemName(claim)}</td>
                          <td>{claim.message}</td>

                          <td>
                            {claim.createdAt
                              ? new Date(claim.createdAt).toLocaleDateString()
                              : "-"}
                          </td>

                          <td>
                            <span className={`cf-status ${claim.status}`}>
                              {claim.status}
                            </span>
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

      {/* CLAIM REQUEST MODAL */}
      {selectedItem && (
        <div className="cf-modal-backdrop">

          <div className="cf-modal">

            <button
              className="cf-modal-close"
              onClick={() => setSelectedItem(null)}
            >
              ×
            </button>

            <h2>Claim: {selectedItem.title}</h2>

            <p>
              Explain why this item belongs to you.
              Include identifying details if possible.
            </p>

            <form onSubmit={submitClaim}>

              <label>Claim Message</label>

              <textarea
                value={claimMessage}
                onChange={(e) => setClaimMessage(e.target.value)}
                placeholder="Example: This is my calculator. It has my name written on the back..."
                required
              />

              <button
                className="cf-primary"
                disabled={loading}
              >
                {loading ? "Submitting..." : "Send Claim Request"}
              </button>

            </form>
          </div>
        </div>
      )}

    </div>
  );
}

export default StudentDashboard;
