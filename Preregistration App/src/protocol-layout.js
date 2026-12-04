// These ranges separate the left-column explanatory paragraphs, and the
// instructions immediately following each Yes/No mark in the source form.
const FORM_BRANCHES = {
  existing_data: [[0], []], contributions: [[], []], guarantor: [[], []],
  survey_copy: [[], []], ethics: [[], []], funding: [[], []],
  description: [[], []], timeline: [[0], [1]], admin_other: [[], []],
  where: [[], []], when: [[], []], whom: [[], []], representative: [[], []],
  how: [[], []], termination: [[], []], incentives: [[], []],
  sample_rationale: [[], [], []], economic_effect: [[], []], power_mht: [[], []], alpha: [[], []],
  power_results: [[], []], power_code: [[], []], precision: [[], [], []],
  precision_effect: [[], []], precision_sd: [[], []], precision_calculations: [[], []],
  resources: [[], [], []], whole_population: [[], [0]], heuristics: [[], []],
  heuristic_sources: [[], []], design_type: [[], []], primary_outcomes: [[], []],
  secondary_outcomes: [[], []], randomization: [[], []], randomization_procedure: [[], []],
  primary_outcome_construction: [[], []], secondary_outcome_construction: [[], []],
  blinding: [[], []], blinding_procedure: [[], []], survey_complete: [[], []], sampling_other: [[], []],
  exclusions: [[], []], exclusion_definition: [[], []], missing_outliers: [[], []],
  missing_outlier_method: [[], []], hypotheses: [[], []], hypothesis_relationships: [[], []],
  hypothesis_direction: [[], []], stat_tests: [[], []], stat_test_definition: [[], []],
  multiple_tests: [[], []], mht_method: [[], []], mht_level: [[], []], multiverse: [[], []],
  multiverse_count: [[], []], reliability: [[], []], reliability_impact: [[], []],
  neutral_tests: [[], []], neutral_test_definition: [[], []], exploratory: [[0], [1]],
  exploratory_severity: [[0], [1]], analysis_other: [[0], [1]],
};
const formRange = end => Array.from({length: end}, (_, i) => i);

