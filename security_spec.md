# Security Specification: Reseller Nexus

## Data Invariants
1. A Reseller document must have a valid tier and status.
2. An InventoryItem must belong to a Reseller and have a non-negative quantity.
3. An Order must be linked to a valid Reseller ID.
4. Users can only read/write their own Reseller profile and sub-collections (unless they are admins).
5. Admins have full access.

## The Dirty Dozen Payloads (Targeting /resellers/{resellerId})

1. **Identity Spoofing**: Attempt to create a reseller profile with a `resellerId` that doesn't match `request.auth.uid`.
2. **Tier Escalation**: A regular reseller attempting to update their own `tier` from "Silver" to "Platinum".
3. **Ghost Field Injection**: Adding `isVerified: true` or `isAdmin: true` to a reseller document.
4. **Invalid Enum**: Setting `status` to "GodMode".
5. **Negative Inventory**: Updating an inventory item with `quantity: -100`.
6. **Orphaned Order**: Creating an order in `resellers/somebody-else/orders`.
7. **Junk ID Poisoning**: Creating a reseller with a 2KB string as the ID.
8. **PII Breach**: Unauthenticated user attempting to list all resellers.
9. **Timestamp Spoofing**: Setting `createdAt` to a date in the past during creation.
10. **Immutable Field Write**: Attempting to change `createdAt` during an update.
11. **Type Poisoning**: Setting `totalAmount` in an order to a string "expensive".
12. **Status Shortcut**: A reseller setting their own order status directly to "Delivered".

## Test Runner (Logic Verification)
A `firestore.rules.test.ts` would verify these scenarios. For now, I will ensure the Rules logic addresses these.
