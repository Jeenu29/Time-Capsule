import { Routes, Route } from "react-router-dom";
import SignUp from "./Pages/SignUp";
import Login from "./Pages/Login";
import Dashboard from "./Pages/Dashboard";
import { isAuthenticated } from "./utils/auth";
import { Navigate } from "react-router-dom";


function App() {
  return (
    <div
      style={{
        background: "linear-gradient(to right, #B6465F, #ffffff)",
        backgroundSize: "cover",
        backgroundPosition: "center",
        minHeight: "100vh",
      }}
      className="flex items-center justify-center"
    >
      <Routes>
        <Route
          path="/signup"
          element={
            <div className="w-full flex flex-col md:flex-row p-4 md:p-8 items-center justify-center">
              {/* Sign Up Section */}
              <div className="w-full md:w-1/2 flex justify-center">
                <SignUp />
              </div>

              {/* Message Section */}
              <div className="hidden md:flex w-1/2 items-center justify-center">
                <div className="bg-white items-center rounded-[50px] w-[90%] max-w-[500px] shadow-lg bg-opacity-40 backdrop-blur-md" style={{ padding: "40px" }}>
                  <h1 className="text-2xl mb-3 text-pink-700 font-bold text-center">
                    Welcome to <span className="text-pink-600">Time Capsule</span> 💌
                  </h1>
                  <p className="text-sm text-pink-700 leading-relaxed text-center">
                    Save your thoughts, photos, or secrets<br />
                    Open them in the future — like a gift from your past self 🎁<br /><br />
                    📝 Create. 🔒 Lock. 🌸 Revisit.<br /><br />
                    <span className="font-semibold">Sign in to start your journey through time!</span><br /><br />
                    🎀 Let’s make memories <span className="italic">timeless</span> 🎀
                  </p>
                </div>
              </div>
            </div>
          }
        />
        <Route
          path="/login"
          element={
            <div className="w-full flex flex-col md:flex-row p-4 md:p-8 items-center justify-center">
              <div className="hidden md:flex w-1/2 items-center justify-center">
                <div className="bg-white items-center rounded-[50px] w-[90%] max-w-[500px] shadow-lg bg-opacity-40 backdrop-blur-md" style={{ padding: "40px" }}>
                  <h1 className="text-2xl mb-3 text-pink-700 font-bold text-center">
                    Welcome Back to <span className="text-pink-600">Time Capsule</span> ⏳
                  </h1>
                  <p className="text-sm text-pink-700 leading-relaxed text-center">
                    Dive into your saved memories, thoughts, and dreams 🌸<br />
                    Relive the magic your past self left behind 🎁<br /><br />
                    🔓 Unlock. 💖 Reflect. 🌈 Continue.<br /><br />
                    <span className="font-semibold">Log in to revisit your moments frozen in time!</span><br /><br />
                    🕰️ Your time-travel journal awaits 🕰️
                  </p>
                </div>
              </div>


              {/* Login Section (right side) */}
              <div className="w-full md:w-1/2 flex justify-center">
                <Login />
              </div>
            </div>
          }
        />
        <Route
          path="/dashboard"
          element={
            isAuthenticated() ? <Dashboard /> : <Navigate to="/login" replace />
          }
        />

      </Routes>
    </div>
  );
}

export default App;
