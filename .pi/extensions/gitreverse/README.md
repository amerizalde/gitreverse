# gitreverse Extension

**Repository to Vibe Prompt** - Convert any GitHub repository into an AI vibe coding prompt.

## Usage

Just paste a GitHub URL and let the extension create a vibe coding prompt:

### Supported URL Formats:

1. **Full URL** (recommended):
   ```
   https://github.com/owner/repo
   https://github.com/vercel/next.js
   ```

2. **Short format** (also supported):
   ```
   owner/repo
   ```

### How It Works:

1. Parse the GitHub URL to extract repository info
2. Fetch the README and GitHub API metadata
3. Analyze tech stack and project description
4. Generate a vibe coding prompt with:
   - Project description
   - Tech stack recommendations
   - Feature ideas
   - Best practices guidance

### Example:

Input: `https://github.com/vercel/next.js`

Output: A comprehensive vibe prompt describing how to build a similar Next.js project, including features, styling requirements, and best practices.

## Implementation Details

- **Extension API**: Uses `@mariozechner/pi-coding-agent` ExtensionAPI
- **Tool Register**: `pi.registerTool()` pattern
- **Input**: GitHub URL string
- **Output**: Text prompt with details

## Dependencies

None - all utility functions are embedded in the extension.

## License

MIT License
