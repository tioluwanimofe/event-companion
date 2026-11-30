import { Link } from "react-router";
import { about } from "../content";
import { usePageMeta } from "../usePageMeta";

export default function AboutPage() {
  usePageMeta("About", about.intro);
  return (
    <section className="section section--narrow">
      <h1>About CyberDataCon</h1>
      <p className="lead">{about.intro}</p>
      <div className="stack">
        {about.points.map((p) => (
          <div key={p.title} className="card"><h2>{p.title}</h2><p>{p.text}</p></div>
        ))}
      </div>
      <p>{about.host}</p>
      <div className="row">
        <Link className="button button--hot" to="/tickets">Get tickets</Link>
        <Link className="button button--ghost" to="/past-conferences">Look back at previous conferences</Link>
      </div>
    </section>
  );
}
