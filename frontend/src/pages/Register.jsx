import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

function Register() {
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    const res = await fetch(
      "http://localhost:5000/api/auth/register",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name,
          email,
          password,
        }),
      }
    );

    const data = await res.json();

    if (!res.ok) {
      alert(data.message);
      return;
    }

    alert("Registered Successfully");
    navigate("/login");
  };

  return (
    <div className="page-center">
      <div className="glass card-auth">
        <h1 className="title-main" style={{ textAlign: "center", marginBottom: "8px", fontSize: "2.2rem" }}>
          Create Account
        </h1>
        <p style={{ color: "var(--text-secondary)", textAlign: "center", marginBottom: "30px" }}>
          Join the Aptitude Quiz today 🚀
        </p>

        <form onSubmit={handleRegister}>
          <div className="form-group">
            <label className="label-text">Full Name</label>
            <input
              className="form-input"
              type="text"
              placeholder="John Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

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
            Create Account
          </button>
        </form>

        <p className="bottom-text" style={{ marginTop: "24px", fontSize: "0.95rem" }}>
          Already have an account?{" "}
          <Link to="/login" style={{ color: "var(--accent-indigo)", fontWeight: "600" }}>
            Login
          </Link>
        </p>
      </div>
    </div>
  );
}

export default Register;