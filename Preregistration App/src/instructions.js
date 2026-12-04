// Verbatim instructions transcribed from the supplied PDF, with typographic line wrapping reflowed.
// A linked span is [citation text, URL]; adjacent bullet blocks comprise one list.
const INSTRUCTIONS = {
  "general": [
    {"kind":"paragraph","spans":["Researchers will find below the detailed template for all the elements that should be included in a pre-registration for primary data. They should simply follow the steps and adapt each category to their research project specificities. Importantly, most categories include a justification box. This box allows researchers to justify why they have omitted certain elements and discuss how this affects the severity of testing."]},
    {"kind":"paragraph","spans":["The justifications, as all other elements in this template, are optional. However, omitting elements and failing to justify increases the ex-post analysis space. It is then up to editors, reviewers, and readers to evaluate the impact on the severity of testing."]},
    {"kind":"paragraph","spans":["Once done, the template can be exported under multiple formats (PDF, Word, HTML, Markdown and JSON). Researchers can then deposit the exported document as a free-form pre-registration on a storage platform. Open Science Framework (",["https://osf.io/","https://osf.io/"],"),  Zenodo (",["https://zenodo.org/","https://zenodo.org/"],"), ResearchBox (",["https://researchbox.org/","https://researchbox.org/"],"), AEA RCT Registry (",["https://www.socialscienceregistry.org/","https://www.socialscienceregistry.org/"],") are some examples of adequate  outlets with time stamp deposits."]},
    {"kind":"paragraph","spans":["Researchers should ensure that the chosen platform provides a deposit time stamp."]},
  ],
  "administrative-0": [
    {"kind":"paragraph","spans":["Before collecting the data, researchers should anticipate administrative information surrounding a research project. This information is important as it allows editors, reviewers, and readers to quickly identify authors' pre-defined roles and data structure. Failure to report some of the elements can increase analysis space and should be justified."]},
  ],
  "project_type": [
    {"kind":"paragraph","spans":["Researchers should mention whether the research project is a field, lab, or online data collection."]},
    {"kind":"paragraph","spans":["Type of research project/data collection:"]},
  ],
  "existing_data": [
    {"kind":"paragraph","spans":["If yes, the researchers should refer to the secondary data pre-registration template."]},
  ],
  "contributions": [
    {"kind":"paragraph","spans":["In a transparency effort, researchers can provide a list of the contributions made by each contributor. This list can be added in the pre-registration or in the final manuscript. However, listing the researchers' contributions at the pre-registration stage clarifies who drafted the pre-registration. For example, Nature journals recommend the CRediT designation available here: ",["https://credit.niso.org/.","https://credit.niso.org/"]]},
  ],
  "guarantor": [
    {"kind":"paragraph","spans":["Researchers can select one researcher among the consortium who will take on the responsibility of the research integrity. For more information please see ",["Rennie et al.(1997);","https://pubmed.ncbi.nlm.nih.gov/9268280/"]," ",["Sánchez-Jiménez et al.(2017)","https://www.sciencedirect.com/science/article/abs/pii/S1751157716302504"]]},
  ],
  "ethics": [
    {"kind":"paragraph","spans":["Researchers collecting data should always ensure that their data collection process has received an ethics approval, prior to data collection. If an IRB or ethics approval is not provided, the researchers should provide a justification as to why it is not provided or necessary."]},
  ],
  "timeline": [
    {"kind":"paragraph","spans":["When possible, the researchers should aim to provide a project timeline with key upcoming dates (e.g., data collection dates, data analysis timeline)"]},
  ],
  "admin_other": [
    {"kind":"paragraph","spans":["Researchers should provide any additional relevant information about the project's administrative information."]},
  ],
  "collection-0": [
    {"kind":"paragraph","spans":["Researchers should have a clear idea of the data to be collected. Providing detailed elements on the data to be collected decreases the likelihood of forgetting elements and limits the ex-post analysis space. However, unpredicted events can alter the final data collection process."]},
    {"kind":"paragraph","spans":["In this case, researchers have two options. If the alteration occurs before the pre-registration is submitted, researchers should append the document before the data is collected rather than attempt to rationalize the changes ex-post. If the alteration occurs once the pre-registration has been submitted, researchers should report the changes transparently in their final manuscript and discuss how these changes affect the severity of the testing. This should be reported in the \"Deviations from pre-registration\" template section."]},
  ],
  "where": [
    {"kind":"paragraph","spans":["Researchers should provide detail, whenever possible, on the location of the participants (e.g., countries, regions, villages). For projects collecting data in different locations, each location should be described, and the researchers should indicate how the data will be unified (e.g., data coding in the final database)."]},
  ],
  "when": [
    {"kind":"paragraph","spans":["Researchers should provide a timeframe for when the data collection will occur. This can be a fixed date or a timespan. If the data collection data changes due to unpredicted events, researchers should report it in their final manuscripts."]},
    {"kind":"paragraph","spans":[{"color":"#b42318","text":"Note of caution: The data collection should be dated after the pre-registration submission date. If the data collection is dated before, the researchers’ degree of freedom and the risk of Pre-registering After the Results are Known (PARKing) greatly increase."}]},
  ],
  "whom": [
    {"kind":"paragraph","spans":["Researchers should provide some description of the observations to be collected and the inclusion rules. They should provide detail on whether the sample will be representative of a certain population or if the data collection will only focus on a certain category of the population. (e.g., elderly people above 65 in Danmark)."]},
  ],
  "representative": [
    {"kind":"paragraph","spans":["Researchers should pre-specify which quotas/categories they will use (e.g., age, gender, and area of living)."]},
  ],
  "how": [
    {"kind":"paragraph","spans":["Researchers should report how the data collection will occur. This can entail using an online panel provider, a lab experiment, or collecting data by hand. The software used for the data collection should also be provided."]},
    {"kind":"paragraph","spans":[{"color":"#b42318","text":"Note of caution: For researchers who are collecting data remotely, the data collection process should be described accurately. This entails providing information on who will be collecting the data and how they will collect it (e.g., a team of trained employees collecting data on electronic tablets through interviews with the participants)."}]},
  ],
  "termination": [
    {"kind":"paragraph","spans":["Researchers should provide some indication for how and when the data collection process will stop. This can include reaching a predefined number of observations, a predefined number of quality observations, or any other predetermined rule. For representative samples, this can include reaching the desired number of observations in each quota/category."]},
  ],
  "incentives": [
    {"kind":"paragraph","spans":["For some research projects, participants can be incentivized (e.g., money compensation) for participating in the data collection process. This should be reported in the pre-registration."]},
  ],
  "sample-0": [
    {"kind":"paragraph","spans":["Researchers have different options to define the sample size. A power analysis using a-priori power using predefined alpha and beta levels is the most accepted practice for studies aiming to reject a null hypothesis. In case this approach is not feasible, researchers have different options listed below. For additional information, researchers can refer to ",["Lakens (2022)","https://online.ucpress.edu/collabra/article/8/1/33267/120491/Sample-Size-Justification"]," and ",["Arpinon and Espinosa (2023).","https://link.springer.com/article/10.1007/s40881-022-00123-1"]]},
  ],
  "power_approach": [
    {"kind":"paragraph","spans":["Researchers can rely on the following approaches to calculate the a-priori power:"]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Smallest Effect Size of Interest (SESOI)"},": researchers estimate the number of observations necessary to detect a pre-defined effect size, given an alpha and beta level."]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Minimum Detectable Effect (MDE)"},": researchers fix the sample size and estimate the level of power based on different effect sizes, for a given alpha."]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Sensitivity analysis"},": researchers estimate the effect size necessary to detect a significant effect given a sample size, alpha level, and level of power."]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Confidence interval of the expected effect"},": researchers can define a range for the confidence interval of the expected effect size to fall into and exclude values outside of this range."]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Expected Effect Size"},": researchers define an effect size from a theoretical prediction, a meta-analytic effect size, or a previous estimate in the literature. However, researchers should be aware that in the presence of publication bias, effect sizes in meta-analyses and in the literature can be inflated. ",["Anderson et al. (2017)","https://journals.sagepub.com/doi/abs/10.1177/0956797617723724?journalCode=pssa"]," discuss this issue and how to correct for it."]},
    {"kind":"bullet","spans":[{"bold":true,"text":"Distribution of effect sizes"},": researchers have the distribution of effect sizes in a particular research area and calculate the number of observations necessary to detect, given an alpha and beta level."]},
    {"kind":"paragraph","red":true,"spans":["Note of caution: Researchers should avoid calibrating power analyses based on effect sizes from pilot studies. ",["Albers and Lakens (2018)","https://www.sciencedirect.com/science/article/abs/pii/S002210311630230X"]," discuss this issue."]},
  ],
  "economic_effect": [
    {"kind":"paragraph","spans":["As economists, researchers should not simply consider calibrating their power analyses using an effect size different from zero, but an effect size that is economically relevant (e.g., using a cost-benefit analysis). ",["Arpinon and Espinosa (2023)","https://link.springer.com/article/10.1007/s40881-022-00123-1"]," discuss this approach."]},
  ],
  "power_mht": [
    {"kind":"paragraph","spans":["When calculating power, researchers should anticipate whether they will use a MHT correction, as this procedure can affect the power-level. The MHT should be the same as described in the Analysis Plan section (see section below for more detail). However, in some cases, researchers can use an MHT correction that is more severe in the power analysis to ensure maximal power."]},
  ],
  "alpha": [
    {"kind":"paragraph","spans":["The common alpha levels reported in economics are 0.1, 0.05, and 0.01. The commonly accepted level is 0.05. However, researchers should keep in mind that some journals may require specific alpha levels."]},
  ],
  "whole_population": [
    {"kind":"paragraph","spans":["Do the researchers use an a-priori power analysis to estimate and discuss the level of power for a given effect size and constrained sample size? Alternatively, do the researchers estimate and discuss the required effect size needed to attain a certain level of power with the limited sample size?"]},
  ],
  "heuristic_sources": [
    {"kind":"paragraph","red":true,"spans":["Note of caution:"]},
    {"kind":"bullet","red":true,"spans":["Sample size justifications based on previous papers sample sizes are likely to be biased due to the presence of publication bias."]},
    {"kind":"bullet","red":true,"spans":["Researchers using a sample size justification based on heuristics or previous sample size collections need to provide a thorough justification, as cherry-picking sample sizes to accommodate the researchers needs is likely."]},
  ],
  "design-0": [
    {"kind":"paragraph","spans":["Researchers should anticipate the main elements of their design and be able to accurately describe them. When defining primary vs. secondary outcomes, researchers should anticipate the general goal of their analysis and how this will affect the quality of the evidence. Researchers should then anticipate what elements will be part of the confirmatory analysis and what elements will be part of the exploratory analysis, bearing in mind how this affects the severity of testing."]},
    {"kind":"paragraph","spans":["As mentioned earlier, researchers might run into unanticipated issues during the data collection process that force deviations from the original pre-registrations. In this case, the changes should be reported as deviations and a discussion on how this impacts the severity of the testing should be provided. For more elements on deviations, please refer to the template “Deviations from the pre-registration”."]},
  ],
  "design_type": [
    {"kind":"paragraph","spans":["Researchers should provide the type of design that they will use to collect the data (e.g., between-subject, within-subject, survey)."]},
  ],
  "primary_outcomes": [
    {"kind":"paragraph","spans":["The researchers should provide a main variable or set of main variables that will be analyzed as part of the confirmatory analysis."]},
    {"kind":"paragraph","red":true,"spans":["Note of caution: Researchers should keep in mind that the inclusion of an additional primary outcome increases the analysis space. This should then be considered using a Multiple Hypothesis Testing correction. This point is discussed below in the section “Analysis Plan”."]},
  ],
  "secondary_outcomes": [
    {"kind":"paragraph","spans":["The researchers can provide a secondary variable or set of secondary variables that will be analyzed as part of the exploratory analysis. Anticipating potential secondary outcomes and describing them can increase the severity of the testing on said outcomes."]},
  ],
  "primary_outcome_construction": [
    {"kind":"paragraph","spans":[{"italic":true,"text":"Researchers should provide an accurate description of the main variable(s). The main variable(s) can be taken directly from the data (e.g., amount given to a charity). However, sometimes researchers may need to transform the main variable(s) to fit the data analysis needs. In this case, researchers should describe how the transformation will occur."}]},
    {"kind":"paragraph","red":true,"italic":false,"spans":["Note of caution: Not reporting a variable transformation in the pre-registration can be costly as this increases the analysis space and decreases the severity of testing. If the researchers forget to include this element, they should report it as a deviation (please refer to the template “Deviations from the pre-registration”)."]},
  ],
  "randomization": [
    {"kind":"paragraph","spans":["In some cases, researchers may randomize participants into conditions or blocks."]},
  ],
  "randomization_procedure": [
    {"kind":"paragraph","spans":["Researchers should accurately describe how the randomization will occur, who will be randomized, and the randomization level. This includes describing the randomization method (e.g., block randomizer in Qualtrics)."]},
  ],
  "blinding": [
    {"kind":"paragraph","spans":["Blinding refers here to the level of knowledge about the experimental setup. Blinding occurs when at least one of the parties (participants, researchers, or persons collecting the data) is unaware of the experimental setup."]},
  ],
  "blinding_procedure": [
    {"kind":"paragraph","spans":["Researchers should describe accurately who will be blinded during the data collection. Single-blinded studies refer to situations where the participants do not know they are part of a condition, but the researchers know. Double-blinded studies refer to neither the participants nor the researchers knowing who is part of a condition."]},
  ],
  "sampling-other-0": [
    {"kind":"paragraph","spans":["Researchers may be using unique features that do not fit in any of the Sampling Plan categories. Researchers should describe such features as precisely as possible. Omitting to do so may cause confusion and be interpreted as an increase in analysis space."]},
  ],
  "analysis-0": [
    {"kind":"paragraph","spans":["At the pre-registration stage, researchers should anticipate potential observations in the data that will not be included in the final analysis and provide exclusion rules/inclusion rules. These rules need to be pre-specified to limit the analysis space. As mentioned earlier, researchers might run into unanticipated issues during the data collection process that force deviations from the pre-registered exclusion rules. In this case, the changes should be reported as deviations and a discussion on how this impacts the severity of testing should be provided. For more elements on deviations, please refer to the template “Deviations from the pre-registration”."]},
  ],
  "exclusions": [
    {"kind":"paragraph","spans":["Researchers should provide a set of pre-specified exclusion rules for observations that will not be included in the final analysis."]},
  ],
  "exclusion_definition": [
    {"kind":"paragraph","spans":["Researchers should describe as accurately as possible the combination of variables and observations that will not be included in the final analysis. This can include, but is not limited to, the following:"]},
    {"kind":"bullet","spans":["Missing observations"]},
    {"kind":"bullet","spans":["Erroneous observations"]},
    {"kind":"bullet","spans":["Completion time above/below a predefined threshold"]},
    {"kind":"bullet","spans":["Inconsistent or overly consistent values"]},
    {"kind":"bullet","spans":["Observations with values above/below a predefined threshold"]},
    {"kind":"bullet","spans":["Failure of predefined attention or comprehension checks"]},
    {"kind":"bullet","spans":["Suspicious responses (e.g., bot generated)"]},
    {"kind":"bullet","spans":["Individual-specific characteristics (e.g., demographics)"]},
    {"kind":"bullet","spans":["Methodology based rules (e.g., inconsistent preferences)"]},
    {"kind":"bullet","spans":["Equipment errors"]},
    {"kind":"bullet","spans":["Any other data-specific occurrences"]},
    {"kind":"paragraph","red":true,"spans":["Note of caution: Researchers should attempt to anticipate as many exclusion rules as possible. Any exclusion rule that is not pre-registered but added to the final analysis increases the analysis space and decreases the severity of testing. In this case, the deviations should be reported and a discussion of whether they affect the severity of testing should be provided."]},
  ],
  "missing_outlier_method": [
    {"kind":"paragraph","spans":["Researchers who would like to include observations that have missing/outlier values should describe the predefined correction method. Some examples include, but are not limited, to the following:"]},
    {"kind":"bullet","spans":["Winzorisation"]},
    {"kind":"bullet","spans":["Mean imputation"]},
    {"kind":"bullet","spans":["Factor-based imputation"]},
    {"kind":"paragraph","spans":["Some resources for dealing with outliers: ",["Beaumont and Rivest(2009);","https://www.sciencedirect.com/science/article/abs/pii/S0169716108000114"]," ",["Aguinis et al.(2013);","https://journals.sagepub.com/doi/abs/10.1177/1094428112470848?journalCode=orma"]," ",["Leys et al. (2019);","https://biblio.ugent.be/publication/8619726"]," ",["Arpinon and Espinosa (2023)","https://link.springer.com/article/10.1007/s40881-022-00123-1"]]},
  ],
  "analysis-1": [
    {"kind":"paragraph","spans":["Researchers should provide their main questions of interests/hypotheses at the pre-registration stage to avoid the risk of Hypothesizing After the Results are Known (HARKing). Two possible situations can arise. First, researchers may be testing hypotheses that they derive from a theoretical prediction or from the literature. In this case, they should clearly state the hypotheses to be tested, and whenever possible, provide a directional hypothesis. Second, researchers might be conducting original research that is not theory-based nor been studied in the literature and, for which they do not anticipate a clear effect. In this case, researchers should mention clearly that the analysis is non-hypothesis driven."]},
    {"kind":"paragraph","spans":["Researchers should attempt to describe as precisely as possible the questions that will be explored (e.g., exploring the effect of Z and W on Y). As mentioned previously, any research question or hypothesis added ex-post increases the analysis space and decreases the severity of testing. Any question of interest added ex-post should be interpreted as exploratory results (or lacking sufficient proof) and be reported as a deviation. For more elements on deviations, please refer to the template “Deviations from the pre-registration”."]},
  ],
  "analysis-2": [
    {"kind":"paragraph","spans":["Researchers should clarify the statistical methodology that they will use to test their hypotheses. This should be as detailed as possible (e.g., covariates, robust standard errors, Lasso, etc.). As mentioned previously, if the researchers decide to change the statistical methodology ex-post, this should be clearly reported as a deviation. For more elements on deviations, please refer to the template “Deviations from the pre-registration”."]},
  ],
  "stat_test_definition": [
    {"kind":"paragraph","spans":["This includes but is not limited to:"]},
    {"kind":"bullet","spans":["Two-sided or one-sided"]},
    {"kind":"bullet","spans":["Covariates"]},
    {"kind":"bullet","spans":["Robust standard errors"]},
    {"kind":"bullet","spans":["Two-stage procedure"]},
  ],
  "analysis-3": [
    {"kind":"paragraph","spans":["Researchers should provide a correction method for multiple testing. This should include the correction method (e.g., Family-Wise Error Rate or False Discovery Rate) and a correction level justification according to the planned statistical testing. In case the researchers decide to include a MHT correction procedure or modify their pre-registered correction procedure ex-post, they should report it transparently. While adding an MHT correction ex-post can increase the severity of the testing, this should still be reported as a deviation. For more elements on deviations, please refer to the template “Deviations from the pre-registration”."]},
  ],
  "mht_method": [
    {"kind":"paragraph","spans":["Researchers should provide the chosen correction (e.g., Family-Wise Error Rate or False Discovery Rate)."]},
    {"kind":"paragraph","spans":["For the Family-Wise Error Rate, this can include, but is not limited to, the following:"]},
    {"kind":"bullet","spans":["Bonferroni correction ",["Dunn(2012)","https://www.tandfonline.com/doi/abs/10.1080/01621459.1961.10482090"]]},
    {"kind":"bullet","spans":["Holm-Bonferroni correction ",["Holm(1979)","https://www.jstor.org/stable/4615733"]]},
    {"kind":"bullet","spans":["Dependence ",["List et al.(2019)","https://link.springer.com/article/10.1007/s10683-018-09597-5"]]},
    {"kind":"bullet","spans":["Romano-Wolf correction ",["Romano and Wolf(2010)","https://www.jstor.org/stable/25662253?seq=1"]," ; ",["Clarke and Romano(2020);","https://journals.sagepub.com/doi/full/10.1177/1536867X20976314"]," ",["Arpinon and Espinosa(2023)","https://link.springer.com/article/10.1007/s40881-022-00123-1"]]},
    {"kind":"paragraph","spans":["For the False Discovery Rate, the main resource is ",["Benjamini and Hochberg(1995)","https://rss.onlinelibrary.wiley.com/doi/abs/10.1111/j.2517-6161.1995.tb02031.x"]]},
  ],
  "mht_level": [
    {"kind":"paragraph","red":true,"spans":["Note of caution: Researchers should provide a pre-defined alpha level (e.g., 5%) and clearly state how many hypotheses/statistical tests they will correct for. Omitting this step increases the analysis space and decreases the severity of the testing. Researchers should also include, if applicable, the chosen correction method in their power analysis."]},
  ],
  "robustness-0": [
    {"kind":"paragraph","spans":["Recent developments in open science have seen the emergence of multiverse analyses and specification curves. These tools have been developed to consider results’ stability conditional on researchers’ arbitrary choices during the data analysis. In a multiverse analysis or specification curve, researchers define each possible choice made during the research process (e.g., combining exclusion rule A with statistical model B and primary outcome definition A) and run each independent analysis on the same outcome. In the end, researchers are left with an array of results for the same outcome variable, allowing to verify the stability of a finding conditional on research choices. While in a pre-registration, researchers define the most plausible research path to analyze the data based on ex-ante beliefs, multiverse analyses and specification curves can be a useful complement. Here, researchers can decide to pre-register the multiverse analysis or specification curve, or they can simply include it as an exploratory analysis."]},
  ],
  "multiverse": [
    {"kind":"paragraph","spans":["In the previous sections, researchers should have provided enough elements and justifications to argue why the chosen research path (i.e., analysis to be performed) is the most plausible one."]},
    {"kind":"paragraph","spans":["However, sometimes researchers can be indifferent between two closely related branches and a multiverse or specification curve analysis can be performed."]},
    {"kind":"paragraph","spans":["Some useful resources include ",["Steegen et al.(2016)","https://journals.sagepub.com/doi/10.1177/1745691616658637"]," ; ",["Wagenmakers et al.(2022)","https://www.nature.com/articles/d41586-022-01332-8"]," ; ",["Girardi et al.(WP)","https://arxiv.org/abs/2210.02794"]," ; ",["Simonsohn et al.(2020).","https://www.nature.com/articles/s41562-020-0912-z#Bib1"]]},
  ],
  "robustness-1": [
    {"kind":"paragraph","spans":["Researchers should anticipate quality, or reliability checks for their measures to ensure validity. Researchers are free to pre-define the checks and the severity level for each check. For example, researchers can pre-register to change the statistical specification depending on the main variable of interest level (e.g., above or below a predefined threshold). Researchers can also set outcome-neutral tests and decide whether to perform a statistical analysis according to a pre-defined rule. If the researchers decide to add quality/reliability tests and outcome-neutral tests ex-post, this should be transparently reported. While adding an outcome-neutral test ex-post can increase the severity of the testing, it should still be reported as deviation. For more elements on deviations, please refer to the section in the “Deviations from the pre-registration”."]},
  ],
  "reliability_impact": [
    {"kind":"paragraph","spans":["Researchers should attempt to map out different data scenarios and how this could affect their statistical testing. Researchers can pre-register to change their statistical specification depending on how their main variable of interest is distributed or decide to censor if too many values are above/below a threshold."]},
    {"kind":"paragraph","spans":[{"underline":true,"text":"Example"},": researchers collect donations for a charity giving game. If a limited number of observations are at the floor or ceiling, researchers commit to use an OLS regression. However, if more than 30% of observations are clustered at the floor or ceiling, researchers commit to use a Tobit model. This example is taken from ",["Espinosa et al.(2024).","https://www.sciencedirect.com/science/article/pii/S2214804324000156?via=ihub"]]},
  ],
  "neutral_test_definition": [
    {"kind":"paragraph","spans":["Researchers should provide a detailed description of the outcome neutral test(s) and the pre-defined procedure. This can include, but is not limited to, the following:"]},
    {"kind":"bullet","spans":["Variable threshold (e.g., values or below threshold)"]},
    {"kind":"bullet","spans":["Absence floor or ceiling effects"]},
    {"kind":"bullet","spans":["Positive controls ",["Dienes(2020)","https://osf.io/preprints/psyarxiv/yhp2a"]]},
    {"kind":"bullet","spans":["Set on ex-post power analysis ",["Arpinon and Espinosa(2023)","https://link.springer.com/article/10.1007/s40881-022-00123-1"]]},
    {"kind":"paragraph","red":true,"spans":["Note of caution: Researchers should also describe how the failure to pass an outcome-neutral test will impact the rest of the analysis plan. This is especially relevant for the Multiple Hypothesis Testing correction and statistical testing."]},
  ],
  "robustness-2": [
    {"kind":"paragraph","spans":["Researchers might anticipate some additional analyses that are not central to their research project but arise as a second set of results. In this case, they have the choice to include or not these analyses in the pre-registration. Including them in the pre-registration increases transparency and decreases the analysis space. For this set of results, the researchers can decrease the level of severity (e.g., relax the Multiple Hypothesis Testing correction) and clearly identify the results as exploratory in the final manuscript. However, it is not always possible to anticipate all possible analytical paths."]},
    {"kind":"paragraph","spans":["In case the researchers decide to run unplanned analyses, the results should be clearly reported in the final manuscript as unplanned exploratory results, upon which no strong conclusions are drawn. Again, researchers are free to adjust the severity of the testing but should not attempt to pass this set of results as predictions nor conclusive evidence."]},
  ],
  "robustness-3": [
    {"kind":"paragraph","spans":["Researchers may be using unique features that do not fit in any of the Analysis Plan categories. Researchers should describe such features as precisely as possible. Omitting to do so may cause confusion and be interpreted as an increase in analysis space or multiverse."]},
  ],
};
