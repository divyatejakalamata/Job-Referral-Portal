# Technical Note – Job Referral Portal

## 1. Duplicate Application Prevention

The Job Referral Portal prevents candidates from applying more than once for the same job.

- When a candidate applies, the backend checks whether an application already exists for that candidate and job.
- If an application already exists, the API returns a `409 Conflict` response.
- The candidate receives the message: "You have already applied for this job."
- This prevents duplicate application records in the database.

**Testing:** I tested this feature by applying for the same job twice. The first application was successful, while the second application was rejected.

## 2. Candidate Data Privacy and Security

The portal uses authentication and role-based access control to protect candidate information.

- Users must log in with valid credentials.
- Passwords are stored as hashed values rather than plain text.
- JWT tokens are used to authenticate API requests.
- Candidates can view their own application history and interview details.
- Employees can submit referrals and view their own referral history.
- Recruiters can view applications for jobs they created and update application statuses.
- Backend authorization checks prevent unauthorized users from accessing restricted features.

**Resume privacy:** Resume links are handled through authenticated application APIs. Access to the application information is restricted according to user roles.

## 3. Conclusion

These security measures help prevent duplicate applications and protect candidate information. The system provides separate access for candidates, employees, and recruiters.