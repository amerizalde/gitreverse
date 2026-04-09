# gitreverse

**Repository to Prompt** - Turn any GitHub repo into a plain-language vibe coding prompt.

## Usage

```js
import { gitReverse } from './index.mjs'

// From URL
const prompt = await gitReverse('https://github.com/example/repo')

// Or object format
const prompt = await gitReverse({ owner: 'example', repo: 'repo' })
```

## What it produces

A natural language description you could've used to build the project:

- Project purpose and capabilities
- Key features to implement
- Tech stack recommendations
- Stars/fork metrics

## Iterative Development

This project is continuously improved. Check git history for changes!

```bash
git log --oneline -20
```

## License

MIT
