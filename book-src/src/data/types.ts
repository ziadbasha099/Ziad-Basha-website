/** Shape of the personal content, identical in every language. */

export interface Fact { label: string; value: string }
export interface Milestone { title: string; detail: string }
export interface SkillGroup { title: string; skills: readonly string[] }
export interface Project {
  title: string;
  category: string;
  description: string;
  problem: string;
  solution: readonly string[];
  url: string;
  tools: readonly string[];
  codeUrl?: string;
}
export interface ContactLink { label: string; handle: string; url: string; copyValue: string }
export interface Portfolio {
  name: string;
  role: string;
  photoUrl: string;
  availability: string;
  about: string;
  facts: readonly Fact[];
  milestones: readonly Milestone[];
  skillGroups: readonly SkillGroup[];
  projects: readonly Project[];
  email: string;
  contactTitle: string;
  contactNote: string;
  contacts: readonly ContactLink[];
}
