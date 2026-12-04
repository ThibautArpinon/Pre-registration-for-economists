// The source form uses A4 landscape and three recurring column grids.
const FORM_PAGE = {width: 842, height: 595, marginX: 71, marginRight: 63, marginY: 66};
const FORM_WIDTH = FORM_PAGE.width - FORM_PAGE.marginX - FORM_PAGE.marginRight;
const FORM_GRID = {pair: [347, 361], triple: [156, 184, 368], wide: [156, 552]};
const CELL_PADDING = 6;
const BOX_PADDING = 4;
const FORM_COLORS = {
  ink: '243449', guide: '4B6076', caution: '9C2C27', link: '155F9A',
  grid: 'B2C0CD', heading: 'E2EAF2', field: 'F5F8FC', fieldEdge: '9BB7D0',
};
const FORM_FIELD_MIN = 22;
const formFieldPadding = compact => compact ? 2 : BOX_PADDING;
const FORM_STYLE = {
  title: {size: 16, line: 21, font: 'bold', after: 8},
  section: {size: 12, line: 16, font: 'bold', underline: true, before: 8, after: 4},
  heading: {size: 10, line: 12.5, font: 'bold', after: 3},
  intro: {size: 9.5, line: 12.5, after: 6},
  guide: {size: 9, line: 11.5, font: 'italic', color: FORM_COLORS.guide, after: 3},
  caution: {size: 9, line: 11.5, font: 'italic', color: FORM_COLORS.caution, after: 3},
  cautionPlain: {size: 9, line: 11.5, color: FORM_COLORS.caution, after: 3},
  fieldLabel: {size: 9, line: 11.5, color: FORM_COLORS.guide, after: 2},
  fieldLabelItalic: {size: 9, line: 11.5, font: 'italic', color: FORM_COLORS.guide, after: 2},
  choice: {size: 9.5, line: 12, before: 2, after: 1},
  answer: {size: 10, line: 13, after: 4},
};
const formText = (text, style = 'guide') => ({
  type: 'text', style,
  spans: (Array.isArray(text) ? text : [text]).flatMap(span => typeof span === 'string' ?
    span.split(/(Note of caution)/g).filter(Boolean).map(part => part === 'Note of caution' ? {text: part, underline: true} : part) : [span]),
});

function formGuides(id, ...indices) {
  const instructions = INSTRUCTIONS[id];
  if (!instructions) return [];
  return (indices.length ? indices.map(index => instructions[index]).filter(Boolean) : instructions).map(block => {
    const spans = block.spans.map(span => span && typeof span === 'object' && !Array.isArray(span) && !span.underline ? span.text : span);
    const firstText = typeof spans[0] === 'string' ? spans[0] : spans[0]?.text;
    const caution = block.red || firstText?.startsWith?.('Note of caution:') ||
      (id === 'heuristic_sources' && block.kind === 'bullet');
    const normalized = spans.slice();
    const last = normalized.at(-1);
    if (typeof last === 'string') {
      normalized[normalized.length - 1] = last.replace(/ (Justification|Research Guarantor):$/, '\n$1:');
    }
    const style = caution ? (block.italic === false ? 'cautionPlain' : 'caution') : 'guide';
    return {...formText(normalized, style), bullet: block.kind === 'bullet'};
  });
}

const FORM_CAPACITY = FORM_PAGE.height - 2 * FORM_PAGE.marginY - 22;

function formItemStyle(item, compact) {
  const standard = FORM_STYLE[item.style];
  return compact && item.type !== 'box' ?
    {...standard, line: Math.max(standard.size + 1, standard.line - 1.5), before: 0, after: 1} : standard;
}

function measureFormCell(items, width, painter, compact = false) {
  items = items.flatMap(item => item.type === 'box' && item.fieldLabel ? [
    {type: 'text', style: item.fieldLabelItalic ? 'fieldLabelItalic' : 'fieldLabel', spans: [item.fieldLabel]},
    {...item, fieldLabel: ''},
  ] : [item]);
  return items.flatMap(item => {
    if (item.type === 'rule') return [{type: 'rule', height: compact ? 5 : 10}];
    const style = formItemStyle(item, compact);
    if (item.type === 'roles') {
      const lines = [[]];
      let x = 0;
      for (const entry of item.roles) {
        const advance = painter.width(entry.role, style) + 20;
        if (x && x + advance > width) { lines.push([]); x = 0; }
        lines.at(-1).push({...entry, x});
        x += advance;
      }
      return lines.map(roles => ({type: 'roles', height: style.line, roles, style, block: item}));
    }
    const box = item.type === 'box';
    const padding = formFieldPadding(compact);
    const indent = item.type === 'choice' || item.bullet ? 11 : box ? BOX_PADDING : 0;
    const lines = painter.wrap(item.spans, width - indent - (box ? BOX_PADDING : 0) - 4, style);
    const contentHeight = lines.length * style.line;
    const extraBoxSpace = box && !compact ? Math.max(0, item.minimum - contentHeight - 2 * padding) : 0;
    return lines.map((runs, index) => {
      const first = index === 0;
      const last = index === lines.length - 1;
      const top = first ? (box ? padding : style.before || 0) : 0;
      const bottom = last ? (box ? padding + extraBoxSpace : style.after || 0) : 0;
      return {runs, style, block: item, indent, top, height: top + style.line + bottom,
        box: box ? item : null, choice: first && item.type === 'choice', selected: item.selected, bullet: first && item.bullet};
    }).concat(box ? [{height: compact ? 2 : style.after || 0}] : []);
  });
}


const formLinesHeight = lines => lines.reduce((sum, line) => sum + line.height, 0);
const formRowHeight = cells => Math.max(...cells.map(formLinesHeight)) + 2 * CELL_PADDING;

