const version = 1;
const storageKey = TEMPLATE.id === 'primary-economic-data' ? 'primary-economics-preregistration:v1' :
  'preregistration:' + TEMPLATE.id + ':v1';
const clean = value => typeof value === 'string' ? value : '';
const filled = value => clean(value).trim().length > 0;
const record = value => value !== null && typeof value === 'object' && !Array.isArray(value);
const own = (object, key) => Object.hasOwn(object, key);
const newId = () => globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
const createProject = (step = STEPS[0].id) => {
  const project = {id: newId(), title: '', step, answers: {}, references: [], updatedAt: new Date().toISOString()};
  if (TEMPLATE.id === 'deviations') {
    project.deviationCount = 1;
    ensureDeviationQuestions(project);
    project.answers['deviation-1'] = {choice: '', values: {}};
  }
  return project;
};
const answerFor = (project, id) => project.answers[id] ?? {choice: '', values: {}};

function activeQuestions(project) {
  if (TEMPLATE.id === 'deviations') ensureDeviationQuestions(project);
  const enabled = new Set();
  for (const item of QUESTIONS) {
    if (item.deviation && Number(item.id.slice('deviation-'.length)) > project.deviationCount) continue;
    if (!item.when) {
      enabled.add(item.id);
      continue;
    }
    const [parent, choice, noOverride] = item.when;
    const answer = answerFor(project, parent);
    if (enabled.has(parent) && (answer.choice === choice ||
        (noOverride && answer.choice === 'no' && answer.values[noOverride] === true))) enabled.add(item.id);
  }
  return enabled;
}

function visibleFields(item, answer) {
  return item.fields.filter(input => (input.show === '*' || answer.choice === input.show) &&
    (input.credit === undefined || input.credit === Boolean(answer.values.credit)));
}

function progressState(started, complete) {
  return !started ? 'not-started' : complete ? 'complete' : 'in-progress';
}

function inspectQuestion(item, answer) {
  if (item.deviation) {
    const fieldsMissing = item.fields.filter(input => !filled(answer.values[input.id]));
    if (!answer.choice) fieldsMissing.push({label: 'Impact on the severity of testing'});
    const answered = Boolean(answer.choice || Object.values(answer.values).some(filled));
    const complete = answered && !fieldsMissing.length;
    return {answered, complete, fieldsMissing, state: progressState(answered, complete)};
  }
  const answered = Boolean(answer.choice);
  const fieldsMissing = visibleFields(item, answer).filter(input => {
    const value = answer.values[input.id];
    if (input.type === 'toggle') return false;
    if (input.type === 'authors') return !value?.length || value.some(author => !filled(author.name) || !author.roles.length);
    return !filled(value);
  });
  const complete = answered && !fieldsMissing.length;
  return {answered, complete, fieldsMissing, state: progressState(answered, complete)};
}

function inspect(project) {
  const enabled = activeQuestions(project);
  const status = new Map();
  for (const item of QUESTIONS) {
    if (!enabled.has(item.id)) continue;
    status.set(item.id, inspectQuestion(item, answerFor(project, item.id)));
  }
  return status;
}

// A negative response in the sample-size sequence leads to another rationale
// at the same level. Affirmative follow-ups add one level of indentation.
const QUESTION_DEPTH = Object.fromEntries(QUESTIONS.map(item => [item.id, depthOf(item)]));
function depthOf(item) {
  if (!item.when) return 0;
  const [parent, choice] = item.when;
  return depthOf(BY_ID[parent]) + Number(choice === 'yes');
}

function sectionProgress(project, statuses = inspect(project)) {
  const sections = new Map();
  const summarize = (total, complete, started) => ({
    total, complete, started,
    state: progressState(started, complete === total),
  });
  for (const step of STEPS.filter(item => item.groups ||
      (['primary-economic-data', 'deviations'].includes(TEMPLATE.id) && item.id === 'introduction'))) {
    const questions = (step.groups ?? []).flatMap(group => group.questions)
      .map(question => statuses.get(question.id)).filter(Boolean);
    const complete = questions.filter(question => question.complete).length;
    const started = questions.some(question => question.answered) ||
      (step.id === 'administrative' && filled(project.title));
    sections.set(step.id, summarize(questions.length, complete, started));
  }
  const referenceCount = project.references.length;
  const referenceStatus = statuses.get('add_references');
  const referenceComplete = project.references.filter(reference => filled(reference.citation)).length;
  sections.set('references', summarize(1 + referenceCount, (referenceStatus?.complete ? 1 : 0) + referenceComplete,
    Boolean(referenceStatus?.answered) || referenceCount > 0));
  const summaries = [...sections.values()];
  sections.set('review', summarize(
    summaries.reduce((sum, section) => sum + section.total, 0),
    summaries.reduce((sum, section) => sum + section.complete, 0),
    summaries.some(section => section.started),
  ));
  return sections;
}

