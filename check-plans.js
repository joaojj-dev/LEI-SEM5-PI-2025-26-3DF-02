print("=== Checking plans in date range 2025-12-17 to 2025-12-19 ===");

const count = db.operationplans.find({ 
  targetDate: { $gte: "2025-12-17", $lte: "2025-12-19" }, 
  status: { $nin: ["Draft", "Cancelled"] } 
}).count();

print("Found " + count + " confirmed/saved plans");

print("\n=== Plan details ===");
db.operationplans.find({ 
  targetDate: { $gte: "2025-12-17", $lte: "2025-12-19" }, 
  status: { $nin: ["Draft", "Cancelled"] } 
}, {
  planName: 1,
  targetDate: 1,
  status: 1,
  operations: 1
}).forEach(plan => {
  print("\nPlan: " + plan.planName);
  print("Date: " + plan.targetDate);
  print("Status: " + plan.status);
  print("Operations: " + plan.operations.length);
  
  if (plan.operations.length > 0) {
    plan.operations.forEach((op, idx) => {
      print("  Op " + (idx+1) + ": " + 
            "Crane=" + (op.craneId || "N/A") + 
            ", Dock=" + (op.dockId || "N/A") + 
            ", Start=" + op.startTime + 
            ", End=" + op.endTime);
    });
  }
});

