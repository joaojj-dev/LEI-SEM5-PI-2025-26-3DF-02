export function computeSummary(vve) {
  const minutesBetween = (start, end) => {
    if (!start || !end) return null;
    const s = new Date(start).getTime();
    const e = new Date(end).getTime();
    if (Number.isNaN(s) || Number.isNaN(e)) return null;
    return Math.round(((e - s) / 60000) * 10) / 10;
  };

  return {
    totalTurnaroundMinutes: minutesBetween(vve.actualArrival, vve.actualPortDeparture || vve.actualDeparture),
    berthOccupancyMinutes: minutesBetween(vve.actualBerthTime || vve.berthTime, vve.actualUnberthTime),
    waitingForBerthMinutes: minutesBetween(vve.actualArrival, vve.actualBerthTime || vve.berthTime),
    arrivalDelayMinutes: minutesBetween(vve.plannedArrival, vve.actualArrival),
    departureDelayMinutes: minutesBetween(vve.plannedDeparture, vve.actualPortDeparture || vve.actualDeparture),
    operationsDelayMinutes: calculateOperationsDelay(vve.executedOperations)
  };
}

export function calculateOperationsDelay(ops) {
  if (!ops || ops.length === 0) return 0;
  const delays = [];
  ops.forEach(op => {
    if (op.delayMinutes !== undefined && op.delayMinutes !== null) {
      delays.push(op.delayMinutes);
    } else if (op.plannedEndTime && op.actualEndTime) {
      const planned = new Date(op.plannedEndTime).getTime();
      const actual = new Date(op.actualEndTime).getTime();
      if (!Number.isNaN(planned) && !Number.isNaN(actual)) {
        delays.push(Math.round(((actual - planned) / 60000) * 10) / 10);
      }
    }
  });
  if (!delays.length) return 0;
  const avg = delays.reduce((acc, v) => acc + v, 0) / delays.length;
  return Math.round(avg * 10) / 10;
}
