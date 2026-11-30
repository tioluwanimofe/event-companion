import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { config, IMG, site } from "../content";
import { QuestionWidget } from "./QuestionWidget";
import { Wordmark } from "./Wordmark";

// 🧠 Real page addresses: /about, /schedule, /speakers... instead of the old
// "/#section-RV4RID76OX". You can bookmark them, share them, and see where you are.
export const NAV = [
  { to: "/about", label: "About" }, // Dr. Simmons: About comes first
  { to: "/schedule", label: "Schedule" },
  { to: "/speakers", label: "Speakers" },
  { to: "/tracks", label: "Tracks" },
  { to: "/sponsors", label: "Sponsors" },
  { to: "/location", label: "Location" },
  { to: "/call-for-speakers", label: "Call for speakers" },
];

/** A new page starts at the top, like a normal website (React Router doesn't do this for you). */
function useScrollToTopOnNavigate(onNavigate: () => void) {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo?.(0, 0);
    onNavigate();
  }, [pathname]); // only when the page changes
}

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  useScrollToTopOnNavigate(() => setMenuOpen(false));

  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <div className="header__inner">
          {/* The logo IS a link (home), and it looks like one when you hover or focus it. */}
          <Link to="/" className="header__logo" aria-label={`${site.name} home`}>
            <img className="header__mark" src={`${IMG}logo-cyberdatacon-mark.png`} alt="" width={36} height={36} />
            <Wordmark />
          </Link>
          <button className="menu-button" type="button" aria-expanded={menuOpen} aria-controls="site-nav"
            onClick={() => setMenuOpen(!menuOpen)}>
            {menuOpen ? "Close" : "Menu"}
          </button>
          <nav id="site-nav" className={`nav ${menuOpen ? "nav--open" : ""}`} aria-label="Main">
            {NAV.map((item) => (
              <NavLink key={item.to} to={item.to} className="nav__link">{item.label}</NavLink>
            ))}
            <Link to="/tickets" className="button button--hot nav__cta">Get tickets</Link>
          </nav>
        </div>
      </header>

      <main id="main" className="main">
        <Outlet />
      </main>

      <footer className="footer">
        <div className="footer__inner">
          <div>
            <Wordmark />
            <p className="fineprint">{site.pitch}</p>
            <p className="fineprint">{site.venueShort}</p>
          </div>
          <nav aria-label="Footer">
            <ul className="footer__links">
              {NAV.map((item) => <li key={item.to}><Link to={item.to}>{item.label}</Link></li>)}
              <li><Link to="/faq">FAQ</Link></li>
              <li><Link to="/contact">Contact</Link></li>
              <li><Link to="/past-conferences">Past conferences</Link></li>
              <li><a href={config.appUrl}>Event Companion app</a></li>
            </ul>
          </nav>
        </div>
        <p className="footer__copy fineprint">© {new Date().getFullYear()} CyberDataCon · Lipscomb University</p>
      </footer>

      <QuestionWidget />
    </>
  );
}
