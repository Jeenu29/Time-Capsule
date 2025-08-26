import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../utils/axiosInstance";

const Login = () => {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e) => {
        e.preventDefault();
        setError(null);
        setLoading(true); // ✅ Disable button immediately

        try {
            const response = await api.post("http://127.0.0.1:8001/auth/login/", {
                email,
                password,
            });

            if (response.data.access) {
                localStorage.setItem("accessToken", response.data.access);
                localStorage.setItem("refreshToken", response.data.refresh);
                navigate("/dashboard");
                console.log("Access Token:", response.data.access);
            }

        } catch (err) {
            console.error("Login Failed:", err.response?.data || err.message);
            setError(err.response?.data?.error || "Something went wrong.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            className="flex items-center justify-center h-149 w-full bg-white bg-opacity-50 rounded-lg shadow-lg"
            style={{
                background: "rgba(255, 255, 255, 0.2)",
                backdropFilter: "blur(10px)",
                borderRadius: "50px 0px 0px 50px",
                border: "1px solid rgba(255, 255, 255, 0.3)",
                boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
            }}
        >
            <form onSubmit={handleLogin} className="w-80 flex flex-col items-center">
                <h2 className="text-2xl font-bold text-[#B6465F] text-center" style={{ marginBottom: "20px" }}>Login</h2>
                {error && <p className="text-[#B6465F] text-center" style={{ marginBottom: "15px" }}>{error}</p>}

                <input
                    type="email"
                    placeholder="Email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className="w-full rounded-[20px] bg-white border-[pink]"
                    style={{ padding: "10px", marginBottom: "15px" }}
                />
                <input
                    type="password"
                    placeholder="Password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="w-full rounded-[20px] bg-white border-[pink]"
                    style={{ padding: "10px", marginBottom: "15px" }}
                />

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full rounded-[20px] text-white font-semibold transition ${loading
                        ? "bg-black cursor-not-allowed"
                        : "bg-[#B6465F] hover:bg-white hover:text-[#B6465F]"
                        }`}
                    style={{ padding: "10px" }}
                >
                    {loading ? (
                        <div className="flex items-center justify-center gap-2">
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            Logging in...
                        </div>
                    ) : (
                        "Login"
                    )}
                </button>

                <p style={{ marginTop: "20px" }} className="text-black">
                    Don't have an account?{" "}
                    <a
                        className="text-[#B6465F] underline"
                        style={{ padding: "5px" }}
                        href="http://localhost:5174/signup"
                    >
                        Sign Up
                    </a>
                </p>
            </form>
        </div>
    );
};

export default Login;
