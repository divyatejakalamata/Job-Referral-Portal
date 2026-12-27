# Job Referral Portal – API Documentation

## Base URL

`http://localhost:5001/api`

## 1. Authentication APIs

### Register User
- **Method:** POST
- **Endpoint:** `/auth/register`
- **Purpose:** Register a candidate or employee.

Request Body:
```json
{
  "name": "Test Candidate",
  "email": "candidate@example.com",
  "password": "TestPass123!",
  "role": "candidate"
}
```

### Login User
- **Method:** POST
- **Endpoint:** `/auth/login`
- **Purpose:** Authenticate a user and receive a JWT token.

Request Body:
```json
{
  "email": "candidate@example.com",
  "password": "TestPass123!"
}
```

## 2. Job APIs

### Get All Jobs
- **Method:** GET
- **Endpoint:** `/jobs`
- **Purpose:** Display available jobs.

### Create Job
- **Method:** POST
- **Endpoint:** `/jobs`
- **Access:** Recruiter only.
- **Purpose:** Publish a new job.

Request Body:
```json
{
  "title": "Python Developer Intern",
  "company": "ComputePool Solutions",
  "location": "Hyderabad",
  "description": "Looking for students with Python skills.",
  "employment_type": "Internship"
}
```

## 3. Application APIs

### Apply for Job
- **Method:** POST
- **Endpoint:** `/applications`
- **Access:** Candidate only.
- **Purpose:** Submit a job application.

Request Body:
```json
{
  "job_id": 1,
  "resume_url": "https://example.com/resume.pdf",
  "cover_note": "I am interested in this position."
}
```

### View My Applications
- **Method:** GET
- **Endpoint:** `/applications/mine`
- **Access:** Candidate only.

### View All Applications
- **Method:** GET
- **Endpoint:** `/applications/all`
- **Access:** Recruiter only.

### Update Application Status
- **Method:** PATCH
- **Endpoint:** `/applications/:id/status`
- **Access:** Recruiter only.

Request Body:
```json
{
  "status": "Shortlisted"
}
```

Supported statuses: Applied, Under Review, Shortlisted, Rejected, Hired.

## 4. Referral APIs

### Submit Referral
- **Method:** POST
- **Endpoint:** `/referrals`
- **Access:** Employee only.

Request Body:
```json
{
  "job_id": 1,
  "candidate_name": "Rahul Kumar",
  "candidate_email": "rahul@example.com",
  "resume_url": "https://example.com/resume.pdf",
  "note": "Recommended for this internship."
}
```

### View Referral History
- **Method:** GET
- **Endpoint:** `/referrals/mine`
- **Access:** Employee only.

## 5. Interview APIs

### Schedule Interview
- **Method:** POST
- **Endpoint:** `/interviews`
- **Access:** Recruiter only.

Request Body:
```json
{
  "application_id": 1,
  "scheduled_at": "2027-01-05T10:00:00Z",
  "meeting_link": "https://meet.google.com/example",
  "notes": "Technical interview."
}
```

### View My Interviews
- **Method:** GET
- **Endpoint:** `/interviews/mine`
- **Access:** Candidate or recruiter.

## Authentication

Protected endpoints require a JWT token.

In Postman:
1. Open the Authorization tab.
2. Select Bearer Token.
3. Enter the token received from login.

## Common HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Request successful |
| 201 | Resource created |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Access forbidden |
| 404 | Resource not found |
| 409 | Duplicate application or account |

## Testing

The APIs were tested using Postman, including registration, login, job creation, job applications, duplicate application prevention, referrals, application status updates, and interview scheduling.