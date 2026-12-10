CAMPUSFIND — FRONT-END DEMO

Files:
- index.html: page structure and modals
- style.css: light-colour glassmorphism design and responsive layout
- script.js: demo account flow, item posting, image preview, search and filters
- item.html: separate full item-details page
- item.js: item details, large image, uploader contact details and listing removal

HOW TO RUN
1. Extract the ZIP into a folder.
2. Open the folder in VS Code.
3. Install the "Live Server" extension if you do not have it.
4. Right-click index.html -> Open with Live Server.
5. Create a demo account using sample details, then post a found item.
6. Search the listing and click its card. It opens a separate item page with a large photo, full description, location, date and finder contact details.
7. Log in to view the finder’s college ID, phone and email. Use the same browser for this demo.

IMPORTANT LIMITATION
This is a front-end-only demonstration. Accounts and item listings are stored in localStorage in the current browser, and the current login session is stored in sessionStorage. Other students on other devices/browsers will NOT see the listings. It does not verify college IDs, and passwords are not securely stored. Contact details are visible only after login in this demo, but browser storage is not secure. Do not enter real passwords or sensitive personal data.

For a real college-wide website, connect a secure backend/database (for example Firebase or Supabase), use proper authentication, store photos in cloud storage, hash credentials, validate college email/ID, add reporting/moderation, and obtain college approval before publishing student phone numbers. Prefer an in-app contact request or masked contact flow rather than exposing everyone's phone number publicly.
