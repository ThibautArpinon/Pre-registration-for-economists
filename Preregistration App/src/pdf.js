// Vector PDF writer for the same editable table model used in the Word export.
const pdfAscii = new TextEncoder();
const supplementary = Array.from('€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ');
const utf16Hex = text => 'FEFF' + text.split('').map(character => character.charCodeAt(0).toString(16).padStart(4, '0')).join('').toUpperCase();
const hex = bytes => Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
const coord = number => String(Math.round(number * 1000) / 1000);

function winAnsi(text) {
  const bytes = [];
  for (const character of text) {
    const code = character.codePointAt(0);
    if ((code >= 32 && code < 127) || (code >= 160 && code <= 255)) bytes.push(code);
    else if (supplementary.includes(character) && code !== 0) bytes.push(128 + supplementary.indexOf(character));
    else return null;
  }
  return new Uint8Array(bytes);
}

const pdfRGB = color => [0, 2, 4].map(i => coord(parseInt(color.slice(i, i + 2), 16) / 255)).join(' ');
const PDF_FONT = {regular: 'Helvetica', bold: 'Helvetica-Bold', italic: 'Helvetica-Oblique'};

function pdfWriter() {
  const objects = [];
  return {
    reserve() { return objects.push(null); },
    write(id, data) { objects[id - 1] = [pdfAscii.encode(data)]; },
    stream(id, content, dict = '') {
      const data = typeof content === 'string' ? pdfAscii.encode(content) : content;
      objects[id - 1] = [pdfAscii.encode('<< /Length ' + data.length + ' ' + dict + ' >>\nstream\n'),
        data, pdfAscii.encode('\nendstream')];
    },
    finish(catalog, info) {
      const header = pdfAscii.encode('%PDF-1.7\n');
      const chunks = [header];
      const positions = [0];
      let offset = header.length;
      for (const [index, data] of objects.entries()) {
        positions.push(offset);
        const object = [pdfAscii.encode((index + 1) + ' 0 obj\n'), ...data, pdfAscii.encode('\nendobj\n')];
        chunks.push(...object);
        offset += object.reduce((sum, part) => sum + part.length, 0);
      }
      const xref = 'xref\n0 ' + positions.length + '\n0000000000 65535 f \n' +
        positions.slice(1).map(position => String(position).padStart(10, '0') + ' 00000 n \n').join('');
      const trailer = 'trailer\n<< /Size ' + positions.length + ' /Root ' + catalog + ' 0 R /Info ' + info +
        ' 0 R >>\nstartxref\n' + offset + '\n%%EOF\n';
      return new Blob([...chunks, pdfAscii.encode(xref + trailer)], {type: 'application/pdf'});
    },
  };
}

