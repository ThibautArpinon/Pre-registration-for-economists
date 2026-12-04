const $ = selector => document.querySelector(selector);
const esc = value => String(value ?? '').replace(/[&<>"']/g, character => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
})[character]);
const progressLabels = {'not-started': 'Not started', 'in-progress': 'In progress', complete: 'Complete'};
const dateFormat = new Intl.DateTimeFormat('en-GB', {dateStyle: 'medium', timeStyle: 'short'});
const dialog = $('#project-dialog');
const draftFile = $('#draft-file');
document.body.dataset.template = TEMPLATE.id;
const histories = new Map();
let library;
let project;
let toastTimer;

function toast(message) {
  const banner = $('#toast');
  clearTimeout(toastTimer);
  banner.textContent = message;
  banner.hidden = false;
  toastTimer = setTimeout(() => { banner.hidden = true; }, 4500);
}

function save(manual = false) {
  if (!project) return;
  if (folderMode) {
    const result = saveFolderProject(project, library.active, manual);
    if (manual) void result.then(saved => toast(saved === true ? 'Draft saved to the project folder.' : saved));
    return;
  }
  try {
    localStorage.setItem(storageKey, JSON.stringify(library));
    updateSaveStatus('Browser storage only');
    if (manual) toast('Draft saved in this browser. Use the local launcher to save to a project folder.');
  } catch {
    updateSaveStatus('Browser storage unavailable', true);
    if (manual) toast('Download a draft JSON file from Review and export to keep a copy.');
  }
}

function edit(change, key = null) {
  if (!histories.has(project.id)) histories.set(project.id, {past: [], future: [], key: null, at: 0});
  historyEdit(histories.get(project.id), project, key);
  change();
  project.updatedAt = new Date().toISOString();
  save();
  showProgress();
}

function replaceProject(replacement) {
  const index = library.projects.findIndex(item => item.id === replacement.id);
  library.projects[index] = replacement;
  project = replacement;
}

function undo(redo) {
  const history = histories.get(project.id);
  const restored = history && historyMove(history, project, redo);
  if (!restored) {
    toast(redo ? 'There are no changes to redo.' : 'There are no changes to undo.');
    return;
  }
  const currentStep = project.step;
  // Navigation is independent of the edit history.
  restored.step = currentStep;
  restored.updatedAt = new Date().toISOString();
  replaceProject(restored);
  save();
  redrawWorkspace(document.activeElement?.id);
  showProgress();
  toast(redo ? 'Change restored.' : 'Last change undone.');
}

function openProject(id) {
  project = library.projects.find(item => item.id === id) ?? project;
  library.active = project.id;
  save();
  if (dialog.open) dialog.close();
  renderStep(true);
}

function renderProjectPicker() {
  $('#project-list').innerHTML = library.projects.slice().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).map(item =>
    '<button class="button project-link" type="button" data-action="open-project" data-id="' + esc(item.id) + '">' +
    '<span>' + esc(item.title.trim() || 'Untitled project') + '</span><small>' +
    esc(item.id === project.id ? 'Current project' : dateFormat.format(new Date(item.updatedAt))) + '</small></button>').join('');
  $('#project-directory').textContent = folderMode ? projectDirectory : 'Drafts are saved in this browser profile. Download a draft JSON file to keep a portable copy.';
  if (!dialog.open) dialog.showModal();
}

function moveStep(id, question) {
  if (!STEPS.some(step => step.id === id)) return;
  const h = histories.get(project.id);
  if (h) h.key = null;
  project.step = id;
  save();
  renderStep(!question);
  if (question) {
    const target = document.getElementById('q-' + question);
    target?.scrollIntoView({block: 'start'});
    target?.querySelector('input')?.focus({preventScroll: true});
    target?.classList.add('flash');
  }
}

