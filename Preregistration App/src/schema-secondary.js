const TEMPLATE = {
  id: 'secondary-economic-data',
  version: '10042025-secondary',
  appVersion: '1.5.1',
};
const SOURCE_TITLE = 'Pre-registration template for secondary economic data';
const SOURCE_INTRODUCTION = [
  'This template is described in the paper “Pre-registration for Economists: Templates for primary data, secondary data, and deviations”, for which the working paper version is accessible here: ',
  ['https://hal.science/hal-04943071', 'https://hal.science/hal-04943071'], '.',
];
const YES_NO = {yes: 'Yes', no: 'No'};
const CREDIT_ROLES = [
  'Conceptualization', 'Data curation', 'Formal analysis', 'Funding acquisition',
  'Investigation', 'Methodology', 'Project administration', 'Software', 'Resources',
  'Supervision', 'Validation', 'Visualization', 'Writing – original draft', 'Writing – review & editing',
];
const field = (id, label, type = 'long', extra = {}) => ({id, label, type, ...extra});
const just = field('reason', 'Justification');
const yes = id => [id, 'yes'];
const no = id => [id, 'no'];
const q = (id, title, {answer, onNo = just, ...details} = {}) => ({
  id, title, options: YES_NO,
  fields: [...(Array.isArray(answer) ? answer : answer ? [field('detail', answer)] : []).map(item => ({...item, show: item.show ?? 'yes'})),
    ...(onNo ? [{...onNo, show: 'no'}] : [])],
  ...details,
});

