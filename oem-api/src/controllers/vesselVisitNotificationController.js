import { fetchAllowedVvns } from '../services/vvnService.js';
import { listPlans } from '../services/operationPlanService.js';

export async function getMissingPlans(req, res) {
  const { from, to } = req.query;
  const fromDate = from ? new Date(from) : null;
  const toDate = to ? new Date(to) : null;

  try {
    const vvns = await fetchAllowedVvns(req);
    const plans = await listPlans({});
    const vvnsWithoutPlans = [];

    for (const vvn of vvns) {
      const arrival = vvn.estimatedArrival ?? vvn.EstimatedArrival;
      const targetDate = new Date(arrival).toISOString().slice(0, 10);

      if (fromDate && new Date(arrival) < fromDate) continue;
      if (toDate && new Date(arrival) > toDate) continue;

      const hasPlan = plans.some(p =>
        (p.targetDate || '').slice(0, 10) === targetDate &&
        (p.operations || []).some(op =>
          (op.vesselId && String(op.vesselId) === String(vvn.vesselId ?? vvn.VesselId)) ||
          (op.vesselName && op.vesselName.toLowerCase() === String(vvn.vesselName ?? vvn.VesselName).toLowerCase())
        )
      );

      if (!hasPlan) {
        vvnsWithoutPlans.push({
          vvnId: vvn.id ?? vvn.Id,
          vesselId: vvn.vesselId ?? vvn.VesselId,
          vesselName: vvn.vesselName ?? vvn.VesselName,
          estimatedArrival: arrival,
          estimatedDeparture: vvn.estimatedDeparture ?? vvn.EstimatedDeparture,
          targetDate,
          status: vvn.status ?? vvn.Status,
          preferredDockId: vvn.preferredDockId ?? vvn.PreferredDockId
        });
      }
    }

    vvnsWithoutPlans.sort((a, b) => a.targetDate.localeCompare(b.targetDate) || new Date(a.estimatedArrival) - new Date(b.estimatedArrival));
    res.json(vvnsWithoutPlans);
  } catch (err) {
    const message = err.response?.data?.message || err.message || 'Failed to retrieve VVNs without plans';
    res.status(500).json({ message, error: err.response?.data || err.message });
  }
}