function renderStep(scroll = false) {
  const index = STEPS.findIndex(step => step.id === project.step);
  const step = STEPS[index];
  const hasUnnumberedIntroduction = ['primary-economic-data', 'deviations'].includes(TEMPLATE.id) && STEPS[0]?.id === 'introduction';
  const numberedTotal = STEPS.length - Number(hasUnnumberedIntroduction);
  const numberedIndex = index + 1 - Number(hasUnnumberedIntroduction);
  $('#step-counter').textContent = step.id === 'introduction' && hasUnnumberedIntroduction ? '' : numberedIndex + ' / ' + numberedTotal;
  $('#steps').innerHTML = STEPS.map((item, position) => {
    const grouped = TEMPLATE.id === 'primary-economic-data';
    const groups = {
      administrative: ['Administrative information', 'administrative'],
      collection: ['Sampling Plan', 'sampling-other'],
      analysis: ['Analysis Plan', 'analysis-other'],
      references: ['Final steps', 'review'],
    };
    const startsGroup = grouped && groups[item.id];
    const start = startsGroup ? '<div class="step-subgroup"><div class="step-subgroup-title">' + esc(startsGroup[0]) + '</div>' : '';
    const end = grouped && ['administrative', 'sampling-other', 'analysis-other', 'review'].includes(item.id) ? '</div>' : '';
    const nested = grouped && ['administrative', 'collection', 'sample', 'design', 'sampling-other', 'analysis', 'analysis-hypotheses', 'analysis-statistical', 'analysis-mht', 'robustness', 'robustness-reliability', 'robustness-exploratory', 'analysis-other', 'references', 'review'].includes(item.id);
    const unnumbered = hasUnnumberedIntroduction && item.id === 'introduction';
    const stepNumber = position + 1 - Number(hasUnnumberedIntroduction);
    return start + '<button class="step-button' + (nested ? ' step-subsection' : '') +
      '" type="button" data-action="step" data-id="' + item.id + '"' + (item.id === step.id ? ' aria-current="step"' : '') +
      '>' + (unnumbered ? '<span class="step-index step-index-empty" aria-hidden="true"></span>' : '<span class="step-index" aria-hidden="true">' + stepNumber + '</span>') + '<span class="step-label">' + esc(item.label) +
      '</span>' + (unnumbered ? '' : '<span class="progress-dot" aria-hidden="true"></span>') + '</button>' + end;
  }).join('');
  const templateIntroduction = $('#template-introduction');
  const isOpeningSection = step.id === STEPS[0].id;
  const introductionHeading = $('#template-introduction-heading');
  const showIntroductionHeading = isOpeningSection && ['primary-economic-data', 'deviations'].includes(TEMPLATE.id);
  introductionHeading.hidden = !showIntroductionHeading;
  if (showIntroductionHeading) introductionHeading.textContent = TEMPLATE.id === 'deviations' ?
    'Pre-registration deviation template' : 'Pre-registration template for primary economic data';
  templateIntroduction.hidden = !isOpeningSection;
  templateIntroduction.innerHTML = isOpeningSection ? renderTemplateIntroduction() : '';
  const projectTitleLabel = ['primary-economic-data', 'deviations'].includes(TEMPLATE.id) ? 'To begin, please provide a project title' : 'Project title';
  const projectTitleOptional = ['primary-economic-data', 'deviations'].includes(TEMPLATE.id) ? '(optional but recommended)' : 'optional';
  $('#project-title-slot').innerHTML = isOpeningSection ? '<section class="card project-title">' +
    textField({id: 'project-title', label: projectTitleLabel, value: project.title, data: 'data-title', optional: true, optionalText: projectTitleOptional}) + '</section>' : '';
  $('#hero').hidden = step.id === 'introduction';
  const heroIntroClass = step.id === 'design' || (TEMPLATE.id === 'deviations' && step.id === 'deviations') ? ' class="hero-intro-wide"' : '';
  $('#hero').innerHTML = '<div class="hero-meta">Section ' + numberedIndex + ' of ' + numberedTotal +
    '</div><h1 id="step-title" tabindex="-1">' + esc(step.title) + '</h1>' + (step.intro ? '<p' + heroIntroClass + '>' + esc(step.intro) + '</p>' : '');
  $('#pagination').innerHTML =
    (index > 0 ? '<button class="button quiet" type="button" data-action="step" data-id="' + STEPS[index - 1].id + '">← Previous section</button>' : '<span></span>') +
    (index < STEPS.length - 1 ? '<button class="button strong" type="button" data-action="step" data-id="' + STEPS[index + 1].id + '">' + esc(STEPS[index + 1].label) + ' →</button>' : '');
  redrawWorkspace();
  showProgress();
  if (scroll) {
    (step.id === 'introduction' ? $('#project-title') : $('#step-title'))?.focus({preventScroll: true});
    if (step.id !== 'introduction' && matchMedia('(max-width: 650px)').matches) $('#hero').scrollIntoView({block: 'start'});
    else window.scrollTo(0, 0);
  }
}

