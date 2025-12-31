db.operationplans.updateMany(
  { targetDate: "2025-12-18" },
  { $set: { status: "Confirmed" } }
);

print("Updated plans for 2025-12-18");

db.operationplans.find({ targetDate: "2025-12-18" }, { planName: 1, status: 1, targetDate: 1 }).forEach(printjson);

