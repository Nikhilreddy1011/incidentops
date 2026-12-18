### Task 1: Incident data model
- **Asked Code0:** Generate a Mongoose schema for incidents with severity/status enums and an embedded updates timeline
- **It produced:** A working schema with a nested updateSchema, enums and timestamps
- **I changed / verified:** Added custom validation messages, trimmed all text fields, added a maxlength on update messages, and added a compound index on status + severity for filtering. Verified Date.now is passed as a function reference.
- **Outcome:** Final Incident model in server/src/models/Incident.js