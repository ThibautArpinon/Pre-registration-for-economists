const TEMPLATE = {
  id: 'primary-economic-data',
  version: '10042025',
  appVersion: '1.5.1',
};
const SOURCE_TITLE = 'Pre-registration template for primary economic data';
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
const field = (id, label, type = 'long', extra = {}) => ({id, label, type, ...(id === 'reason' ? {italicLabel: true} : {}), ...extra});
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
  {id: 'introduction', label: 'Introduction', title: 'Introduction', english: 'Introduction', intro: ''},
  {id: 'administrative', label: 'Administrative information', title: 'Administrative information', english: 'Administrative information', intro: 'Study description, contributions of the research team, and supporting materials.', groups: [
    {title: '', questions: [
      q('project_type', 'Do the researchers describe the type of research project/data collection?', {
        options: {survey: 'Survey', field: 'Field experiment', lab: 'Lab experiment', online: 'Online experiment', other: 'Other:'},
        answer: [field('other', 'Specify the type of research project/data collection', 'short', {show: 'other'})], onNo: null,
      }),
      q('existing_data', 'Does the data already exist?', {
        onNo: null, notice: true,
      }),
      q('contributions', 'Do the researchers list the plan contributions for each co-author?', {
        answer: [field('credit', 'Would you like to list the contributions of each author according to the CRediT designation?', 'toggle', {published: {label: 'Contribution taxonomy', value: 'CRediT'}}),
          field('detail', "Please enter each author's contribution", 'long', {credit: false, italicLabel: true}),
          field('authors', 'Authors and CRediT roles', 'authors', {credit: true})],

      }),
      q('guarantor', 'Do the researchers designate a Research Guarantor?', {
        answer: [field('name', 'Name of the Research Guarantor', 'short', {italicLabel: true})],

      }),
      q('survey_copy', 'Do the researchers provide a copy of the survey/experiment?', {answer: [field('link', 'Please copy a link to the survey or experiment', 'short', {italicLabel: true})]}),
      q('ethics', 'Do the researchers provide ethics and/or IRB approval?', {answer: [field('link', 'Please copy a link to the ethics or IRB approval', 'short', {italicLabel: true})]}),
      q('funding', 'Do the researcher provide information about the project’s funding?', {
        answer: [field('detail', 'Please detail the funding source and any relevant information', 'long', {italicLabel: true})],
        onNo: field('reason', 'Justification', 'long', {hint: 'Researchers state that the project did not receive funding, or they do not wish to share funding information.'}),
      }),
      q('description', 'Do the researchers provide a general description of their project?', {
        answer: [field('detail', 'Please enter a project description', 'long', {italicLabel: true})],
      }),
      q('timeline', 'Do the researchers provide a project timeline?', {
        answer: [field('detail', 'Please enter the project timeline', 'long', {italicLabel: true})],
      }),
      q('admin_other', 'Are there any additional administrative information that the researchers would like to include in the pre-registration?', {
        answer: [field('detail', 'Please enter any additional relevant elements', 'long', {italicLabel: true})], onNo: null,
      }),
    ]},
  ]},
  {id: 'collection', label: 'Data collection', title: 'Description of the data collection procedure', english: 'Description of the data collection procedure', intro: 'Specify the study population, the setting and timing of data collection, and the stopping rules.', groups: [
    {title: '', questions: [
      q('where', 'Do the researchers indicate where the data will be collected?', {
        answer: [field('detail', 'Please describe where the data will be collected.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('when', 'Do the researchers indicate when the data will be collected?', {
        answer: [field('detail', 'Please describe when the data will be collected', 'long', {italicLabel: true})],
      }),
      q('whom', 'Do the researchers indicate from whom the data will be collected?', {
        answer: [field('detail', 'Please describe from whom the data will be collected.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('representative', 'For representative samples, do researchers pre-specify which quotas/categories will be used to ensure the representativeness?', {
        options: {yes: 'The data will be representative', no: 'The data will not be representative'},
        answer: [field('detail', 'Please describe which quotas/categories will be used to ensure the representativeness.', 'long', {italicLabel: true})], onNo: null,
      }),
      q('how', 'Do the researchers indicate how the data will be collected?', {
        answer: [field('detail', 'Please describe how the data will be collected', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('termination', 'Do the researchers provide a data collection termination rule?', {
        answer: [field('detail', 'Please describe the data collection termination rule', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('incentives', 'Do the researchers use an incentivizing mechanism?', {
        answer: [field('detail', 'Please describe the incentivizing mechanism. Researchers should differentiate participation fees (i.e., payments participants get for participating in the survey) from variable fees/bonus payments (i.e., additional earnings from decisions).', 'long', {
          italicLabel: true, hint: 'The incentive mechanism should be accurately and concisely described.',
        })],
      }),
    ]},
  ]},
  {id: 'sample', label: 'Sample size rationale', title: 'Sample size rationale', english: 'Sample size rationale', intro: 'Document the rationale for the planned sample size and the assumptions that support it.', groups: [
    {title: '', questions: [
      q('sample_rationale', 'Do the researchers provide a justification or rationale for the choice of the sample size?', {}),
      q('power_approach', 'Which type of justification is provided by the researchers?', {
        when: yes('sample_rationale'), onNo: null,
        options: {sesoi: 'Smallest Effect Size of Interest (SESOI)', mde: 'Minimum Detectable Effect (MDE)', sensitivity: 'Sensitivity analysis',
          ci: 'Confidence interval of the expected effect', expected: 'Expected Effect Size', distribution: 'Distribution of effect sizes', other: 'Other:'},
        answer: [field('other', 'Please specify the alternative approach', 'short', {show: 'other', italicLabel: true})],

      }),
      q('economic_effect', 'Do the researchers discuss an effect that is economically relevant?', {
        when: yes('sample_rationale'), answer: [field('detail', 'Please explain how the effect is economically relevant', 'long', {italicLabel: true})],
      }),
      q('power_mht', 'Do the researchers use a Multiple Hypothesis Testing (MHT) correction in the power calculation?', {
        when: yes('sample_rationale'), answer: [field('detail', 'Please describe the MHT correction used in the power calculation.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('alpha', 'Is the Alpha level reported?', {
        when: yes('sample_rationale'), answer: [field('detail', 'Please provide the alpha level and reason for choosing this level', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('power_results', 'Do the researchers provide the power analysis results?', {
        when: yes('sample_rationale'), answer: [field('detail', 'Please provide the power analysis results', 'long', {
          italicLabel: true, hint: 'Researchers should provide concise and accurate results.',
        })],
      }),
      q('power_code', 'Do the researchers provide the power analysis code?', {
        when: yes('sample_rationale'), answer: [
          field('software', 'Which software is used for the power analysis coding?', 'short', {italicLabel: true}),
          field('link', 'Please copy a link to the power analysis code', 'short', {italicLabel: true}),
        ],
      }),
      q('precision', 'Are the researchers attempting to reach a degree of precision (i.e., specific width of the confidence interval around the effect size)?', {when: no('sample_rationale')}),
      q('precision_effect', 'Do the researchers provide a justification for the expected effect size?', {
        when: yes('precision'), answer: [field('detail', 'Please provide an expected effect size justification.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.', hintItalic: true,
        })],
      }),
      q('precision_sd', 'Do the researchers provide a justification for the assumption of the population standard deviation?', {
        when: yes('precision'), answer: [field('detail', 'Please provide a justification for the assumption of the population standard deviation.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('precision_calculations', 'Do the researchers provide detailed calculations?', {
        when: yes('precision'), answer: [field('detail', 'Please provide a justification for the detailed calculations', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description.',
        })],
      }),
      q('resources', 'Do the researchers face resource limitations that constrain the sample size?', {when: no('precision')}),
      q('whole_population', 'Are the researchers able to capture an entire population?', {
        when: yes('resources'), notice: true, noticeWhen: 'no',
        onNo: field('reason', 'Justification', 'long'),
      }),
      q('heuristics', 'Do the researchers define the sample size using heuristics or commonly accepted practices described by the literature?', {when: no('resources')}),
      q('heuristic_sources', 'If yes, do the researchers accurately describe the sources, intuitions, and logic of the heuristics or commonly accepted practice to define the sample size?', {
        when: yes('heuristics'), answer: [field('detail', 'Please describe the sources, intuitions, and logic of the heuristics.', 'long', {
          italicLabel: true, hint: 'Researchers should provide a concise description',
        })],
      }),
    ]},
  ]},
  {id: 'design', label: 'Study design', title: 'Study design', english: 'Design', intro: 'Define the outcomes and describe the study design, including randomization and blinding where applicable.', groups: [
    {title: '', questions: [
      q('design_type', 'Do the researchers provide the type of design used to collect the data?', {
        answer: [field('detail', 'Please provide the type of design.', 'long', {italicLabel: true})],
      }),
      q('primary_outcomes', 'Do the researchers provide their primary outcome(s)?', {
      }),
      q('primary_outcome_construction', 'If yes, do the authors describe the construction of the primary outcome(s)?', {
        when: yes('primary_outcomes'),
        answer: [field('detail', 'Please provide the primary outcome(s) description.', 'long', {italicLabel: true})],
      }),
      q('secondary_outcomes', 'Do the researchers provide their secondary outcome(s)?', {
      }),
      q('secondary_outcome_construction', 'If yes, do the authors describe the construction of the second outcome(s)?', {
        when: yes('secondary_outcomes'),
        answer: [field('detail', 'Please describe the secondary outcome(s).', 'long', {italicLabel: true})],
      }),
      q('randomization', 'Will randomization occur?', {}),
      q('randomization_procedure', 'If yes, do the authors describe how the randomization will occur?', {
        when: yes('randomization'), answer: [field('detail', 'Please describe how the randomization will occur.', 'long', {italicLabel: true})],
      }),
      q('blinding', 'Will blinding occur?', {}),
      q('blinding_procedure', 'If yes, do the researcher describe how the blinding will occur?', {
        when: yes('blinding'), answer: [field('detail', 'Please describe how the blinding will occur.', 'long', {italicLabel: true})],
      }),
      q('survey_complete', 'Do the researchers provide a complete version of their survey/experiment?', {
        answer: [field('link', 'Please provide a link to the complete version of the survey/experiment.', 'short', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'sampling-other', label: 'Other sampling plan elements', title: 'Other sampling plan elements', english: 'Sampling plan', intro: 'Prespecify any additional elements that did not fit in previous categories.', groups: [
    {title: '', questions: [
      q('sampling_other', 'Do the researchers have any additional features that do not fit in the categories above?', {
        answer: [field('detail', 'Please describe the additional features.', 'long', {italicLabel: true})], onNo: null,
      }),
    ]},
  ]},
  {id: 'analysis', label: 'Inclusion and exclusion rules', title: 'Inclusion and exclusion rules', english: 'Analysis plan', intro: 'Prespecify how observations will be handled.', groups: [
    {title: '', helpKey: 'analysis-0', questions: [
      q('exclusions', 'Do the researchers provide exclusion rules?', {}),
      q('exclusion_definition', 'If yes, do the researchers describe which observations will be excluded from the final analysis?', {
        when: yes('exclusions'), answer: [field('detail', 'Please describe the exclusion rules.', 'long', {italicLabel: true})],
      }),
      q('missing_outliers', 'Do the researchers provide a correction method for missing/outlier values?', {}),
      q('missing_outlier_method', 'If yes, do the authors describe how they will correct for missing/outlier values?', {
        when: yes('missing_outliers'), answer: [field('detail', 'Please describe the correction method.', 'long', {italicLabel: true})],

      }),
    ]},
  ]},
  {id: 'analysis-hypotheses', label: 'Hypotheses / Questions of interest', title: 'Hypotheses / Questions of interest', english: 'Analysis plan', intro: 'Prespecify the main hypotheses and questions of interest.', groups: [
    {title: '', helpKey: 'analysis-1', questions: [
      q('hypotheses', 'Do the researchers specify their hypotheses?', {}),
      q('hypothesis_relationships', 'If yes, do the authors clearly state the relationships between the variables?', {
        when: yes('hypotheses'), answer: [field('detail', 'Please describe the relationships between the variables.', 'long', {italicLabel: true})],
      }),
      q('hypothesis_direction', 'If yes, do the authors provide a directional hypothesis?', {
        when: yes('hypotheses'), answer: [field('detail', 'Please describe the direction of the hypothesis.', 'long', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'analysis-statistical', label: 'Statistical testing', title: 'Statistical testing', english: 'Analysis plan', intro: 'Prespecify the statistical testing procedures.', groups: [
    {title: '', helpKey: 'analysis-2', questions: [
      q('stat_tests', 'Do the researchers provide their statistical testing methodology?', {}),
      q('stat_test_definition', 'If yes, do the authors clearly describe all the elements that are included in the statistical testing procedure?', {
        when: yes('stat_tests'), answer: [field('detail', 'Please describe all the elements that are included in the statistical testing procedure.', 'long', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'analysis-mht', label: 'Multiple Hypothesis Testing (MHT)', title: 'Multiple Hypothesis Testing (MHT)', english: 'Analysis plan', intro: 'Prespecify any correction method for multiple hypothesis testing.', groups: [
    {title: '', helpKey: 'analysis-3', questions: [
      q('multiple_tests', 'Are the researchers planning to test multiple hypotheses or run multiple statistical tests?', {}),
      q('mht_method', 'If yes, do the researchers describe which correction method is chosen or justify why they do not correct?', {
        when: yes('multiple_tests'), answer: [field('detail', 'Please describe the chosen MHT correction method.', 'long', {italicLabel: true})],
        onNo: field('reason', 'Justification', 'long', {hint: 'Explain why no correction is planned or why the method is omitted.'}),

      }),
      q('mht_level', 'If an MHT correction method is chosen, do the researchers provide a justification for the correction level?', {
        when: yes('mht_method'), answer: [field('detail', 'Please provide a justification for the correction level.', 'long', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'robustness', label: 'Multiverse analysis / Specification curves', title: 'Multiverse analysis / Specification curves', english: 'Analysis plan', intro: 'Prespecify alternative research paths.', groups: [
    {title: '', helpKey: 'robustness-0', questions: [
      q('multiverse', 'Do the researchers include a multiverse analysis or specification curve?', {}),
      q('multiverse_count', 'If yes, do the researchers provide the complete number of possible combinations or universes they will explore?', {
        when: yes('multiverse'), answer: [field('detail', 'Please describe the complete number of possible combinations or universes.', 'long', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'robustness-reliability', label: 'Reliability checks/Outcome-neutral tests', title: 'Reliability checks/Outcome-neutral tests', english: 'Analysis plan', intro: 'Prespecify quality check to ensure measurement validity.', groups: [
    {title: '', helpKey: 'robustness-1', questions: [
      q('reliability', 'Do the researchers provide quality/reliability check(s) to ensure the validity of their measures?', {}),
      q('reliability_impact', 'If yes, do the researchers clearly describe how the quality/reliability check(s) will affect their analysis plan?', {
        when: yes('reliability'), answer: [field('detail', 'Please describe the quality/reliability check(s).', 'long')],

      }),
      q('neutral_tests', 'Do the researchers provide outcome-neutral test(s)?', {}),
      q('neutral_test_definition', 'If yes, do the researchers clearly describe how each outcome-neutral test is defined?', {
        when: yes('neutral_tests'), answer: [field('detail', 'Please describe the outcome neutral test(s).', 'long', {italicLabel: true})],

      }),
    ]},
  ]},
  {id: 'robustness-exploratory', label: 'Exploratory Analyses', title: 'Exploratory Analyses', english: 'Analysis plan', intro: 'Prespecify any additional exploratory analyses.', groups: [
    {title: '', helpKey: 'robustness-2', questions: [
      q('exploratory', 'Do the researchers specify any additional analyses that they are planning to run?', {}),
      q('exploratory_severity', 'If yes, do the authors discuss the additional analyses and how they plan to adjust the severity of testing for this set of results?', {
        when: yes('exploratory'), answer: [field('detail', 'Please describe the additional analyses and adjusted severity of testing.', 'long', {italicLabel: true})],
      }),
    ]},
  ]},
  {id: 'analysis-other', label: 'Other analysis plan elements', title: 'Other analysis plan elements', english: 'Analysis plan', intro: 'Prespecify any additional elements that did not fit in previous categories.', groups: [
    {title: '', helpKey: 'robustness-3', questions: [
      q('analysis_other', 'Do the researchers have any additional features that do not fit in the categories above?', {answer: [field('detail', 'Please describe the additional features.', 'long', {italicLabel: true})], onNo: null}),
    ]},
  ]},
  {id: 'references', label: 'References', title: 'References', english: 'References', intro: 'Researchers may add references in section.', groups: [
    {title: '', questions: [q('add_references', 'Do the researchers want to add references?', {onNo: null})]},
  ]},
  {id: 'review', label: 'Review and export', title: 'Review and export', intro: 'Review the responses to be included in the protocol and select an export format.'},
];

const QUESTIONS = STEPS.flatMap(step => (step.groups ?? []).flatMap(group => group.questions.map(question => ({...question, step: step.id}))));
const BY_ID = Object.fromEntries(QUESTIONS.map(question => [question.id, question]));
