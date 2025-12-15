import axios from 'axios';
import { config } from '../config.js';

function buildHeaders(req) {
  const headers = {};
  if (req?.headers?.authorization) {
    headers.Authorization = req.headers.authorization;
  }
  return headers;
}

export async function computeSchedule(req, payload) {
  const response = await axios.post(config.planningApi, payload, { headers: buildHeaders(req) });
  return response.data;
}