function pdfPainter(writer) {
  const canvas = document.createElement('canvas');
  const graphics = canvas.getContext('2d', {willReadFrequently: true});
  const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter() : null;
  const font = (style, scale = 1) => (style.font && style.font !== 'regular' ? style.font + ' ' : '') +
    style.size * scale + 'px Arial, sans-serif';
  const width = (text, style) => {
    graphics.font = font(style);
    return graphics.measureText(text).width;
  };

  function wrap(spans, limit, style) {
    const lines = [[]];
    let used = 0;
    let whitespace = null;
    const nextLine = () => { lines.push([]); used = 0; whitespace = null; };
    const add = (text, url, space, underline = false) => {
      const line = lines.at(-1);
      const previous = line.at(-1);
      const amount = width(text, style);
      if (previous && previous.url === url && previous.underline === underline) {
        previous.text += text;
        previous.width += amount;
      } else line.push({text, url, width: amount, underline});
      used += amount;
      if (!space) whitespace = null;
    };
    for (const source of spans) {
      const styled = source && typeof source === 'object' && !Array.isArray(source);
      const [text, url] = Array.isArray(source) ? source : [styled ? source.text : source, ''];
      const underline = Boolean(styled && source.underline);
      for (const token of text.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').match(/\n|[^\S\n]+|\S+/gu) ?? []) {
        if (token === '\n') {
          nextLine();
        } else if (!token.trim()) {
          if (whitespace?.url === url && whitespace.underline === underline) whitespace.text += token;
          else {
            if (whitespace) add(whitespace.text, whitespace.url, true, whitespace.underline);
            whitespace = {text: token, url, underline};
          }
        } else {
          const spaceWidth = whitespace ? width(whitespace.text, style) : 0;
          const tokenWidth = width(token, style);
          if (used && used + spaceWidth + tokenWidth > limit) nextLine();
          if (whitespace) add(whitespace.text, whitespace.url, true, whitespace.underline);
          whitespace = null;
          if (tokenWidth <= limit - used) {
            add(token, url, false, underline);
          } else {
            const glyphs = segmenter ? Array.from(segmenter.segment(token), item => item.segment) : Array.from(token);
            for (const glyph of glyphs) {
              if (used && used + width(glyph, style) > limit) nextLine();
              add(glyph, url, false, underline);
            }
          }
        }
      }
    }
    return lines;
  }

  function raster(text, style) {
    const scale = 3.5;
    graphics.font = font(style, scale);
    const metrics = graphics.measureText(text);
    const padding = 2;
    const left = Math.ceil(Math.max(0, metrics.actualBoundingBoxLeft || 0)) + padding;
    const ascent = Math.ceil(Math.max(style.size * scale, metrics.actualBoundingBoxAscent || 0)) + padding;
    const descent = Math.ceil(Math.max(style.size * scale * .35, metrics.actualBoundingBoxDescent || 0)) + padding;
    const w = Math.max(1, Math.ceil(Math.max(metrics.width, metrics.actualBoundingBoxRight || 0) + left + padding));
    const h = ascent + descent;
    canvas.width = w;
    canvas.height = h;
    graphics.font = font(style, scale);
    graphics.fillStyle = '#000';
    graphics.fillText(text, left, ascent);
    const pixels = graphics.getImageData(0, 0, w, h).data;
    const stride = Math.ceil(w / 8);
    const mask = new Uint8Array(stride * h);
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (pixels[(y * w + x) * 4 + 3] >= 115) mask[y * stride + (x >> 3)] |= 128 >> (x % 8);
      }
    }
    const id = writer.reserve();
    writer.stream(id, mask, '/Type /XObject /Subtype /Image /ImageMask true /BitsPerComponent 1 /Decode [1 0] /Width ' + w + ' /Height ' + h);
    return {id, width: w / scale, height: h / scale, left: left / scale, descent: descent / scale};
  }

  function drawLine(page, runs, x, y, style) {
    for (const {text, url, width: advance, underline} of runs) {
      const ink = url ? FORM_COLORS.link : style.color || FORM_COLORS.ink;
      page.commands.push(pdfRGB(ink) + ' rg');
      const bytes = winAnsi(text);
      if (bytes) {
        page.commands.push('BT /' + (style.font || 'regular') + ' ' + style.size + ' Tf ' +
          coord(x) + ' ' + coord(y) + ' Td <' + hex(bytes) + '> Tj ET');
      } else {
        const image = raster(text, style);
        const name = 'Im' + image.id;
        page.images.push([name, image.id]);
        page.commands.push('/Span << /ActualText <' + utf16Hex(text) + '> >> BDC q ' + coord(image.width) +
          ' 0 0 ' + coord(image.height) + ' ' + coord(x - image.left) + ' ' +
          coord(y - image.descent) + ' cm /' + name + ' Do Q EMC');
      }
      if (url || style.underline || underline) {
        const bottom = coord(y - 1.5);
        page.commands.push(pdfRGB(ink) + ' RG 0.4 w ' + coord(x) + ' ' + bottom + ' m ' + coord(x + advance) + ' ' + bottom + ' l S');
      }
      if (url) page.links.push({url, bounds: [x, y - 2, x + advance, y + style.size]});
      x += advance;
    }
  }

  return {width, wrap, drawLine};
}

function pdfRadio(page, x, y, selected) {
  const p = (dx, dy) => coord(x + dx) + ' ' + coord(y + dy);
  const circle = radius => {
    const offset = radius * .5523;
    return p(radius, 0) + ' m ' + p(radius, offset) + ' ' + p(offset, radius) + ' ' + p(0, radius) + ' c ' +
      p(-offset, radius) + ' ' + p(-radius, offset) + ' ' + p(-radius, 0) + ' c ' +
      p(-radius, -offset) + ' ' + p(-offset, -radius) + ' ' + p(0, -radius) + ' c ' +
      p(offset, -radius) + ' ' + p(radius, -offset) + ' ' + p(radius, 0) + ' c';
  };
  page.commands.push('0.12 0.12 0.12 RG 0.55 w ' + circle(3.1) + ' S');
  if (selected) page.commands.push('0.08 0.28 0.46 rg ' + circle(1.65) + ' f');
}

const layoutPdfProtocol = (publication, painter) => paginateForm(buildProtocolForm(publication), painter);

function drawProtocolPage(parts, painter, target) {
  function drawLines(lines, x, top, cellWidth) {
    for (let index = 0; index < lines.length; index++) {
      const line = lines[index];
      if (line.box && lines[index - 1]?.box !== line.box) {
        let depth = line.height;
        for (let j = index + 1; lines[j]?.box === line.box; j++) depth += lines[j].height;
        target.field(x, top - depth, cellWidth, depth);
      }
      if (line.type === 'rule') {
        target.rule(x - CELL_PADDING, x + cellWidth + CELL_PADDING, top - 5);
      } else if (line.type === 'roles') {
        for (const role of line.roles) {
          target.radio(x + role.x + 4, top - 5, role.selected);
          target.text([{text: role.role, width: painter.width(role.role, line.style)}], x + role.x + 11, top - 9, line.style);
        }
      } else if (line.runs) {
        const baseline = top - line.top - line.style.size;
        if (line.choice) target.radio(x + 4, baseline + 3.2, line.selected);
        if (line.bullet) target.text([{text: '•', width: 4}], x + 2, baseline, line.style);
        target.text(line.runs, x + line.indent, baseline, line.style);
      }
      top -= line.height;
    }
  }

  const {height, marginX, marginY} = FORM_PAGE;
  let cursor = height - marginY;
  for (const part of parts) {
    if (part.type === 'paragraph') drawLines(part.lines, marginX, cursor, FORM_WIDTH);
    if (part.type === 'row') {
      let x = marginX;
      part.cells.forEach((lines, index) => {
        const colWidth = part.widths[index];
        target.rect(x, cursor - part.height, colWidth, part.height, part.shade);
        drawLines(lines, x + CELL_PADDING, cursor - CELL_PADDING, colWidth - 2 * CELL_PADDING);
        x += colWidth;
      });
    }
    cursor -= part.height;
  }
}

