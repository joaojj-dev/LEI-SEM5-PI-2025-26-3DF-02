import axios from 'axios';
import { config } from '../config.js';

const allowedStatuses = new Set(['approved', 'accepted', 'inprogress', 'in progress']);

function buildHeaders(req) {
  const headers = {};
  if (req?.headers?.authorization) {
    headers.Authorization = req.headers.authorization;
  }
  return headers;
}

export async function fetchAllVvns(req) {
  const response = await axios.get(config.vesselVisitApi, { headers: buildHeaders(req) });
  return Array.isArray(response.data) ? response.data : [];
}

export async function fetchAllowedVvns(req) {
  const vvns = await fetchAllVvns(req);
  return vvns.filter(v => allowedStatuses.has((v.status || v.Status || '').trim().toLowerCase()));
}

export async function fetchVvnById(req, vvnId) {
  try {
    const response = await axios.get(`${config.vesselVisitApi}/${vvnId}`, { headers: buildHeaders(req) });
    return response.data;
  } catch {
    return null;
  }
}
