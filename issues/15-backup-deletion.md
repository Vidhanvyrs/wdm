# Implement encrypted backup, restore, and deletion controls

Phase: 3
Area: security
Priority: P1

## Outcome and acceptance checks

Support recoverable local financial records without silently uploading raw messages or statements. Define source retention, deletion tombstones, reprocessing, restore compatibility, and optional app-lock behavior before implementation.

- [ ] Export encrypted backups and restore records, account scopes, source links, and corrections without duplicates.
- [ ] Verify wrong credentials, corrupt/interrupted restore, version compatibility, and recovery after failure.
- [ ] Implement record and app-data deletion with explicit confirmation and prevent deleted evidence from silently recreating records.
- [ ] Clarify external backup deletion and user-controlled retention. Verify app locking and sensitive notification behavior if included.

## Dependencies

- `protected-ledger`
- `reconciliation`
