
import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  Pressable,
  ScrollView,
  StyleSheet,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';

const API_URL = 'http://localhost:5001/api';

export default function App() {
  const [screen, setScreen] = useState('home');
  const [role, setRole] = useState('candidate');

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [token, setToken] = useState('');

  const [jobs, setJobs] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [recruiterApplications, setRecruiterApplications] = useState([]);
  const [referrals, setReferrals] = useState([]);

  const [candidateName, setCandidateName] = useState('');
  const [candidateEmail, setCandidateEmail] = useState('');
  const [referralResume, setReferralResume] = useState('');
  const [referralNote, setReferralNote] = useState('');
  const [selectedJob, setSelectedJob] = useState('1');

  const [resumeUrl, setResumeUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');

  const [jobTitle, setJobTitle] = useState('');
  const [jobCompany, setJobCompany] = useState('ComputePool Solutions');
  const [jobLocation, setJobLocation] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [employmentType, setEmploymentType] = useState('Internship');

  const [message, setMessage] = useState(
    'Choose a role and register or log in to get started.'
  );

  async function loadDashboard(authToken, userRole) {
    try {
      const headers = {
        Authorization: `Bearer ${authToken}`,
      };

      const jobResponse = await fetch(`${API_URL}/jobs`);

      if (!jobResponse.ok) {
        throw new Error('Could not load jobs.');
      }

      setJobs(await jobResponse.json());

      if (userRole === 'recruiter') {
        const response = await fetch(
          `${API_URL}/applications/all`,
          { headers }
        );

        if (!response.ok) {
          throw new Error('Could not load recruiter applications.');
        }

        setRecruiterApplications(await response.json());
      } else if (userRole === 'candidate') {
        const [appResponse, interviewResponse] = await Promise.all([
          fetch(`${API_URL}/applications/mine`, { headers }),
          fetch(`${API_URL}/interviews/mine`, { headers }),
        ]);

        if (!appResponse.ok || !interviewResponse.ok) {
          throw new Error('Could not load candidate information.');
        }

        setApplications(await appResponse.json());
        setInterviews(await interviewResponse.json());
      } else if (userRole === 'employee') {
        const response = await fetch(
          `${API_URL}/referrals/mine`,
          { headers }
        );

        if (!response.ok) {
          throw new Error('Could not load referral history.');
        }

        setReferrals(await response.json());
      }
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submit(path) {
    try {
      const response = await fetch(`${API_URL}/auth/${path}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(
          path === 'register'
            ? { name, email, password, role }
            : { email, password }
        ),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Request failed.');
      }

      setToken(data.token);
      setRole(data.user.role);
      setMessage(
        `Welcome ${data.user.name}! Signed in as ${data.user.role}.`
      );

      setScreen('dashboard');
      await loadDashboard(data.token, data.user.role);
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function applyForJob(jobId) {
    try {
      const response = await fetch(`${API_URL}/applications`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          job_id: jobId,
          resume_url: resumeUrl,
          cover_note: coverNote,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Application failed.');
      }

      setMessage('Application submitted successfully!');
      await loadDashboard(token, 'candidate');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function updateApplicationStatus(applicationId, status) {
    try {
      const response = await fetch(
        `${API_URL}/applications/${applicationId}/status`,
        {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ status }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Status update failed.');
      }

      setMessage(`Application updated to ${status}.`);
      await loadDashboard(token, 'recruiter');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function submitReferral() {
    try {
      const response = await fetch(`${API_URL}/referrals`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          job_id: Number(selectedJob),
          candidate_name: candidateName,
          candidate_email: candidateEmail,
          resume_url: referralResume,
          note: referralNote,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Referral submission failed.');
      }

      setMessage('Candidate referral submitted successfully!');
      setCandidateName('');
      setCandidateEmail('');
      setReferralResume('');
      setReferralNote('');

      await loadDashboard(token, 'employee');
    } catch (error) {
      setMessage(error.message);
    }
  }

  async function createJob() {
    try {
      if (!jobTitle.trim() || !jobCompany.trim() || !jobDescription.trim()) {
        setMessage('Please enter job title, company and description.');
        return;
      }

      const response = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          title: jobTitle,
          company: jobCompany,
          location: jobLocation,
          description: jobDescription,
          employment_type: employmentType,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Could not create job.');
      }

      setMessage('New job created successfully!');
      setJobTitle('');
      setJobCompany('ComputePool Solutions');
      setJobLocation('');
      setJobDescription('');
      setEmploymentType('Internship');

      await loadDashboard(token, 'recruiter');
    } catch (error) {
      setMessage(error.message);
    }
  }

  function logout() {
    setToken('');
    setScreen('home');
    setEmail('');
    setPassword('');
    setMessage('You have logged out.');
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.eyebrow}>COMPUTEPOOL SOLUTIONS</Text>
        <Text style={styles.title}>Job Referral Portal</Text>
        <Text style={styles.subtitle}>
          Find opportunities. Refer talent. Build careers.
        </Text>

        <View style={styles.card}>

          {screen === 'dashboard' && role === 'candidate' ? (
            <>
              <Text style={styles.heading}>Candidate Dashboard</Text>
              <Text style={styles.body}>{message}</Text>

              <Text style={styles.section}>Available Jobs</Text>

              {jobs.length === 0 ? (
                <Text>No jobs available.</Text>
              ) : (
                jobs.map(job => (
                  <View key={job.id} style={styles.jobCard}>
                    <Text style={styles.heading}>{job.title}</Text>
                    <Text>{job.company}</Text>
                    <Text>{job.location || 'Location not specified'}</Text>
                    <Text>{job.description}</Text>

                    <TextInput
                      style={styles.input}
                      placeholder="Your resume URL"
                      value={resumeUrl}
                      onChangeText={setResumeUrl}
                    />

                    <TextInput
                      style={styles.input}
                      placeholder="Cover note"
                      value={coverNote}
                      onChangeText={setCoverNote}
                    />

                    <Pressable
                      style={styles.button}
                      onPress={() => applyForJob(job.id)}
                    >
                      <Text style={styles.buttonText}>Apply Now</Text>
                    </Pressable>
                  </View>
                ))
              )}

              <Text style={styles.section}>My Applications</Text>

              {applications.map(app => (
                <View key={app.id} style={styles.jobCard}>
                  <Text>{app.title} - {app.company}</Text>
                  <Text>Status: {app.status}</Text>
                </View>
              ))}

              <Text style={styles.section}>My Interviews</Text>

              {interviews.map(item => (
                <View key={item.id} style={styles.jobCard}>
                  <Text>{item.job_title}</Text>
                  <Text>
                    {new Date(item.scheduled_at).toLocaleString()}
                  </Text>
                  <Text>{item.meeting_link}</Text>
                </View>
              ))}

              <Pressable style={styles.outlineButton} onPress={logout}>
                <Text style={styles.outlineText}>Log out</Text>
              </Pressable>
            </>

          ) : screen === 'dashboard' && role === 'recruiter' ? (
            <>
              <Text style={styles.heading}>Recruiter Dashboard</Text>
              <Text style={styles.body}>{message}</Text>

              <Text style={styles.section}>Create New Job</Text>

              <TextInput
                style={styles.input}
                placeholder="Job title"
                value={jobTitle}
                onChangeText={setJobTitle}
              />

              <TextInput
                style={styles.input}
                placeholder="Company name"
                value={jobCompany}
                onChangeText={setJobCompany}
              />

              <TextInput
                style={styles.input}
                placeholder="Job location"
                value={jobLocation}
                onChangeText={setJobLocation}
              />

              <TextInput
                style={styles.input}
                placeholder="Job description"
                value={jobDescription}
                onChangeText={setJobDescription}
                multiline
              />

              <Text style={styles.label}>Employment Type</Text>

              {['Internship', 'Full-time', 'Part-time', 'Contract'].map(type => (
                <Pressable
                  key={type}
                  style={[
                    styles.outlineButton,
                    employmentType === type && styles.activeButton,
                  ]}
                  onPress={() => setEmploymentType(type)}
                >
                  <Text
                    style={[
                      styles.outlineText,
                      employmentType === type && styles.activeText,
                    ]}
                  >
                    {type}
                  </Text>
                </Pressable>
              ))}

              <Pressable style={styles.button} onPress={createJob}>
                <Text style={styles.buttonText}>Post Job</Text>
              </Pressable>

              <Text style={styles.section}>Available Jobs</Text>

              {jobs.map(job => (
                <View key={job.id} style={styles.jobCard}>
                  <Text style={styles.heading}>{job.title}</Text>
                  <Text>{job.company}</Text>
                  <Text>{job.location}</Text>
                  <Text>{job.description}</Text>
                </View>
              ))}

              <Text style={styles.section}>Received Applications</Text>

              {recruiterApplications.length === 0 ? (
                <Text>No applications received yet.</Text>
              ) : (
                recruiterApplications.map(app => (
                  <View key={app.id} style={styles.jobCard}>
                    <Text style={styles.heading}>{app.candidate_name}</Text>
                    <Text>Email: {app.candidate_email}</Text>
                    <Text>Job: {app.job_title}</Text>
                    <Text>Company: {app.company}</Text>
                    <Text>Status: {app.status}</Text>

                    <Text style={styles.label}>Resume URL</Text>
                    <Text>{app.resume_url || 'Not provided'}</Text>

                    <Text style={styles.label}>Cover Note</Text>
                    <Text>{app.cover_note || 'Not provided'}</Text>

                    <Text style={styles.label}>Update Status</Text>

                    {['Under Review', 'Shortlisted', 'Rejected', 'Hired'].map(
                      status => (
                        <Pressable
                          key={status}
                          style={styles.outlineButton}
                          onPress={() =>
                            updateApplicationStatus(app.id, status)
                          }
                        >
                          <Text style={styles.outlineText}>{status}</Text>
                        </Pressable>
                      )
                    )}
                  </View>
                ))
              )}

              <Pressable style={styles.outlineButton} onPress={logout}>
                <Text style={styles.outlineText}>Log out</Text>
              </Pressable>
            </>

          ) : screen === 'dashboard' && role === 'employee' ? (
            <>
              <Text style={styles.heading}>Employee Dashboard</Text>
              <Text style={styles.body}>{message}</Text>

              <Text style={styles.section}>Refer a Candidate</Text>

              <Text style={styles.label}>Select Job ID</Text>

              <TextInput
                style={styles.input}
                placeholder="Enter job ID (example: 1)"
                keyboardType="numeric"
                value={selectedJob}
                onChangeText={setSelectedJob}
              />

              <TextInput
                style={styles.input}
                placeholder="Candidate full name"
                value={candidateName}
                onChangeText={setCandidateName}
              />

              <TextInput
                style={styles.input}
                placeholder="Candidate email"
                keyboardType="email-address"
                autoCapitalize="none"
                value={candidateEmail}
                onChangeText={setCandidateEmail}
              />

              <TextInput
                style={styles.input}
                placeholder="Candidate resume URL"
                value={referralResume}
                onChangeText={setReferralResume}
              />

              <TextInput
                style={styles.input}
                placeholder="Referral note"
                value={referralNote}
                onChangeText={setReferralNote}
              />

              <Pressable style={styles.button} onPress={submitReferral}>
                <Text style={styles.buttonText}>Submit Referral</Text>
              </Pressable>

              <Text style={styles.section}>My Referral History</Text>

              {referrals.length === 0 ? (
                <Text>No referrals submitted yet.</Text>
              ) : (
                referrals.map(item => (
                  <View key={item.id} style={styles.jobCard}>
                    <Text style={styles.heading}>{item.candidate_name}</Text>
                    <Text>Job: {item.job_title}</Text>
                    <Text>Status: {item.status}</Text>
                    <Text>
                      Submitted: {new Date(item.created_at).toLocaleString()}
                    </Text>
                  </View>
                ))
              )}

              <Pressable style={styles.outlineButton} onPress={logout}>
                <Text style={styles.outlineText}>Log out</Text>
              </Pressable>
            </>

          ) : screen === 'home' ? (
            <>
              <Text style={styles.heading}>Get started</Text>
              <Text style={styles.body}>{message}</Text>

              <Text style={styles.label}>Choose your role to register</Text>

              <View style={styles.roles}>
                {['candidate', 'employee'].map(item => (
                  <Pressable
                    key={item}
                    onPress={() => setRole(item)}
                    style={[
                      styles.role,
                      role === item && styles.selected,
                    ]}
                  >
                    <Text
                      style={[
                        styles.roleText,
                        role === item && styles.selectedText,
                      ]}
                    >
                      {item.toUpperCase()}
                    </Text>
                  </Pressable>
                ))}
              </View>

              <Pressable
                style={styles.button}
                onPress={() => setScreen('register')}
              >
                <Text style={styles.buttonText}>Create account</Text>
              </Pressable>

              <Pressable
                style={styles.outlineButton}
                onPress={() => setScreen('login')}
              >
                <Text style={styles.outlineText}>Log in</Text>
              </Pressable>
            </>
          ) : (
            <>
              <Text style={styles.heading}>
                {screen === 'register' ? 'Create account' : 'Welcome back'}
              </Text>

              {screen === 'register' && (
                <TextInput
                  style={styles.input}
                  placeholder="Full name"
                  value={name}
                  onChangeText={setName}
                />
              )}

              <TextInput
                style={styles.input}
                placeholder="Email address"
                autoCapitalize="none"
                keyboardType="email-address"
                value={email}
                onChangeText={setEmail}
              />

              <TextInput
                style={styles.input}
                placeholder="Password"
                secureTextEntry
                value={password}
                onChangeText={setPassword}
              />

              <Pressable
                style={styles.button}
                onPress={() => submit(screen)}
              >
                <Text style={styles.buttonText}>
                  {screen === 'register' ? 'Register' : 'Log in'}
                </Text>
              </Pressable>

              <Pressable
                style={styles.outlineButton}
                onPress={() => setScreen('home')}
              >
                <Text style={styles.outlineText}>Back</Text>
              </Pressable>
            </>
          )}
        </View>

        <Text style={styles.footer}>React Native + Expo</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f4f7fb',
  },
  content: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 24,
  },
  eyebrow: {
    color: '#3157c8',
    fontWeight: '700',
    marginBottom: 10,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#14213d',
  },
  subtitle: {
    color: '#64748b',
    fontSize: 15,
    marginTop: 8,
    marginBottom: 26,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 22,
  },
  heading: {
    fontSize: 20,
    fontWeight: '700',
    color: '#14213d',
    marginBottom: 10,
  },
  body: {
    color: '#64748b',
    marginBottom: 15,
  },
  label: {
    fontWeight: '600',
    marginTop: 10,
    marginBottom: 8,
  },
  section: {
    fontSize: 18,
    fontWeight: '700',
    marginTop: 22,
    marginBottom: 12,
  },
  roles: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 18,
  },
  role: {
    flex: 1,
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 13,
    alignItems: 'center',
  },
  selected: {
    backgroundColor: '#3157c8',
    borderColor: '#3157c8',
  },
  roleText: {
    fontWeight: '700',
    color: '#475569',
  },
  selectedText: {
    color: '#fff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#dbe2ea',
    borderRadius: 10,
    padding: 13,
    marginBottom: 12,
    backgroundColor: '#fff',
  },
  button: {
    backgroundColor: '#3157c8',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonText: {
    color: '#fff',
    fontWeight: '700',
  },
  outlineButton: {
    borderWidth: 1,
    borderColor: '#3157c8',
    padding: 14,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  outlineText: {
    color: '#3157c8',
    fontWeight: '700',
  },
  activeButton: {
    backgroundColor: '#3157c8',
  },
  activeText: {
    color: '#fff',
  },
  jobCard: {
    backgroundColor: '#f4f7fb',
    padding: 14,
    borderRadius: 10,
    marginBottom: 12,
  },
  footer: {
    textAlign: 'center',
    color: '#94a3b8',
    marginTop: 22,
  },
});
