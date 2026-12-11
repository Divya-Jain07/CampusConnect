# Campus Connect

A student support platform for one campus: describe a concern, get routed to the right team,
review the recommendation, attach documents and follow every update.

Built with React, Vite, Tailwind CSS and Lucide icons. All data stays in this browser.

## Local accounts

| Role | Username | Password |
| --- | --- | --- |
| Student (Shanmukeswara Reddy) | `shanmukeswara` | `campus123` |
| Staff (Support Coordinator) | `support` | `campus123` |

The sign-in screen also shows these details and can fill them for you. This is a local
demonstration account system. It is not production-grade authentication.

## Student sections

- **Home**: welcome for Shanmukeswara Reddy, request statistics, recent requests, notifications,
  recent activity and quick support categories. All numbers come from saved requests.
- **My Requests**: full list with search, category, priority and status filters and full details.
- **Tracking**: request ID search, four-step progress with dates, latest student-visible update,
  attachments and activity history.
- **Resources**: support guides, FAQs and the 12-department directory. No phone numbers or email
  addresses are invented.
- **Settings**: profile, notification preferences, privacy notes, clear local data and log out.

The **Smart Support Assistant** is opened from the Get Support button. It runs a safety check
first, then classifies the concern, asks relevant follow-up questions, shows the recommended
category, priority and department for review, and accepts up to three optional documents.

## Staff workspace

Request statistics, search, status, priority and department filters, urgent-only view, full
request details, attachment viewing, status updates, student-visible updates, internal notes and
activity history. Internal notes never appear in the student interface.

## Data

- **IndexedDB** (`campus-connect`): requests, attachments and the legacy import marker.
- **LocalStorage**: session, notification preferences and read markers.
- Older requests saved under `campus-connect.requests.v1` are imported once, without deleting the
  original key.

Everything is handled by `src/services/store.js`. Components do not touch LocalStorage or
IndexedDB directly.

## Classification and triage

- `src/utils/classify.js` matches words to one of 12 departments.
- `src/utils/triage.js` owns the safety check, follow-up questions and priority rules.

Routing is transparent keyword matching. It is not an AI model and not a clinical assessment.
Urgent safety answers take precedence and show emergency guidance.

## Commands

```bash
npm install
npm run dev      # http://127.0.0.1:5173
npm run build
npm run preview
```

## Limits

- Requests, attachments and accounts are stored in this browser only. They are not encrypted and
  are not shared between devices or people.
- The local sign-in separates student and staff views; it does not secure data against someone
  with access to the device.
- No backend, email, SMS, payments or analytics are used.
- Emergency services must be contacted directly. Campus Connect does not contact them.
