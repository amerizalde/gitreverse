# gitreverse Extension
**Repository to Prompt** - Convert GitHub repos into vibe coding prompts

## Usage

Simply paste any GitHub repo URL:

```
https://github.com/owner/repo
owner/repo
```

The extension will:
- Parse the GitHub URL or owner/repo
- Fetch repo metadata (readme, description, tech stack)
- Generate a plain-language vibe coding prompt
- Return a prompt you could use to build the project

## Example

Input: `https://github.com/vercel/next.js`

Output: A vibe prompt describing what to build, with tech stack hints, features, and build requirements.

## Tech Stack

- TypeScript (.ts)
- Pi Coding Agent API
- No external npm dependencies needed

## License

MIT