function buildProtocolForm(publication) {
  if (publication.template?.id === 'deviations') return buildDeviationProtocolForm(publication);
  if (publication.template?.id === 'secondary-economic-data') return buildSecondaryProtocolForm(publication);
  const responses = new Map(publication.sections.flatMap(section => section.groups)
    .flatMap(group => group.questions).map(question => [question.id, question]));
  const value = (id, field) => responses.get(id)?.fields.find(item => item.id === field)?.value;
  const choice = (id, option, text = BY_ID[id].options[option]) => ({
    ...formText(text, 'choice'), type: 'choice', selected: responses.get(id)?.choice === option,
  });
  function box(id, field, content = value(id, field) ?? '') {
    const definition = BY_ID[id].fields.find(item => item.id === field);
    return {type: 'box', style: 'answer', spans: Array.isArray(content) ? content : [content],
      fieldLabel: definition?.label, fieldLabelItalic: definition?.italicLabel,
      minimum: Math.max(FORM_FIELD_MIN, Math.min(24, RESPONSE_BOX_HEIGHTS[id]?.[field] ?? FORM_FIELD_MIN))};
  }
  const label = id => formText(BY_ID[id].title, 'heading');
  const notes = (id, indices) => indices.length ? formGuides(id, ...indices) : [];

  function choices(id, threeColumns = false) {
    if (id === 'project_type' || id === 'power_approach') {
      return [...Object.keys(BY_ID[id].options).map(option => choice(id, option)), box(id, 'other')];
    }
    const [yes, no, after = []] = FORM_BRANCHES[id];
    const yesFields = BY_ID[id].fields.filter(field => field.show === 'yes' && field.type !== 'authors' && field.type !== 'toggle');
    const visibleYes = threeColumns && ['design_type', 'primary_outcomes', 'secondary_outcomes'].includes(id) ? [] : yesFields;
    const yesBody = id === 'power_code' ? [...notes(id, yes.slice(0, 1)), box(id, 'software'), ...notes(id, yes.slice(1)), box(id, 'link')] :
      [...notes(id, id === 'contributions' ? yes.slice(0, 1) : yes), ...visibleYes.map(field => box(id, field.id)),
        ...notes(id, id === 'contributions' ? yes.slice(1) : [])];
    return [choice(id, 'yes'), ...yesBody, choice(id, 'no'), ...notes(id, no),
      ...(BY_ID[id].fields.some(field => field.id === 'reason') ? [box(id, 'reason',
        [value(id, 'correction_planned'), value(id, 'reason')].filter(Boolean).join('\n'))] : []), ...notes(id, after)];
  }

  const row = (id, cells, {shade = false} = {}) => ({id, cells, shade});
  const two = (id, left = [], right = []) => row(id, [[label(id), ...notes(id, left)], [...notes(id, right), ...choices(id)]]);
  const child = (id, lead = []) => [label(id), ...notes(id, lead), ...choices(id)];
  const three = (id, right, left = []) => row(id, [[label(id), ...notes(id, left)], choices(id, true), right]);
  const rule = {type: 'rule'};
  const separated = (...sections) => sections.flatMap((section, i) => i ? [rule, ...section] : section);
  function table(grid, title, instructions, rows) {
    return {
      type: 'table', widths: FORM_GRID[grid], rows: [
        ...(title || instructions ? [row(title ?? instructions,
          [[...(title ? [formText(title, 'heading')] : []), ...(instructions ? formGuides(instructions) : [])]], {shade: true})] : []),
        ...rows,
      ],
    };
  }

  const authors = value('contributions', 'authors') ?? [{name: '', roles: []}];
  const creditRows = authors.map((author, index) => {
    const first = index === 0;
    const selected = Boolean(value('contributions', 'credit'));
    const designation = first ? [] : [formText('CRediT contributors', 'heading')];
    const explanation = first ? [
      {...formText('Yes', 'choice'), type: 'choice', selected}, formText('Add author', 'heading'),
    ] : [];
    return row('credit-author-' + index, [
      designation,
      [...explanation, formText('Author ' + (index + 1) + ':', 'heading'), box('contributions', 'authors', author.name),
        {type: 'roles', style: 'choice', roles: CREDIT_ROLES.map(role => ({role, selected: author.roles.includes(role)}))}],
    ]);
  });

  const sections = [
    formText(SOURCE_TITLE, 'title'),
    ...(publication.title ? [formText(publication.title, 'heading')] : []),
    formText('Introduction', 'section'),
    formText(SOURCE_INTRODUCTION, 'intro'),
    ...formGuides('general').map(item => ({...item, style: 'intro'})),
    ...(TEMPLATE_REUSE_NOTICE ? [formText(TEMPLATE_REUSE_NOTICE, 'intro')] : []),
    formText('Administrative information', 'section'),
    table('pair', null, 'administrative-0', [
      two('project_type', [0], [1]), two('existing_data'), two('contributions', [0]), ...creditRows,
      two('guarantor', [0]), two('survey_copy'), two('ethics', [0]), two('funding'),
      two('description', [0]), two('timeline'), two('admin_other', [0]),
    ]),
    formText('Sampling plan', 'section'),
    table('pair', 'Description of the data collection procedure', 'collection-0', [
      two('where', [0]), two('when', [0, 1]), two('whom', [0]), two('representative', [0]), two('how', [0, 1]),
      two('termination', [0]), two('incentives', [0]),
    ]),
    table('triple', 'Sample size rationale', 'sample-0', [
      three('sample_rationale', separated(child('power_approach', formRange(8)), child('economic_effect', [0]), child('power_mht', [0]),
        child('alpha', [0]), child('power_results'), child('power_code'))),
      three('precision', separated(...['precision_effect', 'precision_sd', 'precision_calculations'].map(id => child(id)))),
      three('resources', child('whole_population')),
      three('heuristics', child('heuristic_sources', [0, 1, 2])),
    ]),
    table('triple', null, 'design-0', [
      three('design_type', [box('design_type', 'detail')], [0]),
      three('primary_outcomes', child('primary_outcome_construction', [0, 1]), [0, 1]),
      three('secondary_outcomes', child('secondary_outcome_construction'), [0]),
      three('randomization', child('randomization_procedure', [0]), [0]),
      three('blinding', child('blinding_procedure', [0]), [0]),
    ]),
    table('wide', null, null, [two('survey_complete')]),
    table('wide', '5 Other sampling plan elements', 'sampling-other-0', [two('sampling_other')]),
    formText('Analysis plan', 'section'),
    table('triple', 'Inclusion and exclusion rules', 'analysis-0', [
      three('exclusions', child('exclusion_definition', formRange(13)), [0]),
      three('missing_outliers', child('missing_outlier_method', formRange(5))),
    ]),
    table('triple', 'Hypotheses / Questions of interest', 'analysis-1', [
      three('hypotheses', separated(child('hypothesis_relationships'), child('hypothesis_direction'))),
    ]),
    table('triple', 'Statistical testing', 'analysis-2', [three('stat_tests', child('stat_test_definition', formRange(5)))]),
    table('triple', 'Multiple Hypothesis Testing (MHT)', 'analysis-3', [
      three('multiple_tests', separated(child('mht_method', formRange(7)), child('mht_level', [0]))),
    ]),
    table('triple', 'Multiverse analysis / Specification curves', 'robustness-0', [
      three('multiverse', child('multiverse_count'), [0, 1, 2]),
    ]),
    table('triple', 'Reliability checks/Outcome-neutral tests', 'robustness-1', [
      three('reliability', child('reliability_impact', [0, 1])),
      three('neutral_tests', child('neutral_test_definition', formRange(6))),
    ]),
    table('triple', 'Exploratory Analyses', 'robustness-2', [three('exploratory', child('exploratory_severity'))]),
    table('wide', 'Other analysis plan elements', 'robustness-3', [two('analysis_other')]),
  ];
  if (publication.references.length) {
    sections.push(formText('References', 'section'));
    publication.references.forEach((reference, index) => {
      const locator = reference.locator;
      const url = /^https?:\/\//i.test(locator) ? locator : /^10\.\d{4,9}\//.test(locator) ? 'https://doi.org/' + locator : '';
      const text = [String(index + 1) + '. ' + reference.citation];
      if (locator) text.push('\n', url ? [locator, url] : locator);
      sections.push(formText(text, 'intro'));
    });
  }
  return sections;
}

