export function generatePrompt(repoData) {
  return buildVibePrompt(repoData)
}

function buildVibePrompt(repoData) {
  const lines = [
    `You're building a vibe for ${repoData.name || repoData.repo}`,
    'Create a vibe coding prompt to build this project.',
  ]

  const desc = (repoData.description || repoData.descriptionRaw || '').trim()
  if (desc) {
    lines.push(
      'What it should be:',
      desc
        .replace(/\[.*?\]/g, '')
        .replace(/https?:\/\/[^\s]+/g, '')
        .substring(0, 150)
        .replace(/\n/g, ' ')
        .trim()
    )
  }

  lines.push('Key features to include:')
  if (repoData.features && repoData.features.length > 0) {
    repoData.features.forEach((f, i) => {
      lines.push(`${i + 1}. "${f}"`)
    })
  }

  const stack = repoData.techStack || []
  if (stack.length > 3) {
    lines.push('Consider using tech mentioned in README:', stack.slice(0, 5).join(', '))
    if (!repoData.language || repoData.language === 'unknown') {
      lines.push('Choose a modern JavaScript/TypeScript approach')
    } else {
      lines.push(`Tech stack: ${repoData.language}`)
    }
  }

  const stats = repoData.stars
    ? ` (${(repoData.stars > 10000 ? 'very' : repoData.stars > 1000 ? '')}${repoData.stars / 1000}k⭐)`
    : ''
  lines.push(`This is a ${repoData.language || 'modern'} project${stats || ''}.`)

  return lines.join('\n')
}
