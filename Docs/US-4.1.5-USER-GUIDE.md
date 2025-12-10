# 🚀 Quick Start Guide - US 4.1.5: Identify Missing Plans

## What This Feature Does

This feature helps Logistics Operators quickly identify which Vessel Visit Notifications (VVNs) don't have Operation Plans yet, and regenerate plans for entire days with one click.

---

## 📍 How to Access

1. Navigate to **Operations & Execution** section
2. Click on **Operation Plans**
3. Select the **Missing Plans** tab

---

## 🔍 Viewing Missing Plans

### What You'll See:
- VVNs grouped by target date
- For each VVN:
  - VVN ID (e.g., VVN-123)
  - Vessel name and ID
  - Estimated arrival and departure times
  - Current status (Approved, Accepted, etc.)
  - Preferred dock

### Interpretation:
- If the list is **empty**: ✅ All VVNs have operation plans!
- If there are entries: ⚠️ These vessels need planning

---

## 🔄 Regenerating Plans for a Day

### When to Use:
- When multiple VVNs are missing plans for the same day
- When you want to regenerate all plans for a day with a different algorithm
- After VVN changes require replanning

### Steps:

#### 1. Click "Regenerate Plans for This Date"
Click the blue button next to the date you want to replan.

#### 2. Read the Warning
⚠️ **IMPORTANT**: The system will warn you:
> "Regenerating plans will **overwrite all existing plans** for [date]. This action cannot be undone."

Make sure you want to proceed!

#### 3. Select Algorithm
Choose one of:

- **Auto-Select (Recommended)** 🌟
  - System picks the best algorithm automatically
  - Good default choice

- **EDD-Based Optimal**
  - Highest quality schedule
  - Slower for large datasets
  - Best for critical days

- **FCFS Greedy**
  - Fastest response
  - Good enough for most cases
  - Use for quick planning

- **Multi-Crane Adaptive**
  - Uses multiple cranes intelligently
  - Reduces delays when beneficial
  - Good for busy ports

- **Genetic Algorithm**
  - Most flexible
  - Requires parameter tuning
  - Best for complex scenarios

#### 4. Configure Genetic Parameters (if selected)
If you choose Genetic Algorithm, set:
- **Population Size**: 40-100 (higher = better quality, slower)
- **Generations**: 50-150 (more = better solutions)
- **Mutation Rate**: 0.05-0.15 (0.1 is good default)
- **Crossover Rate**: 0.7-0.9 (0.8 is good default)

#### 5. Confirm
Click **"Confirm & Regenerate"**

#### 6. Wait
🔄 The system will:
1. Delete old plans for that day
2. Call the Planning API
3. Generate new schedules
4. Save the new plan

This takes 5-30 seconds depending on complexity.

#### 7. Success!
✅ You'll see:
- "Successfully regenerated plans for [date]"
- How many old plans were deleted
- The new plan details

The page will automatically refresh to show updated data.

---

## 💡 Best Practices

### DO:
✅ Check Missing Plans regularly (daily or after VVN approvals)  
✅ Use Auto-Select for routine planning  
✅ Regenerate during off-peak hours if possible  
✅ Verify the new plan after regeneration (check "All Plans" tab)  
✅ Communicate with team before regenerating busy days  

### DON'T:
❌ Regenerate without reading the warning  
❌ Regenerate during active operations  
❌ Ignore the Missing Plans list for too long  
❌ Use Genetic Algorithm without understanding parameters  
❌ Regenerate multiple times unnecessarily  

---

## 🛠️ Troubleshooting

### "Failed to load VVNs without plans"
**Cause**: WebApi is down or not responding  
**Solution**: Check WebApi service status, try refreshing the page

### "Planning API failed"
**Cause**: Planning service unavailable or Prolog error  
**Solution**: Check Planning API logs, verify VVN data quality

### "No operations to schedule for this date"
**Cause**: No approved VVNs for the selected date  
**Solution**: Verify VVN statuses in the main system

### Regeneration takes too long
**Cause**: Complex schedule or high time limit  
**Solution**: Use "greedy" algorithm for faster results, or reduce genetic parameters

### Plans still showing after regeneration
**Cause**: Page not refreshed  
**Solution**: The page auto-refreshes, but you can manually click "Search" on All Plans tab

---

## 📊 What Gets Recorded

Every regeneration creates an audit trail:

- **Who**: Your username
- **When**: Exact timestamp
- **What**: Which algorithm was used
- **Why**: Stored in plan notes as "Regenerated using [algorithm]"

This helps track planning decisions over time.

---

## 🎯 Real-World Example

### Scenario:
You receive 3 new VVN approvals for December 15th:
- MSC Magnifica
- Maersk Boston
- CMA CGM Liberty

### Steps:
1. Navigate to **Operation Plans → Missing Plans**
2. See all 3 VVNs listed under "December 15, 2025"
3. Click **"Regenerate Plans for This Date"**
4. Select **"Auto-Select"** (recommended)
5. Read warning: "Will overwrite all plans for December 15"
6. Click **"Confirm & Regenerate"**
7. Wait ~10 seconds
8. Success! ✅ "Successfully regenerated plan. Deleted 0 old plans."
9. Go to **All Plans** tab to verify the new schedule
10. Check the plan details to see which docks/cranes assigned

---

## ⚡ Keyboard Shortcuts

None currently, but you can:
- Use **Tab** to navigate form fields
- **Enter** to submit filters
- **Esc** to close modal

---

## 🔒 Required Permissions

You need one of these roles:
- `admin`
- `portauthorityofficer`
- `logisticsoperator`

Without proper permissions, you'll see "Unauthorized" or buttons will be disabled.

---

## 📞 Support

If you encounter issues:
1. Check this guide first
2. Verify all services are running (WebApi, Planning API, OEM Backend)
3. Check browser console for errors (F12)
4. Contact system administrator with:
   - Date you tried to regenerate
   - Error message (if any)
   - Your username
   - Browser used

---

**Last Updated**: December 10, 2025  
**Version**: 1.0  
**Feature**: US 4.1.5 - Identify Missing Plans

