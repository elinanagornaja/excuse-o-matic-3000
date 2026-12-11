// All the categories, intensity levels, and excuse content live here.

export const CATEGORIES = [
  { id: "meeting", emoji: "💼", label: "Being late to a meeting" },
  { id: "wfh", emoji: "🏠", label: "Working from home" },
  { id: "deadline", emoji: "📅", label: "Missing a deadline" },
  { id: "social", emoji: "🎉", label: "Skipping a social event" },
  { id: "sleep", emoji: "🛌", label: "Oversleeping" },
  { id: "random", emoji: "🤷", label: "Random excuse" },
] as const;

export const INTENSITIES = [
  { id: "believable", emoji: "😇", label: "Believable" },
  { id: "suspicious", emoji: "🤔", label: "Suspicious" },
  { id: "ridiculous", emoji: "🤪", label: "Absolutely Ridiculous" },
] as const;

export type Category = (typeof CATEGORIES)[number]["id"];
export type ExcuseCategory = Exclude<Category, "random">;
export type Intensity = (typeof INTENSITIES)[number]["id"];

export interface Excuse {
  id: string;
  category: ExcuseCategory;
  intensity: Intensity;
  text: string;
}

export interface Ratings {
  believability: number; // 0-100
  creativity: number; // 0-100
  bossBelieves: number; // 0-100
}

// Content: 5 believable + 5 suspicious + 6 ridiculous per category (16 total).
const EXCUSE_TEXT: Record<ExcuseCategory, Record<Intensity, string[]>> = {
  meeting: {
    believable: [
      "My train was delayed by a signal failure just outside the station, and the next one was 25 minutes behind.",
      "I got stuck in a lift between floors 3 and 4 for about ten minutes. Facilities is aware.",
      "I was on a client call that ran long, and I didn't want to hang up mid-sentence.",
      "The room booking system double-booked the meeting room, so I spent five minutes finding another one.",
      "An accident on the ring road brought traffic to a complete standstill in front of me.",
    ],
    suspicious: [
      "My calendar showed the meeting an hour later. I'm as confused as you are.",
      "I was 'just finishing one thing' for forty minutes, and that thing was a sandwich.",
      "The video link kept freezing, so I walked to the room in person. Then I walked back for my laptop charger.",
      "I stopped to help a stranger find a lost dog. The dog was not lost. The stranger was not sure.",
      "I was on my way, but the navigation app kept insisting I was in a different city.",
    ],
    ridiculous: [
      "I was ready for the meeting, but my cat scheduled an emergency performance review.",
      "A flock of geese blockaded the corridor and demanded a formal apology before I could pass.",
      "My office chair got promoted above me in the org chart and insisted on attending the meeting first.",
      "My reflection in the glass door refused to let me leave until we'd reviewed my Q3 agenda.",
      "I was briefly abducted by a very polite time-traveling vending machine that returned me four minutes after the meeting ended.",
      "A pigeon landed on my laptop and filed a complaint with HR about my posture.",
    ],
  },
  wfh: {
    believable: [
      "My home internet dropped right before the call, and the router needs a full reboot to come back.",
      "A delivery driver rang the doorbell during my presentation, and I had to sign for a very large box.",
      "My laptop battery died at 2pm and the charger is sitting on my desk at the office.",
      "A maintenance crew is drilling on the other side of my wall until 3pm.",
      "A software update installed itself and rebooted my laptop at the worst possible moment.",
    ],
    suspicious: [
      "My camera is broken. I'm not sure why my face looks like that either.",
      "I was in a 'quick' meeting with the laundry for three hours.",
      "My dog ate the power cable. He's not sorry, but I am.",
      "I was testing a new productivity app. It told me to take a nap, and I obeyed.",
      "I'm technically in a different time zone now. The clock on my wall is very confused.",
    ],
    ridiculous: [
      "My Wi-Fi router decided to pursue a career in acting and is currently unavailable for professional commitments.",
      "My sourdough starter went on a hunger strike, and I had to sit with it until it rose.",
      "My office chair filed a formal complaint about my posture, and I'm not allowed to type until it's resolved.",
      "A pigeon on my balcony has taken over my desk and is now the department's lead.",
      "My keyboard got offended that I only type the word 'synergy' and has stopped responding in protest.",
      "I accidentally joined a Zoom call from 1987 and have been asked to explain what a 'cloud' is.",
    ],
  },
  deadline: {
    believable: [
      "The client changed the requirements on Thursday evening, which reset the whole scope.",
      "I underestimated the testing time, and a critical bug showed up on the final day.",
      "I was waiting on sign-off from another team, and it arrived after the deadline.",
      "The colleague who owned the dependency went on leave unexpectedly, and nobody else had access.",
      "The file was ready, but the upload portal crashed three times in a row.",
    ],
    suspicious: [
      "I set a deadline reminder, then set a reminder for the reminder, and somehow neither went off.",
      "I was 95% done. The last 5% has been at 95% for four days.",
      "My to-do list was so well organized that I spent the whole week reorganizing it.",
      "I started on time. I just started on a different project.",
      "I was waiting for inspiration, and inspiration is on a three-week sabbatical.",
    ],
    ridiculous: [
      "My deadline was eaten by a very determined colony of ants, who have since unionized.",
      "The project file was taken hostage by a rogue spreadsheet demanding three cups of coffee and a formal apology.",
      "The printer started producing my report in a language I don't speak, and the final page came out as a haiku.",
      "The calendar app read 'due Friday' as 'due next Friday', then as 'due in the next lifetime'.",
      "Gravity briefly stopped working on my desk, and every page I printed floated out the window.",
      "A time-traveling intern went back a week and submitted the report to a different timeline.",
    ],
  },
  social: {
    believable: [
      "I've come down with a cold that is extremely contagious, and I'd be a terrible guest.",
      "I'm covering a shift at short notice and can't get out of it.",
      "I'm exhausted after a week of travel and need a quiet evening to recover.",
      "The babysitter cancelled, and I have nobody to look after the kids.",
      "My car broke down on the motorway, and I'm waiting for the tow truck.",
    ],
    suspicious: [
      "I'd love to come, but I'm already emotionally committed to this sofa.",
      "I'm in the middle of a documentary series, and the cliffhanger is unbearable.",
      "I accidentally RSVP'd to a different party on the same night. It was a party for my dentist.",
      "I did come, but I only stood near the snacks and waved occasionally.",
      "I'm sure I told you I was busy. I'm also sure you're a little bit relieved.",
    ],
    ridiculous: [
      "My pet hamster declared a national emergency, and I'm the only one authorized to hold the tiny flag.",
      "A pigeon has been hired to attend in my place, and I've been asked to write its speech.",
      "The invitation was delivered by a carrier pigeon who refused to take a reply, so I'm legally required to fly to Prague.",
      "My socks have gone on strike, and I'm not allowed to leave the house without them until they reach a settlement.",
      "I got trapped inside a shopping trolley that rolled accidentally into a different dimension.",
      "I'm the official guardian of the leftover pasta. I can't leave it unsupervised, especially now.",
    ],
  },
  sleep: {
    believable: [
      "My alarm went off, I hit snooze, and the next thing I knew it was 10:47.",
      "I set the alarm for PM instead of AM. It's a mistake I'm not proud of.",
      "A power cut at 3am reset my alarm clock to 12:00, and I didn't notice.",
      "I had a rough night's sleep, and my body refused to wake up before the sun came out.",
      "The clocks changed overnight, and my phone updated itself before my brain did.",
    ],
    suspicious: [
      "I was awake at 6am. I was awake with my eyes closed, which I believe counts.",
      "I set three alarms, and all three were set to 'Sunday'.",
      "I wasn't sleeping in. I was researching the optimal time to wake up, and the research took a while.",
      "I got up at seven, made coffee, and then sat back down. Then it was ten.",
      "I was up early, but I was busy lying in bed thinking about getting up.",
    ],
    ridiculous: [
      "At 6am a rogue cat sat on my chest and performed a ninety-minute opera, which I was too polite to interrupt.",
      "I was woken by a parliament of birds in my ceiling, and I had to pass a motion to adjourn.",
      "I accidentally set my alarm to lunar time, and it's been ringing on the moon all morning.",
      "My bed sank through the floor into the basement, and I'm waiting for maintenance to pull me out.",
      "I've been stuck in a time loop of the same Tuesday, and I've only just finished the thirteenth one.",
      "My duvet and I have an emotional bond, and it refuses to let go of me before 11am.",
    ],
  },
};

