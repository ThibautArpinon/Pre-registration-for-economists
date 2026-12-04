Object.assign(INSTRUCTIONS, {
  general: [
    {kind: 'paragraph', spans: ['Researchers will find below the detailed template for all the elements that should be included in a pre-registration for secondary data. They should simply follow the steps and adapt each category to their research project specificities. Importantly, most categories include a justification box. This box allows researchers to justify why they have omitted certain elements and discuss how this affects the severity of testing. The justifications, as all other elements in this template, are optional. However, omitting elements and failing to justify increases the ex-post analysis space. It is then up to editors, reviewers, and readers to evaluate the impact on the severity of testing.']},
    {kind: 'paragraph', spans: ['Pre-registering secondary data can be tricky, especially when researchers already have access to the data. In this case, researchers should refer to Section 4 in the associated paper to determine whether a pre-registration is relevant. If it is not relevant, researchers should be transparent and explicitly mention that their research project is exploratory. Exploratory research is a cornerstone and not pre-registering does not decrease a project’s quality (see Aczel(2024) for more details on exploratory research).']},
  ],
  'administrative-0': [
    {kind: 'paragraph', spans: ['Before accessing the data or undertaking any form of analysis, anticipate administrative information about the research project. This helps editors, reviewers, and readers identify authors’ predefined roles and the data structure. Missing elements can increase analysis space and should be justified.']},
  ],
  ethics: [
    {kind: 'paragraph', spans: ['If yes, please copy a link to the ethics or IRB approval:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include a copy of the ethics or IRB approval. Justification:']},
  ],
  funding: [
    {kind: 'paragraph', spans: ['If yes, please detail the funding source and any relevant information:']},
    {kind: 'paragraph', spans: ['If no, researchers state that the project did not receive funding, or they do not wish to share funding information. Justification:']},
  ],
  description: [
    {kind: 'paragraph', spans: ['If yes, please enter a project description:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include a project description. Justification:']},
  ],
  admin_other: [
    {kind: 'paragraph', spans: ['Please enter any additional relevant elements:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include any additional elements.']},
  ],
  timeline: [
    {kind: 'paragraph', spans: ['When possible, the researchers should aim to provide a project timeline with key upcoming dates (e.g., data collection dates, data analysis timeline)']},
    {kind: 'paragraph', spans: ['If no, researchers do not to include a project timeline. Justification:']},
  ],
  ethics: [
    {kind: 'paragraph', spans: ['If yes, please copy a link to the ethics or IRB approval:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include a copy of the ethics or IRB approval. Justification:']},
  ],
  funding: [
    {kind: 'paragraph', spans: ['If yes, please detail the funding source and any relevant information:']},
    {kind: 'paragraph', spans: ['If no, researchers state that the project did not receive funding, or they do not wish to share funding information. Justification:']},
  ],
  description: [
    {kind: 'paragraph', spans: ['If yes, please enter a project description:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include a project description. Justification:']},
  ],
  admin_other: [
    {kind: 'paragraph', spans: ['Please enter any additional relevant elements:']},
    {kind: 'paragraph', spans: ['If no, researchers do not include any additional elements.']},
  ],
  existing_data: [
    {kind: 'paragraph', spans: ['If the data do not already exist, researchers should refer to the primary-data pre-registration template.']},
  ],
  data_type: [
    {kind: 'paragraph', spans: ['Provide an overview of the type of data, focusing on its source, availability, and confidentiality. This overview need not be too specific; the Sampling plan section allows researchers to describe the data in detail.']},
    {kind: 'paragraph', spans: ['If yes, please describe the type of data to be used.']},
    {kind: 'paragraph', spans: ['If no, researchers do not include a description of the type of data. Justification:']},
  ],
  'collection-0': [
    {kind: 'paragraph', spans: ['When undertaking a pre-registration for secondary data, researchers should have a clear idea of the data to be used or accessed. Details support transparency and future replication and reduce the likelihood of undisclosed data manipulations. If unexpected events alter the final dataset, revise the pre-registration before submission where possible. If changes occur after submission, report them transparently in the final manuscript and discuss their effects on the pre-registered plan and the severity of testing. For further guidance, see the Deviations from pre-registration template.']},
  ],
  where: [
    {kind: 'paragraph', spans: ['Detail the data source, where the data are located, and, for public databases, how other researchers can access them.']},
    {kind: 'paragraph', spans: ['Note of caution: If data are confidential, not public, or cannot be shared, provide as much detail as possible without compromising confidentiality.']},
    {kind: 'paragraph', spans: ['If yes, describe where the data are located. If no, provide a justification.']},
  ],
  when: [
    {kind: 'paragraph', spans: ['For public databases, state whether the researchers accessed the data before pre-registration. For confidential or guarded data, provide a timestamp for when access will occur. Give a fixed date or a timeframe. Report changes to access dates caused by unexpected events in the final manuscript.']},
    {kind: 'paragraph', spans: ['Note of caution: Ideally, data access should occur after the pre-registration submission date. Earlier access increases researchers’ degrees of freedom and the risk of Pre-registering After the Results are Known (PARKing).']},
    {kind: 'paragraph', spans: ['If yes, describe when the data will be accessed. If no, provide a justification.']},
  ],
  whom: [
    {kind: 'paragraph', spans: ['Researchers should provide some description of the observations to be collected and the inclusion rules. They should provide detail on whether the sample will be representative of a certain population or if the data collection will only focus on a certain category of the population. (e.g., elderly people above 65 in Danmark).']},
    {kind: 'paragraph', spans: ['If yes, please describe from whom the data will be collected. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe from whom the data will be collected. Justification:']},
  ],
  representative: [
    {kind: 'paragraph', spans: ['Researchers should pre-specify which quotas/categories they will use (e.g., age, gender, and area of living).']},
    {kind: 'paragraph', spans: ['If yes, please describe which quotas/categories will be used to ensure the representativeness.']},
    {kind: 'paragraph', spans: ['If no, researchers state that the data will not be representative.']},
  ],
  how: [
    {kind: 'paragraph', spans: ['Researchers should report how the data collection will occur. This can entail using an online panel provider, a lab experiment, or collecting data by hand. The software used for the data collection should also be provided.']},
    {kind: 'paragraph', spans: ['Note of caution: For researchers who are collecting data remotely, the data collection process should be described accurately. This entails providing information on who will be collecting the data and how they will collect it (e.g., a team of trained employees collecting data on electronic tablets through interviews with the participants).']},
    {kind: 'paragraph', spans: ['If yes, please describe how the data will be collected. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe how the data will be collected. Justification:']},
  ],
  termination: [
    {kind: 'paragraph', spans: ['Researchers should provide some indication for how and when the data collection process will stop. This can include reaching a predefined number of observations, a predefined number of quality observations, or any other predetermined rule. For representative samples, this can include reaching the desired number of observations in each quota/category.']},
    {kind: 'paragraph', spans: ['If yes, please describe the data collection termination rule. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, Researchers do not describe the data collection termination rule. Justification:']},
  ],
  incentives: [
    {kind: 'paragraph', spans: ['For some research projects, participants can be incentivized (e.g., money compensation) for participating in the data collection process. This should be reported in the pre-registration.']},
    {kind: 'paragraph', spans: ['If yes, please describe the incentivizing mechanism. Researchers should differentiate participation fees (i.e., payments participants get for participating in the survey) from variables fees/bonus payments (i.e., additional earnings from decisions). The incentive mechanism should be accurately and concisely described.']},
    {kind: 'paragraph', spans: ['If no, researchers do not use an incentivizing mechanism. Justification:']},
  ],
  sample_rationale: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in the right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not provide a justification or rationale for the sample size. Justification:']},
    {kind: 'paragraph', spans: ['If no, then skip to next question in left column.']},
  ],
  power_approach: [
    {kind: 'paragraph', spans: ['Researchers can rely on the following approaches to calculate the a-priori power:']},
    {kind: 'bullet', spans: ['Smallest Effect Size of Interest (SESOI): researchers estimate the number of observations necessary to detect a pre-defined effect size, given an alpha and beta level.']},
    {kind: 'bullet', spans: ['Minimum Detectable Effect (MDE): researchers fix the sample size and estimate the level of power based on different effect sizes, for a given alpha.']},
    {kind: 'bullet', spans: ['Sensitivity analysis: researchers estimate the effect size necessary to detect a significant effect given a sample size, alpha level, and level of power.']},
    {kind: 'bullet', spans: ['Confidence interval of the expected effect: researchers can define a range for the confidence interval of the expected effect size to fall into and exclude values outside of this range.']},
    {kind: 'bullet', spans: ['Expected Effect Size: researchers define an effect size from a theoretical prediction, a meta-analytic effect size, or a previous estimate in the literature. However, researchers should be aware that in the presence of publication bias, effect sizes in meta-analyses and in the literature can be inflated. ', ['Anderson et al. (2017)', 'https://journals.sagepub.com/doi/abs/10.1177/0956797617723724?journalCode=pssa'], ' discuss this issue and how to correct for it.']},
    {kind: 'bullet', spans: ['Distribution of effect sizes: researchers have the distribution of effect sizes in a particular research area and calculate the number of observations necessary to detect, given an alpha and beta level.']},
    {kind: 'paragraph', spans: ['Note of caution: Researchers should avoid calibrating power analyses based on effect sizes from pilot studies. ', ['Albers and Lakens (2018)', 'https://www.sciencedirect.com/science/article/abs/pii/S002210311630230X'], ' discuss this issue.']},
  ],
  precision: [
    {kind: 'paragraph', spans: ['This question should be treated if the answer to the previous question is No.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers are not attempting to reach a degree of precision. Justification:']},
    {kind: 'paragraph', spans: ['If no, then skip to next question in left column.']},
  ],
  precision_effect: [
    {kind: 'paragraph', spans: ['If yes, please provide an expected effect size justification. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide an expected effect size justification. Justification:']},
  ],
  precision_sd: [
    {kind: 'paragraph', spans: ['If yes, please provide a justification for the assumption of the population standard deviation. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide a justification for the assumption of the population standard deviation. Justification:']},
  ],
  precision_calculations: [
    {kind: 'paragraph', spans: ['If yes, please provide a justification for the detailed calculations. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide detailed calculations. Justification:']},
  ],
  resources: [
    {kind: 'paragraph', spans: ['This question should be treated if the answer to the previous question is No.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers are not constrained by the sample size. Justification:']},
    {kind: 'paragraph', spans: ['If no, then skip to next question in left column']},
  ],
  whole_population: [
    {kind: 'paragraph', spans: ['If no, do the researchers use an a-priori power analysis to estimate and discuss the level of power for a given effect size and constrained sample size? Alternatively, do the researchers estimate and discuss the required effect size needed to attain a certain level of power with the limited sample size? Justification:']},
  ],
  design_type: [
    {kind: 'paragraph', spans: ['Researchers should provide the type of design that they will use to collect the data (e.g., between-subject, within-subject, survey).']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If yes, please provide the type of design.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not provide the type of design. Justification:']},
  ],
  exclusions: [
    {kind: 'paragraph', spans: ['Researchers should provide a set of pre-specified exclusion rules for observations that will not be included in the final analysis.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not provide exclusion rules. Justification:']},
  ],
  exclusion_definition: [
    {kind: 'paragraph', spans: ['Researchers should describe as accurately as possible the combination of variables and observations that will not be included in the final analysis. This can include, but is not limited to, the following:']},
    {kind: 'bullet', spans: ['Missing observations']},
    {kind: 'bullet', spans: ['Erroneous observations']},
    {kind: 'bullet', spans: ['Completion time above/below a predefined threshold']},
    {kind: 'bullet', spans: ['Inconsistent or overly consistent values']},
    {kind: 'bullet', spans: ['Observations with values above/below a predefined threshold']},
    {kind: 'bullet', spans: ['Failure of predefined attention or comprehension checks']},
    {kind: 'bullet', spans: ['Suspicious responses (e.g., bot generated)']},
    {kind: 'bullet', spans: ['Individual-specific characteristics (e.g., demographics)']},
    {kind: 'bullet', spans: ['Methodology based rules (e.g., inconsistent preferences)']},
    {kind: 'bullet', spans: ['Equipment errors']},
    {kind: 'bullet', spans: ['Any other data-specific occurrences']},
    {kind: 'paragraph', spans: ['Note of caution: Researchers should attempt to anticipate as many exclusion rules as possible. Any exclusion rule that is not pre-registered but added to the final analysis increases the analysis space and decreases the severity of testing. In this case, the deviations should be reported and a discussion of whether they affect the severity of testing should be provided.']},
    {kind: 'paragraph', spans: ['If yes, please describe the exclusion rules:']},
    {kind: 'paragraph', spans: ['If no, the researchers do not describe the exclusion rules. Justification:']},
  ],
  missing_outliers: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not correct for missing/outlier values. Justification:']},
  ],
  missing_outlier_method: [
    {kind: 'paragraph', spans: ['Researchers who would like to include observations that have missing/outlier values should describe the predefined correction method. Some examples include, but are not limited, to the following:']},
    {kind: 'bullet', spans: ['Winzorisation']},
    {kind: 'bullet', spans: ['Mean imputation']},
    {kind: 'bullet', spans: ['Factor-based imputation']},
    {kind: 'paragraph', spans: ['Some resources for dealing with outliers: ', ['Beaumont and Rivest(2009);', 'https://www.sciencedirect.com/science/article/abs/pii/S0169716108000114'], ' ', ['Aguinis et al.(2013);', 'https://journals.sagepub.com/doi/abs/10.1177/1094428112470848?journalCode=orma'], ' ', ['Leys et al. (2019);', 'https://biblio.ugent.be/publication/8619726'], ' ', ['Arpinon and Espinosa (2023)', 'https://link.springer.com/article/10.1007/s40881-022-00123-1']]},
    {kind: 'paragraph', spans: ['If yes, please describe the correction method:']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the correction method for missing/outlier values. Justification:']},
  ],
  hypotheses: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not specify hypotheses. Justification:']},
  ],
  hypothesis_relationships: [
    {kind: 'paragraph', spans: ['If yes, please describe the relationships between the variables.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the relationships between the variables. Justification:']},
  ],
  hypothesis_direction: [
    {kind: 'paragraph', spans: ['If yes, please describe the direction of the hypothesis.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe direction of the hypothesis. Justification:']},
  ],
  stat_tests: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no, researchers do not specify their statistical testing methodology. Justification:']},
  ],
  stat_test_definition: [
    {kind: 'paragraph', spans: ['This includes but is not limited to:']},
    {kind: 'bullet', spans: ['Two-sided or one-sided']},
    {kind: 'bullet', spans: ['Covariates']},
    {kind: 'bullet', spans: ['Robust standard errors']},
    {kind: 'bullet', spans: ['Two-stage procedure']},
    {kind: 'paragraph', spans: ['If yes, please describe all the elements that are included in the statistical testing procedure.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe all the elements that are included in the statistical testing procedure. Justification:']},
  ],
  multiple_tests: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not plan to test multiple hypotheses or run multiple statistical tests. Justification:']},
  ],
  mht_method: [
    {kind: 'paragraph', spans: ['Researchers should provide the chosen correction (e.g., Family-Wise Error Rate or False Discovery Rate).']},
    {kind: 'paragraph', spans: ['For the Family-Wise Error Rate, this can include, but is not limited, to the following:']},
    {kind: 'bullet', spans: ['Bonferroni correction ', ['Dunn(2012)', 'https://www.tandfonline.com/doi/abs/10.1080/01621459.1961.10482090']]},
    {kind: 'bullet', spans: ['Holm-Bonferroni correction ', ['Holm(1979)', 'https://www.jstor.org/stable/4615733']]},
    {kind: 'bullet', spans: ['Dependence ', ['List et al.(2019)', 'https://link.springer.com/article/10.1007/s10683-018-09597-5']]},
    {kind: 'bullet', spans: ['Romano-Wolf correction ', ['Romano and Wolf(2010)', 'https://www.jstor.org/stable/25662253?seq=1'], ' ; ', ['Clarke and Romano(2020);', 'https://journals.sagepub.com/doi/full/10.1177/1536867X20976314'], ' ', ['Arpinon and Espinosa(2023)', 'https://link.springer.com/article/10.1007/s40881-022-00123-1']]},
    {kind: 'paragraph', spans: ['For the False Discovery Rate, the main resource is ', ['Benjamini and Hochberg(1995)', 'https://rss.onlinelibrary.wiley.com/doi/abs/10.1111/j.2517-6161.1995.tb02031.x']]},
    {kind: 'paragraph', spans: ['If yes, please describe the chosen MHT correction method.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the chosen MHT correction method. Justification:']},
  ],
  mht_level: [
    {kind: 'paragraph', spans: ['Note of caution: Researchers should provide a pre-defined alpha level (e.g., 5%) and clearly state how many hypotheses/statistical tests they will correct for. Omitting this step increases the analysis space and decreases the severity of the testing. Researchers should also include, if applicable, the chosen correction method in their power analysis.']},
    {kind: 'paragraph', spans: ['If yes, please provide a justification for the correction level.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide a justification for the correction level. Justification:']},
  ],
  multiverse: [
    {kind: 'paragraph', spans: ['In the previous sections, researchers should have provided enough elements and justifications to argue why the chosen research path (i.e., analysis to be performed) is the most plausible one.']},
    {kind: 'paragraph', spans: ['However, sometimes researchers can be indifferent between two closely related branches and a multiverse or specification curve analysis can be performed.']},
    {kind: 'paragraph', spans: ['Some useful resources include ', ['Steegen et al.(2016)', 'https://journals.sagepub.com/doi/10.1177/1745691616658637'], ' ; ', ['Wagenmakers et al.(2022)', 'https://www.nature.com/articles/d41586-022-01332-8'], ' ; ', ['Girardi et al.(WP)', 'https://arxiv.org/abs/2210.02794'], ' ; ', ['Simonsohn et al.(2020).', 'https://www.nature.com/articles/s41562-020-0912-z#Bib1']]},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not plan to run a multiverse or specification curve analysis. Justification:']},
  ],
  multiverse_count: [
    {kind: 'paragraph', spans: ['If yes, please describe the complete number of possible combinations or universes.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the complete number of possible combinations or universes. Justification:']},
  ],
  reliability: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not plan to use quality/reliability check(s) to ensure the validity of their measures. Justification:']},
  ],
  reliability_impact: [
    {kind: 'paragraph', spans: ['Researchers should attempt to map out different data scenarios and how this could affect their statistical testing. Researchers can pre-register to change their statistical specification depending on how their main variable of interest is distributed or decide to censor if too many values are above/below a threshold.']},
    {kind: 'paragraph', spans: [{underline: true, text: 'Example'}, ': researchers collect donations for a charity giving game. If a limited number of observations are at the floor or ceiling, researchers commit to use an OLS regression. However, if more than 30% of observations are clustered at the floor or ceiling, researchers commit to use a Tobit model. This example is taken from ', ['Espinosa et al.(2024).', 'https://www.sciencedirect.com/science/article/pii/S2214804324000156?via=ihub']]},
    {kind: 'paragraph', spans: ['If yes, please describe how the quality/reliability check(s).']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the quality/reliability check(s). Justification:']},
  ],
  neutral_tests: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no, researchers do not plan to use outcome neutral tests. Justification:']},
  ],
  neutral_test_definition: [
    {kind: 'paragraph', spans: ['Researchers should provide a detailed description of the outcome neutral test(s) and the pre-defined procedure. This can include, but is not limited to, the following:']},
    {kind: 'bullet', spans: ['Variable threshold (e.g., values or below threshold)']},
    {kind: 'bullet', spans: ['Absence floor or ceiling effects']},
    {kind: 'bullet', spans: ['Positive controls ', ['Dienes(2020)', 'https://osf.io/preprints/psyarxiv/yhp2a']]},
    {kind: 'bullet', spans: ['Set on ex-post power analysis ', ['Arpinon and Espinosa(2023)', 'https://link.springer.com/article/10.1007/s40881-022-00123-1']]},
    {kind: 'paragraph', spans: ['Note of caution: Researchers should also describe how the failure to pass an outcome-neutral test will impact the rest of the analysis plan. This is especially relevant for the Multiple Hypothesis Testing correction and statistical testing.']},
    {kind: 'paragraph', spans: ['If yes, please describe the outcome neutral test(s).']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the outcome neutral test(s). Justification:']},
  ],
  survey_complete: [
    {kind: 'paragraph', spans: ['If yes, please provide a link to the complete version of the survey/experiment.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide the complete version of the survey/experiment. Justification:']},
  ],
  sampling_other: [
    {kind: 'paragraph', spans: ['If yes, please describe the additional features.']},
    {kind: 'paragraph', spans: ['If no, researchers do not have any additional features.']},
  ],
  primary_outcomes: [
    {kind: 'paragraph', spans: ['The researchers should provide a main variable or set of main variables that will be analyzed as part of the confirmatory analysis.']},
    {kind: 'paragraph', spans: ['Note of caution: Researchers should keep in mind that the inclusion of an additional primary outcome increases the analysis space. This should then be considered using a Multiple Hypothesis Testing correction. This point is discussed below in the section “Analysis Plan”.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If yes, do the authors describe the construction of the primary outcome(s)?']},
    {kind: 'paragraph', spans: ['Researchers should provide an accurate description of the main variable(s). The main variable(s) can be taken directly from the data (e.g., amount given to a charity). However, sometimes researchers may need to transform the main variable(s) to fit the data analysis needs. In this case, researchers should describe how the transformation will occur.']},
    {kind: 'paragraph', spans: ['Note of caution: Not reporting a variable transformation in the pre-registration can be costly as this increases the analysis space and decreases the severity of testing. If the researchers forget to include this element, they should report it as a deviation (please refer to the template “Deviations from the pre-registration)”.']},
    {kind: 'paragraph', spans: ['If yes, please provide the primary outcome(s) description.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not provide their primary outcome(s). Justification:']},
  ],
  secondary_outcomes: [
    {kind: 'paragraph', spans: ['The researchers can provide a secondary variable or set of secondary variables that will be analyzed as part of the exploratory analysis. Anticipating potential secondary outcomes and describing them can increase the severity of the testing on said outcomes.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If yes, do the authors describe the construction of the second outcome(s)?']},
    {kind: 'paragraph', spans: ['If yes, please describe the secondary outcome(s) description.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not provide their secondary outcome. Justification:']},
  ],
  heuristic_sources: [
    {kind: 'paragraph', spans: ['Note of caution:']},
    {kind: 'bullet', spans: ['Sample size justifications based on previous papers sample sizes are likely to be biased due to the presence of publication bias.']},
    {kind: 'bullet', spans: ['Researchers using a sample size justification based on heuristics or previous sample size collections need to provide a thorough justification, as cherry-picking sample sizes to accommodate the researchers needs is likely.']},
    {kind: 'paragraph', spans: ['If yes, please describe the sources, intuitions, and logic of the heuristics. . Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the sources, intuitions, and logic of the heuristics. Justification:']},
  ],
  heuristics: [
    {kind: 'paragraph', spans: ['This question should be treated if the answer to the previous question is No.']},
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not define the sample size using heuristics or commonly accepted practices described by the literature. Justification:']},
  ],
  economic_effect: [
    {kind: 'paragraph', spans: ['As economists, researchers should not simply consider calibrating their power analyses using an effect size different from zero, but an effect size that is economically relevant (e.g., using a cost-benefit analysis). ', ['Arpinon and Espinosa (2023)', 'https://link.springer.com/article/10.1007/s40881-022-00123-1'], ' discuss this approach.']},
    {kind: 'paragraph', spans: ['If yes, please explain how the effect is economically relevant.']},
    {kind: 'paragraph', spans: ['If no, researchers do not discuss an economically relevant effect size. Justification:']},
  ],
  power_mht: [
    {kind: 'paragraph', spans: ['When calculating power, researchers should anticipate whether they will use a MHT correction, as this procedure can affect the power-level. The MHT should be the same as described in the Analysis Plan section (see section below for more detail). However, in some cases, researchers can use an MHT correction that is more severe in the power analysis to ensure maximal power.']},
    {kind: 'paragraph', spans: ['If yes, please describe the MHT correction used. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not use an MHT correction in the power calculation. Justification:']},
  ],
  alpha: [
    {kind: 'paragraph', spans: ['The common alpha levels reported in economics are 0.1, 0.05, and 0.01. The commonly accepted level is 0.05. However, researchers should keep in mind that some journals may require specific alpha levels.']},
    {kind: 'paragraph', spans: ['If yes, please provide the alpha level and reason for choosing this level. Researchers should provide a concise description.']},
    {kind: 'paragraph', spans: ['If no, researchers do not pre-specify an alpha level. Justification:']},
  ],
  power_results: [
    {kind: 'paragraph', spans: ['If yes, please provide the power analysis results. Researchers should provide concise and accurate results.']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide the power analysis results. Justification:']},
  ],
  power_code: [
    {kind: 'paragraph', spans: ['If yes, which software is used for the power analysis coding?']},
    {kind: 'paragraph', spans: ['If yes, please copy a link to the power analysis code:']},
    {kind: 'paragraph', spans: ['If no, researchers do not provide the power analysis code. Justification:']},
  ],
  data_gatekeeper: [
    {kind: 'paragraph', spans: ['The template asks researchers to provide a document from a gatekeeper proving that the data was not previously accessed.']},
    {kind: 'paragraph', spans: ['If yes, provide a link to the gatekeeper document. If no, explain why the document is not provided.']},
  ],
  data_description: [
    {kind: 'paragraph', spans: ['Describe the type of data (e.g., cross-sectional, time series, panel) and observation-related details. For individual data, this may include characteristics such as country, region, or village. For aggregate or indicator data, this may include the observation timeframe or calculation methods.']},
    {kind: 'paragraph', spans: ['If yes, describe the data. If no, provide a justification.']},
  ],
  multiple_datasets: [
    {kind: 'paragraph', spans: ['Researchers may combine datasets from multiple sources. Describe the datasets and how they will be merged.']},
    {kind: 'paragraph', spans: ['If yes, describe whether multiple datasets will be combined. If no, state that they will not be combined.']},
  ],
  combination_method: [
    {kind: 'paragraph', spans: ['If yes, describe how the datasets will be combined. If no, provide a justification.']},
  ],
  'sample-0': [
    {kind: 'paragraph', spans: ['For secondary data, sample size is often constrained by the number of observations available. A rationale can justify access to a particular number of observations or calculate the effect size required for sufficient power. An a-priori power analysis using a predefined alpha level is the most accepted practice for studies aiming to reject a null hypothesis. If this is not feasible, consider the alternative approaches below.']},
    {kind: 'paragraph', spans: ['For further information, see ', ['Lakens (2022)', 'https://online.ucpress.edu/collabra/article/8/1/33267/120491/Sample-Size-Justification'], ' and ', ['Arpinon and Espinosa (2023)', 'https://link.springer.com/article/10.1007/s40881-022-00123-1'], '.']},
  ],
  'design-0': [
    {kind: 'paragraph', spans: ['Researchers should anticipate the main outcome variables and describe them accurately. When defining primary and secondary outcomes, consider the general goal of the analysis and the quality of the evidence. Identify outcomes for confirmatory and exploratory analyses, taking into account the severity of testing. Unexpected issues when accessing data may cause deviations from the original pre-registration; report these and discuss their effect on the severity of testing.']},
  ],
  'design-1': [
    {kind: 'paragraph', spans: ['Describe randomization and blinding where they occur in the data. Randomization descriptions should identify who is randomized and at what level, and explain the method. Describe who is blinded. Single-blinded studies keep participants unaware of their condition while researchers know it; double-blinded studies keep both participants and researchers unaware.']},
  ],
  randomization: [
    {kind: 'paragraph', spans: ['In some datasets, participants are randomized into conditions or blocks. Describe this feature.']},
    {kind: 'paragraph', spans: ['If yes, describe how randomization occurs. If no, state that randomization does not occur in the data and provide a justification.']},
  ],
  randomization_procedure: [
    {kind: 'paragraph', spans: ['Describe accurately how randomization occurs, who is randomized, the randomization level, and the method (e.g., matching).']},
    {kind: 'paragraph', spans: ['If yes, describe the randomization procedure. If no, provide a justification.']},
  ],
  blinding: [
    {kind: 'paragraph', spans: ['Here, blinding refers to knowledge about the data setup. Blinding occurs when at least one party (participants, researchers, or data collectors) is unaware of one or more data-structure characteristics.']},
    {kind: 'paragraph', spans: ['If yes, identify who is blinded. If no, state that blinding does not occur and provide a justification.']},
  ],
  blinding_procedure: [
    {kind: 'paragraph', spans: ['Describe accurately who is blinded. In a single-blinded study, participants do not know their condition but researchers do. In a double-blinded study, neither participants nor researchers know who is in each condition.']},
    {kind: 'paragraph', spans: ['If yes, describe how blinding occurs. If no, provide a justification.']},
  ],
  'design-2': [
    {kind: 'paragraph', spans: ['Researchers may use unique features that do not fit in the Sampling plan categories. Describe these features precisely. Omitting them may cause confusion and be interpreted as an increase in analysis space.']},
  ],
  exploratory: [
    {kind: 'paragraph', spans: ['If yes is selected, see elements in right column.']},
    {kind: 'paragraph', spans: ['If no is selected, researchers do not plan to run additional analyses or will simply leave them for the exploratory analysis. Justification:']},
  ],
  exploratory_severity: [
    {kind: 'paragraph', spans: ['If yes, please describe the additional analyses and adjusted severity of testing:']},
    {kind: 'paragraph', spans: ['If no, researchers do not describe the additional analyses and adjusted severity of testing. Justification:']},
  ],
});
