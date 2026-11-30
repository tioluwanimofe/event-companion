import { Link, Route, Routes } from "react-router";
import { Layout } from "./components/Layout";
import AboutPage from "./pages/AboutPage";
import ArchivePage from "./pages/ArchivePage";
import CallForSpeakersPage from "./pages/CallForSpeakersPage";
import ContactPage from "./pages/ContactPage";
import HomePage from "./pages/HomePage";
import LocationPage from "./pages/LocationPage";
import SchedulePage from "./pages/SchedulePage";
import SpeakersPage from "./pages/SpeakersPage";
import SponsorsPage from "./pages/SponsorsPage";
import TicketsPage from "./pages/TicketsPage";
import TrackPage from "./pages/TrackPage";
import TracksPage from "./pages/TracksPage";
import { usePageMeta } from "./usePageMeta";

// Every page of the website, each at its own address.
export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="schedule" element={<SchedulePage />} />
        <Route path="speakers" element={<SpeakersPage />} />
        <Route path="tracks" element={<TracksPage />} />
        <Route path="tracks/:slug" element={<TrackPage />} />
        <Route path="sponsors" element={<SponsorsPage />} />
        <Route path="location" element={<LocationPage />} />
        <Route path="call-for-speakers" element={<CallForSpeakersPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="tickets" element={<TicketsPage />} />
        <Route path="contact" element={<ContactPage />} />
        <Route path="2025" element={<ArchivePage />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}

function NotFound() {
  usePageMeta("Page not found");
  return (
    <section className="section">
      <h1>Page not found</h1>
      <p>That page doesn't exist, or it moved when the site was rebuilt.</p>
      <Link className="button" to="/">Go to the home page</Link>
    </section>
  );
}