function instructionText(block) {
  const withCautionUnderline = value => esc(value).replace(/Note of caution/g, '<u>Note of caution</u>');
  const content = block.spans.map(span => Array.isArray(span) ?
    '<a href="' + esc(span[1]) + '" target="_blank" rel="noopener noreferrer">' + withCautionUnderline(span[0]) + '</a>' :
    span && typeof span === 'object' && span.color ? '<span class="caution-text">' + withCautionUnderline(span.text) + '</span>' :
    span && typeof span === 'object' && span.italic ? '<em>' + withCautionUnderline(span.text) + '</em>' :
    span && typeof span === 'object' && span.bold ? '<strong>' + withCautionUnderline(span.text) + '</strong>' :
    span && typeof span === 'object' && span.underline ? '<u>' + withCautionUnderline(span.text) + '</u>' :
    withCautionUnderline(span)).join('');
  return block.red ? '<span class="caution-text">' + content + '</span>' : content;
}

function renderTemplateIntroduction() {
  const opening = instructionText({spans: SOURCE_INTRODUCTION});
  if (TEMPLATE.id === 'primary-economic-data') {
    const details = INSTRUCTIONS.general.map(block => '<p class="intro-guidance">' + instructionText(block) + '</p>').join('');
    return '<p class="welcome-line">Let\'s begin!</p><p>' + opening + '</p>' + details;
  }
  if (TEMPLATE.id === 'deviations') {
    const details = INSTRUCTIONS.general.map(block => '<p class="intro-guidance">' + instructionText(block) + '</p>').join('');
    return '<p class="welcome-line">Let\'s begin!</p><p>' + opening + '</p>' + details;
  }
  const details = INSTRUCTIONS.general.map(instructionText).join(' ');
  return '<p>' + opening + '<br>' + details + '</p>';
}

function helpBlock(key, css) {
  const blocks = key === 'general' ? [
    {kind: 'paragraph', spans: [SOURCE_TITLE]}, {kind: 'paragraph', spans: SOURCE_INTRODUCTION}, ...INSTRUCTIONS.general,
  ] : INSTRUCTIONS[key];
  if (!blocks?.length) return '';
  const content = [];
  for (let index = 0; index < blocks.length;) {
    const block = blocks[index];
    if (block.kind !== 'bullet') {
      content.push('<p>' + instructionText(block) + '</p>');
      index++;
      continue;
    }
    const items = [];
    while (blocks[index]?.kind === 'bullet') {
      items.push('<li>' + instructionText(blocks[index++]) + '</li>');
    }
    content.push('<ul>' + items.join('') + '</ul>');
  }
  if (TEMPLATE.id === 'primary-economic-data' && /^(administrative-0|collection-0|sample-0|design-|sampling-other-0|analysis-[0-3]|robustness-[0123]$)/.test(key)) {
    return '<div class="section-help-plain" id="instructions-' + key + '">' + content.join('') + '</div>';
  }
  return '<div class="' + css + ' help-content" id="instructions-' + key + '">' + content.join('') + '</div>';
}

function renderQuestion(item) {
  if (item.deviation) return renderDeviationQuestion(item);
  const answer = answerFor(project, item.id);
  const options = Object.entries(item.options).map(([value, label]) =>
    '<label class="choice" lang="en"><input id="' + item.id + '-' + value + '" type="radio" name="' + item.id +
    '" data-question="' + item.id + '" value="' + value + '"' + (answer.choice === value ? ' checked' : '') + '> ' + esc(label) + '</label>');
  const active = visibleFields(item, answer);
  const body = active.map(input => renderField(item, input, answer.values[input.id])).join('');
  const whenHint = TEMPLATE.id === 'primary-economic-data' && item.id === 'when' && answer.choice === 'yes' ?
    '<p class="hint when-concise-hint">Researchers should provide a concise description.</p>' : '';
  const branchNotice = item.branchNotice?.[answer.choice];
  const instruction = branchNotice ? '<p class="notice">' + esc(branchNotice) + '</p>' : item.notice && answer.choice === (item.noticeWhen ?? 'yes') ?
    '<p class="notice">' + instructionText(INSTRUCTIONS[item.id][0]) + '</p>' : '';
  const branchInstructions = (item.branchInstructions?.[answer.choice] ?? []).map(block =>
    '<p>' + instructionText(block) + '</p>').join('');
  const questionHelp = TEMPLATE.id === 'primary-economic-data' && ['whole_population', 'existing_data'].includes(item.id) ? '' : helpBlock(item.id, 'question-help');
  const depth = QUESTION_DEPTH[item.id];
  const followup = depth ? ' data-followup="' + Math.min(depth, 4) + '"' : '';
  const status = inspectQuestion(item, answer);
  const label = progressLabels[status.state];
  const dot = '<span class="progress-dot question-status" role="img" data-question-id="' + item.id +
    '" data-state="' + status.state + '" aria-label="' + label + '" title="' + label + '"></span>';
  return '<article class="card question" id="q-' + item.id + '"' + followup + '><fieldset><legend><span class="question-heading">' +
    dot + '<span>' + esc(item.title) + '</span></span></legend><div class="question-meta">' + questionHelp +
    '</div><div class="choice-list">' + options.join('') + (answer.choice ?
      '<button type="button" class="clear" data-action="clear" data-question="' + item.id + '">Clear response</button>' : '') +
    '</div></fieldset>' + instruction + branchInstructions + (body ? '<div class="response">' + body + whenHint + '</div>' : '') + '</article>';
}

