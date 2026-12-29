import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { useDispatch, useSelector } from "react-redux";
import { addRequests, removeRequest } from "../utils/requestSlice";
import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ActionToast from "./ActionToast";

const Requests = () => {
  const requests = useSelector((store) => store.requests);
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(!requests);
  const [actionLoading, setActionLoading] = useState({});
  const [error, setError] = useState("");
  const [toast, setToast] = useState(null);

  const reviewRequest = async (status, requestId) => {
    setActionLoading((previous) => ({ ...previous, [requestId]: status }));
    setError("");
    try {
      await axios.post(
        BASE_URL + "/request/review/" + status + "/" + requestId,
        {},
        { withCredentials: true }
      );
      setToast((previous) => ({
        id: (previous?.id || 0) + 1,
        message: status === "accepted" ? "Request accepted" : "Request declined",
      }));
      dispatch(removeRequest(requestId));
    } catch (requestError) {
      console.error(requestError);
      setError(requestError?.response?.data?.message || "We couldn't update that request. Please try again.");
    } finally {
      setActionLoading((previous) => {
        const updated = { ...previous };
        delete updated[requestId];
        return updated;
      });
    }
  };

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const res = await axios.get(BASE_URL + "/user/requests/received", {
        withCredentials: true,
      });
      dispatch(addRequests(res.data.data));
    } catch (requestError) {
      console.error("Error fetching requests:", requestError);
      setError(requestError?.response?.data?.message || "We couldn't load your requests. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [dispatch]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  return (
    <section className="page-section">
      <div className="page-heading">
        <p className="eyebrow">People want to meet you</p>
        <h1 className="page-title">Connection requests</h1>
        <p className="page-description">Review requests and make room for your next great collaboration.</p>
      </div>

      {loading ? (
        <div className="list-stack" aria-label="Loading requests">
          {[1, 2, 3].map((item) => <div key={item} className="skeleton-row" />)}
        </div>
      ) : error && (!requests || requests.length === 0) ? (
        <div className="empty-state" role="alert">
          <h2 className="empty-title">Requests unavailable</h2>
          <p className="empty-copy">{error}</p>
          <button type="button" className="btn-secondary" onClick={fetchRequests}>Try again</button>
        </div>
      ) : !requests || requests.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 4h16v16H4z" />
              <path d="m22 6-10 7L2 6" />
            </svg>
          </span>
          <h2 className="empty-title">No pending requests</h2>
          <p className="empty-copy">When a developer wants to connect, their request will show up here.</p>
          <Link to="/" className="btn-secondary">Discover developers</Link>
        </div>
      ) : (
        <>
          {error && <p className="inline-error" role="alert">{error}</p>}
          <div className="list-stack">
            {requests.map((request) => {
              const { _id, firstName, lastName, photoUrl, age, gender, about } = request.fromUserId;
              const isActing = actionLoading[request._id];
              const image = photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName || "developer"}`;
              return (
                <article key={request._id} className="person-row">
                  <img className="person-row-avatar" src={image} alt={`${firstName} profile`} />
                  <div className="person-row-main">
                    <h2 className="person-row-name">{firstName} {lastName}</h2>
                    {(age || gender) && <p className="person-row-meta">{[age, gender].filter(Boolean).join(" · ")}</p>}
                    {about && <p className="person-row-about">{about}</p>}
                  </div>
                  <div className="person-row-actions flex gap-2">
                    <button
                      type="button"
                      className="btn-danger"
                      onClick={() => reviewRequest("rejected", request._id)}
                      disabled={!!isActing}
                    >
                      {isActing === "rejected" ? <span className="spinner" /> : "Decline"}
                    </button>
                    <button
                      type="button"
                      className="btn-primary"
                      onClick={() => reviewRequest("accepted", request._id)}
                      disabled={!!isActing}
                    >
                      {isActing === "accepted" ? <span className="spinner" /> : "Accept"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </>
      )}
      {toast && <ActionToast key={toast.id} message={toast.message} />}
    </section>
  );
};

export default Requests;
