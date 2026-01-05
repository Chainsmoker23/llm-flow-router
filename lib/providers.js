import fetch from 'node-fetch';
import { getConfig } from './config.js';

const config = getConfig();

export const providers = {
  openai: async (messages, options = {}) => {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.openaiKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.model || 'gpt-4o-mini',
        messages,
        ...options
      })
    });
    if (!res.ok) throw new Error(`OpenAI error: ${res.status}`);
    return (await res.json()).choices[0].message.content;
  },

  grok: async (messages, options = {}) => {
    const res = await fetch('https://api.x.ai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${config.grokKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.model || 'grok-beta',
        messages,
        ...options
      })
    });
    if (!res.ok) throw new Error(`Grok error: ${res.status}`);
    return (await res.json()).choices[0].message.content;
  },

  anthropic: async (messages, options = {}) => {
    // Anthropic uses different format
    const system = messages.find(m => m.role === 'system')?.content || '';
    const userMessages = messages.filter(m => m.role !== 'system');
    const res = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': config.anthropicKey,
        'anthropic-version': '2023-06-01',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        model: options.model || 'claude-3-5-sonnet-20241022',
        system,
        messages: userMessages,
        max_tokens: 1024,
        ...options
      })
    });
    if (!res.ok) throw new Error(`Anthropic error: ${res.status}`);
    return (await res.json()).content[0].text;
  },

 gemini: async (messages, options = {}) => {
  if (!config.geminiKey) {
    throw new Error('GEMINI_API_KEY not set');
  }

  const model = options.model || 'gemini-2.5-flash';  // Current working model in 2026

  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1/models/${model}:generateContent?key=${config.geminiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: messages.map(m => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }]
        })),
        generationConfig: {
          maxOutputTokens: 1000,
          temperature: 0.7,
          ...options.generationConfig
        },
        ...options
      })
    }
  );

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Gemini API error ${res.status}: ${errorText}`);
  }

  const data = await res.json();
  if (!data.candidates?.[0]?.content?.parts?.[0]?.text) {
    throw new Error('Empty or blocked response from Gemini');
  }

  return data.candidates[0].content.parts[0].text;
},

};