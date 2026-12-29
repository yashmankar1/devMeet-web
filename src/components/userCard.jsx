import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch } from "react-redux";
import { removeUserFromFeed } from "../utils/feedSlice";
import { useState } from "react";

const UserCard = ({ user, onAction }) => {
  const { _id, firstName, lastName, photoUrl, age, gender, about, skills } = user;
  const dispatch = useDispatch();
  const [loadingStatus, setLoadingStatus] = useState(null);
  const [error, setError] = useState("");

  const handleSendRequest = async (status, userId) => {
    setLoadingStatus(status);
    setError("");
    try {
      await axios.post(
        BASE_URL + "/request/send/" + status + "/" + userId,
        {},
        { withCredentials: true }
      );
      onAction(status);
      dispatch(removeUserFromFeed(userId));
    } catch (requestError) {
      console.error("Request failed:", requestError);
      setError(requestError?.response?.data?.message || "We couldn't update your feed. Please try again.");
    } finally {
      setLoadingStatus(null);
    }
  };

  const image = photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName || "developer"}`;

  return (
    <article className="feed-card">
      <div className="feed-photo-wrap">
        <img
          src={image}
          alt={`${firstName || "Developer"} profile`}
          className="feed-photo"
        />
      </div>
      <div className="feed-card-content">
        <div>
          <h2 className="person-name">{firstName} {lastName}</h2>
          {(age || gender) && <p className="person-meta">{[age, gender].filter(Boolean).join(" · ")}</p>}
          {about && <p className="person-about">{about}</p>}
          {skills?.length > 0 && (
            <>
              <p className="section-label">Skills</p>
              <div className="skill-list">
                {skills.map((skill, index) => (
                  <span key={`${skill}-${index}`} className="skill-chip">{skill}</span>
                ))}
              </div>
            </>
          )}
        </div>
        {error && <p className="inline-error" role="alert">{error}</p>}
        <div className="feed-actions">
          <button
            type="button"
            className="btn-quiet"
            onClick={() => handleSendRequest("ignored", _id)}
            disabled={loadingStatus !== null}
            aria-label={`Ignore ${firstName}`}
          >
            {loadingStatus === "ignored" ? <span className="spinner" /> : (
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round">
                  <path d="m18 6-12 12M6 6l12 12" />
                </svg>
              </span>
            )}
            Ignore
          </button>
          <button
            type="button"
            className="btn-primary"
            onClick={() => handleSendRequest("interested", _id)}
            disabled={loadingStatus !== null}
            aria-label={`Send a connection request to ${firstName}`}
          >
            {loadingStatus === "interested" ? <span className="spinner" /> : (
              <span className="btn-icon" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="m19 8 2 2-4 4-2-2" />
                </svg>
              </span>
            )}
            Interested
          </button>
        </div>
      </div>
    </article>
  );
};

export default UserCard;
