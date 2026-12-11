
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  ArrowLeft,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  UserRound,
  ArrowRight
} from "lucide-react";
import "./Auth.css";

export default function Login() {
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!identifier.trim()) {
      setMessage("Please enter your Email Address or School ID.");
      return;
    }

    if (!password.trim()) {
      setMessage("Please enter your password.");
      return;
    }

    // Connect your backend authentication API here.
    setMessage("Login form is ready. Please connect your authentication API.");
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-shape auth-bg-one" />
      <div className="auth-bg-shape auth-bg-two" />

      <div className="auth-container">

        {/* LEFT SIDE */}
        <div className="auth-side">
          <div className="auth-side-content">

            <div className="auth-side-logo">
              <GraduationCap size={42} />
            </div>

            <span className="auth-eyebrow">
              RSST REGISTRAR PORTAL
            </span>

            <h1>
              Your academic
              <br />
              documents,
              <br />
              <span>made easier.</span>
            </h1>

            <p>
              Access your student portal to request, track,
              and receive your official school documents
              anytime, anywhere.
            </p>

            <div className="auth-side-features">
              <div>
                <ShieldCheck size={19} />
                <span>Secure Student Access</span>
              </div>

              <div>
                <Mail size={19} />
                <span>Easy Document Requests</span>
              </div>
            </div>

            <div className="auth-side-footer">
              © RSST School Document Request System
            </div>

          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="auth-content">

          <Link to="/" className="auth-back">
            <ArrowLeft size={17} />
            Back to Home
          </Link>

          <div className="auth-brand">
            <img src="/images/logo.jpg" alt="RSST Logo" />

            <div>
              <h3>RSST</h3>
              <p>School Document Request System</p>
            </div>
          </div>

          <div className="auth-heading">
            <span className="auth-welcome">WELCOME BACK</span>
            <h2>Login to your account</h2>
            <p>
              Enter your credentials to access your student portal.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">

            {/* EMAIL OR SCHOOL ID */}
            <div className="auth-field">
              <label htmlFor="login-identifier">
                Email Address or School ID
              </label>

              <div className="auth-input">
                <UserRound size={19} />

                <input
                  id="login-identifier"
                  type="text"
                  placeholder="Enter email or school ID"
                  value={identifier}
                  onChange={(e) => {
                    setIdentifier(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="username"
                  required
                />
              </div>
            </div>

            {/* PASSWORD */}
            <div className="auth-field">
              <div className="auth-label-row">
                <label htmlFor="login-password">
                  Password
                </label>
              </div>

              <div className="auth-input">
                <LockKeyhole size={19} />

                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setMessage("");
                  }}
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>
              </div>
            </div>

            {message && (
              <div className="auth-message" role="status">
                {message}
              </div>
            )}

            <button type="submit" className="auth-submit">
              <span>Login to Account</span>
              <ArrowRight size={19} />
            </button>

          </form>

          <div className="auth-switch">
            Don't have an account?
            <Link to="/register">Create an account</Link>
          </div>

          <div className="auth-security">
            <ShieldCheck size={16} />
            Secure Registrar Portal
          </div>

        </div>
      </div>
    </div>
  );
}