
import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  GraduationCap,
  Mail,
  UserRound,
  ArrowLeft,
  ShieldCheck
} from "lucide-react";

import "./Auth.css";

export default function Register() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(e) {
    e.preventDefault();

    if (!fullName.trim()) {
      setMessage("Please enter your full name.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setMessage("Please enter a valid email address.");
      return;
    }

    setMessage(
      "Registration details accepted. Connect your backend to verify your email."
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-decoration auth-decoration-top" />
      <div className="auth-decoration auth-decoration-bottom" />

      <div className="auth-container">

        <div className="auth-side">
          <div className="auth-side-content">

            <div className="auth-side-logo">
              <GraduationCap size={38} />
            </div>

            <span className="auth-eyebrow">
              RSST REGISTRAR PORTAL
            </span>

            <h1>
              Join our
              <br />
              online portal.
            </h1>

            <p>
              Create your account to conveniently
              access school document services.
            </p>

            <div className="auth-side-footer">
              <ShieldCheck size={18} />
              Official School Document Request System
            </div>

          </div>
        </div>

        <div className="auth-content">

          <Link to="/" className="auth-back">
            <ArrowLeft size={16} />
            Back to Home
          </Link>

          <div className="auth-brand">
            <img
              src="/images/logo.jpg"
              alt="RSST Logo"
            />

            <h3>RSST</h3>

            <p>
              School Document Request System
            </p>
          </div>

          <div className="auth-heading">
            <h2>Create Account</h2>
            <p>Register using your details</p>
          </div>

          <form onSubmit={handleSubmit} className="auth-form">

            <label htmlFor="register-name">
              Full Name
            </label>

            <div className="auth-input">
              <UserRound size={19} />

              <input
                id="register-name"
                type="text"
                placeholder="Enter your full name"
                value={fullName}
                onChange={(e) => {
                  setFullName(e.target.value);
                  setMessage("");
                }}
                autoComplete="name"
                required
              />
            </div>

            <label htmlFor="register-email">
              Active Email Address
            </label>

            <div className="auth-input">
              <Mail size={19} />

              <input
                id="register-email"
                type="email"
                placeholder="Enter your active email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setMessage("");
                }}
                autoComplete="email"
                required
              />
            </div>

            {message && (
              <div className="auth-message" role="status">
                {message}
              </div>
            )}

            <button type="submit" className="auth-submit">
              Create Account
            </button>

          </form>

          <div className="auth-switch">
            Already have an account?

            <Link to="/login">
              Login here
            </Link>
          </div>

          <div className="auth-security">
            <ShieldCheck size={15} />
            Secure Registrar Portal
          </div>

        </div>
      </div>
    </div>
  );
}
