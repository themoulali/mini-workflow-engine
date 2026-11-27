# Test Plan

| Scenario | Expected result |
|---|---|
| Create valid task | 201, task and CREATED activity persisted |
| Title shorter than two characters | 400 validation error |
| Read missing task | 404 |
| Change status | Task updated and STATUS_CHANGED activity persisted |
| Filter by priority | Only matching rows returned |
| Paginate | Page size and total metadata are correct |
| Delete task | Task removed and DELETED activity retained |
| Invalid status transition | 422 and no mutation committed |

Run with `npm test`.
