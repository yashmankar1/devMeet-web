import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addFeed } from "../utils/feedSlice";
import { useCallback, useEffect, useState } from "react";
import UserCard from "./userCard";
import ActionToast from "./ActionToast";

const Feed = () => {
  const feed = useSelector((store) => store.feed);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(!feed);
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const getFeed = useCallback(async () => {
    if (feed) return;
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(BASE_URL + "/feed", {
        withCredentials: true,
      });
      dispatch(addFeed(res.data));
    } catch (requestError) {
      console.error(requestError);
      setError(requestError?.response?.data?.message || "We couldn't load the developer feed. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [dispatch, feed]);

  useEffect(() => {
    getFeed();
  }, [getFeed]);

  const notifyAction = (status) => {
    setToast((previous) => ({
      id: (previous?.id || 0) + 1,
      message: status === "interested" ? "Connection request sent" : "Passed for now",
    }));
  };

  if (loading) {
    return (
      <section className="page-section feed-layout" aria-label="Loading developer feed">
        <div className="feed-intro">
          <div className="page-heading">
            <p className="eyebrow">Your next collaboration starts here</p>
            <h1 className="page-title">Discover developers</h1>
          </div>
        </div>
        <div className="skeleton-card" />
      </section>
    );
  }

  return (
    <section className="page-section feed-layout">
      <div className="feed-intro">
        <div className="page-heading">
          <p className="eyebrow">Your next collaboration starts here</p>
          <h1 className="page-title">Discover developers</h1>
          <p className="page-description">Find people who build what you care about. Start with one thoughtful connection.</p>
        </div>
        {feed?.length > 0 && <span className="count-pill">{feed.length} to explore</span>}
      </div>
      {error ? (
        <div className="empty-state" role="alert">
          <h2 className="empty-title">Feed unavailable</h2>
          <p className="empty-copy">{error}</p>
          <button type="button" className="btn-secondary" onClick={getFeed}>Try again</button>
        </div>
      ) : !feed || feed.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 3v3m0 12v3M3 12h3m12 0h3M5.64 5.64l2.12 2.12m8.48 8.48 2.12 2.12m0-12.72-2.12 2.12m-8.48 8.48-2.12 2.12" />
              <circle cx="12" cy="12" r="4" />
            </svg>
          </span>
          <h2 className="empty-title">You’re all caught up</h2>
          <p className="empty-copy">There are no new developers to explore right now. Check back soon.</p>
        </div>
      ) : (
        <UserCard user={feed[0]} onAction={notifyAction} />
      )}
      {toast && <ActionToast key={toast.id} message={toast.message} />}
    </section>
  );
};

export default Feed;