// Flatten the table into a list with stable ids like "meeting-believable-2".
const EXCUSES: Excuse[] = Object.entries(EXCUSE_TEXT).flatMap(([category, levels]) =>
  Object.entries(levels).flatMap(([intensity, texts]) =>
    texts.map((text, index) => ({
      id: `${category}-${intensity}-${index}`,
      category: category as ExcuseCategory,
      intensity: intensity as Intensity,
      text,
    })),
  ),
);

/**
 * Picks a random excuse for the category + intensity.
 * `avoidId` is the last excuse shown, so the same one never appears twice in a row
 * (unless it is the only option, which only happens with a tiny pool).
 */
export function pickExcuse(category: Category, intensity: Intensity, avoidId?: string): Excuse {
  const pool = EXCUSES.filter(
    (e) => e.intensity === intensity && (category === "random" || e.category === category),
  );
  const fresh = pool.filter((e) => e.id !== avoidId);
  const options = fresh.length > 0 ? fresh : pool;
  return options[Math.floor(Math.random() * options.length)];
}

// Ratings are random for fun, but nudged by intensity so the numbers feel right.
const RATING_RANGES: Record<Intensity, { believe: [number, number]; creative: [number, number] }> = {
  believable: { believe: [60, 100], creative: [20, 70] },
  suspicious: { believe: [30, 75], creative: [40, 85] },
  ridiculous: { believe: [0, 40], creative: [70, 100] },
};

function randomBetween(min: number, max: number): number {
  return min + Math.floor(Math.random() * (max - min + 1));
}

export function rollRatings(intensity: Intensity): Ratings {
  const range = RATING_RANGES[intensity];
  return {
    believability: randomBetween(...range.believe),
    creativity: randomBetween(...range.creative),
    bossBelieves: randomBetween(0, 100),
  };
}
