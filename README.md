# llm-flow-router

Tiny Express-like multiplexer for routing AI prompts to multiple providers (Grok, OpenAI, Anthropic, Gemini) with middleware support.

Perfect for reliable hybrid AI apps, fallbacks, logging, and rate-limiting in 2026.

## Features
- Route prompts like Express: `/gemini`, `/grok`, `/openai`, etc.
- Middleware chain: logger, fallback, custom ones
- Built-in providers with unified chat format
- Fallback routes for zero-downtime
- Lightweight: <10 files, minimal deps

## Installation
```bash
npm install llm-flow-router
```

## Badges

[![npm version](https://img.shields.io/npm/v/llm-flow-router)](https://www.npmjs.com/package/llm-flow-router)
![license](https://img.shields.io/npm/l/llm-flow-router)
![TypeScript](https://img.shields.io/badge/TypeScript-Ready-blue)

Author: Divesh Sarkar <a href="https://github.com/Chainsmoker23" target="_blank" rel="noopener noreferrer nofollow"></a>



### Setup
Create .env in your project:

```javascript 
Set env vars: OPENAI_API_KEY, GROK_API_KEY, ANTHROPIC_API_KEY, GEMINI_API_KEY
```
## Usage 

```javascript
import { mux } from 'llm-flow-router';
import 'dotenv/config';  // if not already loaded

const messages = [
  { role: 'user', content: 'Explain quantum computing like I\'m 12.' }
];

async function demo() {
  // Fast & cheap: Gemini 2.5 Flash
  const gemini = await mux.handle({ path: '/gemini', messages });
  console.log('Gemini:', gemini);

  // Reliable fallback
  const safe = await mux.handle({ path: '/safe', messages });
  console.log('Safe fallback:', safe);
}

demo();
```

### Built-in Routes

```bash /gemini → Gemini 2.5 Flash (fast, current stable)
/grok → Grok (xAI)
/openai → OpenAI
/claude → Anthropic Claude
/safe → Fallback: Gemini → Grok → OpenAI
/default → Gemini
```

### Custom Middleware Example 
```javascript
mux.use(async (prompt, next) => {
  console.log('Custom middleware running');
  return next();
});
```

### MIT License
