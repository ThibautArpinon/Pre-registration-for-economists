const TEMPLATE_CITATION = Object.freeze({
  author: 'Thibaut Arpinon',
  year: 2025,
  title: 'Pre-registration for Economists: exhaustive templates for primary and secondary data',
  repository: 'HAL',
  identifier: 'hal-04943071',
  url: 'https://hal.science/hal-04943071',
});
const TEMPLATE_REUSE_NOTICE = "";
const templateReference = {
  citation: 'Arpinon, T. (2025). ' + TEMPLATE_CITATION.title + '. HAL working paper, ' + TEMPLATE_CITATION.identifier + '.',
  locator: TEMPLATE_CITATION.url,
};

function protocolReferences(references) {
  const citationIndex = references.findIndex(ref => /^https?:\/\/(?:hal\.science|hal\.archives-ouvertes\.fr)\/hal-04943071(?:v\d+)?(?:[/?#]|$)/i.test(ref.locator));
  return citationIndex < 0 ? [...references, templateReference] :
    references.map((reference, index) => index === citationIndex ? templateReference : reference);
}
