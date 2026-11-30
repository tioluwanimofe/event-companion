// Everything on the website that is NOT live event data.
//
// 🧠 The rule (ADR 0007): if the Event Companion app also needs it (agenda, speakers,
// sponsors, booths), it comes from the API, so it's typed in ONE place by the
// organizer and both the site and the app show it. Marketing copy, the tracks'
// descriptions and last year's archive never change during the event, so they
// live here as plain typed data. Editing copy = editing this file.

/** Settings that differ between your PC and the live site (see .env.example). */
export const config = {
  eventSlug: (import.meta.env.VITE_EVENT_SLUG as string | undefined) ?? "cyberdatacon-2027",
  // A build on someone's PC (npx netlify deploy) doesn't read netlify.toml, so the live
  // fallback lives here too: the app's real address until app.cyberdatacon.com exists.
  appUrl: (import.meta.env.VITE_APP_URL as string | undefined)
    ?? (import.meta.env.PROD ? "https://cyberdatacon-companion.netlify.app" : "http://localhost:5173"),
  // Registration stays in Dr. Simmons's CRM for now (requirements, 2026-10-05).
  ticketsUrl: "https://www.cyberdatacon.com/order-form36453254",
};

/** Pictures from the original cyberdatacon.com (site/public/images/old-site, see MANIFEST.md). */
export const IMG = "/images/old-site/";

export const site = {
  name: "CyberDataCon",
  edition: "CyberDataCon 2027",
  tagline: "The Awakening",
  pitch: "Cybersecurity and data analytics, together in one executive-level conference.",
  // Shown until the organizer creates the event with a real date in the API
  whenFallback: "April 2027 · exact date coming soon",
  venueShort: "Lipscomb University, Nashville",
};

export const venue = {
  name: "Lipscomb University",
  building: "Swang Business Center",
  street: "1 University Park Dr.",
  city: "Nashville, TN 37204",
  mapsUrl: "https://www.google.com/maps/search/?api=1&query=Swang+Business+Center+Lipscomb+University+Nashville",
  // Where things happened in 2025. The 2027 rooms come from the live agenda.
  buildings: [
    { name: "Swang Business Center", rooms: "Welcome and breakouts: Swang 108, Swang 208" },
    { name: "Ezell Center", rooms: "Breakouts in Ezell 301, the panel in Ezell Chapel" },
    { name: "Bennett and the Student Center", rooms: "Lunch and the lunchtime keynote" },
  ],
};

export interface Track {
  slug: string;
  name: string;
  /** Other spellings the agenda sheet might use for this track */
  aliases: string[];
  blurb: string;
  /** The original site's icon for this track */
  badge: string;
  /** A photo for the track page, where the old site had one */
  photo?: string;
}

export const tracks: Track[] = [
  { slug: "healthcare", badge: `${IMG}track-healthcare.png`, photo: `${IMG}industry-healthcare.jpeg`, name: "Healthcare", aliases: ["Health Care"],
    blurb: "Patient data, connected medical devices and the attacks that target hospitals. How healthcare teams stay secure and compliant." },
  { slug: "iot", badge: `${IMG}track-iot.png`, photo: `${IMG}industry-iot-city.jpg`, name: "IoT", aliases: ["Internet of Things"],
    blurb: "Billions of small connected devices, most of them never patched. Securing sensors, smart buildings and the networks they sit on." },
  { slug: "mobile-security", badge: `${IMG}track-mobile-security.png`, photo: `${IMG}industry-mobile-security.jpg`, name: "Mobile Security", aliases: ["Mobile"],
    blurb: "The phone in your pocket holds your bank, your email and your company's data. App security, device management and mobile threats." },
  { slug: "blockchain", badge: `${IMG}track-blockchain.png`, name: "Blockchain", aliases: [],
    blurb: "Beyond the hype: where distributed ledgers actually help security and data integrity, and the scams that ride on crypto." },
  { slug: "penetration-testing", badge: `${IMG}track-penetration-testing.png`, name: "Penetration Testing", aliases: ["Pen Testing", "Pentesting", "Red Team"],
    blurb: "Thinking like an attacker. Red-team practice, tools and techniques for finding weaknesses before someone else does." },
  { slug: "cyber-education", badge: `${IMG}track-cyber-education.png`, name: "Cyber Education", aliases: ["Education"],
    blurb: "Growing the next generation of defenders: teaching, training, careers and the path into cybersecurity." },
];

