import { useSearchParams } from "react-router";
import { InquiryForm } from "../components/InquiryForm";
import { usePageMeta } from "../usePageMeta";

// /contact asks a question; /contact?updates=1 signs you up for 2027 news.
export default function ContactPage() {
  const [params] = useSearchParams();
  const updates = params.has("updates");
  usePageMeta(updates ? "Get 2027 updates" : "Contact");
  return (
    <section className="section section--narrow">
      <h1>{updates ? "Get 2027 updates" : "Contact us"}</h1>
      <p className="lead">
        {updates ? "Be the first to hear when the date, speakers and tickets are announced."
                 : "Questions about tickets, sessions, sponsoring or the app? Send them here and the organizers will reply by email."}
      </p>
      <div className="card form-card">
        {updates ? (
          <InquiryForm key="updates" kind="updates" submitLabel="Keep me posted" askMessage={false}
            done={<><strong>You're on the list.</strong> We'll email you when 2027 details are out.</>} />
        ) : (
          <InquiryForm key="question" kind="question" submitLabel="Send" askPhone messageLabel="Your question"
            done={<><strong>Thanks, we got it.</strong> We'll reply by email soon.</>} />
        )}
      </div>
    </section>
  );
}
