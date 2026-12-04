const DOCX_TYPE = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';
const WORD_NS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
const OFFICE_RELS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const PACKAGE_RELS = 'http://schemas.openxmlformats.org/package/2006/relationships';
const ZIP_UTF8 = 0x800;
const zipEncoder = new TextEncoder();
const xmlDeclaration = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const xmlText = value => String(value ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
  .replace(/[&<>"']/g, character => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&apos;'})[character]);

// DOCX uses a ZIP container. Stored entries keep the export synchronous and
// independent of compression APIs, external packages and the local server.
const CRC32_TABLE = Uint32Array.from({length: 256}, (_, byte) => {
  let crc = byte;
  for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  return crc;
});

function zipHeader(signature, size) {
  const bytes = new Uint8Array(size);
  const view = new DataView(bytes.buffer);
  view.setUint32(0, signature, true);
  return {bytes, u16: (offset, value) => view.setUint16(offset, value, true),
    u32: (offset, value) => view.setUint32(offset, value, true)};
}

function wordZip(parts) {
  const files = [];
  const catalogue = [];
  let offset = 0;
  let directorySize = 0;
  for (const [path, contents] of Object.entries(parts)) {
    const name = zipEncoder.encode(path);
    const data = zipEncoder.encode(contents);
    let crc = 0xffffffff;
    for (const byte of data) crc = (crc >>> 8) ^ CRC32_TABLE[(crc ^ byte) & 0xff];
    crc = (crc ^ 0xffffffff) >>> 0;
    const local = zipHeader(0x04034b50, 30);
    local.u16(4, 20);
    local.u16(6, ZIP_UTF8);
    local.u16(12, 0x21); // 1980-01-01, the earliest DOS date.
    local.u32(14, crc);
    local.u32(18, data.length);
    local.u32(22, data.length);
    local.u16(26, name.length);
    files.push(local.bytes, name, data);

    const central = zipHeader(0x02014b50, 46);
    central.u16(4, 20);
    central.u16(6, 20);
    central.u16(8, ZIP_UTF8);
    central.u16(14, 0x21);
    central.u32(16, crc);
    central.u32(20, data.length);
    central.u32(24, data.length);
    central.u16(28, name.length);
    central.u32(42, offset);
    catalogue.push(central.bytes, name);
    offset += local.bytes.length + name.length + data.length;
    directorySize += central.bytes.length + name.length;
  }
  const end = zipHeader(0x06054b50, 22);
  const entries = catalogue.length / 2;
  end.u16(8, entries);
  end.u16(10, entries);
  end.u32(12, directorySize);
  end.u32(16, offset);
  return new Blob([...files, ...catalogue, end.bytes], {type: DOCX_TYPE});
}

const wordRun = (value, properties = '') => '<w:r>' + (properties ? '<w:rPr>' + properties + '</w:rPr>' : '') +
  String(value ?? '').split(/\r\n?|\n/).map(line => line.split('\t').map(chunk =>
    '<w:t xml:space="preserve">' + xmlText(chunk) + '</w:t>').join('<w:tab/>')).join('<w:br/>') + '</w:r>';

const twips = points => Math.round(points * 20);
const wordStyleId = style => style === 'title' ? 'Title' : style === 'section' ? 'Heading1' : 'Normal';

function wordFormat(style, hyperlink = false) {
  const font = style.font === 'bold' ? '<w:b/>' : style.font === 'italic' ? '<w:i/>' : '';
  return '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/>' + font + '<w:color w:val="' + (hyperlink ? FORM_COLORS.link : style.color || FORM_COLORS.ink) + '"/>' +
    '<w:sz w:val="' + Math.round(style.size * 2) + '"/>' +
    '<w:szCs w:val="' + Math.round(style.size * 2) + '"/>' +
    (hyperlink || style.underline ? '<w:u w:val="single"/>' : '');
}

function wordStyles() {
  return xmlDeclaration + '<w:styles xmlns:w="' + WORD_NS + '"><w:docDefaults><w:rPrDefault><w:rPr>' +
    '<w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:lang w:val="en-GB"/>' +
    '</w:rPr></w:rPrDefault></w:docDefaults>' +
    '<w:style w:type="paragraph" w:styleId="Normal" w:default="1"><w:name w:val="Normal"/></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:basedOn w:val="Normal"/></w:style>' +
    '<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:basedOn w:val="Normal"/>' +
    '<w:pPr><w:outlineLvl w:val="0"/></w:pPr></w:style></w:styles>';
}

function buildWordProtocol(publication) {
  const links = new Map();

  function spanRun(span, style) {
    if (span && typeof span === 'object' && !Array.isArray(span)) {
      return wordRun(span.text, wordFormat(style) + (span.underline ? '<w:u w:val="single"/>' : ''));
    }
    if (!Array.isArray(span)) return wordRun(span, wordFormat(style));
    const [label, url] = span;
    if (!/^https?:\/\//i.test(url)) return wordRun(label, wordFormat(style));
    if (!links.has(url)) links.set(url, 'link' + (links.size + 1));
    return '<w:hyperlink r:id="' + links.get(url) + '">' + wordRun(label, wordFormat(style, true)) + '</w:hyperlink>';
  }

  const radio = selected => selected ? '◉' : '○';
  const spacing = (line, before = 0, after = 0) => '<w:spacing w:before="' + twips(before) +
    '" w:after="' + twips(after) + '" w:line="' + twips(line) + '" w:lineRule="atLeast"/>';
  const borders = (sides, color, size = 4, padding = 0) => sides.map(side => '<w:' + side +
    ' w:val="single" w:sz="' + size + '" w:space="' + padding + '" w:color="' + color + '"/>').join('');
  const shading = color => '<w:shd w:val="clear" w:color="auto" w:fill="' + color + '"/>';

  function itemParagraph(item, compact = false, keepWithNext = false) {
    if (item.type === 'rule') {
      return '<w:p><w:pPr><w:pBdr>' + borders(['bottom'], FORM_COLORS.grid) + '</w:pBdr>' + spacing(compact ? 5 : 10) + '</w:pPr></w:p>';
    }
    const style = formItemStyle(item, compact);
    const box = item.type === 'box';
    const blank = box && !item.spans.some(span => span.trim());
    const border = box ? '<w:pBdr>' + borders(['left'], FORM_COLORS.fieldEdge, 12, 3) + '</w:pBdr>' +
      shading(FORM_COLORS.field) : '';
    const indent = box ? '<w:ind w:left="80" w:right="80"/>' : '';
    const after = blank && !compact ? Math.max(style.after, item.minimum - style.line - formFieldPadding(compact)) : style.after;
    const mark = item.type === 'choice' ? radio(item.selected) + '  ' : item.bullet ? '•  ' : '';
    const runs = item.type === 'roles' ?
      wordRun(item.roles.map(role => radio(role.selected) + ' ' + role.role.replaceAll(' ', '\u00a0')).join('   '), wordFormat(style)) :
      item.spans.map((span, index) => spanRun(index === 0 && mark && typeof span === 'string' ? mark + span : span, style)).join('');
    return '<w:p><w:pPr><w:pStyle w:val="' + wordStyleId(item.style) + '"/>' +
      (keepWithNext || item.style === 'section' ? '<w:keepNext/>' : '') + '<w:widowControl/>' +
      border + spacing(style.line, box ? formFieldPadding(compact) : style.before, after) + indent + '</w:pPr>' + runs + '</w:p>';
  }

  function table(block) {
    const widths = block.widths;
    const tableBorders = borders(['top', 'left', 'bottom', 'right', 'insideH', 'insideV'], FORM_COLORS.grid);
    const margins = ['top', 'left', 'bottom', 'right'].map(side =>
      '<w:' + side + ' w:w="' + twips(CELL_PADDING) + '" w:type="dxa"/>').join('');
    const grid = widths.map(width => '<w:gridCol w:w="' + twips(width) + '"/>').join('');
    const body = block.rows.map(row => {
      const cells = row.cells.map((items, index) => {
        const merged = row.cells.length === 1 && widths.length > 1 ? '<w:gridSpan w:val="' + widths.length + '"/>' : '';
        const shade = row.shade ? shading(FORM_COLORS.heading) : '';
        const content = items.map(item => itemParagraph(item, row.compact, row.shade)).join('') || '<w:p/>';
        return '<w:tc><w:tcPr><w:tcW w:w="' + twips(merged ? FORM_WIDTH : widths[index]) + '" w:type="dxa"/>' +
          merged + shade + '<w:vAlign w:val="top"/></w:tcPr>' + content + '</w:tc>';
      }).join('');
      return '<w:tr>' + (row.spanning ? '' : '<w:trPr><w:cantSplit/></w:trPr>') + cells + '</w:tr>';
    }).join('');
    return '<w:tbl><w:tblPr><w:tblW w:w="' + twips(FORM_WIDTH) + '" w:type="dxa"/><w:jc w:val="center"/>' +
      '<w:tblBorders>' + tableBorders + '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar>' + margins +
      '</w:tblCellMar></w:tblPr><w:tblGrid>' + grid + '</w:tblGrid>' + body + '</w:tbl>' +
      '<w:p><w:pPr>' + spacing(7) + '</w:pPr></w:p>';
  }

  const body = prepareForm(buildProtocolForm(publication), pdfPainter(null)).map(block =>
    block.type === 'table' ? table(block) : itemParagraph(block)).join('');
  const {width, height, marginX, marginRight, marginY} = FORM_PAGE;
  const page = '<w:sectPr><w:pgSz w:w="' + twips(width) + '" w:h="' + twips(height) + '" w:orient="landscape"/>' +
    '<w:pgMar w:top="' + twips(marginY) + '" w:right="' + twips(marginRight) + '" w:bottom="' + twips(marginY) +
    '" w:left="' + twips(marginX) + '" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr>';

  const relationship = (id, kind, target, external = false) => '<Relationship Id="' + id + '" Type="' +
    OFFICE_RELS + '/' + kind + '" Target="' + xmlText(target) + '"' + (external ? ' TargetMode="External"' : '') + '/>';
  const relationshipFile = contents => xmlDeclaration + '<Relationships xmlns="' + PACKAGE_RELS + '">' + contents + '</Relationships>';
  const documentXml = xmlDeclaration + '<w:document xmlns:w="' + WORD_NS + '" xmlns:r="' + OFFICE_RELS + '"><w:body>' +
    body + page + '</w:body></w:document>';
  const properties = xmlDeclaration + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" ' +
    'xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>' + xmlText(publication.title || SOURCE_TITLE) +
    '</dc:title><dc:description>' + xmlText(templateReference.citation + ' ' + templateReference.locator) +
    '</dc:description><cp:keywords>' + TEMPLATE_CITATION.identifier + '</cp:keywords></cp:coreProperties>';
  return wordZip({
    '[Content_Types].xml': xmlDeclaration + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
      '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
      '<Default Extension="xml" ContentType="application/xml"/>' +
      '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/>' +
      '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
      '<Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>',
    '_rels/.rels': relationshipFile(relationship('document', 'officeDocument', 'word/document.xml') +
      '<Relationship Id="core" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/>'),
    'docProps/core.xml': properties,
    'word/document.xml': documentXml,
    'word/styles.xml': wordStyles(),
    'word/_rels/document.xml.rels': relationshipFile(relationship('styles', 'styles', 'styles.xml') +
      [...links].map(([url, id]) => relationship(id, 'hyperlink', url, true)).join('')),
  });
}
