export const getConfig = () => ({
  openaiKey: process.env.OPENAI_API_KEY,
  grokKey: process.env.GROK_API_KEY || process.env.XAI_API_KEY,
  anthropicKey: process.env.ANTHROPIC_API_KEY,
  geminiKey: process.env.GEMINI_API_KEY,
});