function renderDeviationQuestion(item) {
  const answer = answerFor(project, item.id);
  const status = inspectQuestion(item, answer);
  const label = progressLabels[status.state];
  const dot = '<span class="progress-dot question-status" role="img" data-question-id="' + item.id +
    '" data-state="' + status.state + '" aria-label="' + label + '" title="' + label + '"></span>';
  const fields = item.fields.slice(0, 3).map(input => '<div class="deviation-field"><div class="deviation-guidance"><strong>' +
    esc(input.prompt) + '</strong>' + (input.hint ? '<p>' + esc(input.hint) + '</p>' : '') + '</div>' + renderField(item, input, answer.values[input.id]) + '</div>').join('');
  const severity = item.fields[3];
  const options = Object.entries(item.options).map(([value, text]) => '<label class="choice" lang="en"><input id="' + item.id + '-' + value +
    '" type="radio" name="' + item.id + '" data-question="' + item.id + '" value="' + value + '"' +
    (answer.choice === value ? ' checked' : '') + '> ' + esc(text) + '</label>').join('');
  return '<article class="card question deviation-entry" id="q-' + item.id + '"><div class="deviation-title"><h2>' + dot +
    esc(item.title) + '</h2>' + (project.deviationCount > 1 ? '<button type="button" class="clear" data-action="remove-deviation" data-index="' +
    item.id.slice('deviation-'.length) + '">Remove</button>' : '') + '</div>' + fields +
    '<div class="deviation-field"><div class="deviation-guidance"><strong>' + esc(severity.prompt) + '</strong>' + (severity.hint ? '<p>' + esc(severity.hint) + '</p>' : '') +
    '</p></div><div class="deviation-response"><fieldset class="deviation-severity">' +
    '<div class="choice-list">' + options + (answer.choice ? '<button type="button" class="clear" data-action="clear" data-question="' + item.id + '">Clear choice</button>' : '') +
    '</div></fieldset>' + renderField(item, severity, answer.values[severity.id]) + '</div></div></article>';
}

function renderField(item, input, value) {
  const id = item.id + '--' + input.id;
  const data = 'data-question="' + item.id + '" data-field="' + input.id + '"';
  if (input.type === 'toggle') return '<div class="field"><label class="choice" lang="en"><input id="' + id + '" type="checkbox" ' + data +
    (value ? ' checked' : '') + '> ' + esc(input.label) + '</label></div>';
  if (input.type === 'authors') return '<div class="field"><strong class="field-label" lang="en">' + esc(input.label) + '</strong>' +
    (value ?? []).map(renderAuthor).join('') +
    '<div><button class="button quiet" type="button" data-action="add-author">+ Add author</button></div></div>';
  return textField({id, label: input.label, value, long: input.type === 'long', data, hint: item.deviation ? undefined : input.hint,
    italicLabel: input.italicLabel, hintItalic: input.hintItalic, lang: 'en'});
}

function textField({id, label, value, long = false, data, hint, italicLabel = false, hintItalic = false, optional = false, optionalText = 'optional', lang = 'en'}) {
  return '<div class="field"><label class="field-label" lang="' + lang + '" for="' + id + '">' + (italicLabel ? '<em>' + esc(label) + '</em>' : esc(label)) +
    (optional ? '<span class="optional" lang="en">' + esc(optionalText) + '</span>' : '') + '</label>' +
    (long ? '<textarea rows="2" id="' + id + '" ' + data + (hint ? ' aria-describedby="' + id + '-hint"' : '') + '>\n' + esc(value) +
      '</textarea>' : '<input type="text" id="' + id + '" ' + data + ' value="' + esc(value) + '">') +
    (hint ? '<span class="hint" lang="' + lang + '" id="' + id + '-hint">' + (hintItalic ? '<em>' + esc(hint) + '</em>' : esc(hint)) + '</span>' : '') + '</div>';
}

