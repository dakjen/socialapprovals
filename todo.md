I'll implement the approver's view. This involves:
1.  Using `useSession` to get the current user's role in `src/app/portal/instagram/page.tsx`.
2.  Modifying the `fetchPosts` function in `src/app/portal/instagram/page.tsx` to filter posts based on the approver's ID and post status.
3.  Adding "Approve" and "Reject" buttons for approvers in `src/app/portal/instagram/page.tsx`.
4.  Adding new API endpoints or modifying existing ones to handle the approval/rejection logic.