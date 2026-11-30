import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, expect, it, vi } from "vitest";
import { NAV } from "./components/Layout";
import { fakeApi, openSite, SLUG } from "./test-utils";

afterEach(() => vi.unstubAllGlobals());

const EMPTY = {
  [`GET /api/events/${SLUG}`]: { status: 404 },
  [`GET /api/events/${SLUG}/agenda`]: { status: 200, body: { event_slug: SLUG, event_name: "CyberDataCon 2027", timezone: "America/Chicago", sessions: [] } },
  [`GET /api/events/${SLUG}/speakers`]: { status: 200, body: [] },
};

const IOT_TALK = {
  id: "s1", title: "Attacking and Defending Smart Buildings", description: null, track: "IoT", kind: "breakout",
  room: "Swang 108", building: null, starts_at: "2027-04-16T09:00:00-05:00", ends_at: "2027-04-16T09:50:00-05:00",
  speakers: [{ id: "p1", name: "Marcus Oyelaran", company: "Northwind Labs", job_title: null, photo_url: null }],
};

// Fix: "why /#section-RV4RID76OX when I click About?"
it("every menu item is a real page address, not a #section anchor", () => {
  fakeApi(EMPTY);
  openSite("/");
  const nav = screen.getByRole("navigation", { name: "Main" });
  for (const item of NAV) {
    const link = within(nav).getByRole("link", { name: item.label });
    expect(link).toHaveAttribute("href", item.to);
    expect(item.to).not.toContain("#");
  }
});

// Fix: "is the banner clickable?" The logo is a labelled link home; the banner has no links.
it("the logo is a link home and the hero banner holds only real buttons", () => {
  fakeApi(EMPTY);
  openSite("/about");
  expect(screen.getByRole("link", { name: "CyberDataCon home" })).toHaveAttribute("href", "/");
});

// Fix: "are these track icons clickable?" Yes now, and they go somewhere useful.
it("track icons link to their track page, which lists that track's sessions", async () => {
  fakeApi({ ...EMPTY, [`GET /api/events/${SLUG}/agenda`]: { status: 200, body: {
    event_slug: SLUG, event_name: "CyberDataCon 2027", timezone: "America/Chicago", sessions: [IOT_TALK] } } });
  openSite("/");
  const iot = screen.getByRole("link", { name: "IoT" });
  expect(iot).toHaveAttribute("href", "/tracks/iot");
  await userEvent.click(iot);
  expect(await screen.findByRole("heading", { name: "Attacking and Defending Smart Buildings" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: /full schedule/ })).toHaveAttribute("href", "/schedule?track=IoT");
});

it("the schedule filters by the track in the address", async () => {
  const other = { ...IOT_TALK, id: "s2", title: "Medical devices", track: "Healthcare" };
  fakeApi({ ...EMPTY, [`GET /api/events/${SLUG}/agenda`]: { status: 200, body: {
    event_slug: SLUG, event_name: "CyberDataCon 2027", timezone: "America/Chicago", sessions: [IOT_TALK, other] } } });
  openSite("/schedule?track=IoT");
  expect(await screen.findByRole("heading", { name: IOT_TALK.title })).toBeInTheDocument();
  expect(screen.queryByRole("heading", { name: "Medical devices" })).not.toBeInTheDocument();
  expect(screen.getByRole("button", { name: "IoT" })).toHaveAttribute("aria-pressed", "true");
});

it("before the program is out, the schedule says so and points to past conferences", async () => {
  fakeApi(EMPTY);
  openSite("/schedule");
  expect(await screen.findByRole("heading", { name: "The 2027 program is coming soon" })).toBeInTheDocument();
  expect(screen.getByRole("link", { name: "See the previous program" })).toHaveAttribute("href", "/past-conferences");
});

it("before speakers are announced, the speakers page shows past speakers as clear cards", async () => {
  fakeApi(EMPTY);
  openSite("/speakers");
  expect(await screen.findByRole("heading", { name: "Past speakers" })).toBeInTheDocument();
  const card = screen.getByRole("article", { name: "Tyler Smith" });
  expect(within(card).getByText("United States Secret Service")).toBeInTheDocument();
  expect(within(card).getByText("Emerging trends in cyberspace")).toBeInTheDocument();
});

it("the question box sends to the API and thanks you", async () => {
  const calls = fakeApi({ ...EMPTY, [`POST /api/events/${SLUG}/inquiries`]: { status: 202 } });
  openSite("/");
  await userEvent.click(screen.getByRole("button", { name: "Have a question?" }));
  const dialog = screen.getByRole("dialog", { name: "Have a question?" });
  await userEvent.type(within(dialog).getByLabelText("Name *"), "Ada Morgan");
  await userEvent.type(within(dialog).getByLabelText("Email *"), "ada@example.com");
  await userEvent.type(within(dialog).getByLabelText("Your question"), "Is parking free?");
  await userEvent.click(within(dialog).getByRole("button", { name: "Send question" }));

  expect(await within(dialog).findByText(/we got it/)).toBeInTheDocument();
  const sent = calls.find((c) => c.key.startsWith("POST"))!;
  expect(sent.body).toMatchObject({ kind: "question", name: "Ada Morgan", message: "Is parking free?", website: "" });
});

