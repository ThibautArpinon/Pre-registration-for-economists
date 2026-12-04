const TEMPLATE = {
  id: 'deviations',
  version: '10042025-deviations',
  appVersion: '1.5.1',
};
const SOURCE_TITLE = 'Deviation template for pre-registered economic data';
const SOURCE_INTRODUCTION = [
  'This template is described in the paper “Pre-registration for Economists: Templates for primary data, secondary data, and deviations”, for which the working paper version is accessible here: ',
  ['https://hal.science/hal-04943071', 'https://hal.science/hal-04943071'], '.',
];
const CREDIT_ROLES = [];
const field = (id, label, type = 'long', extra = {}) => ({id, label, type, ...extra});

const DEVIATION_FIELDS = [
  field('what', 'Please describe the deviation.', 'long', {
    prompt: 'What is the deviation?',
    hint: 'Describe the nature of the deviation as accurately as possible (e.g., an added exclusion due to outliers; a change in the statistical model due to the data structure; more data collected than originally planned).',
    italicLabel: true,
  }),
  field('why', 'Please describe why the deviation occurred.', 'long', {
    prompt: 'Why did the deviation occur?',
    hint: 'Describe why the deviation occurred as precisely as possible (e.g., a mistake in the pre-registration; a population with many participants outside a pre-registered threshold).',
    italicLabel: true,
  }),
  field('path', 'Please describe how the deviation impacts the pre-registered path.', 'long', {
    prompt: 'How does the deviation impact the pre-registered path?',
    hint: 'Describe how the deviation changes the original pre-registered path. Small change: a supplementary covariate was collected or accessed and added to the statistical model. Large change: the primary outcome data structure differs from what was anticipated, changing a pre-registered exclusion rule and statistical model.',
    italicLabel: true,
  }),
  field('severity', 'Please describe how the deviation impacts the severity of testing.', 'long', {
    prompt: 'How does the deviation impact the severity of testing?',
    hint: 'Describe whether the deviation increases, decreases, or does not affect the severity of testing, and justify your assessment. Editors and reviewers ultimately assess its impact. Negative example: an unregistered exclusion rule increases analysis space and decreases severity. Positive example: an added multiple-hypothesis correction changes the alpha level and increases severity.',
    italicLabel: true,
  }),
];
const DEVIATION_OPTIONS = {
  increase: 'The deviation increases the severity of testing.',
  neutral: 'The deviation does not impact the severity of testing.',
  decrease: 'The deviation decreases the severity of testing.',
};
const deviationQuestion = number => ({
  id: 'deviation-' + number,
  title: 'Deviation ' + number,
  options: DEVIATION_OPTIONS,
  fields: DEVIATION_FIELDS.map(item => ({...item, show: '*'})),
  deviation: true,
});
const REFERENCES_QUESTION = {
  id: 'add_references', title: 'Do the researchers want to add references?',
  options: {yes: 'Yes', no: 'No'}, fields: [], step: 'references',
};
const STEPS = [
  {id: 'introduction', label: 'Introduction', title: 'Introduction', english: 'Introduction', intro: ''},
  {id: 'deviations', label: 'Deviations', title: 'Report deviations from the pre-registration',
    english: 'Deviations from the pre-registration',
    intro: 'Describe each deviation, why it occurred, how it affects the pre-registered path, and its effect on the severity of testing.',
    groups: [{title: '', questions: []}]},
  {id: 'references', label: 'References', title: 'References', english: 'References', intro: 'Researchers may add references in section.',
    groups: [{title: '', questions: [REFERENCES_QUESTION]}]},
  {id: 'review', label: 'Review and export', title: 'Review and export', intro: 'Review the responses to be included in the protocol and select an export format.'},
];
const QUESTIONS = [REFERENCES_QUESTION];
const BY_ID = Object.assign(Object.create(null), {add_references: REFERENCES_QUESTION});
function ensureDeviationQuestions(project) {
  const count = Math.max(1, Math.min(100, Number.isInteger(project.deviationCount) ? project.deviationCount : 1));
  project.deviationCount = count;
  const questions = STEPS.find(step => step.id === 'deviations').groups[0].questions;
  for (let number = 1; number <= count; number++) {
    const id = 'deviation-' + number;
    if (BY_ID[id]) continue;
    const item = {...deviationQuestion(number), step: 'deviations'};
    questions.push(item);
    QUESTIONS.push(item);
    BY_ID[id] = item;
    QUESTION_DEPTH[id] = 0;
  }
}
