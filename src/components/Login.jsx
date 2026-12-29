import { useState } from "react";
import axios from "axios";
import { useDispatch } from "react-redux";
import { addUser } from "../utils/userSlice";
import { useNavigate } from "react-router-dom";
import { BASE_URL } from "../utils/constants";

const Login = () => {
  const [emailId, setEmailId] = useState("");
  const [password, setPassword] = useState("");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [isLoginForm, setIsLoginForm] = useState(true);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(
        BASE_URL + "/login",
        { emailId, password },
        { withCredentials: true }
      );
      dispatch(addUser(res.data));
      navigate("/");
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.post(
        BASE_URL + "/signup",
        { firstName, lastName, emailId, password },
        { withCredentials: true }
      );
      dispatch(addUser(res.data.data));
      navigate("/profile");
    } catch (requestError) {
      setError(requestError?.response?.data?.message || "Something went wrong!");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (loading) return;
    isLoginForm ? handleLogin() : handleSignUp();
  };

  const toggleForm = () => {
    setError("");
    setIsLoginForm((previous) => !previous);
  };

  return (
    <section className="auth-layout">
      <div className="auth-story">
        <p className="auth-kicker">A network built for builders</p>
        <h1 className="auth-headline">Find your people.<br /><span>Build together.</span></h1>
        <p className="auth-copy">Meet developers who share your curiosity, exchange ideas, and make the next great thing together.</p>
      </div>

      <div className="surface-card auth-card">
        <p className="eyebrow">{isLoginForm ? "Welcome back" : "Join the community"}</p>
        <h2 className="auth-form-title">{isLoginForm ? "Sign in to DevMeet" : "Create your account"}</h2>
        <p className="auth-form-subtitle">
          {isLoginForm ? "Your next meaningful connection is just around the corner." : "Set up your profile and start meeting developers."}
        </p>

        <form className="auth-form" onSubmit={handleSubmit}>
          {!isLoginForm && (
            <div className="form-grid">
              <div className="form-field">
                <label className="field-label" htmlFor="signupFirstName">First name</label>
                <input
                  id="signupFirstName"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  className="field-control"
                  placeholder="First name"
                  onChange={(event) => setFirstName(event.target.value)}
                  required
                />
              </div>
              <div className="form-field">
                <label className="field-label" htmlFor="signupLastName">Last name</label>
                <input
                  id="signupLastName"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  className="field-control"
                  placeholder="Last name"
                  onChange={(event) => setLastName(event.target.value)}
                  required
                />
              </div>
            </div>
          )}
          <div className="form-field">
            <label className="field-label" htmlFor="emailId">Email address</label>
            <input
              id="emailId"
              type="email"
              autoComplete="email"
              value={emailId}
              className="field-control"
              placeholder="you@example.com"
              onChange={(event) => setEmailId(event.target.value)}
              required
            />
          </div>
          <div className="form-field">
            <label className="field-label" htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              autoComplete={isLoginForm ? "current-password" : "new-password"}
              value={password}
              className="field-control"
              placeholder="Enter your password"
              onChange={(event) => setPassword(event.target.value)}
              required
            />
          </div>
          {error && <div className="form-error" role="alert">{error}</div>}
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? <><span className="spinner" /> Please wait</> : isLoginForm ? "Sign in" : "Create account"}
          </button>
        </form>

        <button type="button" className="auth-toggle" onClick={toggleForm}>
          {isLoginForm ? "New to DevMeet? Create an account" : "Already have an account? Sign in"}
        </button>
      </div>
    </section>
  );
};

export default Login;
