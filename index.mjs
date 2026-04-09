/**
 * gitreverse: Repository to Prompt
 * Convert GitHub repos into vibe coding prompts
 */

import { getRepoMetadata } from './utils/github.js'
import { generatePrompt } from './utils/llm-prompt.js'

export async function gitReverse(input) {
  let owner, repo

  // Parse GitHub URL if provided
  if (typeof input === 'string') {
    const parsed = parseURL(input)
    if (!parsed) throw new Error(`Invalid GitHub URL: ${input}`)
    owner = parsed.owner
    repo = parsed.repo
    console.log(`Processing: ${owner}/${repo}`)
  } else if (input && typeof input === 'object') {
    const { owner: o, repo: r } = input
    if (!o || !r) throw new Error('Object input requires owner and repo properties')
    owner = o
    repo = r
    console.log(`Processing: ${o}/${r}`)
  } else {
    throw new Error('Input must be a GitHub URL or object with owner/repo')
  }

  const meta = await getRepoMetadata(owner, repo)
  if (!meta) throw new Error(`Repo not found: ${owner}/${repo}`)
  
  const prompt = generatePrompt(meta)
  console.log('✓ Conversion complete')
  return prompt
}

function parseURL(url) {
  // Simple GitHub URL parser
  const match = url.match(/github\.com\/([^/]+)\/([^/]+)/)
  if (match) return { owner: match[1], repo: match[2] }
  const parts = url.split('/')
  if (parts.length >= 2) return { owner: decodeURIComponent(parts[parts.length - 2]), repo: decodeURIComponent(parts[parts.length - 1]) }
  return null
}
