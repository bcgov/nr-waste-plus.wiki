# Error G409 - Conflict

## Overview

The G409 error indicates that the request conflicts with the current state of the target resource. This error is commonly returned when there's a collision or inconsistency that prevents the request from being completed. Examples include attempting to create a resource that already exists, updating a resource that has been modified by another process (optimistic locking failure), or performing an operation that violates business rules or data integrity constraints.

## Common Causes

- **Duplicate resource creation**: Attempting to create a record with a unique identifier that already exists
- **Concurrent modification**: Two users or processes trying to update the same resource simultaneously
- **Version mismatch**: The resource has been updated since it was retrieved (optimistic locking)
- **Business rule violation**: Operation conflicts with current business state (e.g., deleting a resource that has dependencies)
- **State transition errors**: Attempting invalid state changes (e.g., activating an already active item)
- **Unique constraint violations**: Trying to save data that violates database unique constraints
- **Resource relationship conflicts**: Operation would break referential integrity

## How to Diagnose

1. Review the error message for specific conflict details
2. Check if the resource already exists in the system
3. Verify the resource version or timestamp matches the current state
4. Examine concurrent operations that might be affecting the same resource
5. Review business rules that might prevent the operation
6. Check database constraints and relationships
7. Inspect logs for related concurrent transactions
8. Verify the resource state before attempting the operation

## Resolution Steps

1. **Refresh resource state**: Retrieve the latest version of the resource
2. **Merge changes**: Combine local changes with current server state
3. **Retry with updated data**: Re-attempt the operation with refreshed information
4. **Resolve duplicates**: Use existing resource instead of creating a new one
5. **Handle version conflicts**: Implement conflict resolution strategy (merge, overwrite, or user decision)
6. **Check dependencies**: Resolve or remove resource dependencies before deletion
7. **Update unique identifiers**: Use different values for unique fields
8. **Implement pessimistic locking**: Lock resources during updates if conflicts are frequent

## Prevention

- Implement optimistic locking with version numbers or timestamps
- Add unique constraint checks before creation attempts
- Provide conflict resolution UI for users to handle conflicts
- Use idempotent operations where possible
- Implement proper transaction management
- Add validation for business rule conflicts before submission
- Show real-time conflict warnings to users
- Implement distributed locking for critical operations
- Add clear error messages explaining the conflict and suggesting resolutions