function buildFilledPdf(publication) {
  const writer = pdfWriter();
  const painter = pdfPainter(writer);
  const catalog = writer.reserve();
  const tree = writer.reserve();
  const info = writer.reserve();
  const metadata = writer.reserve();
  const citation = TEMPLATE_CITATION;
  writer.write(catalog, '<< /Type /Catalog /Pages ' + tree + ' 0 R /Metadata ' + metadata + ' 0 R >>');
  writer.write(info, '<< /Title <' + utf16Hex(publication.title || SOURCE_TITLE) +
    '> /Subject <' + utf16Hex('Protocol based on ' + citation.identifier) + '> >>');
  writer.stream(metadata,
    '<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>\n' +
    '<x:xmpmeta xmlns:x="adobe:ns:meta/"><rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">' +
    '<rdf:Description rdf:about="" xmlns:dc="http://purl.org/dc/elements/1.1/">' +
    '<dc:source>' + citation.url + '</dc:source><dc:relation><rdf:Bag><rdf:li>' + citation.url +
    '</rdf:li></rdf:Bag></dc:relation></rdf:Description></rdf:RDF></x:xmpmeta>\n<?xpacket end="w"?>',
    '/Type /Metadata /Subtype /XML');
  const fonts = Object.entries(PDF_FONT).map(([name, face]) => {
    const id = writer.reserve();
    writer.write(id, '<< /Type /Font /Subtype /Type1 /BaseFont /' + face + ' /Encoding /WinAnsiEncoding >>');
    return '/' + name + ' ' + id + ' 0 R';
  }).join(' ');
  const {width, height} = FORM_PAGE;
  const pages = layoutPdfProtocol(publication, painter).map(parts => {
    const page = {commands: [], images: [], links: []};
    drawProtocolPage(parts, painter, {
      text: (...args) => painter.drawLine(page, ...args),
      radio: (...args) => pdfRadio(page, ...args),
      rect(x, y, w, h, shade) {
        const dimensions = [x, y, w, h].map(coord).join(' ') + ' re';
        if (shade) page.commands.push(pdfRGB(FORM_COLORS.heading) + ' rg ' + dimensions + ' f');
        page.commands.push(pdfRGB(FORM_COLORS.grid) + ' RG 0.55 w ' + dimensions + ' S');
      },
      field(x, y, w, h) {
        const dimensions = [x, y, w, h].map(coord).join(' ');
        page.commands.push(pdfRGB(FORM_COLORS.field) + ' rg ' + dimensions + ' re f');
        page.commands.push(pdfRGB(FORM_COLORS.fieldEdge) + ' rg ' + [x, y, 1.5, h].map(coord).join(' ') + ' re f');
      },
      rule(x1, x2, y) {
        page.commands.push(pdfRGB(FORM_COLORS.grid) + ' RG 0.45 w ' + coord(x1) + ' ' + coord(y) + ' m ' + coord(x2) + ' ' + coord(y) + ' l S');
      },
    });
    return page;
  });

  const children = pages.map(page => {
    const id = writer.reserve();
    const content = writer.reserve();
    writer.stream(content, page.commands.join('\n'));
    const annots = page.links.map(({url, bounds}) => {
      const annotation = writer.reserve();
      writer.write(annotation, '<< /Type /Annot /Subtype /Link /Rect [' + bounds.map(coord).join(' ') +
        '] /Border [0 0 0] /A << /S /URI /URI <' + hex(pdfAscii.encode(url)) + '> >> >>');
      return annotation + ' 0 R';
    });
    const images = page.images.map(([name, object]) => '/' + name + ' ' + object + ' 0 R').join(' ');
    writer.write(id, '<< /Type /Page /Parent ' + tree + ' 0 R /MediaBox [0 0 ' + width + ' ' + height +
      '] /Contents ' + content + ' 0 R /Resources << /Font << ' + fonts + ' >> /XObject << ' + images +
      ' >> >>' + (annots.length ? ' /Annots [' + annots.join(' ') + ']' : '') + ' >>');
    return id + ' 0 R';
  });
  writer.write(tree, '<< /Type /Pages /Count ' + children.length + ' /Kids [' + children.join(' ') + '] >>');
  return writer.finish(catalog, info);
}
