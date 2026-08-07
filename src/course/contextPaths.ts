import type { ContextModule, ContextPath } from './types';

/**
 * Contextual learning paths — architecture only unless content is validated.
 * Do NOT fabricate professional/medical/legal procedural language.
 */

const studentCampus: ContextModule = {
  id: 'student.campus',
  audience: 'student',
  title: 'Campus Gujarati',
  objective: 'Handle everyday campus interactions in Gujarati.',
  prerequisites: ['core-1-1', 'core-1-2'],
  teaches: [],
  dialogues: [],
  activities: [],
  contentStatus: 'planned',
};

const publicServiceGeneral: ContextModule = {
  id: 'public_service.general',
  audience: 'public_service',
  title: 'Public Service Gujarati',
  objective:
    'Use respectful address, gather basic personal information, and clarify misunderstandings.',
  prerequisites: ['core-1-1', 'core-1-2', 'core-2-2'],
  teaches: [],
  dialogues: [],
  activities: [],
  contentStatus: 'planned',
};

const policeModule: ContextModule = {
  id: 'public_service.police',
  audience: 'public_service',
  role: 'police',
  title: 'Police Gujarati',
  objective: 'Language domain for basic public-facing police interaction (expert-reviewed later).',
  prerequisites: ['public_service.general'],
  teaches: [],
  dialogues: [],
  activities: [],
  contentStatus: 'planned',
};

const governmentOffice: ContextModule = {
  id: 'public_service.government_office',
  audience: 'public_service',
  role: 'government_officer',
  title: 'Government Office Gujarati',
  objective: 'Language domain for counter/forms interaction (expert-reviewed later).',
  prerequisites: ['public_service.general'],
  teaches: [],
  dialogues: [],
  activities: [],
  contentStatus: 'planned',
};

const healthcare: ContextModule = {
  id: 'public_service.healthcare',
  audience: 'public_service',
  role: 'healthcare',
  title: 'Healthcare Gujarati',
  objective: 'Language domain for basic care interaction (expert-reviewed later — not clinical guidance).',
  prerequisites: ['public_service.general'],
  teaches: [],
  dialogues: [],
  activities: [],
  contentStatus: 'planned',
};

export const STUDENT_PATH: ContextPath = {
  id: 'path-student',
  title: 'Student Gujarati',
  goal: 'student',
  modules: [studentCampus],
};

export const PUBLIC_SERVICE_PATH: ContextPath = {
  id: 'path-public-service',
  title: 'Public Service Gujarati',
  goal: 'public_service',
  modules: [publicServiceGeneral, policeModule, governmentOffice, healthcare],
};

export const GENERAL_PATH: ContextPath = {
  id: 'path-general',
  title: 'General Gujarati',
  goal: 'general',
  modules: [],
};

export const ALL_CONTEXT_PATHS: ContextPath[] = [
  GENERAL_PATH,
  STUDENT_PATH,
  PUBLIC_SERVICE_PATH,
];
