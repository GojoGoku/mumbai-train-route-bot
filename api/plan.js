import { handlePlanRequest } from '../src/api-handler.js';

export function OPTIONS(request) {
  return handlePlanRequest(request, process.env);
}

export function GET(request) {
  return handlePlanRequest(request, process.env);
}

export function POST(request) {
  return handlePlanRequest(request, process.env);
}
