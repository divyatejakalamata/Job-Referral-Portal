erDiagram
    USERS ||--o| CANDIDATE_PROFILES : has
    USERS ||--o{ JOBS : creates
    USERS ||--o{ APPLICATIONS : applies
    JOBS ||--o{ APPLICATIONS : receives
    USERS ||--o{ REFERRALS : refers
    JOBS ||--o{ REFERRALS : receives
    APPLICATIONS ||--o{ INTERVIEW_SCHEDULES : schedules

    USERS {
        int id PK
        string name
        string email
        string password_hash
        string role
    }

    CANDIDATE_PROFILES {
        int id PK
        int user_id FK
        string resume_url
    }

    JOBS {
        int id PK
        int recruiter_id FK
        string title
        string company
        string location
    }

    APPLICATIONS {
        int id PK
        int candidate_id FK
        int job_id FK
        string status
    }

    REFERRALS {
        int id PK
        int employee_id FK
        int job_id FK
        string candidate_name
        string candidate_email
    }

    INTERVIEW_SCHEDULES {
        int id PK
        int application_id FK
        datetime scheduled_at
        string meeting_link
    }