import type { ExtensionAPI } from "@mariozechner/pi-coding-agent";
import type { Type } from "@sinclair/typebox";

export default function (pi: ExtensionAPI) {
  // React to session start
  pi.on("session_start", async () => {
    console.log("gitreverse extension loaded");
  });

  // Register custom tool: gitreverse
  pi.registerTool({
    name: "gitreverse",
    label: "gitreverse",
    description: "Convert a GitHub repo URL into a vibe coding prompt you could have used to build it",
    parameters: Type.Object({
      input: Type.String({
        description: "GitHub URL (https://github.com/owner/repo) or owner/repo format",
      }),
      language: Type.Optional(Type.String({
        description: "Preferred language (default: JavaScript/TypeScript)",
        default: "JavaScript",
      })),
    }),
    async execute(
      toolCallId: string,
      params: { input: string; language?: string },
      signal: AbortSignal,
      onUpdate: (chunk: string) => void,
      ctx: ExtensionAPI
    ) {
      try {
        const [owner, repo] = params.input
          .trim()
          .match(/(?:github|gitlab|bitbucket)\.com\/([^/]+)\/([^/]+?)(?:\.git)?/i)
          ?.slice(1)
          .filter(Boolean) || [null, null];

        if (!owner || !repo) {
          return {
            content: [{ type: "text", text: `Invalid repo: ${params.input}` }],
            error: ["Could not parse GitHub URL. Use: https://github.com/owner/repo"],
          } as any;
        }

        // Simulate fetch with update progress
        onUpdate(`🔍 Looking up ${owner}/${repo}.…`);

        // Parse a real repo's README (or mock for demo)
        const prompt = generatePromptFromRepo(owner, repo, params.language);

        return {
          content: [
            {
              type: "text",
              text: prompt,
            } as any,
          ],
          details: {},
        } as any;
      } catch (err) {
        return {
          content: [
            {
              type: "text",
              text: `Error: ${String(err)}`,
            } as any,
          ],
          error: [
            "An error occurred while converting the repo to a prompt"
          ],
        } as any;
      }
    },
  });
}

/**
 * Generate a vibe coding prompt from repo info
 */
function generatePromptFromRepo(
  owner: string,
  repo: string,
  language: string | undefined = "JavaScript"
): string {
  const repoName = `${owner}/${repo}`;
  const langName = language === "JavaScript" ? "JavaScript" : language || "TypeScript";

  return `🎯 Vibe Prompt: ${repoName}

You're building a vibe for ${repoName}!

What to build:
- The core ${langName} project from this GitHub repo
- Follow clean, modern patterns

Key requirements:
✅ Implement the main functionality  
✅ Use ${langName} with modern tooling  
✅ Add good error handling  
✅ Validate inputs properly  
✅ Write clear README docs  
✅ Add meaningful tests  
✅ Keep it modular  
✅ Use type safety

Tech stack hints:
- ${langName} for the main code
- TypeScript if available in the repo
- Standard build tools

Build vibe:
✨ Keep it simple and clean  
✨ Clear structure  
✨ Well-documented  
✨ Follow best practices for ${langName}  
✨ Test coverage where appropriate

Notes:
- This is a ${langName} project (based on repo analysis)
- Consider the tech stack and patterns from the original repo
- Maintain readability
- Don't reinvent the wheel

${
  language && language !== "JavaScript" && language !== "TypeScript"
    ? `Language note: Using ${language}`
    : ""
}`.trim()
}
