import 'dotenv/config';  // This loads .env immediately

import { providers } from './lib/providers.js';
import { logger, fallback, rateLimit } from './lib/middleware.js';

export class AIMux {
  constructor() {
    this.routes = new Map();      // path → handler
    this.middlewares = [];        // global middleware chain
  }

  use(middleware) {
    this.middlewares.push(middleware);
    return this;
  }

  route(path, providerFn) {
    this.routes.set(path, providerFn);
    return this;
  }

  async handle({ path = '/default', messages, options = {} }) {
    const handler = this.routes.get(path) || this.routes.get('/default');
    if (!handler) throw new Error('No route matched');

    // Build chain: global middlewares + final handler
    const chain = [...this.middlewares, async () => handler(messages, options)];

    const next = async (index = 0) => {
      if (index >= chain.length) return null;
      return chain[index]({ messages, options, path }, () => next(index + 1));
    };

    return next();
  }
}

// Common shortcuts
export const mux = new AIMux()
  .use(logger())
  .route('/gemini', providers.gemini)
  .route('/grok', providers.grok)
  .route('/openai', providers.openai)
  .route('/claude', providers.anthropic)
  .route('/default', providers.gemini);

mux.route('/safe', fallback(providers.gemini, providers.grok, providers.openai));