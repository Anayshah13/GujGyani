/**
 * Career prep drills — workplace Gujarati for government / public-service paths.
 * Sample phrasing for interviews and day-to-day public-facing talk (not clinical or legal advice).
 */

import type { Question, TheoryQuestion } from './types';

export type GovernmentTrackId = 'nurse' | 'police' | 'gpsc';

export type GovernmentTrack = {
  id: GovernmentTrackId;
  title: string;
  subtitle: string;
  description: string;
  meta: string;
  accent: string;
  icon: {
    ios: 'cross.case.fill' | 'shield.lefthalf.filled' | 'building.columns.fill';
    android: string;
  };
};

export const GOVERNMENT_TRACKS: GovernmentTrack[] = [
  {
    id: 'nurse',
    title: 'Nursing',
    subtitle: 'Hospital & clinic Gujarati',
    description: 'Patient greetings, vitals small-talk, and polite care phrases.',
    meta: '10 QUESTIONS · CAREER PREP',
    accent: '#14707A',
    icon: { ios: 'cross.case.fill', android: 'medical_services' },
  },
  {
    id: 'police',
    title: 'Police',
    subtitle: 'Public-facing station talk',
    description: 'Respectful address, directions, and basic complaint intake language.',
    meta: '10 QUESTIONS · CAREER PREP',
    accent: '#0C4A52',
    icon: { ios: 'shield.lefthalf.filled', android: 'local_police' },
  },
  {
    id: 'gpsc',
    title: 'GPSC / IAS',
    subtitle: 'Office & interview Gujarati',
    description: 'Formal register for counters, interviews, and citizen service desks.',
    meta: '10 QUESTIONS · CAREER PREP',
    accent: '#C86F35',
    icon: { ios: 'building.columns.fill', android: 'account_balance' },
  },
];

function theory(
  id: string,
  question: string,
  options: [string, string, string, string],
  answer: string,
  explanation: string,
  gujaratiText = ''
): TheoryQuestion {
  return {
    id,
    level: 1,
    type: 'theory',
    question,
    gujaratiText,
    options,
    answer,
    explanation,
  };
}

/** Nursing track — everyday ward / OPD courtesy (not medical procedures). */
const NURSE_QUESTIONS: Question[] = [
  theory(
    'GOV_NURSE_01',
    'How do you politely greet a patient in Gujarati?',
    ['નમસ્તે', 'જાઓ', 'બંધ', 'રોકો'],
    'નમસ્તે',
    'નમસ્તે is the standard respectful greeting in care settings.'
  ),
  theory(
    'GOV_NURSE_02',
    'What does "કેમ છો?" mean when asking a patient?',
    ['Where are you?', 'How are you?', 'What is your name?', 'Sit down'],
    'How are you?',
    'કેમ છો? is a polite "how are you?" (formal/plural છો).',
    'કેમ છો?'
  ),
  theory(
    'GOV_NURSE_03',
    'How do you say "please sit" politely?',
    ['બેસો', 'ઊભા રહો', 'જાઓ', 'બોલો'],
    'બેસો',
    'બેસો invites someone to sit; common when seating a patient or visitor.'
  ),
  theory(
    'GOV_NURSE_04',
    'Which phrase means "Does it hurt?"',
    ['દુખે છે?', 'ભૂખ લાગે છે?', 'થાક લાગે છે?', 'સારું છે?'],
    'દુખે છે?',
    'દુખે છે? asks whether something is painful.'
  ),
  theory(
    'GOV_NURSE_05',
    'How do you say "drink water"?',
    ['પાણી પીઓ', 'દવા લો', 'ઊંઘો', 'ચાલો'],
    'પાણી પીઓ',
    'પાણી પીઓ = drink water (imperative polite/plural form).'
  ),
  theory(
    'GOV_NURSE_06',
    'What does "ધીમે ધીમે" mean?',
    ['Quickly', 'Slowly / gently', 'Loudly', 'Never'],
    'Slowly / gently',
    'ધીમે ધીમે is used to ask someone to go slowly or be gentle.',
    'ધીમે ધીમે'
  ),
  theory(
    'GOV_NURSE_07',
    'How do you ask for a patient’s name?',
    ['તમારું નામ શું છે?', 'તમે ક્યાંથી છો?', 'કેટલા વાગ્યા?', 'કોણ છે?'],
    'તમારું નામ શું છે?',
    'તમારું નામ શું છે? = What is your name?'
  ),
  theory(
    'GOV_NURSE_08',
    'Which word means "medicine"?',
    ['દવા', 'પાણી', 'ભોજન', 'કપડાં'],
    'દવા',
    'દવા means medicine / medication.'
  ),
  theory(
    'GOV_NURSE_09',
    'How do you say "rest a little"?',
    ['થોડું આરામ કરો', 'ઝડપથી ચાલો', 'બહાર જાઓ', 'મોટેથી બોલો'],
    'થોડું આરામ કરો',
    'થોડું આરામ કરો is a gentle instruction to rest a bit.'
  ),
  theory(
    'GOV_NURSE_10',
    'What does "ચિંતા ન કરો" mean?',
    ['Don’t worry', 'Come tomorrow', 'Sign here', 'Stand up'],
    'Don’t worry',
    'ચિંતા ન કરો reassures someone not to worry.',
    'ચિંતા ન કરો'
  ),
];