const STEPS = [
  {id: 'administrative', label: 'Administrative information', title: 'Administrative information', english: 'Administrative information', intro: 'Study description, contributions of the research team, and supporting materials.', groups: [
    {title: '', questions: [
      q('existing_data', 'Does the data already exist?', {onNo: null, notice: true, noticeWhen: 'no'}),
      q('data_type', 'Do the researchers describe the type of data to be used?', {
        answer: 'Please describe the type of data',
      }),
      q('contributions', 'Do the researchers list the plan contributions for each co-author?', {
        answer: [field('credit', 'Would you like to list the contributions of each author according to the CRediT designation?', 'toggle', {published: {label: 'Contribution taxonomy', value: 'CRediT'}}),
          field('detail', 'Each author’s planned contribution', 'long', {credit: false}),
          field('authors', 'Authors and CRediT roles', 'authors', {credit: true})],

      }),
      q('guarantor', 'Do the researchers designate a Research Guarantor?', {
        answer: [field('name', 'Name of the Research Guarantor', 'short')],

      }),
      q('data_link', 'Do the researchers provide an access link to the dataset?', {answer: [field('link', 'Link to access the dataset', 'short')]}),
      q('ethics', 'Do the researchers provide ethics and/or IRB approval?', {answer: [field('link', 'Link to the ethics or IRB approval', 'short')]}),
      q('funding', 'Do the researcher provide information about the project’s funding?', {
        answer: 'Funding source and relevant information',
        onNo: field('reason', 'Justification', 'long', {hint: 'The project did not receive funding, or the funding information is withheld.'}),
      }),
      q('description', 'Do the researchers provide a general description of their project?', {answer: 'Project description'}),
      q('timeline', 'Do the researchers provide a project timeline?', {answer: 'Project timeline'}),
      q('admin_other', 'Are there any additional administrative information that the researchers would like to include in the pre-registration?', {answer: 'Additional administrative information', onNo: null}),
    ]},
  ]},
  {id: 'collection', label: 'Sampling plan', title: 'Description of the data', english: 'Sampling plan', intro: 'Describe the data source, access timing, sample, and any combination of datasets.', groups: [
    {title: '', questions: [
      q('where', 'Do the researchers indicate where the data is located?', {
        answer: 'Where the data is located',
      }),
      q('when', 'Do the researchers indicate when the data will be accessed?', {
        answer: 'Dates or timeframe for data access',
      }),
      q('data_gatekeeper', 'If yes, do the researchers provide a document from a gatekeeper proving that the data was not accessed previously?', {
        when: yes('when'), answer: [field('link', 'Link to the gatekeeper document', 'short')],
      }),
      q('representative', 'For representative samples, do researchers pre-specify which quotas/categories will be used to ensure the representativeness?', {
        options: {yes: 'The data will be representative', no: 'The data will not be representative'},
        answer: 'Quotas or categories used to ensure representativeness', onNo: null,
      }),
      q('data_description', 'Do the researchers describe the data?', {
        answer: 'Description of the data type, observations, timeframe, and calculation methods',
      }),
      q('multiple_datasets', 'Do the researchers mention whether multiple datasets will be combined?', {
        options: {yes: 'Yes, multiple datasets will be combined', no: 'No, multiple datasets will not be combined'}, onNo: null,
      }),
      q('combination_method', 'If yes, do the researchers provide the combination method?', {
        when: yes('multiple_datasets'), answer: 'How the datasets will be combined',
      }),
    ]},
  ]},
  {id: 'sample', label: 'Sample size rationale', title: 'Sample size rationale', english: 'Sample size rationale', intro: 'Explain the sample size rationale in light of the number of observations available in the secondary data.', groups: [
    {title: '', questions: [
      q('sample_rationale', 'Do the researchers provide a justification or rationale for the choice of the sample size?', {}),
      q('power_approach', 'Which type of justification is provided by the researchers?', {
        when: yes('sample_rationale'), onNo: null,
        options: {sesoi: 'Smallest Effect Size of Interest (SESOI)', mde: 'Minimum Detectable Effect (MDE)', sensitivity: 'Sensitivity analysis',
          ci: 'Confidence interval of the expected effect', expected: 'Expected Effect Size', distribution: 'Distribution of effect sizes', other: 'Other:'},
        answer: [field('other', 'Specify the other approach', 'short', {show: 'other'})],

      }),
      q('economic_effect', 'Do the researchers discuss an effect that is economically relevant?', {
        when: yes('sample_rationale'), answer: 'Economic relevance of the effect size',
      }),
      q('power_mht', 'Do the researchers use a Multiple Hypothesis Testing (MHT) correction in the power calculation?', {
        when: yes('sample_rationale'), answer: 'Multiple testing correction used in the power calculation',
      }),
      q('alpha', 'Is the Alpha level reported?', {
        when: yes('sample_rationale'), answer: 'Alpha level and reason for this choice',
      }),
      q('power_results', 'Do the researchers provide the power analysis results?', {when: yes('sample_rationale'), answer: 'Power analysis results'}),
      q('power_code', 'Do the researchers provide the power analysis code?', {
        when: yes('sample_rationale'), answer: [field('software', 'Software used for the power analysis', 'short'), field('link', 'Link to the power analysis code', 'short')],
      }),
      q('precision', 'Are the researchers attempting to reach a degree of precision (i.e., specific width of the confidence interval around the effect size)?', {when: no('sample_rationale')}),
      q('precision_effect', 'Do the researchers provide a justification for the expected effect size?', {when: yes('precision'), answer: 'Justification for the expected effect size'}),
      q('precision_sd', 'Do the researchers provide a justification for the assumption of the population standard deviation?', {when: yes('precision'), answer: 'Justification for the assumed population standard deviation'}),
      q('precision_calculations', 'Do the researchers provide detailed calculations?', {when: yes('precision'), answer: 'Detailed calculations and their justification'}),
      q('resources', 'Do the researchers face resource limitations that constrain the sample size?', {when: no('precision')}),
      q('whole_population', 'Are the researchers able to capture an entire population?', {
        when: yes('resources'), onNo: field('reason', 'Power or detectable effect with the constrained sample', 'long', {
          hint: 'Discuss the power for a given effect size and constrained sample, or the effect size required for a given level of power.',
        }),
      }),
      q('heuristics', 'Do the researchers define the sample size using heuristics or commonly accepted practices described by the literature?', {when: no('resources')}),
      q('heuristic_sources', 'If yes, do the researchers accurately describe the sources, intuitions, and logic of the heuristics or commonly accepted practice to define the sample size?', {
        when: yes('heuristics'), answer: 'Sources, intuition, and logic of the heuristics',
      }),
    ]},
  ]},
  {id: 'design', label: 'Outcomes of interest', title: 'Outcomes of interest', english: 'Outcomes of interest', intro: 'Anticipate the main outcome variables and describe their construction, randomization, and blinding where applicable.', groups: [
    {title: 'Outcomes of interest', questions: [
      q('primary_outcomes', 'Do the researchers provide their primary outcome(s)?', {
        answer: 'Primary outcomes and how they are constructed',
      }),
      q('secondary_outcomes', 'Do the researchers provide their secondary outcome(s)?', {
        answer: 'Secondary outcomes and how they are constructed',
      }),
    ]},
    {title: 'Randomization and blinding', questions: [
      q('randomization', 'Does randomization occur in the data?', {}),
      q('randomization_procedure', 'If yes, do the authors describe how the randomization occurs?', {
        when: yes('randomization'), answer: 'Randomization procedure, who is randomized, and randomization level',
      }),
      q('blinding', 'Will blinding occur?', {}),
      q('blinding_procedure', 'If yes, do the researchers describe how the blinding will occur?', {
        when: yes('blinding'), answer: 'Who is blinded and how blinding occurs',
      }),
    ]},
    {title: 'Other project specific elements', questions: [
      q('sampling_other', 'Do the researchers have any additional features that do not fit in the categories above?', {answer: 'Additional sampling or design features', onNo: null}),
    ]},
  ]},
  {id: 'analysis', label: 'Analysis plan', title: 'Analysis plan', english: 'Analysis plan', intro: 'Prespecify the analysis rules, hypotheses, and statistical testing procedures.', groups: [
    {title: 'Inclusion and exclusion rules', questions: [
      q('exclusions', 'Do the researchers provide exclusion rules?', {}),
      q('exclusion_definition', 'If yes, do the researchers describe which observations will be excluded from the final analysis?', {
        when: yes('exclusions'), answer: 'Prespecified exclusion rules',
      }),
      q('missing_outliers', 'Do the researchers provide a correction method for missing/outlier values?', {}),
      q('missing_outlier_method', 'If yes, do the authors describe how they will correct for missing/outlier values?', {
        when: yes('missing_outliers'), answer: 'Correction method for missing/outlier values',

      }),
    ]},
    {title: 'Hypotheses / Questions of interest', questions: [
      q('hypotheses', 'Do the researchers specify their hypotheses?', {}),
      q('hypothesis_relationships', 'If yes, do the authors clearly state the relationships between the variables?', {when: yes('hypotheses'), answer: 'Hypotheses and relationships between the variables'}),
      q('hypothesis_direction', 'If yes, do the authors provide a directional hypothesis?', {when: yes('hypotheses'), answer: 'Direction of the hypothesis'}),
    ]},
    {title: 'Statistical testing', questions: [
      q('stat_tests', 'Do the researchers provide their statistical testing methodology?', {}),
      q('stat_test_definition', 'If yes, do the authors clearly describe all the elements that are included in the statistical testing procedure?', {
        when: yes('stat_tests'), answer: 'Statistical testing procedure',
      }),
    ]},
    {title: 'Multiple Hypothesis Testing (MHT)', questions: [
      q('multiple_tests', 'Are the researchers planning to test multiple hypotheses or run multiple statistical tests?', {}),
      q('mht_method', 'If yes, do the researchers describe which correction method is chosen or justify why they do not correct?', {
        when: yes('multiple_tests'), answer: [field('detail', 'Chosen MHT correction method'),
          field('correction_planned', 'A correction method has been chosen but is not described here', 'toggle', {
            show: 'no', published: {label: 'Correction method chosen', value: 'An MHT correction method has been chosen.'},
          })],
        onNo: field('reason', 'Justification', 'long', {hint: 'Explain why no correction is planned or why the method is omitted.'}),

      }),
      q('mht_level', 'If an MHT correction method is chosen, do the researchers provide a justification for the correction level?', {
        when: ['mht_method', 'yes', 'correction_planned'], answer: 'Justification for the MHT correction level',
      }),
    ]},
  ]},
  {id: 'robustness', label: 'Robustness and exploratory analyses', title: 'Robustness and exploratory analyses', english: 'Analysis plan', intro: 'Specify alternative analyses, reliability checks, and any planned exploratory analyses.', groups: [
    {title: 'Multiverse analysis / Specification curves', questions: [
      q('multiverse', 'Do the researchers include a multiverse analysis or specification curve?', {}),
      q('multiverse_count', 'If yes, do the researchers provide the complete number of possible combinations or universes they will explore?', {
        when: yes('multiverse'), answer: 'Complete number of combinations or universes and their description',
      }),
    ]},
    {title: 'Reliability checks/Outcome-neutral tests', questions: [
      q('reliability', 'Do the researchers provide quality/reliability check(s) to ensure the validity of their measures?', {}),
      q('reliability_impact', 'If yes, do the researchers clearly describe how the quality/reliability check(s) will affect their analysis plan?', {
        when: yes('reliability'), answer: 'Reliability checks and their implications for the analysis plan',

      }),
      q('neutral_tests', 'Do the researchers provide outcome-neutral test(s)?', {}),
      q('neutral_test_definition', 'If yes, do the researchers clearly describe how each outcome-neutral test is defined?', {
        when: yes('neutral_tests'), answer: 'Outcome-neutral tests, decision rules and consequences of failure',

      }),
    ]},
    {title: 'Exploratory Analyses', questions: [
      q('exploratory', 'Do the researchers specify any additional analyses that they are planning to run?', {}),
      q('exploratory_severity', 'If yes, do the authors discuss the additional analyses and how they plan to adjust the severity of testing for this set of results?', {
        when: yes('exploratory'), answer: 'Additional analyses and adjusted severity of testing',
      }),
    ]},
    {title: 'Other project specific elements', questions: [
      q('analysis_other', 'Do the researchers have any additional features that do not fit in the categories above?', {answer: 'Additional analysis features', onNo: null}),
    ]},
  ]},
  {id: 'references', label: 'References', title: 'References', english: 'References', intro: 'List the works cited in the protocol. Supply a complete citation and, where available, a DOI or URL. Researchers may add references in section.'},
  {id: 'review', label: 'Review and export', title: 'Review and export', intro: 'Review the responses to be included in the protocol and select an export format.'},
];

const QUESTIONS = STEPS.flatMap(step => (step.groups ?? []).flatMap(group => group.questions.map(question => ({...question, step: step.id}))));
const BY_ID = Object.fromEntries(QUESTIONS.map(question => [question.id, question]));