function normalizeProject(input) {
  if (!record(input) || !record(input.answers) || !Array.isArray(input.references)) {
    throw new Error('The selected file does not contain a valid draft.');
  }
  const project = createProject();
  if (TEMPLATE.id === 'deviations') {
    const savedCount = Number.isInteger(input.deviationCount) ? input.deviationCount :
      Math.max(1, ...Object.keys(input.answers).map(id => /^deviation-(\d+)$/.test(id) ? Number(id.slice(10)) : 0));
    project.deviationCount = Math.max(1, Math.min(100, savedCount));
    ensureDeviationQuestions(project);
  }
  project.id = typeof input.id === 'string' && /^[a-z0-9-]{1,100}$/i.test(input.id) ? input.id : project.id;
  project.title = clean(input.title);
  project.step = STEPS.some(step => step.id === input.step) ? input.step : project.step;
  project.updatedAt = Number.isFinite(Date.parse(input.updatedAt)) ? new Date(input.updatedAt).toISOString() : project.updatedAt;
  project.references = input.references.filter(record).map(ref => ({citation: clean(ref.citation), locator: clean(ref.locator)}));
  for (const [id, answer] of Object.entries(input.answers)) {
    if (!own(BY_ID, id) || !record(answer) || !record(answer.values)) continue;
    const item = BY_ID[id];
    const choice = typeof answer.choice === 'string' && own(item.options, answer.choice) ? answer.choice : '';
    const values = {};
    for (const input of item.fields) {
      if (!own(answer.values, input.id)) continue;
      const value = answer.values[input.id];
      if (input.type === 'toggle') values[input.id] = value === true;
      else if (input.type === 'authors') values[input.id] = Array.isArray(value) ? value.filter(record).map(author => ({
        name: clean(author.name), roles: CREDIT_ROLES.filter(role => Array.isArray(author.roles) && author.roles.includes(role)),
      })) : [];
      else values[input.id] = clean(value);
    }
    project.answers[id] = {choice, values};
  }
  if (project.references.length && !project.answers.add_references?.choice) {
    project.answers.add_references = {choice: 'yes', values: {}};
  }
  return project;
}

function readDraft(input) {
  if (!record(input) || input.format !== 'preregistration-draft') throw new Error('Select a draft JSON file exported from this application.');
  if (input.version !== version || input.template?.id !== TEMPLATE.id || input.template?.version !== TEMPLATE.version) {
    throw new Error('This draft uses an unsupported format version.');
  }
  return normalizeProject(input.project);
}

function getPublication(project) {
  const enabled = activeQuestions(project);
  return {
    format: 'preregistration-protocol', version, title: project.title.trim(),
    template: {...TEMPLATE, citation: {...TEMPLATE_CITATION},
      ...(TEMPLATE_REUSE_NOTICE ? {reuseNotice: TEMPLATE_REUSE_NOTICE} : {})},
    sections: STEPS.filter(step => step.groups || (TEMPLATE.id === 'primary-economic-data' && step.id === 'introduction')).map(step => ({
      id: step.id, title: step.english,
      groups: (step.groups ?? []).map(group => ({
        title: group.title,
        questions: group.questions.filter(item => enabled.has(item.id) && (TEMPLATE.id === 'secondary-economic-data' || answerFor(project, item.id).choice ||
          (item.deviation && Object.values(answerFor(project, item.id).values).some(value => filled(value))))).map(item => {
          const answer = answerFor(project, item.id);
          const fields = visibleFields(item, answer).flatMap(input => {
            const value = answer.values[input.id];
            if (input.type === 'authors') {
              const authors = (value ?? []).filter(author => filled(author.name) || author.roles.length);
              return authors.length ? [{id: input.id, label: input.label, value: authors}] : [];
            }
            if (input.type === 'toggle') return value ? [{id: input.id, ...input.published}] : [];
            return filled(value) ? [{id: input.id, label: input.label, value: value.trim()}] : [];
          });
          return {id: item.id, question: item.title, choice: answer.choice, selection: item.options[answer.choice], fields};
        }),
      })).filter(group => group.questions.length),
    })).filter(section => section.groups.length || section.id === 'introduction'),
    references: answerFor(project, 'add_references').choice === 'yes' ? protocolReferences(project.references.filter(ref => filled(ref.citation) || filled(ref.locator)).map(ref => ({
      citation: ref.citation.trim(), locator: ref.locator.trim(),
    }))) : [],
  };
}

function historyEdit(history, project, key, now = Date.now()) {
  if (!key || history.key !== key || now - history.at > 900) history.past.push(structuredClone(project));
  if (history.past.length > 100) history.past.shift();
  history.future.length = 0;
  history.key = key;
  history.at = now;
}

function historyMove(history, project, redo = false) {
  const from = redo ? history.future : history.past;
  if (!from.length) return null;
  const to = redo ? history.past : history.future;
  to.push(structuredClone(project));
  history.key = null;
  return from.pop();
}

function formatFieldValue(value) {
  return Array.isArray(value) ? value.map(author => (author.name || '—') + (author.roles.length ? ' — ' + author.roles.join(', ') : '')).join('\n') : value;
}