function buildSecondaryProtocolForm(publication) {
  const form = [formText(SOURCE_TITLE, 'title')];
  if (publication.title) form.push(formText(publication.title, 'heading'));
  form.push(formText(SOURCE_INTRODUCTION, 'intro'));
  for (const instruction of INSTRUCTIONS.general) form.push(formText(instruction.spans, 'intro'));
  for (const section of publication.sections) {
    form.push(formText(section.title, 'section'));
    for (const [groupIndex, group] of section.groups.entries()) {
      if (group.title) form.push(formText(group.title, 'heading'));
      for (const instruction of INSTRUCTIONS[section.id + '-' + groupIndex] ?? []) {
        form.push(formText(instruction.spans, instruction.kind === 'bullet' ? 'guide' : 'guide'));
      }
      for (const question of group.questions) {
        const definition = BY_ID[question.id];
        const saved = new Map(question.fields.map(item => [item.id, item]));
        const right = [];
        for (const [key, text] of Object.entries(definition.options)) {
          right.push({...formText(text, 'choice'), type: 'choice', selected: question.choice === key});
          const branch = definition.fields.filter(input => input.show === key &&
            (input.credit === undefined || input.credit === saved.has('credit')));
          for (const input of branch) {
            const response = saved.get(input.id)?.value;
            const value = input.type === 'toggle' ? (response ? response : '') :
              input.type === 'authors' ? formatFieldValue(response ?? []) :
              Array.isArray(response) ? formatFieldValue(response) : response ?? '';
            if (input.type === 'toggle' && !response) continue;
            right.push(formText(input.label, 'guide'));
            right.push({type: 'box', style: 'answer', spans: [String(value)], fieldLabel: input.label,
              minimum: FORM_FIELD_MIN});
          }
        }
        const left = [formText(question.question, 'heading'), ...(INSTRUCTIONS[question.id] ?? []).map(item => ({
          ...formText(item.spans, item.kind === 'bullet' ? 'guide' : 'guide'), bullet: item.kind === 'bullet',
        }))];
        form.push({type: 'table', widths: FORM_GRID.pair, rows: [{id: question.id, cells: [left, right]}]});
      }
    }
  }
  if (publication.references.length) {
    form.push(formText('References', 'section'));
    publication.references.forEach((reference, index) => {
      const locator = reference.locator;
      const url = /^https?:\/\//i.test(locator) ? locator : /^10\.\d{4,9}\//.test(locator) ? 'https://doi.org/' + locator : '';
      const text = [String(index + 1) + '. ' + reference.citation];
      if (locator) text.push('\n', url ? [locator, url] : locator);
      form.push(formText(text, 'intro'));
    });
  }
  return form;
}

