/**
 * 40-level path metadata derived from curriculum comments in questions.ts.
 * Topics match the original web prototype's level themes.
 */

import type { CourseSection, LevelMeta } from './types';

export const COURSE_SECTIONS: CourseSection[] = [
  {
    id: 'beginner',
    title: 'Beginner',
    subtitle: 'Gujarati Foundations',
    levelStart: 1,
    levelEnd: 10,
    color: '#FFB300',
  },
  {
    id: 'elementary',
    title: 'Elementary',
    subtitle: 'Building Blocks',
    levelStart: 11,
    levelEnd: 20,
    color: '#FF8F00',
  },
  {
    id: 'intermediate',
    title: 'Intermediate',
    subtitle: 'Grammar in Action',
    levelStart: 21,
    levelEnd: 30,
    color: '#FF6B00',
  },
  {
    id: 'advanced',
    title: 'Advanced',
    subtitle: 'Fluent Expression',
    levelStart: 31,
    levelEnd: 40,
    color: '#E65100',
  },
];

const LEVEL_TOPICS: { title: string; gujarati: string }[] = [
  { title: 'Greetings', gujarati: 'નમસ્તે' },
  { title: 'Thank You', gujarati: 'આભાર' },
  { title: 'Yes & No', gujarati: 'હા / ના' },
  { title: 'Numbers 1–3', gujarati: 'એક' },
  { title: 'Numbers 4–6', gujarati: 'ચાર' },
  { title: 'Numbers 7–10', gujarati: 'સાત' },
  { title: 'How Are You?', gujarati: 'કેમ છો' },
  { title: 'Family', gujarati: 'પરિવાર' },
  { title: 'Food', gujarati: 'ભોજન' },
  { title: 'Body Parts', gujarati: 'શરીર' },
  { title: 'Pronouns I / You', gujarati: 'હું / તું' },
  { title: 'We / They', gujarati: 'અમે' },
  { title: 'Gender', gujarati: 'લિંગ' },
  { title: 'Adjective Agreement', gujarati: 'વિશેષણ' },
  { title: 'I Am…', gujarati: 'હું છું' },
  { title: 'Verb To Be', gujarati: 'છે' },
  { title: 'Possessives', gujarati: 'મારું' },
  { title: 'Colors', gujarati: 'રંગો' },
  { title: 'Days', gujarati: 'દિવસ' },
  { title: 'Common Adjectives', gujarati: 'વર્ણન' },
  { title: 'Postposition માં', gujarati: 'માં' },
  { title: 'Postposition પર', gujarati: 'પર' },
  { title: 'Postposition થી', gujarati: 'થી' },
  { title: 'Postposition ને', gujarati: 'ને' },
  { title: 'Simple Present', gujarati: 'વર્તમાન' },
  { title: 'Past Tense', gujarati: 'ભૂતકાળ' },
  { title: 'Future Tense', gujarati: 'ભવિષ્ય' },
  { title: 'Question Words', gujarati: 'પ્રશ્ન' },
  { title: 'Negation', gujarati: 'નહીં' },
  { title: 'Common Verbs', gujarati: 'ક્રિયા' },
  { title: 'SOV Order', gujarati: 'વાક્ય' },
  { title: 'Compounds (અને)', gujarati: 'અને' },
  { title: 'Conditionals', gujarati: 'જો…તો' },
  { title: 'Time Expressions', gujarati: 'સમય' },
  { title: 'Ergative ને', gujarati: 'ને' },
  { title: 'Causatives', gujarati: 'કારણ' },
  { title: 'Idioms', gujarati: 'કહેવત' },
  { title: 'Reading Snippets', gujarati: 'વાંચન' },
  { title: 'Complex Tenses', gujarati: 'કાળ' },
  { title: 'Advanced Mix', gujarati: 'ઉચ્ચ' },
];

function sectionForLevel(level: number): LevelMeta['sectionId'] {
  if (level <= 10) return 'beginner';
  if (level <= 20) return 'elementary';
  if (level <= 30) return 'intermediate';
  return 'advanced';
}

export const LEVELS: LevelMeta[] = LEVEL_TOPICS.map((topic, i) => {
  const level = i + 1;
  return {
    level,
    title: topic.title,
    gujarati: topic.gujarati,
    sectionId: sectionForLevel(level),
  };
});

export function getLevelMeta(level: number): LevelMeta | undefined {
  return LEVELS.find((l) => l.level === level);
}

export function getSectionForLevel(level: number): CourseSection {
  return (
    COURSE_SECTIONS.find((s) => level >= s.levelStart && level <= s.levelEnd) ??
    COURSE_SECTIONS[0]
  );
}
