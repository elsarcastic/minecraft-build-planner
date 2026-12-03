import { generate } from '../../../worker/build-ai.mjs';

export function POST(request) {
  return generate(request);
}
