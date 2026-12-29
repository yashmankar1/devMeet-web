import { useState } from "react";
import axios from "axios";
import { BASE_URL } from "../utils/constants";
import { addUser } from "../utils/userSlice";
import { useDispatch } from "react-redux";

const EditProfile = ({ user }) => {
  const [firstName, setFirstName] = useState(user.firstName || "");
  const [lastName, setLastName] = useState(user.lastName || "");
  const [photoUrl, setPhotoUrl] = useState(user.photoUrl || "");
  const [age, setAge] = useState(user.age || "");
  const [gender, setGender] = useState(user.gender || "");
  const [about, setAbout] = useState(user.about || "");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const dispatch = useDispatch();

  const saveProfile = async () => {
    setError("");
    setLoading(true);
    try {
      const res = await axios.patch(
        BASE_URL + "/profile/edit",
        {
          firstName,
          lastName,
          photoUrl,
          ...(age && { age: Number(age) }),
          ...(gender && { gender }),
          about,
        },
        { withCredentials: true }
      );
      dispatch(addUser(res?.data?.data));
      setShowToast(true);
      setTimeout(() => setShowToast(false), 3000);
    } catch (requestError) {
      setError(requestError?.response?.data?.message || requestError?.message || "Failed to save profile.");
    } finally {
      setLoading(false);
    }
  };

  const previewImage = photoUrl || `https://api.dicebear.com/7.x/avataaars/svg?seed=${firstName || "developer"}`;

  return (
    <>
      <section className="page-section">
        <div className="page-heading">
          <p className="eyebrow">Make a thoughtful first impression</p>
          <h1 className="page-title">Your profile</h1>
          <p className="page-description">Share a little about yourself so the right developers can find you.</p>
        </div>

        <div className="profile-layout">
          <div className="surface-card profile-form">
            <div className="form-grid">
              <div className="form-field">
                <label className="field-label" htmlFor="firstName">First name</label>
                <input
                  id="firstName"
                  type="text"
                  autoComplete="given-name"
                  value={firstName}
                  className="field-control"
                  onChange={(event) => setFirstName(event.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="field-label" htmlFor="lastName">Last name</label>
                <input
                  id="lastName"
                  type="text"
                  autoComplete="family-name"
                  value={lastName}
                  className="field-control"
                  onChange={(event) => setLastName(event.target.value)}
                />
              </div>
              <div className="form-field form-field-full">
                <label className="field-label" htmlFor="photoUrl">Profile photo URL</label>
                <input
                  id="photoUrl"
                  type="url"
                  value={photoUrl}
                  className="field-control"
                  placeholder="https://your-photo.jpg"
                  onChange={(event) => setPhotoUrl(event.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="field-label" htmlFor="age">Age</label>
                <input
                  id="age"
                  type="number"
                  value={age}
                  className="field-control"
                  min="18"
                  max="100"
                  onChange={(event) => setAge(event.target.value)}
                />
              </div>
              <div className="form-field">
                <label className="field-label" htmlFor="gender">Gender</label>
                <select
                  id="gender"
                  value={gender}
                  onChange={(event) => setGender(event.target.value)}
                  className="field-control"
                >
                  <option value="">Select</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="others">Others</option>
                </select>
              </div>
              <div className="form-field form-field-full">
                <label className="field-label" htmlFor="about">About you</label>
                <textarea
                  id="about"
                  className="field-control"
                  placeholder="What are you building or learning?"
                  value={about}
                  rows={4}
                  onChange={(event) => setAbout(event.target.value)}
                />
              </div>
              {error && <div className="form-error form-field-full" role="alert">{error}</div>}
              <div className="form-field form-field-full">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={saveProfile}
                  disabled={loading}
                >
                  {loading ? <><span className="spinner" /> Saving changes</> : "Save profile"}
                </button>
              </div>
            </div>
          </div>

          <aside className="surface-card profile-preview" aria-label="Profile preview">
            <p className="preview-label">Profile preview</p>
            <div className="preview-card">
              <img src={previewImage} alt="Profile preview" className="preview-photo" />
              <div className="preview-content">
                <h2 className="person-name">{firstName} {lastName}</h2>
                {(age || gender) && <p className="person-meta">{[age, gender].filter(Boolean).join(" · ")}</p>}
                {about && <p className="person-about">{about}</p>}
                {user.skills?.length > 0 && (
                  <>
                    <p className="section-label">Skills</p>
                    <div className="skill-list">
                      {user.skills.map((skill, index) => (
                        <span className="skill-chip" key={`${skill}-${index}`}>{skill}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
          </aside>
        </div>
      </section>

      {showToast && <div className="toast-success" role="status">Profile saved successfully</div>}
    </>
  );
};

export default EditProfile;
