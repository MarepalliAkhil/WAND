import React, { useState, useEffect } from "react";
import { X, Battery, Cpu, Database, Zap } from "lucide-react";
import "../styles/SystemHealthModal.css";

const SystemHealthModal = () => {
  const [visible, setVisible] = useState(false);
  const [data, setData] = useState(null);

  useEffect(() => {
    const handleShowModal = (event) => {
      setData(event.detail);
      setVisible(true);

      // Auto-close after 12 seconds
      const timer = setTimeout(() => setVisible(false), 12000);
      return () => clearTimeout(timer);
    };

    window.addEventListener("wand:show-health", handleShowModal);
    return () => window.removeEventListener("wand:show-health", handleShowModal);
  }, []);

  if (!visible || !data) return null;

  const { battery, cpu, ram } = data;

  return (
    <div className="health-modal-overlay">
      <div className="health-modal-content">
        <button className="close-btn" onClick={() => setVisible(false)}>
          <X size={20} />
        </button>

        <h2 className="modal-title">Expecto Patronum</h2>
        <p className="modal-subtitle">System Vitality Status</p>

        <div className="stats-grid">
          {/* Battery Section */}
          <div className="stat-card">
            <div className="stat-icon-wrapper battery">
              <Battery size={24} />
              {battery.power_plugged && <Zap size={14} className="charging-icon" />}
            </div>
            <div className="stat-info">
              <span className="label">Aura Resonance (Battery)</span>
              <div className="progress-container">
                <div 
                  className="progress-bar" 
                  style={{ width: `${battery.percent}%`, backgroundColor: getBatteryColor(battery.percent) }}
                ></div>
              </div>
              <span className="value">{battery.percent}% {battery.power_plugged ? "(Charging)" : ""}</span>
            </div>
          </div>

          {/* CPU Section */}
          <div className="stat-card">
            <div className="stat-icon-wrapper cpu">
              <Cpu size={24} />
            </div>
            <div className="stat-info">
              <span className="label">Cognitive Load (CPU)</span>
              <div className="progress-container">
                <div className="progress-bar glow" style={{ width: `${cpu}%` }}></div>
              </div>
              <span className="value">{cpu}%</span>
            </div>
          </div>

          {/* RAM Section */}
          <div className="stat-card">
            <div className="stat-icon-wrapper ram">
              <Database size={24} />
            </div>
            <div className="stat-info">
              <span className="label">Memory Recall (RAM)</span>
              <div className="progress-container">
                <div className="progress-bar" style={{ width: `${ram.percent}%` }}></div>
              </div>
              <span className="value">{ram.percent}% ({ram.used_gb}GB / {ram.total_gb}GB)</span>
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <p>System status is guarded by the Covenant.</p>
        </div>
      </div>
    </div>
  );
};

const getBatteryColor = (percent) => {
  if (percent > 60) return "#4caf50";
  if (percent > 20) return "#ff9800";
  return "#f44336";
};

export default SystemHealthModal;
