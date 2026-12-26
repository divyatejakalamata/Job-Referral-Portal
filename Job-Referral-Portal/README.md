# ComputePool Solutions – Job Referral & Recruitment Portal

## Project Overview
The Job Referral & Recruitment Portal is a full-stack application that connects candidates, employees, and recruiters. Candidates can explore job opportunities and apply. Employees can refer suitable candidates. Recruiters can create jobs, review applications, update application statuses, and schedule interviews.

## Technologies Used

### Frontend
- React Native
- Expo
- JavaScript

### Backend
- Node.js
- Express.js
- REST APIs
- JWT Authentication
- bcrypt

### Database
- PostgreSQL
- Supabase

### Development Tools
- Visual Studio Code
- Postman
- Git and GitHub

## User Roles and Features

### 1. Candidate
- Register and log in.
- View available jobs.
- Apply for jobs.
- Submit resume links and cover notes.
- View application history.
- View application status.
- View scheduled interviews.

### 2. Employee
- Log in.
- View available jobs.
- Refer candidates for jobs.
- Submit candidate details and resume links.
- View referral history.

### 3. Recruiter
- Log in.
- Create and publish jobs.
- View candidate applications.
- Review candidate details.
- Update application statuses.
- Schedule interviews.

## Database Tables
1. users
2. candidate_profiles
3. jobs
4. applications
5. referrals
6. interview_schedules

## Project Structure

```text
Job-Referral-Portal/
├── backend/
│   ├── src/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── db.js
│   │   └── server.js
│   ├── .env.example
│   └── package.json
├── database/
│   └── schema.sql
├── frontend/
│   ├── App.js
│   ├── app.json
│   └── package.json
└