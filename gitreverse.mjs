/**
 * gitreverse - Repository to Prompt
 * Convert GitHub repos into vibe coding prompts
 * For Pi Coding Agent
 */

/**
 * Parse and validate GitHub URL or owner/repo format
 * @param {string} input - GitHub URL, owner/repo, or full path
 * @returns {object|null} { owner, repo, type } or null if invalid
 */
export function parseGitHub(input) {
  if (!input || typeof input !== 'string') return null
  
  const trimmed = input.trim()
  
  // Handle full URLs (GitHub, GitLab, etc.)
  const fullUrlMatch = trimmed.match(/^(?:https?:\/\/)?((?:gitlab|github|bitbucket|codepen)\.com)\/([^\/]+)\/([^/]+?)(?:\.git)?$/i)
  if (fullUrlMatch) {
    return {
      owner: fullUrlMatch[2],
      repo: fullUrlMatch[3].replace('.git', ''),
      host: fullUrlMatch[1].includes('gitlab') ? 'gitlab' : 'github',
      original: trimmed
    }
  }
  
  // Check for GitLab format (gitlab.com/owner/repo)
  if (trimmed.startsWith('gitlab.com/') || trimmed.startsWith('https://gitlab.com/')) {
    const parts = trimmed.split('/').filter(Boolean)
    if (parts.length >= 3) {
      return {
        owner: parts[parts.length - 3],
        repo: parts[parts.length - 2],
        host: 'gitlab'
      }
    }
  }
  
  // Handle owner/repo or full repo name
  // Check for scoped/organization name (starts with @)
  const scopedMatch = trimmed.match(/^@?(\S+@?\S+\S+?)$/i)
  if (scopedMatch && /^[a-zA-Z0-9_\-.]+$/.test(scopedMatch[1])) {
    const scoped = scopedMatch[1].replace('@gitlab.com/', '').replace('@github.com/', '').replace('@bitbucket.org/', '')
    // Scoped can be: @org/repo, @owner:repo, owner/repo, org/repo
    if (scoped.includes('@')) {
      const scopedParts = scoped.replace('@', '/').split('/')
      return { owner: scopedParts[0], repo: scopedParts[1], type: 'scoped' }
    }
    // Regular organization/repo
    if (scoped.includes('/') && !scoped.includes(':')) {
      return { owner: scoped, type: 'org/repo' }
    }
  }
  
  // Check for full repository name (just the name)
  if (/^(?:@)?[a-zA-Z0-9_\-]+$/.test(trimmed)) {
    return { owner: 'unknown', repo: trimmed.replace('@', '').replace(':', '/'), type: 'name-only' }
  }
  
  return null
}

/**
 * Generate a vibe coding prompt from repo info
 * @param {object} repoInfo - Repo data object
 * @returns {string} Formatted vibe prompt
 */
export function generateVibePrompt(repoInfo) {
  const {
    owner = 'anonymous',
    repo = 'repo',
    host = 'github',
    original = repo,
    readme = '',
    description = '',
    language = 'javascript',
    stars = 0,
    forks = 0,
    createdAt = '',
    topics = [],
    readmeParsed = {}
  } = repoInfo || {}

  const repoName = parsedRepoName(repo)
  const starCount = starCount ? `${(stars / 1000).toFixed(1)}k⭐` : ''
  
  return `🎯 Vibe Prompt: ${repoName}

What to build:
${description ? description : "A project from ${owner}/${repo}"}

Key requirements:
- Implement core functionality using ${language === 'unknown' ? 'your choice of JS/TS/Python/Go' : language}
- Follow clean code principles
- Add meaningful error handling
- Ensure proper input validation

If available, include from README:
- Purpose and goals
- Key features list
- Tech stack recommendations
- Usage examples

Build vibe:
- Simple and clear
- Well-documented
- Follows common patterns for this language
- Good testing coverage
- Modern, best practices

${topics.length > 3 ? 'Tech stack hints:' : ''}
${topics.slice(1, 5).map(t => `- ${t}`)}` || 'Use standard ${language !== "unknown" ? "tech" : "modern tooling"}'

${stars ? 'Popularity:' : ''}
${stars > 0 ? `${stars} stars on ${host}:` : ''}`
}

/**
 * Parse repo name from various formats
 */
function parsedRepoName(name) {
  return name || 'this project'
}

/**
 * Get star count from repo info
 */
function starCount(stars) {
  return stars
}

export default {
  parseGitHub,
  generateVibePrompt
}
