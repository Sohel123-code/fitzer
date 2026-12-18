function inline(text) {
  return text
    .replace(/--+/g, '–')
    .split(/(\*\*.+?\*\*|__.+?__)/g)
    .map((part, index) =>
      index % 2 ? (
        <strong key={index}>{part.slice(2, -2)}</strong>
      ) : (
        part.replace(/\*([^*]+)\*/g, '$1').replace(/\*{2,}|__+/g, '')
      ),
    )
}

// Preserve column labels and quantities if a reply still contains a table.
function conversationLines(text) {
  const lines = text
    .replace(/&lt;br\s*\/?&gt;/gi, '<br>')
    .replace(/<\/(?:p|li|div|tr)>/gi, '\n')
    .replace(/<\/(?:td|th)>/gi, '|')
    .replace(/<br\s*\/?>/gi, '\u2028')
    .replace(/<\/?[a-z][\w-]*(?:\s[^>]*)?\/?>/gi, '')
    .replace(/[0-9#*]\uFE0F?\u20E3\s*/gu, '')
    .replace(/^[ \t]*```.*$/gm, '')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g, '$1 ($2)')
    .replace(/`/g, '')
    .split(/\r?\n/)

  let headers = []
  const cells = (line) =>
    line
      .trim()
      .replace(/^\||\|$/g, '')
      .split('|')
      .map((s) => s.trim().replace(/\u2028\s*/g, ', '))
  return lines.flatMap((line, index) => {
    if (!line.includes('|')) {
      headers = []
      return line.split('\u2028')
    }
    if (/^[|:\s-]+$/.test(line)) return []
    const next = lines[index + 1] || ''
    if (next.includes('|') && /^[|:\s-]+$/.test(next)) {
      headers = cells(line)
      return []
    }
    return cells(line)
      .map((value, i) => (i && headers[i] && value ? `${headers[i]}: ${value}` : value))
      .filter(Boolean)
      .join(' · ')
  })
}

export default function CoachResponse({ text }) {
  const blocks = []
  for (const raw of conversationLines(text)) {
    const line = raw.trim().replace(/^>\s*/, '')
    if (!line || /^[-_*#\s]+$/.test(line)) continue

    const heading = line.match(/^#+\s*(.+?)\s*#*$/)
    const item = line.match(/^(?:(\d+)[.)]\s+|[-*+•→]+\s+)(.+)$/)
    if (heading) {
      blocks.push({ tag: 'h3', value: heading[1] })
    } else if (item) {
      const tag = item[1] ? 'ol' : 'ul'
      if (blocks.at(-1)?.tag !== tag) blocks.push({ tag, items: [] })
      blocks.at(-1).items.push({ number: item[1], value: item[2] })
    } else {
      blocks.push({ tag: 'p', value: line })
    }
  }

  return blocks.map((block, index) => (
    <block.tag key={index}>
      {block.items
        ? block.items.map((item, i) => (
            <li key={i} value={item.number}>
              {inline(item.value)}
            </li>
          ))
        : inline(block.value)}
    </block.tag>
  ))
}
