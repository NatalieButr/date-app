import type { ExplanationCase } from '../types';

// Explanation quality, scored 1–5 by the LLM judge (evals/judge.ts). A case passes when
// score >= minScore. exp-3…exp-10 were written by the agent at the author's request (2026-12-27);
// their minScore values are expectations that have not been verified against a live eval run.
// Note: there is no maxScore, so deliberately bad explanations (like exp-2) cannot fail.
// See SPEC §F10: LLM-as-judge, rubric: concreteness, grounded in both profiles, one sentence, no fabrications.

export const explanationCases: ExplanationCase[] = [
  {
    kind: 'explanation',
    id: 'exp-1',
    description: 'Explanation for two hiking + travel enthusiasts — expect score ≥ 4',
    viewerBio:
      'Software engineer who loves hiking, travel, and board games. Looking for someone curious and adventurous.',
    targetBio:
      'Photographer based in Portland. I spend weekends on trails and dream of visiting every national park.',
    explanation:
      'You both share a love of outdoor adventures and exploring new places, which could make for some incredible trips together.',
    minScore: 4,
  },
  {
    kind: 'explanation',
    id: 'exp-2',
    description: 'Generic explanation that ignores profiles — expect low score',
    viewerBio:
      'Chef who loves cooking Italian food, reads sci-fi novels, and volunteers at a local shelter.',
    targetBio: 'Teacher who enjoys yoga, pottery, and urban gardening.',
    explanation: "You seem like a great match and I think you'd really get along well!",
    minScore: 1, // this is a bad explanation; the judge should score it low
  },
  {
    kind: 'explanation',
    id: 'exp-3',
    description: 'Strong overlap: both bake and play local football — expect score ≥ 4',
    viewerBio: 'Nurse who bakes sourdough on Sundays and plays in a local indoor football league.',
    targetBio: 'Pastry chef at a small bakery. Five-a-side football every Thursday night.',
    explanation:
      "You're both bakers at heart and play in local football leagues, so you'd have plenty to swap stories about.",
    minScore: 4,
  },
  {
    kind: 'explanation',
    id: 'exp-4',
    description: 'Strong overlap: sci-fi and tabletop roleplaying — expect score ≥ 4',
    viewerBio: 'Data analyst. I love sci-fi novels and tabletop RPGs.',
    targetBio: 'Game master for a weekly D&D group. Reads Asimov and Le Guin on the train.',
    explanation:
      'You both love sci-fi and tabletop roleplaying, and a D&D game master could turn your reading list into a campaign.',
    minScore: 4,
  },
  {
    kind: 'explanation',
    id: 'exp-5',
    description: 'Strong overlap: rescue animals — expect score ≥ 4',
    viewerBio: 'I volunteer at an animal shelter every Saturday and have two rescue dogs.',
    targetBio: 'Dog trainer. I foster rescue puppies and run charity adoption days.',
    explanation:
      'You both put real time into rescue animals, one at a shelter and the other fostering puppies, which should make conversation easy.',
    minScore: 4,
  },
  {
    kind: 'explanation',
    id: 'exp-6',
    description: 'Partial overlap: art and galleries — expect score ≥ 3',
    viewerBio: 'I paint watercolours and visit a museum most weekends.',
    targetBio: 'Architect. I love wandering through galleries and sketching old buildings.',
    explanation: 'You both appreciate art and enjoy spending time in galleries.',
    minScore: 3,
  },
  {
    kind: 'explanation',
    id: 'exp-7',
    description: 'Shared values: family and long-term intent — expect score ≥ 3',
    viewerBio: 'Family comes first for me. Close with my parents and hoping for kids someday.',
    targetBio: 'Looking for something long-term. Sunday family dinners are non-negotiable.',
    explanation: 'You both put family first and are looking for something that lasts.',
    minScore: 3,
  },
  {
    kind: 'explanation',
    id: 'exp-8',
    description: 'Edge case: one-word bios — expect score ≥ 3 for a grounded sentence',
    viewerBio: 'Runner.',
    targetBio: 'Runs marathons.',
    explanation: 'You both love running.',
    minScore: 3,
  },
  {
    kind: 'explanation',
    id: 'exp-9',
    description: 'Edge case: no interests listed, only prose — expect score ≥ 3',
    viewerBio: 'New in town, work in finance, happiest with a good book and a quiet evening.',
    targetBio: 'Librarian. I read a novel a week and avoid crowded bars.',
    explanation: 'You both prefer a quiet night with a book over a crowded bar.',
    minScore: 3,
  },
  {
    kind: 'explanation',
    id: 'exp-10',
    description: 'Complementary rather than identical: traveller and dreamer — expect score ≥ 3',
    viewerBio: 'Backpacked through 30 countries and now teach English abroad.',
    targetBio: 'Software tester. I read travel blogs and dream of seeing Japan one day.',
    explanation:
      'You both love travel: one has seen the world, the other is planning a first trip to Japan.',
    minScore: 3,
  },
];