function buildDeviationProtocolForm(publication) {
  const form = [formText(SOURCE_TITLE, 'title')];
  if (publication.title) form.push(formText(publication.title, 'heading'));
  form.push(formText(SOURCE_INTRODUCTION, 'intro'));
  for (const instruction of INSTRUCTIONS.general) {
    form.push(formText(instruction.spans, instruction.kind === 'bullet' ? 'guide' : 'intro'));
  }
  for (const section of publication.sections.filter(item => item.id === 'deviations')) {
    for (const [groupIndex, group] of section.groups.entries()) {
      for (const instruction of INSTRUCTIONS[section.id + '-' + groupIndex] ?? []) {
        form.push(formText(instruction.spans, instruction.kind === 'bullet' ? 'guide' : 'intro'));
      }
      for (const question of group.questions) {
        const definition = BY_ID[question.id];
        form.push(formText(question.question, 'section'));
        for (const input of definition.fields) {
          const value = question.fields.find(item => item.id === input.id)?.value ?? '';
          const left = [formText(input.prompt, 'heading'), ...(input.hint ? [formText(input.hint, 'guide')] : [])];
          const right = [];
          if (input.id === 'severity') {
            right.push(...Object.entries(definition.options).map(([key, text]) => ({
              ...formText(text, 'choice'), type: 'choice', selected: question.choice === key,
            })));
          }
          right.push({type: 'box', style: 'answer', spans: [value], fieldLabel: input.label, fieldLabelItalic: input.italicLabel,
            minimum: input.id === 'severity' ? 45 : 38});
          form.push({type: 'table', widths: FORM_GRID.pair, rows: [{id: question.id + '-' + input.id, cells: [left, right]}]});
        }
      }
    }
  }
  if (publication.references.length) {
    form.push(formText('References', 'section'));
    publication.references.forEach((reference, index) => {
      const locator = reference.locator;
      const url = /^https?:\/\//i.test(locator) ? locator : /^10\.\d{4,9}\//.test(locator) ? 'https://doi.org/' + locator : '';
      const text = [String(index + 1) + '. ' + reference.citation];
      if (locator) text.push('\n', url ? [locator, url] : locator);
      form.push(formText(text, 'intro'));
    });
  }
  return form;
}
