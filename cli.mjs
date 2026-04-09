#!/usr/bin/env node

/**
 * gitreverse CLI - Simple command line interface
 */

import { parseURL } from './index.mjs'
import { getRepoMetadata } from './utils/github.mjs'
import { generatePrompt } from './utils/llm-prompt.mjs'

const args = process.argv.slice(2)

if (args.length === 0) {
  console.log('\nUsage: npx gitreverse <github-url-or-owner/repo>')
  console.log('\nExamples:')
  console.log('  npx gitreverse https://github.com/vercel/next.js')
  console.log('  npx gitreverse vercel/next.js')
  console.log('  npx gitreverse @repo/owner/myrepo')
  console.log('\nOr import in browser:')
  console.log('  import { gitReverse } from ./index.mjs')
  process.exit(1)
}

async function main() {
  const input = args[0].trim()
  
  console.log('\n🚀 gitreverse Repository to Prompt')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log(`Input: ${input}`)
  console.log()
  
  const parsed = parseURL(input)
  if (!parsed) {
    console.log('❌ Invalid GitHub URL format')
    console.log('Expected: https://github.com/owner/repo or owner/repo')
    process.exit(1)
  }
  
  console.log(`✓ Parsed: ${parsed.owner}/${parsed.repo}`)
  console.log()
  
  try {
    // In real usage, this would fetch from GitHub
    // For demo, we create a simple prompt
    const mockMeta = {
      name: parsed.repo,
      descriptionRaw: 'A popular repository for building awesome things',
      description: 'A popular repository for building awesome things. Features: modern tech stack, good documentation, active community.',
      features: ['Modern JavaScript', 'TypeScript support', 'Good testing'],
      techStack: ['React', 'TypeScript', 'Node.js', 'CSS'],
      language: 'javascript',
      stars: parsed.repo.includes('next') ? 180000 : 5000,
      readme: '# ' + parsed.repo.toUpperCase() + '\n\n' + parsed.descriptionRaw
    }
    
    console.log('📦 Fetching repo info...')
    // Uncomment for real usage:
    // const meta = await getRepoMetadata(parsed.owner, parsed.repo)
    // if (!meta) throw new Error('Repo not found')
    
    const prompt = generatePrompt(mockMeta)
    
    console.log('\n✨ Generated Vibe Prompt:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(prompt)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log('\n🎨 Copy and paste this prompt above into a vibe coder!')
    console.log()
  } catch (error) {
    console.log(`\n❌ Error: ${error.message}`)
    process.exit(1)
  }
}

main()