function renderAuthor(author, index) {
  const roles = CREDIT_ROLES.map((role, pos) => '<label class="role" lang="en"><input type="checkbox" id="role-' + index + '-' + pos + '" data-author="' +
    index + '" data-role="' + pos + '"' + (author.roles.includes(role) ? ' checked' : '') + '> ' + esc(role) + '</label>').join('');
  return '<div class="repeat-item"><div class="repeat-head"><strong>Author ' + (index + 1) + '</strong><button type="button" class="clear" data-action="remove-author" data-index="' +
    index + '">Remove</button></div>' + textField({id: 'author-' + index, label: 'Name', value: author.name, data: 'data-author="' + index + '"'}) +
    '<div class="roles" aria-label="CRediT roles">' + roles + '</div></div>';
}

function renderReferences() {
  const answer = answerFor(project, 'add_references');
  return renderQuestion(BY_ID.add_references) + (answer.choice !== 'yes' ? '' :
    '<section class="card"><h2 class="review-heading" lang="en">References</h2><p>References appear at the end of the exported protocol.</p>' +
    project.references.map((ref, index) => '<div class="repeat-item"><div class="repeat-head"><strong>Reference ' + (index + 1) +
      '</strong><button type="button" class="clear" data-action="remove-reference" data-index="' + index + '">Remove</button></div>' +
      textField({id: 'citation-' + index, label: 'Full citation', value: ref.citation, long: true, data: 'data-reference="' + index + '" data-key="citation"'}) +
      textField({id: 'locator-' + index, label: 'DOI or URL', value: ref.locator, data: 'data-reference="' + index + '" data-key="locator"', optional: true}) + '</div>'
    ).join('') + '<button class="button quiet" type="button" data-action="add-reference">+ Add reference</button></section>');
}

function renderReview() {
  const issues = [...inspect(project)].filter(([, status]) => !status.complete);
  return '<section class="card"><h2 class="review-heading">Completion review</h2>' +
    '<p>Responses and justifications are optional. Any applicable fields left blank remain blank in the PDF.</p>' +
    (issues.length ? '<details' + (issues.length <= 4 ? ' open' : '') + '><summary>' + issues.length + ' question' + (issues.length > 1 ? 's' : '') +
      ' to review</summary><ul class="issues">' + issues.map(([id, status]) => '<li><button type="button" class="link-button" data-action="review-question" data-id="' + id +
        '" lang="en">' + esc(BY_ID[id].title) + '</button> <span class="hint">· ' + (status.answered ?
          esc(status.fieldsMissing.map(input => input.label).join(', ')) : 'Unanswered') + '</span></li>').join('') + '</ul></details>' :
      '<p>All applicable fields are complete.</p>') + '</section>' + previewCard() +
    '<section class="card"><h2 class="review-heading">Protocol exports</h2><p>Available formats include paginated PDF, editable Word, continuous HTML, Markdown and protocol JSON.</p>' +
    '<div class="actions"><button class="button strong" type="button" data-action="pdf">Download PDF</button>' +
    '<button class="button strong" type="button" data-action="word">Download Word</button>' +
    '<button class="button strong" type="button" data-action="html">Download HTML</button>' +
    '<button class="button quiet" type="button" data-action="markdown">Markdown</button>' +
    '<button class="button quiet" type="button" data-action="publication">Protocol JSON</button></div>' +
    '<p class="hint"><a href="https://help.osf.io/article/330-create-a-preregistration" target="_blank" rel="noopener noreferrer">Register the pre-registration on OSF ↗</a></p></section>' +
    '<section class="card"><h2 class="review-heading">Next steps?</h2><p>Researchers can deposit the exported document as a free-form pre-registration on a repository. Examples include:</p>' +
    '<ul><li><a href="https://osf.io/" target="_blank" rel="noopener noreferrer">Open Science Framework</a></li>' +
    '<li><a href="https://zenodo.org/" target="_blank" rel="noopener noreferrer">Zenodo</a></li>' +
    '<li><a href="https://researchbox.org/" target="_blank" rel="noopener noreferrer">ResearchBox</a></li>' +
    '<li><a href="https://www.socialscienceregistry.org/" target="_blank" rel="noopener noreferrer">AEA RCT Registry</a></li></ul>' +
    '<p>If the researchers decide to use a different storage platform, they should ensure that it provides a time stamp.</p></section>' +
    '<section class="card"><h2 class="review-heading">Portable draft</h2><p>The draft includes responses retained in inactive branches. Import it to resume work on another device.</p>' +
    '<button class="button quiet" type="button" data-action="draft">Download draft JSON</button></section>';
}

