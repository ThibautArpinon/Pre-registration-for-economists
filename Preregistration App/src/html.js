function editStandaloneProtocol() {
  const edit = document.querySelector('#edit-responses');
  const save = document.querySelector('#save-protocol');
  const fields = [...document.querySelectorAll('.protocol-answer')];
  let editing = false;

  edit.addEventListener('click', () => {
    editing = !editing;
    edit.textContent = editing ? 'Finish editing' : 'Edit responses';
    edit.setAttribute('aria-pressed', editing);
    for (const field of fields) {
      if (editing) field.setAttribute('contenteditable', 'plaintext-only');
      else field.removeAttribute('contenteditable');
    }
    if (editing) fields[0]?.focus();
  });
  document.querySelector('#print-protocol').addEventListener('click', () => print());
  save.addEventListener('click', () => {
    const copy = document.documentElement.cloneNode(true);
    copy.querySelector('#edit-responses').textContent = 'Edit responses';
    copy.querySelector('#edit-responses').setAttribute('aria-pressed', 'false');
    copy.querySelectorAll('.protocol-answer').forEach((field, index) => {
      field.removeAttribute('contenteditable');
      // Serialize edited responses as plain text in the saved document.
      field.textContent = fields[index].innerText;
    });
    const blob = new Blob(['<!doctype html>\n', copy.outerHTML], {type: 'text/html;charset=utf-8'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'pre-registration-edited.html';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
  });
}

function buildHtmlProtocol(publication) {
  function itemContent(item) {
    if (item.type === 'rule') return '<hr>';
    if (item.type === 'roles') return '<ul class="protocol-roles" aria-label="CRediT roles">' +
      item.roles.map(role => '<li>' + optionMark(role.selected) + xmlText(role.role) + '</li>').join('') + '</ul>';

    const spans = item.spans.map(span => {
      if (span && typeof span === 'object' && !Array.isArray(span)) {
        return span.underline ? '<u>' + xmlText(span.text) + '</u>' : xmlText(span.text);
      }
      if (!Array.isArray(span)) return xmlText(span);
      const [label, url] = span;
      return /^https?:\/\//i.test(url) ? '<a href="' + xmlText(url) + '" rel="noreferrer noopener" target="_blank">' +
        xmlText(label) + '</a>' : xmlText(label);
    }).join('');
    if (item.type === 'box') return '<div class="protocol-answer" aria-label="' + xmlText(item.fieldLabel) + '">' + spans + '</div>';
    const tag = item.style === 'title' ? 'h1' : item.style === 'section' ? 'h2' : 'p';
    const mark = item.type === 'choice' ? optionMark(item.selected) : item.bullet ? '• ' : '';
    return '<' + tag + ' class="item-' + item.style + '">' + mark + spans + '</' + tag + '>';
  }

  function optionMark(selected) {
    return '<span class="option-mark" aria-hidden="true">' + (selected ? '◉' : '○') +
      '</span><span class="sr-only">' + (selected ? 'Selected: ' : 'Not selected: ') + '</span> ';
  }

  function fullTable(block) {
    const columns = block.widths.map(width => '<col style="width:' + (width / FORM_WIDTH * 100).toFixed(3) + '%">').join('');
    const rows = block.rows.map(row => {
      const tag = row.shade ? 'th' : 'td';
      const span = row.cells.length === 1 ? ' colspan="' + block.widths.length + '"' : '';
      return '<tr>' + row.cells.map(cell => '<' + tag + span + '>' + cell.map(itemContent).join('') + '</' + tag + '>').join('') + '</tr>';
    });
    const banner = block.rows[0]?.shade ? '<thead>' + rows.shift() + '</thead>' : '';
    return '<table><colgroup>' + columns + '</colgroup>' + banner + '<tbody>' + rows.join('') + '</tbody></table>';
  }

  const content = buildProtocolForm(publication).map(block => block.type === 'table' ? fullTable(block) : itemContent(block)).join('\n');
  const title = publication.title || SOURCE_TITLE;
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width, initial-scale=1"><meta name="referrer" content="no-referrer">' +
    '<title>' + xmlText(title) + '</title><style>' + STANDALONE_PROTOCOL_STYLE + '</style></head>' +
    '<body><header class="protocol-toolbar" aria-label="Document controls">' +
    '<button type="button" id="edit-responses" aria-pressed="false">Edit responses</button>' +
    '<button type="button" id="save-protocol">Save HTML copy</button>' +
    '<button type="button" id="print-protocol">Print</button></header>' +
    '<main>' + content + '</main><script>(' + editStandaloneProtocol.toString() + ')();<' + '/script></body></html>';
}

const STANDALONE_PROTOCOL_STYLE = `
:root { color-scheme: light; background: #edf1ee; color: #${FORM_COLORS.ink}; font: 15px/1.53 Arial, sans-serif; }
* { box-sizing: border-box; }
body { margin: 0; }
main { max-width: 1160px; margin: 0 auto 2rem; background: #fff; padding: clamp(14px, 4vw, 52px); }
.protocol-toolbar { position: sticky; top: 0; z-index: 1; background: #fff; border-bottom: 1px solid #d5ded8;
  display: flex; flex-wrap: wrap; justify-content: center; gap: .5rem; padding: .8rem; }
button { font: inherit; background: #fff; color: #173a2d; border: 1px solid #b5c6bc; border-radius: .45rem; padding: .45rem .7rem; cursor: pointer; }
button[aria-pressed="true"], #save-protocol { background: #204f3d; color: #fff; }
h1 { font-size: clamp(1.5rem, 3vw, 2.15rem); line-height: 1.15; margin: 0 0 .7rem; }
h2 { font-size: 1.3rem; margin: 1.6rem 0 .45rem; }
p { margin: 0 0 .5rem; white-space: pre-wrap; overflow-wrap: anywhere; }
table { width: 100%; table-layout: fixed; border-collapse: collapse; margin-bottom: 1rem; }
td, th { border: 1px solid #${FORM_COLORS.grid}; text-align: left; vertical-align: top; padding: clamp(5px, 1.1vw, 12px); }
th { background: #${FORM_COLORS.heading}; font-weight: normal; }
.item-heading { font-weight: 700; line-height: 1.35; }
.item-guide, .item-caution { font-style: italic; color: #${FORM_COLORS.guide}; }
.item-caution { color: #${FORM_COLORS.caution}; }
.item-cautionPlain { color: #${FORM_COLORS.caution}; }
.item-choice { margin-bottom: .25rem; font-weight: 600; }
.option-mark { color: #204f3d; }
.protocol-answer { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.8rem; border-inline-start: 2px solid #${FORM_COLORS.fieldEdge};
  background: #${FORM_COLORS.field}; border-radius: 0 .25rem .25rem 0; padding: .35rem .5rem; margin: 0 0 .6rem; }
.protocol-answer[contenteditable] { background: #f2f8f2; outline: 1px dashed #568369; }
.protocol-answer[contenteditable]:focus { outline: 2px solid #285d46; }
.protocol-roles { display: flex; flex-wrap: wrap; gap: .15rem .65rem; list-style: none; padding: 0; margin: .25rem 0; }
hr { border: 0; border-top: 1px solid #bdc8c0; margin: .55rem 0; }
a { color: #${FORM_COLORS.link}; }
.sr-only { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); }
@media print {
  :root { background: #fff; font-size: 11pt; }
  .protocol-toolbar { display: none; }
  main { padding: 0; margin: 0; }
  h2, th { break-after: avoid; }
}
`;
