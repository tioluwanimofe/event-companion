import { render, screen } from "@testing-library/react";
import { fireEvent } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Avatar, initials } from "./Avatar";
import { SessionCard } from "./SessionCard";
import { SpeakerCard } from "./SpeakerCard";
import type { AgendaSession } from "../types";

describe("initials", () => {
  it("skips titles and uses first + last name", () => {
    expect(initials("Dr. Chris Simmons")).toBe("CS");
    expect(initials("Madonna")).toBe("M");
    expect(initials("")).toBe("?");
  });
});

describe("Avatar", () => {
  it("falls back to initials when the photo link is broken", () => {
    const { container } = render(<Avatar name="Tyler Smith" photoUrl="https://x.example/broken.jpg" />);
    fireEvent.error(container.querySelector("img")!);
    expect(screen.getByText("TS")).toBeInTheDocument();
  });
});

const TALK: AgendaSession = {
  id: "s1", title: "Securing Connected Medical Devices", description: null, track: "Healthcare",
  kind: "breakout", room: "Ezell 301", building: "Ezell Center",
  starts_at: "2027-04-16T09:00:00-05:00", ends_at: "2027-04-16T09:50:00-05:00",
  speakers: [{ id: "p1", name: "Priya Raman", company: "Meridian Health", job_title: "Director", photo_url: null }],
};

describe("SessionCard", () => {
  it("shows time in the event's zone, room, track and who is speaking", () => {
    render(<SessionCard session={TALK} timeZone="America/Chicago" now={new Date("2027-04-16T08:00:00-05:00")} />);
    expect(screen.getByText("9:00 AM – 9:50 AM")).toBeInTheDocument();
    expect(screen.getByText("Ezell 301, Ezell Center")).toBeInTheDocument();
    expect(screen.getByText("Healthcare")).toBeInTheDocument();
    expect(screen.getByText("Priya Raman")).toBeInTheDocument();
  });

  it("marks the session happening now", () => {
    render(<SessionCard session={TALK} timeZone="America/Chicago" now={new Date("2027-04-16T09:10:00-05:00")} />);
    expect(screen.getByText("Happening now")).toBeInTheDocument();
  });
});

describe("SpeakerCard", () => {
  it("reads face, name, role, then the talk with its time and room", () => {
    render(<SpeakerCard timeZone="America/Chicago" speaker={{
      id: "p1", name: "Priya Raman", job_title: "Director", company: "Meridian Health", photo_url: null,
      bio: "Tests devices.", sessions: [{ id: "s1", title: TALK.title, track: "Healthcare", room: "Ezell 301", starts_at: TALK.starts_at }],
    }} />);
    expect(screen.getByRole("heading", { name: "Priya Raman" })).toBeInTheDocument();
    expect(screen.getByText("Meridian Health")).toBeInTheDocument();
    expect(screen.getByText("9:00 AM · Ezell 301")).toBeInTheDocument();
    expect(screen.getByText("Read bio")).toBeInTheDocument();
  });
});
