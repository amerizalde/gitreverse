import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";

/**
 * Parse GitHub/GitLab url to extract owner and repo
 */
function parseURL(url) {
  if (!url || typeof url !== 'string') return null
  
  const fullMatch = url.match(/(?:github\.com|gitlab\.com|bitbucket\.org)\/([^/\/]+)\/([^/\]+)(?:\.git)?$/)
  if (fullMatch) {
    return {
      owner: fullMatch[1],
      repo: fullMatch[2].replace('.git', ''),
      type: fullMatch[0].includes('github') ? 'github' : 
            fullMatch[0].includes('gitlab') ? 'gitlab' : 'bitbucket'
    }
  }
  
  const parts = url.trim().split('/').filter(Boolean)
  if (parts.length >= 2 && !url.includes('github.com')) {
    return {
      owner: decodeURIComponent(parts[parts.length - 2]),
      repo: decodeURIComponent(parts[parts.length - 1].replace('.git', ''))
    }
  }
  
  return null
}

/**
 * Fetch repo metadata from GitHub/GitLab
 */
async function getRepoMetadata(owner, repo) {
  const readmeUrl = `https://raw.githubusercontent.com/${owner}/${repo}/README.md`
  const apiUrl = `https://api.github.com/repos/${owner}/${repo}`
  
  try {
    const readmeResponse = await fetch(readmeUrl)
    if (!readmeResponse.ok) {
      return null
    }
    const readme = await readmeResponse.text()
    
    const techKeywords = ['typescript', 'react', 'vue', 'angular', 'node', 'express', 
      'python', 'go', 'rust', 'java', 'javascript', 'webpack', 'npm', 'babel']
    const techStack = readme
      .toLowerCase()
      .match(new RegExp(techKeywords.join('|'), 'gi')) || []
      .map(k => k.trim())
      .filter(k => k)
      .join(', ')
    
    try {
      const apiResponse = await fetch(apiUrl)
      if (apiResponse.ok) {
        const apiData = await apiResponse.json()
        return {
          name: apiData.name || repo,
          description: apiData.description || '',
          readme,
          techStack,
          language: apiData.language || 'unknown',
          stars: apiData.stargazers_count || 0,
          forks: apiData.forks_count || 0,
          updatedAt: apiData.updated_at || new Date().toISOString(),
          readmeUrl,
        }
      }
    } catch (apiErr) {
      return {
        name: repo,
        description: '',
        readme,
        techStack,
        language: 'unknown',
        stars: 0,
        forks: 0,
        updatedAt: new Date().toISOString(),
        readmeUrl,
      }
    }
    
    return null
  } catch (error) {
    console.error('Error fetching repo:', error)
    return null
  }
}

/**
 * Build a vibe coding prompt from repo metadata
 */
function generatePrompt(repoData) {
  const lines = [
    `You're building a vibe for ${repoData.name || repoData.repo}`,
    'Create a vibe coding prompt to build this project.',
  ]
  
  const desc = (repoData.description || '').trim()
  if (desc) {
    lines.push('What it should be:', desc.substring(0, 150).replace(/\n/g, ' ').trim())
  }
  
  if (repoData.stars) {
    lines.push(`This is a popular project with ${repoData.stars}⭐`)
  } else {
    lines.push('This is a new project - create your own vibe!')
  }
  
  lines.push('Key features to implement:')
  if (repoData.techStack) {
    lines.push(`Consider using: ${repoData.techStack}`)
  } else {
    lines.push('Choose appropriate technologies.')
  }
  
  lines.push('Requirements:')
  lines.push('- Clean, modular code structure')
  lines.push('- Modern syntax with proper error handling')
  lines.push('- Well-documented with examples')
  lines.push('- Good test coverage where applicable')
  
  return lines.join('\n')
}

export default function (pi: ExtensionAPI) {
  pi.registerTool({
    name: "gitreverse",
    label: "Repository to Prompt",
    description: "Convert GitHub repos into vibe coding prompts by parsing README and generating coding instructions",
    parameters: {
      url: {
        type: "string",
        description: "GitHub repo URL (e.g., https://github.com/owner/repo) or owner/repo format"
      }
    },
    async execute(_toolCallId, { url }, _signal, _onUpdate, _ctx) {
      if (!url) {
        return {
          content: [{ type: "text", text: "Please provide a GitHub URL or owner/repo format." }],
          details: {},
        }
      }
      
      console.log('GitReverse tool called with url:', url.substring(0, 80))
      
      const parsed = parseURL(url)
      if (!parsed) {
        throw new Error(`Invalid input format. Use: https://github.com/owner/repo`)
      }
      
      const repoData = await getRepoMetadata(parsed.owner, parsed.repo)
      
      if (!repoData) {
        throw new Error(`Failed to fetch metadata for ${parsed.owner}/${parsed.repo}`)
      }
      
      const prompt = generatePrompt(repoData)
      
      return {
        content: [{ type: "text", text: prompt }],
        details: { parsed, repoData, url },
      }
    },
  })
}