function takeFormLines(lines, start, available) {
  let end = start;
  let used = 0;
  while (end < lines.length && used + lines[end].height <= available + .01) used += lines[end++].height;
  const last = lines[end - 1];
  if (end - start > 1 && end < lines.length && (last.choice || (!last.box && lines[end].box))) {
    used -= last.height;
    end--;
  }
  return {lines: lines.slice(start, end), end, used};
}

function measureFormRow(row, grid, painter, compact, templateOnly = false) {
  const widths = row.cells.length === 1 ? [FORM_WIDTH] : grid;
  const cells = row.cells.map((items, i) => measureFormCell(
    templateOnly ? items.map(item => item.type === 'box' ? {...item, spans: ['']} : item) : items,
    widths[i] - 2 * CELL_PADDING, painter, compact));
  return {cells, widths, height: formRowHeight(cells)};
}

function templateUnits(row, grid, painter, firstLimit) {
  if (measureFormRow(row, grid, painter, true, true).height <= firstLimit) return [row];

  // The sample sizing and other multi-part rows have natural boundaries
  // between complete follow-up questions in the source's right column.
  const right = row.cells.at(-1);
  const groups = [[]];
  for (const block of right) {
    if (block.type === 'rule') groups.push([]);
    else groups.at(-1).push(block);
  }
  if (groups.length === 1) return [row];
  const divider = right.find(block => block.type === 'rule');
  const leading = row.cells.slice(0, -1);
  let cells = leading;
  let blocks = groups[0];
  const units = [];
  for (const group of groups.slice(1)) {
    const combined = [...blocks, divider, ...group];
    const unit = {...row, cells: [...cells, combined]};
    if (measureFormRow(unit, grid, painter, true, true).height <= (units.length ? FORM_CAPACITY : firstLimit)) {
      blocks = combined;
    } else {
      units.push({...row, cells: [...cells, blocks]});
      cells = leading.map(() => []);
      blocks = group;
    }
  }
  units.push({...row, cells: [...cells, blocks]});
  return units;
}

// Split only template groups that intrinsically span pages. Entered text
// remains in its source cell and grows with the row.
function prepareForm(form, painter) {
  return form.map(block => {
    if (block.type !== 'table') return block;
    const grid = block.widths;
    const banner = block.rows[0]?.shade ? block.rows[0] : null;
    const body = banner ? block.rows.slice(1) : block.rows;
    const rows = [];
    for (const [index, row] of body.entries()) {
      const firstBanner = index === 0 ? banner : null;
      const headerHeight = compact => firstBanner ? measureFormRow(firstBanner, grid, painter, compact).height : 0;
      const units = templateUnits(row, grid, painter, FORM_CAPACITY - headerHeight(true));
      for (const [unitIndex, unit] of units.entries()) {
        const firstUnit = unitIndex === 0;
        const compact = measureFormRow(unit, grid, painter, false).height +
          (firstUnit ? headerHeight(false) : 0) > FORM_CAPACITY;
        const height = measureFormRow(unit, grid, painter, compact).height;
        if (firstBanner && firstUnit) rows.push({...firstBanner, compact});
        rows.push({...unit, compact, spanning: height > FORM_CAPACITY - (firstUnit ? headerHeight(compact) : 0)});
      }
    }
    return {...block, rows};
  });
}

function paginateForm(form, painter) {
  const capacity = FORM_CAPACITY;
  const pages = [];
  let page;
  let available;
  function newPage() {
    page = [];
    pages.push(page);
    available = capacity;
  }
  function add(part) {
    page.push(part);
    available -= part.height;
  }

  function addRow(table, row, widths, cells) {
    add({type: 'row', grid: table.widths, widths, shade: row.shade, cells, height: formRowHeight(cells)});
  }

  function drawTable(table) {
    let banner;
    for (const row of table.rows) {
      if (row.shade) { banner = measureFormRow(row, table.widths, painter, row.compact); continue; }
      const body = measureFormRow(row, table.widths, painter, row.compact);
      const headerHeight = banner?.height ?? 0;
      const firstPiece = row.spanning ? Math.min(body.height, 88) : body.height;
      if (page.length && available < headerHeight + firstPiece) newPage();
      if (banner) {
        addRow(table, {shade: true}, banner.widths, banner.cells);
        banner = null;
      }
      if (body.height <= available) {
        addRow(table, row, body.widths, body.cells);
        continue;
      }

      // Preserve each column's sequence while continuing the same field on each page.
      const starts = body.cells.map(() => 0);
      while (body.cells.some((lines, i) => starts[i] < lines.length)) {
        const parts = body.cells.map((lines, i) => takeFormLines(lines, starts[i], available - 2 * CELL_PADDING));
        if (parts.some(part => part.lines.length)) {
          addRow(table, row, body.widths, parts.map(part => part.lines));
          parts.forEach((part, i) => { starts[i] = part.end; });
        }
        if (body.cells.some((lines, i) => starts[i] < lines.length)) newPage();
      }
    }
    if (available >= 7) add({type: 'gap', height: 7});
  }

  newPage();
  const document = prepareForm(form, painter);
  for (const [index, block] of document.entries()) {
    if (block.type === 'table') {
      drawTable(block);
      continue;
    }
    const lines = measureFormCell([block], FORM_WIDTH, painter);
    const next = document[index + 1];
    const reserve = block.style === 'section' && next?.type === 'table' ? 120 : 0;
    if (page.length && reserve && available < formLinesHeight(lines) + reserve) newPage();
    let start = 0;
    while (start < lines.length) {
      const piece = takeFormLines(lines, start, available);
      if (piece.end === start) { newPage(); continue; }
      add({type: 'paragraph', lines: piece.lines, height: piece.used});
      start = piece.end;
    }
  }
  return pages;
}
