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

export default function CoachResponse({ text }) {
  const blocks = []
  for (const raw of text.split(/\r?\n/)) {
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