function redrawWorkspace(focusId) {
  const workspace = $('#workspace');
  const openDetails = [...workspace.querySelectorAll('details[open][id]')].map(item => item.id);
  const selection = focusId && document.activeElement?.id === focusId &&
    typeof document.activeElement?.selectionStart === 'number' ? document.activeElement.selectionStart : null;
  const step = STEPS.find(item => item.id === project.step);
  if (step.id === 'references') workspace.innerHTML = renderReferences();
  else if (step.id === 'review') {
    workspace.innerHTML = renderReview();
    refreshProtocolPreview(getPublication(project));
  }
  else {
    const enabled = activeQuestions(project);
    workspace.innerHTML = (step.groups ?? []).map((group, index) => '<section class="question-group">' +
      (group.title ? '<h2 class="group-title" lang="en">' + esc(group.title) + '</h2>' : '') +
      helpBlock(group.helpKey ?? step.id + '-' + index, 'section-help') +
      group.questions.filter(question => enabled.has(question.id)).map(renderQuestion).join('') + '</section>').join('') +
      (step.id === 'deviations' ? '<button class="button strong add-deviation" type="button" data-action="add-deviation"' +
        (project.deviationCount >= 100 ? ' disabled' : '') + '>+ Add deviation</button>' : '');
  }
  for (const id of openDetails) {
    const element = document.getElementById(id);
    if (element) element.open = true;
  }
  for (const area of workspace.querySelectorAll('textarea')) resize(area);
  if (focusId) {
    const target = document.getElementById(focusId);
    target?.focus({preventScroll: true});
    if (selection !== null && typeof target?.selectionStart === 'number') target.setSelectionRange(selection, selection);
  }
}

function editQuestion(question, focusId, change) {
  const cardId = 'q-' + question;
  const previousTop = document.getElementById(cardId)?.getBoundingClientRect().top;
  edit(change);
  redrawWorkspace(focusId);

  // Replacing the form can move the browser's scroll anchor. Keep this card in place.
  const currentTop = document.getElementById(cardId)?.getBoundingClientRect().top;
  if (previousTop !== undefined && currentTop !== undefined && currentTop !== previousTop) {
    window.scrollBy(0, currentTop - previousTop);
  }
}

function resize(area) {
  area.style.height = 'auto';
  area.style.height = (area.scrollHeight + 2) + 'px';
}

function showProgress() {
  const statuses = inspect(project);
  const complete = [...statuses.values()].filter(status => status.complete).length;
  const ratio = statuses.size ? complete / statuses.size : 0;
  $('#progress').value = ratio;
  $('#progress-percent').textContent = Math.round(100 * ratio) + '%';
  $('#progress-note').textContent = complete + ' of ' + statuses.size + ' applicable question' +
    (statuses.size === 1 ? '' : 's') + ' complete';

  for (const dot of $('#workspace').querySelectorAll('.question-status')) {
    const status = statuses.get(dot.dataset.questionId);
    if (!status || dot.dataset.state === status.state) continue;
    dot.dataset.state = status.state;
    dot.title = progressLabels[status.state];
    dot.setAttribute('aria-label', dot.title);
  }

  const sections = sectionProgress(project, statuses);
  for (const button of $('#steps').querySelectorAll('.step-button')) {
    const section = sections.get(button.dataset.id);
    const label = progressLabels[section.state];
    const counts = section.total ? ' (' + section.complete + ' of ' + section.total + ' complete)' : '';
    const dot = button.querySelector('.progress-dot');
    if (dot) dot.dataset.state = section.state;
    button.title = label + counts;
    button.setAttribute('aria-label', button.querySelector('.step-label').textContent + '. ' + label + counts);
  }
}

function getEditableAnswer(id) {
  return project.answers[id] ??= {choice: '', values: {}};
}

function download(contents, suffix, type, title = project.title) {
  const name = title.trim().normalize('NFKD').replace(/\p{M}/gu, '').replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '').slice(0, 75) || 'pre-registration';
  const url = URL.createObjectURL(new Blob([contents], {type}));
  const link = document.createElement('a');
  link.href = url;
  link.download = name + suffix;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