/** Does an agenda session's track (as typed in the sheet) belong to this track? */
export function isTrack(track: Track, value: string | null): boolean {
  if (!value) return false;
  const v = value.trim().toLowerCase();
  return [track.name, ...track.aliases].some((n) => n.toLowerCase() === v);
}

export const about = {
  intro:
    "CyberDataCon brings security practitioners, researchers, students and employers together at Lipscomb University in Nashville for one packed day of talks, panels and career conversations.",
  points: [
    { title: "Two fields, one room", text: "Security teams and data teams usually go to different conferences. Here they hear the same talks and solve the same problems." },
    { title: "Practitioners on stage", text: "Speakers come from federal agencies, industry and universities, and they talk about what they actually do." },
    { title: "Careers built in", text: "Career booths run through lunch. Scan a booth's code with the Event Companion app to share your profile in one tap." },
  ],
  host: "Hosted at Lipscomb University by Dr. Chris Simmons, School of Computing.",
};

export const callForSpeakers = {
  status: "The 2027 call for speakers is open. Dates for 2027 will be announced soon.",
  formats: [
    { name: "Breakout session", length: "25 minutes" },
    { name: "Tool training", length: "45 minutes" },
    { name: "Opening and keynote", length: "20 or 30 minutes" },
  ],
  topics: [
    "Emerging cyber threats", "Healthcare security", "IoT and mobile security", "Blockchain innovations",
    "Penetration testing techniques", "AI in cybersecurity", "Ethical hacking", "Regulations and compliance",
  ],
  idealSpeaker: [
    "Experienced and engaging", "A passionate expert", "A collaborative partner",
    "Accessible and approachable", "An advocate for security and data privacy", "Interested in a long-term partnership",
  ],
};

// ---- Archive: CyberDataCon 2025 ---------------------------------------------
// Kept on the site (not in the database) because it is history: it will never be
// scanned, filtered or changed. Photos are the original site's, saved in public/images/old-site.


export interface PastSpeaker {
  id: string;
  name: string;
  job_title: string;
  company: string;
  topic: string;
  photo_url: string | null;
}

