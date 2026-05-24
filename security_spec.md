# Security Specification - Ambassador Boutique

## 1. Data Invariants
- A **Product** must have a name, description, price (>= 0), and at least one image.
- **imageUrls** must be a list of strings, each capped at 1.2MB total payload (effectively managed by client-side compression).
- **Admins** can only be created by existing 'manager' level admins.
- **SiteContent** sections (hero, about, contact) are strictly structured and only editable by admins.

## 2. The "Dirty Dozen" Payloads (Red Team Test Cases)
1.  **Identity Spoofing**: Attempting to create an admin record with a fake UID.
2.  **Price Poisoning**: Setting a product price to -100 or "FREE".
3.  **Shadow Fields**: Adding `isVerifiedAdmin: true` to a standard product document.
4.  **Resource Exhaustion**: Sending a 10MB base64 string in `imageUrls`.
5.  **Relational Orphan**: Creating a product with a non-existent category.
6.  **Privilege Escalation**: A 'staff' role attempting to delete a 'manager'.
7.  **Unauthenticated Write**: Posting a product without a valid JWT.
8.  **Bulk Scrape**: Querying all admins without being an admin.
9.  **Terminal State Bypass**: (N/A for this app currently, but good to have for orders).
10. **ID Injection**: Using `../` or special characters in a product ID.
11. **Timestamp Spoofing**: Sending a `createdAt` from 1970.
12. **Content Injection**: Injecting malicious scripts into the `about` markdown section (mitigated by rules & sanitization).

## 3. Conflict Report
| Collection | Identity Spoofing | State Shortcutting | Resource Poisoning |
| :--- | :--- | :--- | :--- |
| products | Blocked by `request.auth.uid` check | N/A | Blocked by string `.size()` checks |
| admins | Blocked by `isAdmin()` requirement | N/A | Blocked by role enum check |
| siteContent | Blocked by `isAdmin()` requirement | N/A | Blocked by structure validation |
