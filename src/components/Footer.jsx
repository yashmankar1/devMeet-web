import { Link } from "react-router-dom";

const Footer = () => (
  <footer className="footer">
    <div className="footer-inner">
      <span className="footer-brand">© {new Date().getFullYear()} DevMeet</span>
      <nav className="footer-links" aria-label="Footer navigation">
        <Link to="/privacy-policy">Privacy</Link>
        <Link to="/terms">Terms</Link>
        <Link to="/contact">Contact</Link>
      </nav>
    </div>
  </footer>
);

export default Footer;