/** Police track — respectful public interaction language. */
const POLICE_QUESTIONS: Question[] = [
  theory(
    'GOV_POLICE_01',
    'A respectful way to address a citizen is:',
    ['ભાઈ / બહેન', 'અરે', 'તું', 'એ'],
    'ભાઈ / બહેન',
    'ભાઈ / બહેન is common polite address in public-facing talk.'
  ),
  theory(
    'GOV_POLICE_02',
    'What does "મદદ જોઈએ છે?" mean?',
    ['Do you need help?', 'Where is home?', 'Show your ID', 'Go away'],
    'Do you need help?',
    'મદદ જોઈએ છે? offers help politely.',
    'મદદ જોઈએ છે?'
  ),
  theory(
    'GOV_POLICE_03',
    'How do you ask "Where are you from?"',
    ['તમે ક્યાંથી છો?', 'તમે કોણ છો?', 'કેમ છો?', 'શું થયું?'],
    'તમે ક્યાંથી છો?',
    'તમે ક્યાંથી છો? asks place of origin / residence context.'
  ),
  theory(
    'GOV_POLICE_04',
    'Which phrase means "Please wait"?',
    ['થોડી વાર રોકાઓ', 'જલ્દી જાઓ', 'અહીં બેસો નહીં', 'બોલતા રહો'],
    'થોડી વાર રોકાઓ',
    'થોડી વાર રોકાઓ asks someone to wait a short while.'
  ),
  theory(
    'GOV_POLICE_05',
    'What does "શું થયું?" mean?',
    ['What happened?', 'Who are you?', 'How old are you?', 'Where is the station?'],
    'What happened?',
    'શું થયું? is a basic open question after an incident report starts.',
    'શું થયું?'
  ),
  theory(
    'GOV_POLICE_06',
    'How do you say "show your ID card"?',
    ['ઓળખપત્ર બતાવો', 'પૈસા આપો', 'ઘરે જાઓ', 'સહી કરો'],
    'ઓળખપત્ર બતાવો',
    'ઓળખપત્ર = identity document; બતાવો = please show.'
  ),
  theory(
    'GOV_POLICE_07',
    'Which word means "station" (police station context)?',
    ['થાણું', 'હોસ્પિટલ', 'બજાર', 'શાળા'],
    'થાણું',
    'થાણું commonly refers to a police station.'
  ),
  theory(
    'GOV_POLICE_08',
    'How do you say "speak slowly"?',
    ['ધીમે બોલો', 'મોટેથી ચીસો પાડો', 'ચૂપ રહો હંમેશા', 'દોડો'],
    'ધીમે બોલો',
    'ધીમે બોલો helps when taking a statement clearly.'
  ),
  theory(
    'GOV_POLICE_09',
    'What does "ડરશો નહીં" mean?',
    ['Don’t be afraid', 'Run now', 'Pay the fine', 'Come tomorrow'],
    'Don’t be afraid',
    'ડરશો નહીં is a calming reassurance.',
    'ડરશો નહીં'
  ),
  theory(
    'GOV_POLICE_10',
    'Which phrase means "I will help you"?',
    ['હું તમારી મદદ કરીશ', 'હું જઈ રહ્યો છું', 'તમે ખોટા છો', 'અહીં રોકાતા નહીં'],
    'હું તમારી મદદ કરીશ',
    'હું તમારી મદદ કરીશ = I will help you.'
  ),
];