export const past2025 = {
  date: "Friday, September 26, 2025",
  speakers: [
    { id: "simmons", name: "Dr. Chris Simmons", job_title: "Associate Professor, School of Computing", company: "Lipscomb University", topic: "Host", photo_url: `${IMG}speaker-chris-simmons.jpeg` },
    { id: "nordstrom", name: "Dr. Steve Nordstrom", job_title: "Associate Dean, School of Computing", company: "Lipscomb University", topic: "Welcome", photo_url: `${IMG}speaker-steve-nordstrom.jpeg` },
    { id: "shandilya", name: "Dr. Vivek Shandilya", job_title: "Assistant Professor, Computer Science", company: "Bowie State University", topic: "Smart recommendation systems", photo_url: `${IMG}speaker-vivek-shandilya.jpeg` },
    { id: "ferebee", name: "Dr. Denise Ferebee", job_title: "Associate Professor, Computer Science", company: "Rust College", topic: "Public interest technology", photo_url: `${IMG}speaker-denise-ferebee.jpeg` },
    { id: "smith", name: "Tyler Smith", job_title: "Network Intrusion Forensics Analyst", company: "United States Secret Service", topic: "Emerging trends in cyberspace", photo_url: `${IMG}speaker-tyler-smith.jpeg` },
    { id: "elmessiry", name: "Dr. Adel ELMessiry", job_title: "President and Co-Founder", company: "AlphaFin, Inc.", topic: "Artificial social engineering", photo_url: `${IMG}speaker-adel-elmessiry.jpg` },
    { id: "wagner", name: "Dave Wagner", job_title: "Associate Managing Director", company: "Kroll", topic: "High-stakes intrusions", photo_url: `${IMG}speaker-dave-wagner.jpeg` },
    { id: "thornton", name: "Bryan F. Thornton", job_title: "Director", company: "Net Reactions, LLC", topic: "Forensic science", photo_url: `${IMG}speaker-bryan-thornton.jpg` },
    { id: "davis", name: "Darius Davis", job_title: "Founder and President", company: "Kascade Security, Inc.", topic: "Red team activities", photo_url: `${IMG}speaker-darius-davis.jpeg` },
    { id: "rousseau", name: "Derek Rousseau", job_title: "Special Agent", company: "FBI", topic: "Sextortion, phishing, crypto scams and ransomware", photo_url: `${IMG}speaker-derek-rousseau-fbi-cyber-logo.png` },
    { id: "gray", name: "Madaleine Gray", job_title: "Associate Counsel", company: "NetJets", topic: "Data privacy", photo_url: `${IMG}speaker-madaleine-gray.jpeg` },
  ] satisfies PastSpeaker[],
  agenda: [
    { time: "8:30 AM", title: "Continental breakfast", room: "Swang open area" },
    { time: "9:00 AM", title: "Welcome", room: "Swang 208" },
    { time: "9:15 AM", title: "Cyber Defense NextGen", room: "Swang 208" },
    { time: "9:30 AM", title: "Entrepreneurship in cybersecurity", room: "Ezell 301" },
    { time: "10:30 AM", title: "AI impacts on cybersecurity: a practitioner's take", room: "Ezell 301" },
    { time: "12:00 PM", title: "Lunch", room: "Student Center, 1st and 2nd floors" },
    { time: "12:00 PM", title: "Keynote: Det. Cody Thomas", room: "Bennett, 2nd floor lounge" },
    { time: "12:00 PM", title: "Career booths (until 2 PM)", room: "3rd floor" },
    { time: "12:30 PM", title: "Cybersecurity panel", room: "Ezell Chapel" },
    { time: "1:15 PM", title: "Intrasector investment profile optimization", room: "Swang 108" },
    { time: "2:10 PM", title: "Public interest technology", room: "Swang 108" },
    { time: "3:00 PM", title: "Closing", room: "Swang 108" },
    { time: "3:30 PM", title: "Networking", room: "Swang 108" },
  ],
};

/** The organizations whose logos were on the original site's Sponsors section. */
export const pastSponsors = [
  { name: "Smart Seat and the Lipscomb University School of Computing", logo: `${IMG}sponsor-smart-seat-lipscomb-computing.jpeg` },
  { name: "FBI Cyber", logo: `${IMG}sponsor-fbi-cyber.png` },
  { name: "Cybersecurity Awareness Month", logo: `${IMG}sponsor-cybersecurity-awareness-month.png` },
  { name: "National Cybersecurity Alliance", logo: `${IMG}sponsor-national-cybersecurity-alliance.png` },
];

/** "Our ideal speaker is…" icons from the original call-for-speakers page, same order as callForSpeakers.idealSpeaker. */
export const idealSpeakerIcons = [
  `${IMG}ideal-speaker-experienced-engaging.png`, `${IMG}ideal-speaker-passionate-expert.png`,
  `${IMG}ideal-speaker-collaborative-partner.png`, `${IMG}ideal-speaker-accessible-approachable.png`,
  `${IMG}ideal-speaker-privacy-advocate.png`, `${IMG}ideal-speaker-long-term-partner.png`,
];
