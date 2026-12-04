const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {test} = require('node:test');

const root = path.resolve(__dirname, '..');
const scripts = ['schema.js', 'instructions.js', 'citation.js', 'model.js', 'pdf-layout.js', 'pagination.js', 'protocol-layout.js', 'pdf.js', 'docx.js', 'html.js'].map(name => fs.readFileSync(path.join(root, 'src', name), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');

// Helvetica layout is exercised without launching a browser. One synthetic
// stencil cell exercises the Unicode image path; browser typography is separate.
const document = {createElement() {
  const canvas = {};
  canvas.getContext = () => ({
    measureText: text => ({width: text.length * Number(canvas.getContext2.font.match(/[\d.]+(?=px)/)[0]) * 0.52}),
    fillText() {},
    getImageData: (_, __, width, height) => {
      const data = new Uint8ClampedArray(width * height * 4);
      data[3] = 255;
      return {data};
    },
  });
  canvas.getContext2 = canvas.getContext();
  canvas.getContext = () => canvas.getContext2;
  return canvas;
}};
const context = vm.createContext({assert, structuredClone, Blob, TextEncoder, atob, document, process, fs});
vm.runInContext(scripts.join('\n'), context);
const check = code => vm.runInContext(code, context);

test('the source sizes cover all original response boxes', () => {
  check(`{
    assert.equal(QUESTIONS.length, 62);
    assert.equal(CREDIT_ROLES.length, 14);
    for (const item of QUESTIONS) {
      for (const field of item.fields.filter(field => field.type !== 'toggle')) {
        assert.ok(RESPONSE_BOX_HEIGHTS[item.id]?.[field.id] > 0, item.id + ':' + field.id);
      }
    }
  }`);
});

test('the shared table layout has a slot for every answer and preserves the original grids', () => {
  check(`{
    const questions = QUESTIONS.map(item => ({
      id: item.id,
      choice: Object.keys(item.options)[0],
      fields: item.fields.map(field => ({
        id: field.id,
        value: field.type === 'authors' ? [{name: 'contributions:authors', roles: ['Conceptualization']}] :
          item.id + ':' + field.id,
      })),
    }));
    const form = buildProtocolForm({title:'Study title', sections:[{groups:[{questions}]}], references:[]});
    const linkedBoxes = form.flatMap(block => block.rows ?? []).flatMap(row => row.cells).flat()
      .filter(item => item.type === 'box').flatMap(item => item.spans).join(' ');
    for (const item of QUESTIONS) {
      for (const field of item.fields.filter(field => field.id !== 'credit')) {
        assert.ok(linkedBoxes.includes(item.id + ':' + field.id), item.id + ':' + field.id);
      }
    }
    const tables = form.filter(block => block.type === 'table');
    const prompts = tables.flatMap(table => table.rows).flatMap(row => row.cells).flat()
      .filter(item => item.style === 'heading').map(item => item.spans.join(''));
    for (const {title} of QUESTIONS) assert.ok(prompts.includes(title), title);
    assert.equal(tables.length, 14);
    for (const table of tables) assert.equal(table.widths.reduce((a,b) => a+b, 0), FORM_WIDTH);
  }`);
});

test('all direct conditions mask subordinate answers and transitive gates', () => {
  check(`{
    const cases = {
      sample_rationale: [['power_approach','economic_effect','power_mht','alpha','power_results','power_code'], ['precision']],
      precision: [['precision_effect','precision_sd','precision_calculations'], ['resources']],
      resources: [['whole_population'], ['heuristics']],
      heuristics: [['heuristic_sources'], []],
      randomization: [['randomization_procedure'], []],
      blinding: [['blinding_procedure'], []],
      exclusions: [['exclusion_definition'], []],
      missing_outliers: [['missing_outlier_method'], []],
      hypotheses: [['hypothesis_relationships','hypothesis_direction'], []],
      stat_tests: [['stat_test_definition'], []],
      multiple_tests: [['mht_method'], []],
      mht_method: [['mht_level'], []],
      multiverse: [['multiverse_count'], []],
      reliability: [['reliability_impact'], []],
      neutral_tests: [['neutral_test_definition'], []],
      exploratory: [['exploratory_severity'], []],
    };
    assert.equal(Object.values(cases).flat(2).length, QUESTIONS.filter(q => q.when).length);
    for (const [parent, [yeses, noes]] of Object.entries(cases)) {
      const project = createProject();
      let ancestor = BY_ID[parent].when;
      while (ancestor) {
        project.answers[ancestor[0]] = {choice: ancestor[1], values: {}};
        ancestor = BY_ID[ancestor[0]].when;
      }
      for (const choice of ['', 'yes', 'no']) {
        project.answers[parent] = {choice, values: {}};
        const active = activeQuestions(project);
        assert.ok(active.has(parent), parent);
        yeses.forEach(id => assert.equal(active.has(id), choice === 'yes', id));
        noes.forEach(id => assert.equal(active.has(id), choice === 'no', id));
      }
    }
    const project = createProject();
    project.answers.sample_rationale = {choice: 'yes', values: {}};
    project.answers.precision = {choice: 'no', values: {}};
    project.answers.resources = {choice: 'no', values: {}};
    project.answers.heuristics = {choice: 'yes', values: {}};
    assert.ok(!activeQuestions(project).has('heuristic_sources'));
    project.answers.multiple_tests = {choice: 'yes', values: {}};
    project.answers.mht_method = {choice: 'no', values: {correction_planned: true}};
    assert.ok(activeQuestions(project).has('mht_level'));
    project.answers.multiple_tests.choice = 'no';
    assert.ok(!activeQuestions(project).has('mht_level'));
  }`);
});

test('export pagination keeps template headings and conditional wording together when responses continue', () => {
  check(`{
    const project = createProject();
    project.answers.hypotheses = {choice: 'yes', values: {}};
    project.answers.hypothesis_relationships = {choice: 'yes', values: {
      detail: Array.from({length:100}, (_, i) => 'Relationship line ' + i).join('\\n'),
    }};
    project.answers.multiple_tests = {choice: 'yes', values: {}};
    project.answers.mht_method = {choice: 'no', values: {
      reason: Array.from({length:100}, (_, i) => 'Correction line ' + i).join('\\n'),
    }};
    const normalize = text => text.replace(/\\s+/g, ' ').trim();
    const asText = lines => normalize(lines.map(line => line.runs?.map(run => run.text).join('') ?? '').join(' '));
    const rowText = row => row.cells.map(asText).join(' ');
    const starts = [
      ['Reliability checks/Outcome-neutral tests', BY_ID['reliability'].title],
      ['Multiverse analysis / Specification curves', BY_ID['multiverse'].title],
      ['Hypotheses / Questions of interest', BY_ID['hypotheses'].title, BY_ID['hypothesis_relationships'].title,
        BY_ID['hypothesis_direction'].title, 'If no is selected, researchers do not specify hypotheses.',
        'If no, researchers do not describe the relationships between the variables.'],
      ['Multiple Hypothesis Testing (MHT)', BY_ID['multiple_tests'].title, BY_ID['mht_method'].title,
        'If no is selected, researchers do not plan to test multiple hypotheses or run multiple statistical tests.',
        'If no, researchers do not describe the chosen MHT correction method.'],
    ];
    for (const draft of [createProject(), project]) {
      const pages = paginateForm(buildProtocolForm(getPublication(draft)), pdfPainter(null));
      const texts = pages.map(page => normalize(page.map(part => part.type === 'row' ? rowText(part) : asText(part.lines ?? [])).join(' ')));
      for (const [title, first, ...wording] of starts) {
        const isBanner = part => part.shade && rowText(part).includes(title);
        const p = pages.findIndex(page => page.some(isBanner));
        assert.ok(p >= 0, title);
        const banner = pages[p].findIndex(isBanner);
        assert.ok(pages[p][banner + 1]?.type === 'row', title);
        assert.ok(rowText(pages[p][banner + 1]).includes(first), first);
        for (const phrase of wording) {
          const containsWording = draft === project ? texts.slice(p).some(text => text.includes(phrase)) : texts[p].includes(phrase);
          assert.ok(containsWording, phrase);
        }
      }
      for (const answer of ['Relationship line', 'Correction line']) {
        if (draft !== project) continue;
        const start = texts.findIndex(text => text.includes(answer + ' 0'));
        const end = texts.findIndex(text => text.includes(answer + ' 99'));
        assert.ok(start >= 0 && end > start, answer);
        const fieldLine = (page, index) => page.flatMap(part => part.cells ?? []).flat().find(line =>
          line.runs?.some(run => run.text === answer + ' ' + index));
        const first = fieldLine(pages[start], 0);
        const last = fieldLine(pages[end], 99);
        assert.ok(first?.box);
        assert.equal(last?.box, first.box);
        assert.ok(texts.slice(start, end + 1).every(text => !text.includes('Full response follows')));
      }
      const pageLimit = FORM_PAGE.height - 2 * FORM_PAGE.marginY;
      assert.ok(pages.every(page => page.reduce((sum, part) => sum + part.height, 0) <= pageLimit));
    }
  }`);
});

test('inactive branches are recoverable in a draft and omitted from publications', () => {
  check(`{
    const project = createProject();
    project.answers.contributions = {choice: 'yes', values: {credit: true, detail: 'hidden text',
      authors: [{name: 'A. Author', roles: ['Software', 'Resources']}] }};
    project.answers.randomization = {choice: 'no', values: {reason: 'observational test'}};
    project.answers.randomization_procedure = {choice: 'yes', values: {detail: 'subordinate text'}};
    project.answers.existing_data = {choice: 'yes', values: {}};
    project.references.push({citation: 'Study reference', locator: 'https://example.org/'});
    const draft = readDraft({format: 'preregistration-draft', version, template: TEMPLATE, project});
    const serialized = JSON.stringify(getPublication(draft));
    assert.match(serialized, /A. Author/);
    assert.match(serialized, /observational test/);
    assert.match(serialized, /Study reference/);
    assert.doesNotMatch(serialized, /hidden text|subordinate text/);
    assert.equal(draft.answers.randomization_procedure.values.detail, 'subordinate text');
    assert.throws(() => readDraft({format: 'preregistration-draft', version: 999, project}));
  }`);
});

test('undo and redo retain original values and group consecutive edits', () => {
  check(`{
    let project = createProject();
    const history = {past: [], future: [], key: null, at: 0};
    historyEdit(history, project, 'title', 100);
    project.title = 'I';
    historyEdit(history, project, 'title', 200);
    project.title = 'II';
    historyEdit(history, project, null, 300);
    project.answers.whom = {choice: 'no', values: {}};
    project = historyMove(history, project);
    assert.equal(project.title, 'II');
    assert.equal(project.answers.whom, undefined);
    project = historyMove(history, project);
    assert.equal(project.title, '');
    project = historyMove(history, project, true);
    assert.equal(project.title, 'II');
    project = historyMove(history, project, true);
    assert.equal(project.answers.whom.choice, 'no');
  }`);
});

test('long answers and every CRediT contributor stay in the form in both document formats', async () => {
  const [pdf, docx] = check(`(() => {
    const project = createProject();
    project.title = 'Test doctoral — Économie';
    project.answers.project_type = {choice: 'other', values: {other:'Survey panel'}};
    project.answers.contributions = {choice:'yes', values:{credit:true, detail:'Do not publish me', authors: [
      {name:'Élodie Martin', roles:['Conceptualization','Software','Resources']}, {name:'Camille Durand',roles:['Formal analysis']},
      ...Array.from({length: 19}, (_, index) => ({name: 'Contributor ' + (index + 3), roles: ['Validation']})),
    ]}};
    const log = Array.from({length: 112}, (_, index) => 'Line ' + (index + 1) + ': empirical setting.');
    project.answers.description = {choice: 'yes', values:{detail:'Opening of the study description.\\n' +
      log.join('\\n') + '\\n' + 'Q'.repeat(1350) + '\\nUnicode branch γ.\\nEnd of response: reproducibility.'}};
    project.answers.timeline = {choice:'yes', values:{detail:'Timeline begins after the full study description.'}};
    project.answers.funding = {choice:'no', values:{reason:'No grant was received.'}};
    project.answers.multiple_tests = {choice:'yes', values:{}};
    project.answers.mht_method = {choice:'yes', values:{detail:'Benjamini and Hochberg.'}};
    project.answers.mht_level = {choice:'yes', values:{detail:'Prespecified FDR and hypothesis families.'}};
    project.references.push({citation:'Arpinon, T. (2025). Pre-registration for Economists.', locator:'https://hal.science/hal-04943071'});
    const publication = getPublication(project);
    return [buildFilledPdf(publication), buildWordProtocol(publication)];
  })()`);
  const bytes = Buffer.from(await pdf.arrayBuffer());
  const source = bytes.toString('latin1');
  const wordBytes = Buffer.from(await docx.arrayBuffer());
  const word = wordBytes.toString('utf8');
  const startxref = Number(source.match(/startxref\n(\d+)\n%%EOF/)[1]);
  assert.equal(bytes.subarray(startxref, startxref + 5).toString(), 'xref\n');
  assert.match(source, /\/ActualText <FEFF[0-9A-F]+>/);
  assert.match(source, /\/ImageMask true/);
  const encoded = text => Buffer.from(text, 'latin1').toString('hex');
  const timeline = 'Timeline begins after the full study description.';
  const final = 'End of response: reproducibility.';
  for (const text of ['Camille Durand', 'Contributor 21', 'References', final, timeline]) {
    assert.match(source, new RegExp(encoded(text)));
    assert.ok(word.includes(text), text);
  }
  assert.ok(source.indexOf(encoded('Contributor 21')) < source.indexOf(encoded('Opening of the study description.')));
  assert.ok(source.indexOf(encoded(final)) < source.indexOf(encoded(timeline)));
  assert.ok(word.indexOf(final) < word.indexOf(timeline));
  for (let line = 1; line <= 112; line++) {
    assert.ok(source.includes(encoded('Line ' + line + ': empirical setting.')), 'Missing PDF line ' + line);
    assert.ok(word.includes('Line ' + line + ': empirical setting.'), 'Missing DOCX line ' + line);
  }
  const streamText = [...source.matchAll(/<[0-9a-f]+> Tj/g)].map(match =>
    Buffer.from(match[0].slice(1, -4), 'hex').toString('latin1')).join('');
  assert.equal([...streamText.matchAll(/Q{20,}/g)].reduce((sum, match) => sum + match[0].length, 0), 1350);
  for (const forbidden of ['Annex', 'Do not publish me']) {
    assert.doesNotMatch(source, new RegExp(encoded(forbidden)));
    assert.ok(!word.includes(forbidden));
  }
  if (process.env.PREREG_EXPORT_CHECK) {
    fs.writeFileSync(path.join(process.env.PREREG_EXPORT_CHECK, 'long.pdf'), bytes);
    fs.writeFileSync(path.join(process.env.PREREG_EXPORT_CHECK, 'long.docx'), wordBytes);
  }
});

test('the bundled application handles keyboard shortcuts, automatic saves, and reopening a project', () => {
  const elements = new Map();
  const browserStorage = new Map();
  const mockElement = () => ({
    innerHTML: '', textContent: '', hidden: true, lastElementChild: {textContent: ''},
    handlers: {}, dataset: {}, files: [],
    querySelectorAll() { return []; },
    addEventListener(name, handler) { this.handlers[name] = handler; },
    setAttribute() {}, removeAttribute() {}, focus() {}, close() { this.open = false; },
  });
  const doc = mockElement();
  doc.getElementById = () => null;
  doc.querySelector = selector => {
    if (!elements.has(selector)) elements.set(selector, mockElement());
    return elements.get(selector);
  };
  const env = vm.createContext({
    document: doc, console, structuredClone,
    Blob, TextEncoder, Intl, innerWidth: 1440,
    addEventListener() {}, setTimeout() {}, clearTimeout() {},
    window: {scrollTo() {}}, matchMedia: () => ({matches: false}),
    localStorage: {
      getItem: key => browserStorage.get(key) ?? null,
      setItem: (key, data) => browserStorage.set(key, data),
    },
  });
  const script = html.match(/<script>([\s\S]*)<\/script>/)[1];
  const init = () => vm.runInContext(script, env);
  init();
  const workspace = doc.querySelector('#workspace');
  assert.match(workspace.innerHTML, /id="project-title"/);
  const type = text => workspace.handlers.input({target: {
    id: 'project-title', value: text, dataset: {title: ''}, matches: selector => selector.includes('input'),
  }});
  const key = (letter, shiftKey = false) => {
    let caught = false;
    doc.handlers.keydown({key: letter, metaKey: true, shiftKey, preventDefault() { caught = true; }});
    assert.ok(caught);
  };
  const saved = () => JSON.parse(browserStorage.get('primary-economics-preregistration:v1'));
  type('Premier brouillon');
  assert.equal(saved().projects[0].title, 'Premier brouillon');
  key('z');
  assert.equal(saved().projects[0].title, '');
  key('z', true);
  assert.equal(saved().projects[0].title, 'Premier brouillon');
  key('s');
  assert.match(doc.querySelector('#toast').textContent, /Draft saved in this browser/);
  const action = (action, id) => doc.handlers.click({target: {closest: () => ({dataset: {action, id}})}});
  const firstId = saved().active;
  action('new-project');
  type('Autre brouillon');
  assert.equal(saved().projects.length, 2);
  assert.equal(saved().projects.find(value => value.id === saved().active).title, 'Autre brouillon');
  action('open-project', firstId);
  assert.match(workspace.innerHTML, /value="Premier brouillon"/);
  assert.match(workspace.innerHTML, /data-question-id="funding" data-state="not-started"/);

  let questionTop = 126;
  let rebuildOffset = 380;
  let lastFocus;
  let markup = workspace.innerHTML;
  Object.defineProperty(workspace, 'innerHTML', {
    get: () => markup,
    set: value => {
      markup = value;
      questionTop += rebuildOffset;
    },
  });
  doc.getElementById = id => {
    if (id === 'q-funding') return {getBoundingClientRect: () => ({top: questionTop})};
    if (id.startsWith('funding-')) return {focus: options => { lastFocus = {id, options}; }};
    return null;
  };
  env.window.scrollBy = (x, y) => {
    assert.equal(x, 0);
    questionTop -= y;
  };

  const dot = {...mockElement(), dataset: {questionId: 'funding', state: 'not-started'}};
  workspace.querySelectorAll = selector => selector === '.question-status' ? [dot] : [];
  workspace.handlers.change({target: {
    id: 'funding-no', value: 'no', dataset: {question: 'funding'}, matches: selector => selector === 'input[type=radio]',
  }});
  assert.match(workspace.innerHTML, /data-question-id="funding" data-state="in-progress"/);
  assert.equal(dot.dataset.state, 'in-progress');
  assert.equal(questionTop, 126, 'selecting an option restores the card position after a rebuild');
  assert.equal(lastFocus.id, 'funding-no');
  assert.equal(lastFocus.options.preventScroll, true);
  const enterJustification = value => workspace.handlers.input({target: {
    id: 'funding--reason', value, dataset: {question: 'funding', field: 'reason'},
    matches: selector => selector === 'textarea, input[type=text]',
  }});
  const formWithOpenJustification = workspace.innerHTML;
  enterJustification('No funding was provided.');
  assert.equal(dot.dataset.state, 'complete');
  assert.equal(dot.title, 'Complete');
  assert.equal(workspace.innerHTML, formWithOpenJustification, 'typing should keep the current form in place');
  enterJustification('   ');
  assert.equal(dot.dataset.state, 'in-progress');
  assert.equal(questionTop, 126, 'typing does not change the card position');

  rebuildOffset = -145;
  doc.handlers.click({target: {closest: () => ({dataset: {action: 'clear', question: 'funding'}})}});
  assert.match(workspace.innerHTML, /data-question-id="funding" data-state="not-started"/);
  assert.equal(questionTop, 126, 'clearing an option also restores the card position');
  assert.equal(lastFocus.id, 'funding-yes');
  const freshSession = vm.createContext({...env});
  vm.runInContext(script, freshSession);
  assert.match(workspace.innerHTML, /value="Premier brouillon"/);
});

test('each question has verbatim instructions and the cited sources retain hyperlinks', () => {
  check(`{
    assert.ok(QUESTIONS.every(item => INSTRUCTIONS[item.id]?.length));
    const count = Object.values(INSTRUCTIONS).reduce((n, blocks) => n + blocks.length, 0);
    assert.equal(count, 230);
    const guarantor = INSTRUCTIONS.guarantor[0].spans;
    assert.match(guarantor[0], /^Researchers can select one researcher among the consortium/);
    assert.deepEqual(guarantor[1], ['Rennie et al.(1997);', 'https://pubmed.ncbi.nlm.nih.gov/9268280/']);
    assert.deepEqual(guarantor[3], ['Sánchez-Jiménez et al.(2017)', 'https://www.sciencedirect.com/science/article/abs/pii/S1751157716302504']);
    assert.equal(INSTRUCTIONS.power_approach.filter(block => block.kind === 'bullet').length, 6);
    assert.match(JSON.stringify(INSTRUCTIONS.reliability_impact), /donations for a charity giving game/);
  }`);
  assert.doesNotMatch(html, /PDF p\.|Consignes du modèle|lang="fr"/);
});

test('folder mode loads drafts and serializes automatic writes by project', async () => {
  const storage = new Map();
  const transmitted = [];
  const notifications = [];
  const localContext = vm.createContext({
    location: {protocol:'http:', hostname:'127.0.0.1', hash:'#editor=' + 'A'.repeat(43), pathname:'/', search:''},
    history:{replaceState() {}},
    sessionStorage:{setItem(){}, getItem(){}},
    structuredClone, Blob, TextEncoder,
    document:{querySelector() {return {
      lastElementChild: {set textContent(value) {notifications.push(value);}},
      setAttribute(){}, removeAttribute(){},
    };}},
    addEventListener(){}, clearTimeout(){}, setTimeout(){},
    localStorage:{
      getItem: key => storage.get(key),
      setItem: (key, value) => storage.set(key,value),
      removeItem: key => storage.delete(key),
    },
    fetch: async (url, options) => {
      assert.equal(options.headers['X-Preregistration-Token'], 'A'.repeat(43));
      if (options.method === 'PUT') {
        transmitted.push(JSON.parse(options.body));
        return {ok: true};
      }
      assert.equal(url, '/api/projects');
      return {ok: true, json: async () => ({directory: '/local/projects', projects: [
        {id:'existing',title:'Existing draft',step:'review',answers:{},references:[],updatedAt:'2026-11-30T00:00:00.000Z'},
      ]})};
    },
  });
  const storageSource = fs.readFileSync(path.join(root, 'src', 'storage.js'), 'utf8');
  vm.runInContext([scripts[0], scripts[2], scripts[3], storageSource].join('\n'), localContext);
  const returned = await vm.runInContext(`(async () => {
    const drafts = await readFolderProjects();
    const project = drafts.projects[0];
    project.title = 'Title entered while autosaving';
    saveFolderProject(project, project.id, false);
    project.title = 'New title';
    const success = await saveFolderProject(project, project.id, true);
    return {success, draft: project.id, directory: projectDirectory};
  })()`, localContext);
  assert.equal(returned.success, true);
  assert.equal(returned.draft, 'existing');
  assert.equal(returned.directory, '/local/projects');
  assert.equal(transmitted.length, 1);
  assert.equal(transmitted[0].title, 'New title');
  assert.ok(![...storage.keys()].some(key => key.endsWith(':pending-disk-writes')));
  assert.equal(notifications.at(-1), 'Saved to project folder');
});

test('affirmative follow-ups are indented and sample-size alternatives stay at the parent level', () => {
  check(`{
    assert.equal(QUESTION_DEPTH.sample_rationale, 0);
    assert.equal(QUESTION_DEPTH.power_approach, 1);
    assert.equal(QUESTION_DEPTH.power_code, 1);
    assert.equal(QUESTION_DEPTH.precision, 0);
    assert.equal(QUESTION_DEPTH.resources, 0);
    assert.equal(QUESTION_DEPTH.heuristic_sources, 1);
    assert.equal(QUESTION_DEPTH.mht_method, 1);
    assert.equal(QUESTION_DEPTH.mht_level, 2);
  }`);
});

test('section status follows active responses and counts blank justifications and explanations', () => {
  check(`{
    const project = createProject();
    const state = name => sectionProgress(project).get(name).state;
    assert.equal(state('sample'), 'not-started');
    assert.equal(state('review'), 'not-started');
    const choose = (id, choice, values = {}) => {
      project.answers[id] = {choice, values};
    };
    choose('sample_rationale', 'no', {reason: 'A confidence-interval criterion was used.'});
    choose('precision', 'yes');
    choose('precision_effect', 'no', {reason: '   '});
    choose('precision_sd', 'yes', {detail: 'Estimated from the pilot.'});
    choose('precision_calculations', 'yes');
    assert.equal(state('sample'), 'in-progress');
    assert.equal(sectionProgress(project).get('sample').complete, 3);
    choose('precision_effect', 'no', {reason: 'The outcome is new.'});
    assert.equal(state('sample'), 'in-progress');
    choose('precision_calculations', 'yes', {detail: 'See the analytic derivation.'});
    choose('power_code', 'yes', {software: 'R'});
    assert.equal(state('sample'), 'complete');
    assert.equal(sectionProgress(project).get('sample').total, 5);
    choose('sample_rationale', 'yes');
    assert.equal(state('sample'), 'in-progress');
    assert.equal(sectionProgress(project).get('sample').total, 7);
    assert.equal(state('references'), 'not-started');
    project.references.push({citation:'', locator:'10.1000/182'});
    assert.equal(state('references'), 'in-progress');
    project.references[0].citation = 'Reference citation';
    assert.equal(state('references'), 'complete');
  }`);
});

test('Word and PDF are available for both blank and partial projects', async () => {
  const [blankPdf, blankWord, partialWord] = check(`(() => {
    const project = createProject();
    const blankPdf = buildFilledPdf(getPublication(project));
    const blankWord = buildWordProtocol(getPublication(project));
    project.title = 'Field Study of Market Incentives';
    project.answers.sample_rationale = {choice:'yes', values:{reason:'Inactive justification'}};
    project.answers.economic_effect = {choice:'yes', values:{detail:'EUR 10 & more < baseline.'}};
    project.answers.precision_effect = {choice:'yes', values:{detail:'Inactive follow-up value'}};
    project.references = [{citation:'Example citation (2026)', locator:'10.1000/182'}];
    return [blankPdf, blankWord, buildWordProtocol(getPublication(project))];
  })()`);
  const pdf = Buffer.from(await blankPdf.arrayBuffer());
  assert.equal(pdf.subarray(0, 5).toString(), '%PDF-');
  const blank = Buffer.from(await blankWord.arrayBuffer());
  const partial = Buffer.from(await partialWord.arrayBuffer());
  assert.equal(blank.readUInt32LE(0), 0x04034b50);
  assert.equal(blankWord.type, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  for (const bytes of [blank, partial]) {
    const container = bytes.toString('utf8');
    assert.match(container, /word\/document\.xml/);
    assert.match(container, /consortium/);
    assert.match(container, /<w:tblGrid><w:gridCol w:w="3120"\/><w:gridCol w:w="3680"\/><w:gridCol w:w="7360"\/><\/w:tblGrid>/);
    assert.match(container, /<w:tblGrid><w:gridCol w:w="6940"\/><w:gridCol w:w="7220"\/><\/w:tblGrid>/);
    assert.match(container, /<w:pBdr>/);
    assert.match(container, /w:orient="landscape"/);
    assert.match(container, /https:\/\/pubmed\.ncbi\.nlm\.nih\.gov\/9268280\//);
  }
  assert.match(partial.toString(), /◉  Yes/);
  assert.match(partial.toString(), /EUR 10 &amp; more &lt; baseline\./);
  assert.match(partial.toString(), /https:\/\/doi\.org\/10\.1000\/182/);
  assert.doesNotMatch(partial.toString(), /Inactive justification|Inactive follow-up value/);
  if (process.env.PREREG_EXPORT_CHECK) {
    fs.writeFileSync(path.join(process.env.PREREG_EXPORT_CHECK, 'blank.pdf'), pdf);
    fs.writeFileSync(path.join(process.env.PREREG_EXPORT_CHECK, 'blank.docx'), blank);
    fs.writeFileSync(path.join(process.env.PREREG_EXPORT_CHECK, 'partial.docx'), partial);
  }
});

test('the bibliography and document metadata carry the canonical template citation', async () => {
  const [pdf, word] = check(`(() => {
    const draft = createProject();
    draft.references.push({citation: 'Abbreviated citation', locator: 'https://hal.science/hal-04943071v2'});
    const publication = getPublication(draft);
    assert.equal(publication.template.citation.identifier, 'hal-04943071');
    assert.equal(publication.references.length, 1);
    assert.equal(publication.references[0].citation, templateReference.citation);
    assert.equal(draft.references[0].citation, 'Abbreviated citation');
    return [buildFilledPdf(publication), buildWordProtocol(publication)];
  })()`);
  const pdfBytes = Buffer.from(await pdf.arrayBuffer()).toString('utf8');
  const wordBytes = Buffer.from(await word.arrayBuffer()).toString('utf8');
  assert.match(pdfBytes, /<dc:source>https:\/\/hal\.science\/hal-04943071<\/dc:source>/);
  assert.match(wordBytes, /<cp:keywords>hal-04943071<\/cp:keywords>/);
  assert.match(wordBytes, /Arpinon, T\. \(2025\)\. Pre-registration for Economists/);
});

test('long responses remain one editable Word paragraph and one continuous HTML field', async () => {
  const {word, standalone} = check(`(() => {
    const draft = createProject();
    draft.title = 'Study <title>';
    const hostileMarkup = '<' + 'script>alert(1)<' + '/script>';
    const detail = 'Response opens. ' + 'The study is precisely stated. '.repeat(450) +
      '\\n' + hostileMarkup + '\\nResponse closes.';
    draft.answers.description = {choice:'yes', values:{detail}};
    const protocol = getPublication(draft);
    return {word: buildWordProtocol(protocol), standalone: buildHtmlProtocol(protocol)};
  })()`);
  const xml = Buffer.from(await word.arrayBuffer()).toString('utf8');
  assert.doesNotMatch(xml, /w:pageBreakBefore/);
  const paragraph = xml.match(/<w:p>[^\u0000]*?<\/w:p>/g)
    .find(text => text.includes('Response opens.'));
  assert.ok(paragraph.includes('Response closes.'));
  assert.equal((paragraph.match(/<w:br\/>/g) || []).length, 2);
  assert.match(paragraph, /<w:pBdr>[\s\S]*w:color="8EAC9D"[\s\S]*<w:shd[^>]*w:fill="F6F9F7"/);
  assert.match(standalone, /<title>Study &lt;title&gt;<\/title>/);
  const field = standalone.match(/<div class="protocol-answer"[^>]*>Response opens\.[\s\S]*?<\/div>/)?.[0];
  assert.ok(field?.includes('Response closes.'));
  assert.match(field, /&lt;script&gt;alert\(1\)&lt;\/script&gt;/);
  assert.match(standalone, /id="save-protocol"/);
});

test('preview zoom opens at the selected sheet and releases its canvases on close', () => {
  const scroller = {scrollTop:0};
  const sheets = {style:{}, replaceChildren(...figures) {this.figures = figures;}};
  const zoomIn = {}, zoomOut = {}, reset = {}, closer = {focus() {}};
  const buttons = {
    '[data-preview-scroll]': scroller, '[data-preview-sheets]': sheets,
    '[data-preview-close]': closer, '[data-preview-zoom-out]': zoomOut,
    '[data-preview-zoom-in]': zoomIn, '[data-preview-reset]': reset,
  };
  const modal = {
    querySelector(selector) {return buttons[selector];},
    showModal() {this.open = true;},
    addEventListener(_name, listener) {this.onClose = listener;},
  };
  let targetPage = -1;
  let nextFigure = 0;
  let released = 0;
  const env = vm.createContext({
    modal,
    opener: {focus() {this.restored = true;}},
    document: {
      querySelector() {return modal;},
      createElement(tag) {
        if (tag !== 'figure') return {setAttribute() {}};
        const index = nextFigure++;
        return {append(canvas) {this.firstChild = canvas;}, scrollIntoView() {targetPage = index;}};
      },
    },
    ResizeObserver: class {observe() {} disconnect() {released++;}},
    IntersectionObserver: class {observe() {} disconnect() {released++;}},
  });
  const preview = fs.readFileSync(path.join(root, 'src', 'preview.js'), 'utf8');
  vm.runInContext(preview + '\nprotocolPreview = {index: 1, pages: [[], []]}; openProtocolPreview(opener);', env);
  assert.equal(modal.open, true);
  assert.equal(targetPage, 1);
  assert.equal(sheets.figures.length, 2);
  assert.equal(reset.textContent, '100%');
  assert.equal(zoomOut.disabled, true);
  zoomIn.onclick();
  assert.equal(sheets.style.width, '125%');
  assert.equal(reset.textContent, '125%');
  reset.onclick();
  assert.equal(sheets.style.width, '100%');
  modal.onClose();
  assert.equal(released, 2);
  assert.equal(sheets.figures.length, 0);
  assert.equal(env.opener.restored, true);
});
