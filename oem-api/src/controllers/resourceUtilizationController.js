import { getResourceUtilization } from '../services/resourceUtilizationService.js';

export async function getUtilization(req, res) {
  try {
    const { fromDate, toDate, resourceType, resourceId } = req.query;
    if (!fromDate || !toDate) {
      return res.status(400).json({ message: 'fromDate and toDate are required' });
    }
    const utilization = await getResourceUtilization({ fromDate, toDate, resourceType, resourceId });
    res.json(utilization);
  } catch (err) {
    console.error('Error in getUtilization:', err);
    res.status(500).json({ message: 'Failed to get resource utilization', error: err.message });
  }
}
