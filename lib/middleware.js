import chalk from 'chalk';

// Built-in: Logger
export const logger = () => async (prompt, next) => {
  console.log(chalk.blue('→ Prompt:'), prompt.messages[prompt.messages.length - 1].content.substring(0, 100) + '...');
  const start = Date.now();
  const response = await next();
  console.log(chalk.green('← Response (' + (Date.now() - start) + 'ms)'));
  return response;
};

// Built-in: Fallback chain
export const fallback = (...providerFns) => async (prompt, next) => {
  const errors = [];
  for (const providerFn of providerFns) {
    try {
      // Safely pass messages and options
      return await providerFn(prompt.messages || [], prompt.options || {});
    } catch (err) {
      errors.push(err.message);
      console.log(chalk.yellow(`Fallback: Provider failed – ${err.message}`));
    }
  }
  throw new Error(`All providers failed: ${errors.join('; ')}`);
};

// Built-in: Simple rate limiter (in-memory)
const limits = new Map();
export const rateLimit = (requests = 10, windowMs = 60000) => async (prompt, next) => {
  const key = prompt.provider?.name || 'global';
  const now = Date.now();
  const bucket = limits.get(key) || [];
  const valid = bucket.filter(t => now - t < windowMs);
  if (valid.length >= requests) throw new Error('Rate limit exceeded');
  valid.push(now);
  limits.set(key, valid);
  return next();
};