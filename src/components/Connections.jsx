import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useCallback, useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { addConnections } from "../utils/connectionSlice";
import { Link } from "react-router-dom";

const Connections = () => {
  const connections = useSelector((store) => store.connections);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(!connections);
  const [error, setError] = useState("");

  const fetchConnections = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(BASE_URL + "/user/connections", {
        withCredentials: true,
      });
      dispatch(addConnections(res.data.data));
    } catch (requestError) {
      console.error(requestError);
      setError(requestError?.response?.data?.message || "We couldn't load your connections. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchConnections();
  }, [fetchConnections]);

  return (
    <section className="page-section">
      <div className="connections-heading">
        <div className="page-heading">
          <p className="eyebrow">Good work happens together</p>
          <h1 className="page-title">Your connections</h1>
          <p className="page-description">Keep the conversation going with developers in your network.</p>
        </div>
        {!loading && !error && connections?.length > 0 && (
          <span className="count-pill">{connections.length} {connections.length === 1 ? "connection" : "connections"}</span>
        )}
      </div>

      {loading ? (
        <div className="list-stack" aria-label="Loading connections">
          {[1, 2, 3].map((item) => <div key={item} className="skeleton-row" />)}
        </div>
      ) : error ? (
        <div className="empty-state" role="alert">
          <h2 className="empty-title">Connections unavailable</h2>
          <p className="empty-copy">{error}</p>
          <button type="button" className="btn-secondary" onClick={fetchConnections}>Try again</button>
        </div>
      ) : !connections || connections.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
              <circle cx="9" cy="7" r="4" />
              <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
            </svg>
          </span>
          <h2 className="empty-title">Your network starts here</h2>
          <p className="empty-copy">Connect with developers whose work inspires you, then come back to chat.</p>
          <Link to="/" className="btn-primary">Explore developers</Link>
        </div>
      ) : (
        <div className="list-stack">
          {connections.map((connection) => {
            const { _id, firstName, lastName, photoUrl, age, gender, about } = connection;
            const image = photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName || "developer"}`;
            return (
              <article key={_id} className="person-row">
                <img className="person-row-avatar" src={image} alt={`${firstName} profile`} />
                <div className="person-row-main">
                  <h2 className="person-row-name">{firstName} {lastName}</h2>
                  {(age || gender) && <p className="person-row-meta">{[age, gender].filter(Boolean).join(" · ")}</p>}
                  {about && <p className="person-row-about">{about}</p>}
                </div>
                <div className="person-row-actions">
                  <Link to={`/chat/${_id}`} className="btn-primary">
                    <span className="btn-icon" aria-hidden="true">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z" />
                      </svg>
                    </span>
                    Chat
                  </Link>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};

export default Connections;
