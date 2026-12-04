# Process financial sources on the device by default

Bank messages and statements contain financial details beyond what spending insights need. Parse these sources on the device by default, and require a separate, explicit choice before sending raw sources to a server. Initial AI insights may use summarized spending data only with separate consent for off-device processing.

This boundary favors privacy over the convenience of centralized parsing and unrestricted cloud AI analysis. It must guide ingestion and AI integration from the start; changing it later would change what users have trusted the app to keep on their devices. The precise summary fields remain to be agreed during design.

Application code calculates totals and comparisons. AI explains those results and proposes drafts; changes to transaction records require user confirmation by default. Users may opt into automatic application through settings; the permitted changes and recovery behavior remain to be agreed before implementation. Numerical claims must be traceable to recorded data, imported text is treated as data rather than instructions, and missing coverage or uncertainty must be disclosed. Unusual spending is not proof of fraud. Users can disable cloud AI without losing spend management.
