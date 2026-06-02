import { useState, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";

function Login() {
  const navigate = useNavigate();
  const { login } = useContext(AuthContext);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);

      const res = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            email,
            password,
          }),
        }
      );

      const data = await res.json();

      if (!res.ok) {
        alert(data.message || "Login failed");
        return;
      }

      // USE AUTH CONTEXT
      login(data.user, data.token);

      // GO TO HOME
      navigate("/home");
    } catch (error) {
      console.log(error);
      alert("Server error. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page-center">
      <div className="glass card-auth">
        <h1 className="title-main" style={{ textAlign: "center", marginBottom: "8px", fontSize: "2.2rem" }}>
          Aptitude Quiz
        </h1>
        <p style={{ color: "var(--text-secondary)", textAlign: "center", marginBottom: "30px" }}>
          Step up your aptitude skills 🚀
        </p>

        <form onSubmit={handleLogin}>
          <div className="form-group">
            <label className="label-text">Email Address</label>
            <input
              className="form-input"
              type="email"
              placeholder="name@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: "25px" }}>
            <label className="label-text">Password</label>
            <input
              className="form-input"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button className="btn-primary" style={{ width: "100%" }} type="submit">
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p className="bottom-text" style={{ marginTop: "24px", fontSize: "0.95rem" }}>
          Don't have an account?{" "}
          <Link to="/register" style={{ color: "var(--accent-indigo)", fontWeight: "600" }}>
            Sign Up
          </Link>
        </p>

      </div>
    </div>
  );
}

export default Login;