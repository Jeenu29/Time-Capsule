import { useState, useEffect } from "react";
import api from "../utils/axiosInstance";
import CapsuleSidebar from "./Sidebar";
import CapsuleMainSection from "./Mainsection";
import { useNavigate } from "react-router-dom";

export default function Dashboard() {
    const [capsules, setCapsules] = useState([]);
    const [selectedCapsuleId, setSelectedCapsuleId] = useState(null);
    const [isDashboard, setIsDashboard] = useState(true);
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    const handleSelectCapsule = (capsuleId) => {
        setSelectedCapsuleId(capsuleId);
    };

    const handleDeleteCapsule = async (capsuleId) => {
        const token = localStorage.getItem("accessToken");
        try {
            await api.delete(`http://localhost:8001/auth/capsules/${capsuleId}/`, {
                headers: {
                    Authorization: `Bearer ${token}`
                }
            });

            setCapsules((prev) =>
                prev.filter((capsule) => capsule.id !== capsuleId)
            );

            if (selectedCapsuleId === capsuleId) {
                setSelectedCapsuleId(null);
            }
        } catch (err) {
            console.error("Failed to delete capsule:", err);
            alert("Could not delete the capsule. Try again.");
        }
    };

    const handleLogout = () => {
        localStorage.removeItem("accessToken");
        navigate("/login");
    };

    useEffect(() => {
        const token = localStorage.getItem("accessToken");

        if (token) {
            const { exp } = JSON.parse(atob(token.split(".")[1]));
            const expiryTime = exp * 1000 - Date.now();

            const timeout = setTimeout(() => {
                localStorage.removeItem("accessToken");
                window.location.href = "/login"; // auto logout
            }, expiryTime);

            return () => clearTimeout(timeout);
        }
    }, []);

    useEffect(() => {
        const fetchCapsules = async () => {
            try {
                const token = localStorage.getItem("accessToken");
                const res = await api.get("http://localhost:8001/auth/capsules/", {
                    headers: { Authorization: `Bearer ${token}` }
                });
                setCapsules(res.data);
            } catch (err) {
                console.error("Failed to fetch capsules", err);
            }
        };
        fetchCapsules();
    }, []);

    const onCreateNewCapsuleSuccess = (newCapsule) => {
        if (newCapsule) {
            setCapsules((prev) => [...prev, newCapsule]);
            setSelectedCapsuleId(newCapsule.id);
        } else {
            setSelectedCapsuleId("new");
        }
    };

    return (
        <div className="flex h-screen w-full relative">
            {/* Toggle button on small screens */}
            <button
                className="absolute top-4 left-4 z-20 bg-[#B6465F] text-white rounded-md md:hidden" style={{ padding: "10px" }}
                onClick={() => setSidebarOpen(!sidebarOpen)}
            >
                ☰
            </button>

            {/* Sidebar */}
            <div
                className={`fixed md:static z-10 transition-transform duration-300 transform
                    ${sidebarOpen ? "translate-x-0" : "-translate-x-full"} 
                    md:translate-x-0 w-[250px] shadow-lg h-full`}
                style={{ backgroundColor: "#FFD9E8" }} // light pink
            >

                <CapsuleSidebar
                    capsules={capsules}
                    selectedCapsuleId={selectedCapsuleId}
                    onLogout={handleLogout}
                    onDelete={handleDeleteCapsule}
                    onCapsuleSelect={(id) => {
                        setSelectedCapsuleId(id);
                        setIsDashboard(false);
                        setShowCreateForm(false);
                        setSidebarOpen(false); // close sidebar on mobile
                    }}
                    onDashboardClick={() => {
                        setSelectedCapsuleId(null);
                        setIsDashboard(true);
                        setShowCreateForm(false);
                        setSidebarOpen(false);
                    }}
                    onNewCapsuleClick={() => {
                        setSelectedCapsuleId(null);
                        setIsDashboard(false);
                        setShowCreateForm(true);
                        setSidebarOpen(false);
                    }}
                />
            </div>

            {/* Main content */}
            <div className="flex-1 overflow-y-auto md:ml-[250px]" style={{ padding: "20px", background: "linear-gradient(to right, #EBD4CB, #C87379)" }}>
                <CapsuleMainSection
                    selectedCapsuleId={selectedCapsuleId}
                    hasCapsules={capsules.length > 0}
                    onCreateNewCapsuleSuccess={(newCapsule) => {
                        setCapsules([...capsules, newCapsule]);
                        setSelectedCapsuleId(newCapsule.id);
                        setShowCreateForm(false);
                    }}
                    isDashboard={isDashboard}
                    showCreateForm={showCreateForm}
                />
            </div>
        </div>
    );
}