function markdown(protocol) {
  const line = text => text.replace(/[&<>]/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;'})[character])
    .replace(/[\\`*_\[\]#|]/g, '\\$&');
  const block = text => text.split(/\r?\n/).map(part => '> ' + line(part)).join('\n');
  const parts = ['# ' + line(protocol.title.replace(/\s+/g, ' ') || SOURCE_TITLE)];
  for (const section of protocol.sections) {
    parts.push('## ' + section.title);
    for (const group of section.groups) {
      if (group.title) parts.push('### ' + group.title);
      for (const question of group.questions) {
        const fields = question.fields.map(input => '**' + line(input.label) + '**\n\n' + block(formatFieldValue(input.value)));
        parts.push('**' + line(question.question) + '**\n\n' +
          block(question.selection) + (fields.length ? '\n\n' + fields.join('\n\n') : ''));
      }
    }
  }
  if (protocol.template.reuseNotice) parts.push(block(protocol.template.reuseNotice));
  if (protocol.references.length) {
    parts.push('## References');
    protocol.references.forEach((ref, index) => parts.push('**' + (index + 1) + '.**\n\n' + block([ref.citation, ref.locator].filter(Boolean).join('\n'))));
  }
  return parts.join('\n\n') + '\n';
}

async function exportProtocolDocument(button, kind) {
  const isPdf = kind === 'pdf';
  const label = isPdf ? 'PDF' : 'Word';
  const title = project.title;
  const contents = getPublication(project);
  button.disabled = true;
  button.textContent = 'Preparing ' + label + '…';
  try {
    await new Promise(resolve => setTimeout(resolve, 0));
    if (isPdf) {
      download(buildFilledPdf(contents), '-protocol.pdf', 'application/pdf', title);
    } else {
      download(buildWordProtocol(contents), '-protocol.docx', DOCX_TYPE, title);
    }
    toast(label + ' ready.');
  } catch (error) {
    console.error(error);
    toast('The ' + label + ' document could not be generated. Your draft remains available.');
  } finally {
    button.disabled = false;
    button.textContent = 'Download ' + label;
  }
}

$('#main').addEventListener('input', event => {
  const target = event.target;
  if (!target.matches('textarea, input[type=text]')) return;
  const {author, reference, key, question, field} = target.dataset;
  edit(() => {
    if ('title' in target.dataset) project.title = target.value;
    else if (author !== undefined) getEditableAnswer('contributions').values.authors[author].name = target.value;
    else if (reference !== undefined) project.references[reference][key] = target.value;
    else if (question && field) getEditableAnswer(question).values[field] = target.value;
  }, target.id);
  if (target.matches('textarea')) resize(target);
});

$('#workspace').addEventListener('change', event => {
  const target = event.target;
  const {question, field, role, author} = target.dataset;
  if (target.matches('input[type=radio]')) {
    editQuestion(question, target.id, () => { getEditableAnswer(question).choice = target.value; });
  } else if (target.matches('input[type=checkbox]') && field) {
    editQuestion(question, target.id, () => { getEditableAnswer(question).values[field] = target.checked; });
  } else if (target.matches('input[type=checkbox]') && role !== undefined) {
    edit(() => {
      const roles = getEditableAnswer('contributions').values.authors[author].roles;
      const item = CREDIT_ROLES[Number(role)];
      if (target.checked) roles.push(item);
      else roles.splice(roles.indexOf(item), 1);
    });
  }
});

document.addEventListener('click', event => {
  const button = event.target.closest('button[data-action]');
  if (!button || !project) return;
  const {action, id, question, index} = button.dataset;
  switch (action) {
    case 'step': moveStep(id); break;
    case 'review-question': moveStep(BY_ID[id].step, id); break;
    case 'preview-open': openProtocolPreview(button); break;
    case 'preview-close': $('#protocol-dialog').close(); break;
    case 'preview-previous': showPreviewPage(protocolPreview.index - 1); break;
    case 'preview-next': showPreviewPage(protocolPreview.index + 1); break;
    case 'html': download(buildHtmlProtocol(getPublication(project)), '-protocol.html', 'text/html;charset=utf-8'); break;
    case 'save': save(true); break;
    case 'projects': renderProjectPicker(); break;
    case 'close-projects': dialog.close(); break;
    case 'open-project': openProject(id); break;
    case 'new-project': {
      const newProject = createProject();
      library.projects.push(newProject);
      openProject(newProject.id);
      $('#project-title')?.focus();
      break;
    }
    case 'import': draftFile.click(); break;
    case 'clear': {
      const first = Object.keys(BY_ID[question].options)[0];
      editQuestion(question, question + '-' + first, () => { getEditableAnswer(question).choice = ''; });
      break;
    }
    case 'add-author': {
      const authors = getEditableAnswer('contributions').values.authors ??= [];
      edit(() => { authors.push({name: '', roles: []}); });
      redrawWorkspace('author-' + (authors.length - 1));
      break;
    }
    case 'add-deviation': {
      let next;
      edit(() => {
        project.deviationCount = Math.min(100, project.deviationCount + 1);
        ensureDeviationQuestions(project);
        next = project.deviationCount;
        project.answers['deviation-' + next] = {choice: '', values: {}};
      });
      redrawWorkspace('deviation-' + next + '--what');
      break;
    }
    case 'remove-deviation': {
      const removed = Number(index);
      edit(() => {
        for (let number = removed; number < project.deviationCount; number++) {
          project.answers['deviation-' + number] = project.answers['deviation-' + (number + 1)];
        }
        delete project.answers['deviation-' + project.deviationCount];
        project.deviationCount = Math.max(1, project.deviationCount - 1);
      });
      redrawWorkspace();
      break;
    }
    case 'remove-author': {
      const authors = getEditableAnswer('contributions').values.authors;
      edit(() => { authors.splice(Number(index), 1); });
      redrawWorkspace('author-' + Math.min(Number(index), authors.length - 1));
      if (!authors.length) $('[data-action=add-author]').focus();
      break;
    }
    case 'add-reference': {
      edit(() => { project.references.push({citation: '', locator: ''}); });
      redrawWorkspace('citation-' + (project.references.length - 1));
      break;
    }
    case 'remove-reference': {
      edit(() => { project.references.splice(Number(index), 1); });
      redrawWorkspace('citation-' + Math.min(Number(index), project.references.length - 1));
      if (!project.references.length) $('[data-action=add-reference]').focus();
      break;
    }
    case 'draft':
      download(JSON.stringify({format: 'preregistration-draft', version, template: TEMPLATE, project}, null, 2), '-draft.json', 'application/json');
      break;
    case 'publication':
      download(JSON.stringify(getPublication(project), null, 2), '-protocol.json', 'application/json');
      break;
    case 'markdown':
      download(markdown(getPublication(project)), '-protocol.md', 'text/markdown;charset=utf-8');
      break;
    case 'pdf':
    case 'word': void exportProtocolDocument(button, action); break;
  }
});

draftFile.addEventListener('change', async () => {
  const file = draftFile.files[0];
  if (!file) return;
  try {
    const imported = readDraft(JSON.parse(await file.text()));
    // Import as a separate project so a newer local draft stays available.
    imported.id = newId();
    imported.updatedAt = new Date().toISOString();
    library.projects.push(imported);
    openProject(imported.id);
    toast('Draft imported.');
  } catch (error) {
    toast(error instanceof SyntaxError ? 'The selected file is not valid JSON.' : error.message);
  } finally {
    draftFile.value = '';
  }
});

const previewDialog = $('#protocol-dialog');
let previewBackdrop = false;
previewDialog.addEventListener('pointerdown', event => { previewBackdrop = event.target === previewDialog; });
previewDialog.addEventListener('click', event => {
  if (previewBackdrop && event.target === previewDialog) previewDialog.close();
  previewBackdrop = false;
});

document.addEventListener('keydown', event => {
  if (!project || (!event.metaKey && !event.ctrlKey) || event.altKey || event.isComposing) return;
  const key = event.key.toLowerCase();
  if (key === 's') {
    event.preventDefault();
    save(true);
  } else if ((key === 'z' || (key === 'y' && event.ctrlKey)) && !dialog.open && !previewDialog.open) {
    event.preventDefault();
    undo(event.shiftKey || key === 'y');
  }
});

let lastWidth = innerWidth;
addEventListener('resize', () => {
  if (lastWidth === innerWidth) return;
  lastWidth = innerWidth;
  for (const area of document.querySelectorAll('textarea')) resize(area);
});

async function initialize() {
  if (folderMode) {
    try {
      library = await readFolderProjects();
    } catch {
      updateSaveStatus('Project directory unavailable', true);
      $('#workspace').textContent = 'Open the private editor link from the terminal to access your projects.';
      return;
    }
  } else {
    library = readBrowserProjects();
    $('#local-mode-notice').hidden = false;
  }
  project = library.projects.find(item => item.id === library.active) ?? library.projects[0];
  library.active = project.id;
  renderStep();
  if (!folderMode) updateSaveStatus('Browser storage only');
  else if (pendingWrites.size) void writePending();
  else updateSaveStatus('Project folder connected');
}

void initialize();
