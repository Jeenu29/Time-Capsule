import { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

export default function SignupPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [otp, setOtp] = useState("");
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [step, setStep] = useState(1);
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false); // ✅

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            await axios.post("http://localhost:8001/auth/check-email/", { email });
            setStep(2);
        } catch (error) {
            setMessage(error.response?.data.error || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const handleOtpSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");
        try {
            await axios.post("http://localhost:8001/auth/verify-otp/", { email, otp });
            setStep(3);
        } catch (error) {
            setMessage(error.response?.data.error || "Invalid OTP");
        } finally {
            setLoading(false);
        }
    };

    const handleSignupSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        if (password !== confirmPassword) {
            setMessage("Passwords do not match");
            setLoading(false);
            return;
        }
        try {
            await axios.post("http://localhost:8001/auth/signup/", {
                email,
                username,
                password,
            });
            localStorage.setItem("username", username);
            setMessage("Account created! Please log in.");
            navigate("/login");
        } catch (error) {
            setMessage(error.response?.data.error || "Something went wrong");
        } finally {
            setLoading(false);
        }
    };

    const renderButtonText = () => {
        if (loading) {
            if (step === 1) return "Sending...";
            if (step === 2) return "Verifying...";
            if (step === 3) return "Signing Up...";
        }
        if (step === 1) return "Send OTP";
        if (step === 2) return "Verify OTP";
        return "Sign Up";
    };

    return (
        <div className="flex items-center justify-center h-149 w-full bg-white bg-opacity-50 rounded-lg shadow-lg" style={{
            background: "rgba(255, 255, 255, 0.2)",
            backdropFilter: "blur(10px)",
            borderRadius: "0px 50px 50px 0px",
            border: "1px solid rgba(255, 255, 255, 0.3)",
            boxShadow: "0 4px 10px rgba(0, 0, 0, 0.1)",
        }}>
            <form
                onSubmit={
                    step === 1 ? handleEmailSubmit
                        : step === 2 ? handleOtpSubmit
                            : handleSignupSubmit
                }
                className="flex flex-col items-center w-80 p-4"
            >
                <h2 className="text-2xl font-bold text-[#B6465F] text-center" style={{ marginBottom: "20px" }}>Sign Up</h2>

                {step === 1 && (
                    <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
                        className="w-full rounded-[20px] bg-white border-[#B6465F]"
                        style={{ padding: "10px", marginBottom: "15px" }}
                        placeholder="Email" required />
                )}

                {step === 2 && (
                    <input type="text" value={otp} onChange={(e) => setOtp(e.target.value)}
                        className="w-full rounded-[20px] bg-white border-[#B6465F]"
                        style={{ padding: "10px", marginBottom: "15px" }}
                        placeholder="Enter OTP" required />
                )}

                {step === 3 && (
                    <>
                        <input type="text" value={username} onChange={(e) => setUsername(e.target.value)}
                            className="w-full rounded-[20px] bg-white border-[#B6465F]"
                            style={{ padding: "10px", marginBottom: "15px" }}
                            placeholder="Your Name" required />
                        <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-[20px] bg-white border-[#B6465F]"
                            style={{ padding: "10px", marginBottom: "15px" }}
                            placeholder="Password" required />
                        <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full rounded-[20px] bg-white border-[#B6465F]"
                            style={{ padding: "10px", marginBottom: "15px" }}
                            placeholder="Confirm Password" required />
                    </>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className={`w-full text-white rounded-[20px] font-semibold transition ${loading
                        ? "bg-black cursor-not-allowed"
                        : "bg-[#B6465F] hover:bg-white hover:text-[#B6465F]"
                        }`}
                    style={{ padding: "10px" }}
                >
                    {renderButtonText()}
                </button>

                {message && <p className="text-[#B6465F] text-center mt-3">{message}</p>}

                <p className="text-white" style={{ marginTop: "10px" }}>
                    Already have account?{" "}
                    <a className="text-[#B6465F] underline" href="http://localhost:5174/login">Login</a>
                </p>
            </form>
        </div>
    );
}
