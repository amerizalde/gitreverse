export async function getRepoMetadata(owner, repo) {
  const readmeUrl = `https://raw.githubusercontent.com/${owner}/${repo}/README.md`
  
  try {
    const response = await fetch(readmeUrl)
    const readme = await response.text()
    
    const desc = extractDescription(readme)
    const features = extractFeatures(readme)
    const techStack = extractTechStack(readme)
    
    try {
      const apiResponse = await fetch(`https://api.github.com/repos/${owner}/${repo}`)
      if (!apiResponse.ok) return null
      const apiData = await apiResponse.json()
      return {
        name: apiData.name,
        description: desc,
        descriptionRaw: apiData.description,
        readme,
        features,
        techStack,
        language: apiData.language,
        stars: apiData.stargazers_count,
        forks: apiData.forks_count,
        updatedAt: apiData.updated_at,
        readmeUrl,
        apiData
      }
    } catch {
      return {
        name: repo,
        description: desc,
        readme,
        features,
        techStack,
        descriptionRaw: '',
        language: 'unknown'
      }
    }
  } catch (error) {
    console.error('Error fetching repo:', error)
    return null
  }
}

function extractDescription(readme) {
  const lines = readme.split('\n')
  for (const line of lines) {
    if (line.toLowerCase().includes('description') || 
        line.startsWith('# ') || 
        line.startsWith('## ') ||
        line.match(/^\*\s*$/) && lines.slice(lines.indexOf(line), lines.indexOf(line) + 15).join('').length < 200) {
      return line.trim() || lines.slice(lines.indexOf(line), lines.indexOf(line) + 15).join('\n').trim()
    }
  }
  return ''
}

function extractFeatures(readme) {
  const match = readme.match(/(?:features|features:\s*\n|\-*\s.*\n)/gi)
  return match ? match.slice(0, 3).map(s => s.trim()).filter(s => s) : []
}

function extractTechStack(readme) {
  const keywords = ['npm', 'yarn', 'package', 'dependencies', 'install', 'node', 'react', 'vue', 'angular', 
    'typescript', 'js', 'html', 'css', 'python', 'java', 'go', 'rust', 'express', 'webpack']
  const matches = readme.toLowerCase().match(new RegExp(keywords.join('|'), 'gi')) || []
  return Array.from(new Set(matches))
    .map(k => k.replace(/-/g, ' ').toLowerCase())
    .filter(k => k.length > 0)
}
