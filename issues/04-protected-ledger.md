# Protect local financial storage and define processing ownership

Phase: 1
Area: security
Priority: P0

## Outcome and acceptance checks

Current financial records are unencrypted development data separated by user ID. Design and implement the storage boundary before ingesting real bank evidence. A serial queue in one JavaScript instance is not sufficient for native/background writers.

- [ ] Choose and justify encrypted persistence, key handling, schema versioning, and user isolation on Android.
- [ ] Establish one durable write owner or a transactional handoff between native ingestion and JavaScript processing.
- [ ] Verify restart, partial-write failure, schema migration, session switching, and safe retry without losing corrections.
- [ ] Keep legacy shared samples separate; define an explicit migration or disposal path. Never attach them automatically to a verified user.

## Dependencies

- `android-baseline`
