import { handlePlanRequest } from '../../src/api-handler.js';

export async function onRequest(context) {
  return handlePlanRequest(context.request, context.env);
}
