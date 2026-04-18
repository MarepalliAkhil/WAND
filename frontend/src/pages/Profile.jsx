import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "../styles/Profile.css";

const Profile = () => {
  const [user, setUser] = useState({});
  const [editing, setEditing] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:5000/api/profile", {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      });
      setUser(res.data);
    } catch (e) {
      console.error("Profile fetch failed:", e);
    }
  };

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const updateProfile = async () => {
    try {
      await axios.put(
        "http://127.0.0.1:5000/api/profile",
        user,
        {
          headers: {
            Authorization: `Bearer ${sessionStorage.getItem("token")}`,
          },
        }
      );
      setEditing(false);
      fetchProfile();
    } catch (e) {
      console.error("Profile update failed:", e);
    }
  };

  const deleteProfile = async () => {
    if (!window.confirm("Are you sure you want to magically erase your existence?")) return;
    
    try {
      await axios.delete("http://127.0.0.1:5000/api/profile", {
        headers: {
          Authorization: `Bearer ${sessionStorage.getItem("token")}`,
        },
      });
      sessionStorage.clear();
      window.location.href = "/";
    } catch (e) {
      console.error("Deletion failed:", e);
    }
  };

  return (
    <div className="profile-container">
      <h2>User Profile</h2>

      <div style={{ textAlign: 'left', marginTop: '20px' }}>
        <label>First Name:</label>
        <input
          name="first_name"
          value={user.first_name || ""}
          onChange={handleChange}
          disabled={!editing}
        />
        
        {user.middle_name !== undefined && (
          <>
            <label>Middle Name:</label>
            <input
              name="middle_name"
              value={user.middle_name || ""}
              onChange={handleChange}
              disabled={!editing}
            />
          </>
        )}

        <label>Last Name:</label>
        <input
          name="last_name"
          value={user.last_name || ""}
          onChange={handleChange}
          disabled={!editing}
        />

        <label>Email (Cannot be changed):</label>
        <input
          name="email"
          value={user.email || ""}
          disabled
        />

        <label>Phone:</label>
        <input
          name="phone"
          value={user.phone || ""}
          onChange={handleChange}
          disabled={!editing}
        />
      </div>

      <div style={{ marginTop: '20px' }}>
        {!editing ? (
          <button onClick={() => setEditing(true)}>Edit Profile</button>
        ) : (
          <button onClick={updateProfile}>Save Changes</button>
        )}

        <button className="delete-btn" onClick={deleteProfile}>
          Delete Account
        </button>
      </div>
    </div>
  );
};

export default Profile;
