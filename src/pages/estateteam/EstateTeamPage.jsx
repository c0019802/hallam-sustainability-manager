import { useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import Chart from "chart.js/auto";
import "./estateTeam.css";

function normaliseRole(role) {
  return role?.toLowerCase().replace(/\s+/g, "").trim();
}

function getRoleRoute(role) {
  const cleanRole = normaliseRole(role);

  switch (cleanRole) {
    case "estatesteammanager":
    case "estateteammanager":
      return "/estateteam/EstateTeamPage";

    case "systemadministrator":
    case "systemsadministrator":
      return "/admin";

    default:
      return "/";
  }
}

export default function EstateTeamPage() {
  const chartRef = useRef(null);
  const chartInstanceRef = useRef(null);
  const scrollContainerRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const rawUser = localStorage.getItem("currentUser");
const currentUser = rawUser ? JSON.parse(rawUser) : null;

if (!currentUser) {
  navigate("/");
  return;
}

const userRole = normaliseRole(currentUser.role);

if (userRole !== "estatesteammanager" && userRole !== "estateteammanager") {
  navigate("/");
  return;
}

    if (chartRef.current) {
      chartInstanceRef.current = new Chart(chartRef.current, {
        type: "line",
        data: {
          labels: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
          datasets: [
            {
              label: "Energy Usage (kWh)",
              data: [120, 135, 128, 142, 150, 138, 125],
              borderColor: "green",
              backgroundColor: "rgba(0,128,0,0.15)",
              fill: true,
              tension: 0.3,
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          scales: {
            y: {
              beginAtZero: true,
            },
          },
        },
      });
    }

    const container = scrollContainerRef.current;

    const handleWheel = (e) => {
      e.preventDefault();
      container.scrollBy({
        left: e.deltaY,
        behavior: "smooth",
      });
    };

    if (container) {
      container.addEventListener("wheel", handleWheel, { passive: false });
    }

    return () => {
      if (chartInstanceRef.current) {
        chartInstanceRef.current.destroy();
      }

      if (container) {
        container.removeEventListener("wheel", handleWheel);
      }
    };
  }, [navigate]);

  const scrollToSection = (sectionId) => {
    const container = scrollContainerRef.current;
    const target = document.getElementById(sectionId);

    if (container && target) {
      container.scrollTo({
        left: target.offsetLeft,
        behavior: "smooth",
      });
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("currentUser");
    sessionStorage.removeItem("pendingLoginEmail");
    navigate("/");
  };

  return (
    <>
      <header className="estate-header">
        <h1>University Estates Sustainability Dashboard</h1>
      </header>

      <nav className="estate-nav">
        <ul>
          <li>
            <button type="button" onClick={() => scrollToSection("model")}>
              3D Model
            </button>
          </li>
          <li>
            <button type="button" onClick={() => scrollToSection("energy")}>
              Energy Trends
            </button>
          </li>
          <li>
            <button type="button" onClick={() => scrollToSection("waste")}>
              Waste Analysis
            </button>
          </li>
          <li>
            <button type="button" onClick={() => scrollToSection("reports")}>
              Reports
            </button>
          </li>
          <li>
            <button type="button" onClick={handleLogout}>
              Logout
            </button>
          </li>
        </ul>
      </nav>

      <div className="horizontal-wrapper" ref={scrollContainerRef}>
        <section id="model" className="panel">
          <div className="card">
            <h2>3D Building Model with Temperature Data</h2>
            <div id="building3D">
              <div className="floor floor1">Ground Floor - 24°C</div>
              <div className="floor floor2">First Floor - 21°C</div>
              <div className="floor floor3">Second Floor - 19°C</div>
            </div>
          </div>
        </section>

        <section id="energy" className="panel">
          <div className="card">
            <h2>Energy Usage Trends</h2>
            <div className="chart-box">
              <canvas ref={chartRef}></canvas>
            </div>
          </div>
        </section>

        <section id="waste" className="panel">
          <div className="card">
            <h2>Energy Waste Identification</h2>
            <div className="report-box">
              <ul>
                <li>Ground floor HVAC running above required temperature.</li>
                <li>Lighting usage 18% higher than average after 8PM.</li>
                <li>Lab wing consuming 25% more power than baseline.</li>
              </ul>
            </div>
          </div>
        </section>

        <section id="reports" className="panel">
          <div className="card">
            <h2>Building Performance Report</h2>
            <div className="report-box">
              <p><strong>Sustainability Score:</strong> 78%</p>
              <p><strong>Carbon Emissions:</strong> 12% lower than last quarter</p>
              <p><strong>Recommendation:</strong> Upgrade HVAC control system to smart adaptive mode.</p>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}