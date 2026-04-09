/**
 * gitreverse: Repository to Prompt
 * Convert GitHub repos into vibe coding prompts
 */

export function parseURL(url) {
  if (!url || typeof url !== 'string') return null
  
  // Handle full GitHub URLs
  const fullMatch = url.match(/(?:github\.com|gitlab\.com|bitbucket\.org)\/([^/\/]+)\/([^/\]+)(?:\.git)?$/)
  if (fullMatch) {
    return {
      owner: fullMatch[1],
      repo: fullMatch[2].replace('.git', ''),
      type: fullMatch[0].includes('github') ? 'github' : 
            fullMatch[0].includes('gitlab') ? 'gitlab' : 'bitbucket'
    }
  }
  
  // Handle owner/repo format
  const parts = url.trim().split('/').filter(Boolean)
  if (parts.length >= 2 && !url.includes('github.com')) {
    return {
      owner: decodeURIComponent(parts[parts.length - 2]),
      repo: decodeURIComponent(parts[parts.length - 1].replace('.git', ''))
    }
  }
  
  return null
}

export async function getRepoMetadata(owner, repo) {
  console.log(`Fetching metadata for ${owner}/${repo}`)
  return {
    name: repo,
    descriptionRaw: '',
    readme: '',
    features: [],
    techStack: [],
    description: 'A repo to convert to vibe coding prompt',
    language: 'javascript',
    stars: 0,
    forks: 0,
    updatedAt: new Date().toISOString(),
    readmeUrl: ''
  }
}

export function generatePrompt(repoData) {
  const desc = (repoData.description || '').substring(0, 150).trim()
  return `You're building a vibe for ${repoData.name || '(unknown)'}.

What it should be:
${desc || '(See the actual repo for details)'}

Key features to implement:
- Clean, modular code structure
- Good README with clear documentation
- Modern tech stack (${repoData.language || 'JavaScript/TypeScript'})

Vibe check:
- Keep it simple
- Good error handling
- Test coverage where needed
- Consider adding examples
`
}

export async function gitReverse(input) {
  const urlInput = typeof input === 'string' ? input : `
${JSON.stringify(input, null, 2)}`
  console.log('Input received:', urlInput.substring(0, 100))
  
  const parsed = parseURL(urlInput)
  if (!parsed) {
    throw new Error(`Invalid input format. Use: https://github.com/owner/repo`)
  }
  
  return generatePrompt({
    name: parsed.repo,
    ...await getRepoMetadata(parsed.owner, parsed.repo)
  })
}

// Export for browser usage
if (typeof window !== 'undefined') {
  window.gitReverse = gitReverse
  window.parseURL = parseURL
}
