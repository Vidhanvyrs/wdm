# Separate payment time from detection time and preserve corrections

Use payment time to assign spending to daily, weekly, and monthly periods. Preserve message receipt time, first read time, and ledger creation time independently so delayed delivery or historical message scanning cannot turn yesterday's purchase into today's spending. Unknown payment times remain visible for review and are excluded from period totals.

Preserve original extracted values and append user corrections with before/after values and edit time. Re-reading the same source must not create another financial record or overwrite a correction. Matching distinct sources that describe the same payment remains a separate reconciliation task.
