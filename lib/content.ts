// The public content for Phase 4 lives here. Phase 5 will replace these
// read-only records with database queries without changing the page designs.
export const club = {
  name: "Vachan",
  title: "Vachan — The Speakers’ Club of KMIT",
  college: "Keshav Memorial Institute of Technology",
  instagram: "https://www.instagram.com/vachan.official/",
};

export const categories = [
  "Public speaking",
  "Debate",
  "Quiz",
  "Workshop",
  "Ideation",
  "MUN",
  "Group discussion",
  "Club meeting",
] as const;
export type Category = (typeof categories)[number];
export type ClubEvent = {
  slug: string;
  name: string;
  month: string;
  category: Category;
  description: string;
  skills: string[];
  color: string;
  alternate?: boolean;
  status?: "projected" | "completed";
  eventDate?: string | null;
  venue?: string;
  poster?: string | null;
  accepting?: boolean;
  schedule?: string;
  participation?: string;
  highlights?: string[];
  cover?: string | null;
};

export const events: ClubEvent[] = [
  {
    slug: "impromptu-pitching",
    name: "Impromptu Pitching",
    month: "November",
    category: "Public speaking",
    description:
      "Participants receive a product or idea on the spot and deliver a concise, persuasive pitch. Develop quick thinking, creativity and the ability to communicate value under pressure.",
    skills: ["Quick thinking", "Persuasion", "Creativity"],
    color: "#d98779",
  },
  {
    slug: "jeopardy",
    name: "Jeopardy",
    month: "December",
    category: "Quiz",
    description:
      "A quiz-style competition using a 5 × 5 game board. A college-themed edition encourages teamwork, quick recall and friendly competition.",
    skills: ["Teamwork", "Quick recall", "General knowledge"],
    color: "#e8aa62",
  },
  {
    slug: "devils-advocate",
    name: "Devil’s Advocate",
    month: "January",
    category: "Debate",
    description:
      "Speakers are assigned a challenging or unpopular viewpoint and must defend it with little preparation time. Develop reasoning, adaptability and confidence in handling opposing perspectives.",
    skills: ["Reasoning", "Adaptability", "Confidence"],
    color: "#d4af37",
  },
  {
    slug: "debate-relay",
    name: "Debate Relay",
    month: "February",
    category: "Debate",
    description:
      "Two teams compete in a fast-paced debate, sending one pair of speakers at a time. Only the opening pair knows the topic; each pair briefs the next during a short handover, which increases by ten seconds each round.",
    skills: ["Debate", "Active listening", "Teamwork"],
    color: "#80ac91",
  },
  {
    slug: "shark-tank",
    name: "Shark Tank",
    month: "March",
    category: "Public speaking",
    description:
      "Participants pitch innovative business ideas or products to a panel acting as investors in an educational mock pitch. They communicate value, respond to questions and demonstrate the idea’s potential.",
    skills: ["Pitching", "Communication", "Problem solving"],
    color: "#79a6cf",
  },
  {
    slug: "the-bluff-room",
    name: "The Bluff Room",
    month: "April",
    category: "Public speaking",
    description:
      "Speakers present claims or short stories while concealing whether they are truthful. The audience questions them and identifies the bluff, building persuasive delivery, observation and critical listening.",
    skills: ["Delivery", "Observation", "Critical listening"],
    color: "#ae91cf",
  },
  {
    slug: "communication-workshop",
    name: "Communication & Body Language Workshop",
    month: "May / Alternate",
    category: "Workshop",
    description:
      "An interactive workshop on verbal and non-verbal communication, including posture, gestures, eye contact, voice modulation and active listening. Practise techniques for clearer, more confident communication.",
    skills: ["Body language", "Voice modulation", "Listening"],
    color: "#b7a0ca",
    alternate: true,
  },
  {
    slug: "ideathon",
    name: "Ideathon",
    month: "Alternate",
    category: "Ideation",
    description:
      "A collaborative brainstorming event where participants identify real-world problems and develop creative, practical solutions. Teams present ideas to a panel, focusing on clarity, feasibility and impact.",
    skills: ["Creativity", "Collaboration", "Presentation"],
    color: "#aa9bc9",
    alternate: true,
  },
];

export const primaryNav = [
  { href: "/about", label: "About" },
  { href: "/events", label: "Events" },
  { href: "/indradhanush", label: "Indradhanush" },
  { href: "/legacy", label: "Legacy" },
];
export const exploreNav = [
  { href: "/team", label: "Our team" },
  { href: "/gallery", label: "Gallery" },
  { href: "/ideas", label: "Idea Box" },
  { href: "/first-years", label: "First-year corner" },
  { href: "/announcements", label: "Announcements" },
  { href: "/contact", label: "Contact" },
];