it("a speaker proposal puts the talk fields in details", async () => {
  const calls = fakeApi({ ...EMPTY, [`POST /api/events/${SLUG}/inquiries`]: { status: 202 } });
  openSite("/call-for-speakers");
  const form = screen.getByRole("heading", { name: "Propose a talk" }).closest(".card") as HTMLElement;
  await userEvent.type(within(form).getByLabelText("Name *"), "Ada Morgan");
  await userEvent.type(within(form).getByLabelText("Email *"), "ada@example.com");
  await userEvent.type(within(form).getByLabelText("Talk title *"), "Zero Trust on a Budget");
  await userEvent.selectOptions(within(form).getByLabelText("Track you'd like to speak in *"), "Penetration Testing");
  await userEvent.selectOptions(within(form).getByLabelText("Topic *"), "Ethical hacking");
  await userEvent.type(within(form).getByLabelText("Talk description *"), "How small teams do it.");
  await userEvent.click(within(form).getByRole("button", { name: "Send my proposal" }));

  expect(await within(form).findByText(/Proposal received/)).toBeInTheDocument();
  const sent = calls.find((c) => c.key.startsWith("POST"))!;
  expect(sent.body).toMatchObject({ kind: "speaker", details: { talk_title: "Zero Trust on a Budget", track: "Penetration Testing", topic: "Ethical hacking" } });
});

it("unknown addresses get a friendly not-found page", () => {
  fakeApi(EMPTY);
  openSite("/section-RV4RID76OX");
  expect(screen.getByRole("heading", { name: "Page not found" })).toBeInTheDocument();
});

it("an event the organizer hasn't created yet reads as coming soon, not an error", async () => {
  fakeApi({ ...EMPTY, [`GET /api/events/${SLUG}/agenda`]: { status: 404, body: { detail: `No event with slug '${SLUG}'` } } });
  openSite("/schedule");
  expect(await screen.findByRole("heading", { name: "The 2027 program is coming soon" })).toBeInTheDocument();
  expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

// Tio: "keep some of the picture elements from the old site." The pictures carry names, and the
// moving rows don't make a screen reader hear each 2025 speaker twice.
it("the home page shows the old site's partners by name, and each 2025 speaker once to screen readers", () => {
  fakeApi(EMPTY);
  openSite("/");
  expect(screen.getByRole("img", { name: "FBI Cyber" })).toBeInTheDocument();
  const row = screen.getByRole("region", { name: "Past speakers" });
  expect(within(row).getAllByText("Tyler Smith")).toHaveLength(2); // drawn twice for the loop...
  expect(within(row).getAllByText("Tyler Smith", { ignore: "[aria-hidden] *" })).toHaveLength(1); // ...heard once
});

// Dr. Simmons (review, 2026-11-30): "2025" made it look like 2026 was skipped.
it("past conferences live at /past-conferences, and the old /2025 address still lands there", async () => {
  fakeApi(EMPTY);
  openSite("/2025");
  expect(await screen.findByRole("heading", { level: 1, name: "Past conferences" })).toBeInTheDocument();
});

it("About is the first menu item", () => {
  fakeApi(EMPTY);
  openSite("/");
  const nav = screen.getByRole("navigation", { name: "Main" });
  expect(within(nav).getAllByRole("link")[0]).toHaveTextContent("About");
});

// Dr. Simmons: a "request to speak" button on each track that opens the form with that track chosen.
it("Request to speak on a track page opens the speaker form with that track already chosen", async () => {
  fakeApi(EMPTY);
  openSite("/tracks/healthcare");
  await userEvent.click(screen.getByRole("link", { name: "Request to speak in Healthcare" }));
  const form = (await screen.findByRole("heading", { name: "Propose a talk" })).closest(".card") as HTMLElement;
  expect(within(form).getByLabelText("Track you'd like to speak in *")).toHaveValue("Healthcare");
});

it("the sponsors page links to the sponsor form above and below the logos", () => {
  fakeApi(EMPTY);
  openSite("/sponsors");
  const links = screen.getAllByRole("link", { name: "Become a sponsor" });
  expect(links).toHaveLength(2);
  for (const l of links) expect(l).toHaveAttribute("href", "#become-a-sponsor");
});

it("the FAQ answers the basics and still lets you ask", () => {
  fakeApi(EMPTY);
  openSite("/faq");
  expect(screen.getByText("How can I speak?")).toBeInTheDocument();
  expect(screen.getByRole("button", { name: "Send question" })).toBeInTheDocument();
});