/** GPSC / IAS track — formal office & interview register. */
const GPSC_QUESTIONS: Question[] = [
  theory(
    'GOV_GPSC_01',
    'A formal greeting to open an interview is:',
    ['નમસ્તે', 'હેલો યાર', 'અરે', 'ચાલ'],
    'નમસ્તે',
    'નમસ્તે fits formal interview and office openings.'
  ),
  theory(
    'GOV_GPSC_02',
    'What does "કૃપા કરીને" mean?',
    ['Please / kindly', 'Immediately', 'Never', 'Outside'],
    'Please / kindly',
    'કૃપા કરીને softens requests in formal Gujarati.',
    'કૃપા કરીને'
  ),
  theory(
    'GOV_GPSC_03',
    'How do you say "application"?',
    ['અરજી', 'ટિકિટ', 'પાસ', 'નંબર'],
    'અરજી',
    'અરજી is the usual word for a written application.'
  ),
  theory(
    'GOV_GPSC_04',
    'Which phrase means "please fill the form"?',
    ['ફોર્મ ભરો', 'ફોર્મ ફાડો', 'ફોર્મ છુપાવો', 'ફોર્મ ફેંકો'],
    'ફોર્મ ભરો',
    'ભરો = fill; common at counters and exam halls.'
  ),
  theory(
    'GOV_GPSC_05',
    'What does "દસ્તાવેજ" mean?',
    ['Document', 'Salary', 'Uniform', 'Vehicle'],
    'Document',
    'દસ્તાવેજ = document / papers.',
    'દસ્તાવેજ'
  ),
  theory(
    'GOV_GPSC_06',
    'How do you politely say "please wait in the queue"?',
    ['કતારમાં રાહ જુઓ', 'અંદર દોડો', 'બારી તોડો', 'ચીસો પાડો'],
    'કતારમાં રાહ જુઓ',
    'કતાર = queue; રાહ જુઓ = wait.'
  ),
  theory(
    'GOV_GPSC_07',
    'Which phrase means "your signature please"?',
    ['કૃપા કરીને સહી કરો', 'પૈસા મૂકો', 'બહાર જાઓ', 'ફરી આવો કાલે જ'],
    'કૃપા કરીને સહી કરો',
    'સહી = signature; કૃપા કરીને keeps it formal.'
  ),
  theory(
    'GOV_GPSC_08',
    'What does "જાહેર સેવા" mean?',
    ['Public service', 'Private business', 'Night duty', 'Sports club'],
    'Public service',
    'જાહેર સેવા = public service — core GPSC/IAS framing.',
    'જાહેર સેવા'
  ),
  theory(
    'GOV_GPSC_09',
    'How do you say "I am prepared for the interview"?',
    ['હું ઇન્ટરવ્યૂ માટે તૈયાર છું', 'હું થાકી ગયો છું', 'મને નથી આવડતું', 'હું ઘરે જઈશ'],
    'હું ઇન્ટરવ્યૂ માટે તૈયાર છું',
    'તૈયાર છું = I am ready / prepared.'
  ),
  theory(
    'GOV_GPSC_10',
    'Which closing is appropriate in a formal office?',
    ['આભાર', 'ચાલ હા', 'બસ કર', 'જા'],
    'આભાર',
    'આભાર is the standard polite thank-you to close formal exchanges.'
  ),
];

const BY_TRACK: Record<GovernmentTrackId, Question[]> = {
  nurse: NURSE_QUESTIONS,
  police: POLICE_QUESTIONS,
  gpsc: GPSC_QUESTIONS,
};

export function getGovernmentTrack(id: string | undefined | null): GovernmentTrack | null {
  if (!id) return null;
  return GOVERNMENT_TRACKS.find((t) => t.id === id) ?? null;
}

export function getGovernmentQuestions(track: GovernmentTrackId): Question[] {
  return BY_TRACK[track].map((q) => ({ ...q }));
}

export function isGovernmentTrackId(value: string): value is GovernmentTrackId {
  return value === 'nurse' || value === 'police' || value === 'gpsc';
}
