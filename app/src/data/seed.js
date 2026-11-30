// MIS Connect sample data.
//
// This is the one file to edit when real content arrives. Shapes follow
// _bmad-output/specs/spec-mis-connect/data-model.md:
//   PERSON, AFFINITY_GROUP, GROUP_ROSTER, MIS_COURSE, STAFF_ROLE, JOIN_REQUEST,
//   UPDATE_SUBMISSION, REFRESH_REQUEST.
// Group officers and advisors come from The Source (UA's student org directory);
// lead-TA emails, demo users, and join requests are made up for the demo.
// Every email must end in ua.edu (checked by src/lib/logic.test.js).
// Dates are 'YYYY-MM-DD' strings. Freshness is never stored: it is computed
// from last_updated against DEMO_TODAY (see src/lib/logic.js).

// Fixed "today" so the presentation looks the same on any date (Fall 2026).
export const DEMO_TODAY = '2026-11-25';

// Fallback contact for Info pending entries and stale staff roles.
export const PROGRAM_OFFICE = {
  name: 'MIS Program Office',
  ua_email: 'misprogramoffice@ua.edu',
};

// Demo identities behind the role switcher. In production the Hub login
// supplies the student's name and UA email for the join-form prefill.
export const DEMO_USERS = {
  student: { name: 'Griffin Long', ua_email: 'jglong2@crimson.ua.edu' },
  exec: { name: 'Aaliyah Brooks', ua_email: 'abrooks2@crimson.ua.edu' },
  coordinator: { name: 'Dana Ellis', ua_email: 'dellis@ua.edu' },
};

export const ROLES = [
  { id: 'student', label: 'Student' },
  { id: 'exec', label: 'Group Exec (AIMS)', group_id: 'aims' },
  { id: 'coordinator', label: 'Coordinator' },
];

// PERSON: UA-issued contacts only. opt_in_date is null because a school-issued
// email needs no opt-in step (SPEC Constraints).
export const people = [
  // AIMS officers and advisor from The Source (UA's student org directory).
  { person_id: 'p-jwatkins', name: 'Jadyn Watkins', ua_email: 'jswatkins4@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-dtaheri', name: 'Dorsa Taheri', ua_email: 'dtaheri@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-hdillon', name: 'Hannah Dillon', ua_email: 'hdillon@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-tmuraski', name: 'Taylor Muraski', ua_email: 'tlmuraski@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-jlucas', name: 'Jeff Lucas', ua_email: 'jslucas@ua.edu', opt_in_date: null, removal_requested: false },
  // Women in Technology officers and advisor from The Source (Jeff Lucas is shared with AIMS).
  { person_id: 'p-dpatel', name: 'Diya Patel', ua_email: 'djpatel3@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-ceastis', name: 'Chloe Eastis', ua_email: 'caeastis@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-sbalsamo', name: 'Sofia Balsamo', ua_email: 'sbalsamo@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-aherfurth', name: 'Anne Herfurth', ua_email: 'aherfurth@cba.ua.edu', opt_in_date: null, removal_requested: false },
  // CMISS officers and advisor from The Source.
  { person_id: 'p-jmiller', name: 'Jykia Miller', ua_email: 'jdmiller16@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-mpitts', name: 'Matthew Pitts', ua_email: 'mjpitts2@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-dgilliam', name: 'Donovan Gilliam', ua_email: 'djgilliam@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-bnguyen', name: 'Britney Nguyen', ua_email: 'bhnguyen4@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-nmcmullen', name: 'Dr. Nichelle McMullen', ua_email: 'nsmcmullen@ua.edu', opt_in_date: null, removal_requested: false },
  // ColorStack officers and advisor from The Source.
  { person_id: 'p-jdouglas', name: 'Jaimee Douglas', ua_email: 'jodouglas@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-ncortezramirez', name: 'Nick Cortez-Ramirez', ua_email: 'ncortezramirez@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-alemuzjuarez', name: 'Agustin Lemuz-Juarez', ua_email: 'alemuzjuarez@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-aingram', name: 'April Ingram', ua_email: 'aaingram@ua.edu', opt_in_date: null, removal_requested: false },
  // MIS Ambassadors officers from The Source (advisor Jeff Lucas is shared).
  { person_id: 'p-cbruyns', name: 'Colin Bruyns', ua_email: 'cwbruyns@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-epatterson', name: 'Evan Patterson', ua_email: 'edpatterson1@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-ccunningham', name: 'Caroline Cunningham', ua_email: 'cvcunningham@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  // Lead TAs. Colin Bruyns (MIS 330) and Jykia Miller (MIS 430) are listed above.
  // These lead-TA emails are made up for the demo and must be replaced with
  // real addresses.
  { person_id: 'p-lsmith', name: 'Liam Smith', ua_email: 'lsmith12@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-crandall', name: 'Caroline Randall', ua_email: 'crandall2@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-jweaver', name: 'Jessica Weaver', ua_email: 'jweaver3@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-mwaldron', name: 'Molly Waldron', ua_email: 'mwaldron@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-egarcia', name: 'Emily Garcia', ua_email: 'egarcia7@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  { person_id: 'p-jnguyen', name: 'James Nguyen', ua_email: 'jnguyen9@crimson.ua.edu', opt_in_date: null, removal_requested: false },
  // Program Support lead: fictional (made up for the demo).
  { person_id: 'p-mhayes', name: 'Morgan Hayes', ua_email: 'mhayes4@crimson.ua.edu', opt_in_date: null, removal_requested: false },
];

// AFFINITY_GROUP. `category`, `initials`, and `channel_platform` are display
// helpers for the mockup. group_alias_email is unused (no role-based addresses).
export const groups = [
  {
    group_id: 'aims',
    name: 'AIMS',
    initials: 'AI',
    category: 'Professional',
    owner_id: 'p-jwatkins',
    description:
      "Alabama Information Management Society. The mission of AIMS is to give students a better understanding of the growing number of opportunities in the IT industry. Meetings involve dinner and presentations from many of the MIS program's corporate partners. Each year, representatives from over 30 world-class companies come to campus to talk about industry trends, their companies, and their work, and to recruit for internships and full-time positions.",
    who_its_for: 'For students who want to understand the growing number of opportunities in the IT industry.',
    meeting_cadence: 'Tuesdays · 6:30 PM · Fall and Spring semesters',
    how_to_join:
      'Send a join request below. An officer adds you to the AIMS Teams channel, where meetings and employer events are posted. Paying dues is optional for your first meeting.',
    channel_link: '',
    channel_platform: 'Teams',
    channel_access_note: 'The Teams channel is members-only, so an officer has to add you.',
    apply_link: 'https://mysource.ua.edu/organization/aims',
    group_alias_email: null,
    status: 'Published',
    // Spring 2026, so AIMS shows Needs review until the Coordinator approves
    // the Exec's update (Flows 3 and 6).
    last_updated: '2026-03-18',
  },
  {
    group_id: 'women-in-tech',
    name: 'Women in Technology',
    initials: 'WT',
    category: 'Community',
    owner_id: 'p-dpatel',
    description:
      'WIT is a student organization focused on professional development, outreach, community service, team building and supporting women in IT-related fields. While this organization is focused on women, anyone is welcome to join.',
    who_its_for: 'Supporting women in IT-related fields. Anyone is welcome to join.',
    meeting_cadence: 'Thursdays · 6:30–7:30 PM',
    how_to_join:
      "Send a join request below. An officer adds you to the group's GroupMe, where meetings and events are posted.",
    channel_link: '',
    channel_platform: 'GroupMe',
    channel_access_note: 'The GroupMe is invite-only, so an officer has to add you.',
    apply_link: 'https://mysource.ua.edu/organization/women-in-tech',
    group_alias_email: null,
    status: 'Published',
    last_updated: '2025-09-15',
  },
  {
    group_id: 'cmiss',
    name: 'CMISS',
    initials: 'CM',
    category: 'Community',
    owner_id: 'p-jmiller',
    description:
      'Capstone Minority Information Systems Society. The mission of this chapter is built upon the goal of increasing diversity in information systems and increasing the overall academic and social well-being of all our members through our mentoring and social programs. Diversity brings different people together, with different ideas, and increases the capacity of knowledge.',
    who_its_for: 'For students who want to increase diversity in information systems, with mentoring and social programs.',
    meeting_cadence: 'Meeting day and time TBA',
    how_to_join:
      'Send a join request below. An officer adds you to the CMISS Teams channel, where meetings and events are posted.',
    channel_link: '',
    channel_platform: 'Teams',
    channel_access_note: 'The Teams channel is members-only, so an officer has to add you.',
    apply_link: 'https://mysource.ua.edu/organization/cmiss',
    group_alias_email: null,
    status: 'Published',
    last_updated: '2026-10-08',
  },
  {
    group_id: 'mis-ambassadors',
    name: 'MIS Ambassadors',
    initials: 'AM',
    category: 'Leadership',
    owner_id: 'p-cbruyns',
    description:
      'Ambassadors represent the MIS program at recruiting days, orientation, and Culverhouse events, and give tours to prospective students and families.',
    who_its_for: 'Represent the program at recruiting and orientation events.',
    meeting_cadence: 'Wednesdays · 10:00 AM',
    how_to_join:
      'Send a join request below to be added to the Ambassadors Teams channel. New ambassadors are chosen each spring through a short application posted there.',
    channel_link: '',
    channel_platform: 'Teams',
    channel_access_note: 'The Teams channel is members-only, so an officer has to add you.',
    apply_link: 'https://mysource.ua.edu/organization/mis-ambassadors',
    group_alias_email: null,
    status: 'Published',
    last_updated: '2026-11-18',
  },
  {
    group_id: 'colorstack',
    name: 'ColorStack',
    initials: 'CS',
    category: 'Community',
    owner_id: 'p-jdouglas',
    // Officers and meeting time from The Source; the About text is made up for
    // the demo (The Source has none for ColorStack).
    description:
      "ColorStack at UA is a chapter of the national ColorStack community for Black and Latinx students in computing and tech. Members get career workshops, technical interview practice, study sessions, and connections to ColorStack's national network and partner companies.",
    who_its_for: 'Support and community for Black and Latinx students in tech.',
    meeting_cadence: 'Wednesdays · 6:30 PM',
    how_to_join:
      'Send a join request below. An officer adds you to the ColorStack Teams channel, where meetings and events are posted.',
    channel_link: '',
    channel_platform: 'Teams',
    channel_access_note: 'The Teams channel is members-only, so an officer has to add you.',
    apply_link: 'https://mysource.ua.edu/organization/colorstack',
    group_alias_email: null,
    status: 'Published',
    last_updated: '2026-11-20',
  },
];

// GROUP_ROSTER: exactly one primary contact per group that has officers.
export const groupRoster = [
  { group_id: 'colorstack', person_id: 'p-jdouglas', exec_title: 'President', term_semester: 'Fall 2026', is_primary_contact: true },
  { group_id: 'colorstack', person_id: 'p-ncortezramirez', exec_title: 'Vice President', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'colorstack', person_id: 'p-alemuzjuarez', exec_title: 'Treasurer', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'colorstack', person_id: 'p-aingram', exec_title: 'Advisor', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'aims', person_id: 'p-jwatkins', exec_title: 'President', term_semester: 'Fall 2026', is_primary_contact: true },
  { group_id: 'aims', person_id: 'p-dtaheri', exec_title: 'Vice President', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'aims', person_id: 'p-hdillon', exec_title: 'Treasurer', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'aims', person_id: 'p-tmuraski', exec_title: 'Secretary', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'aims', person_id: 'p-jlucas', exec_title: 'Advisor, MIS Undergraduate Coordinator', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'women-in-tech', person_id: 'p-dpatel', exec_title: 'President', term_semester: 'Fall 2025', is_primary_contact: true },
  { group_id: 'women-in-tech', person_id: 'p-ceastis', exec_title: 'Vice President', term_semester: 'Fall 2025', is_primary_contact: false },
  { group_id: 'women-in-tech', person_id: 'p-sbalsamo', exec_title: 'Treasurer', term_semester: 'Fall 2025', is_primary_contact: false },
  { group_id: 'women-in-tech', person_id: 'p-aherfurth', exec_title: 'Advisor', term_semester: 'Fall 2025', is_primary_contact: false },
  { group_id: 'women-in-tech', person_id: 'p-jlucas', exec_title: 'Secondary Advisor', term_semester: 'Fall 2025', is_primary_contact: false },
  { group_id: 'cmiss', person_id: 'p-jmiller', exec_title: 'President', term_semester: 'Fall 2026', is_primary_contact: true },
  { group_id: 'cmiss', person_id: 'p-mpitts', exec_title: 'Vice President', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'cmiss', person_id: 'p-dgilliam', exec_title: 'Treasurer', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'cmiss', person_id: 'p-bnguyen', exec_title: 'Secretary', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'cmiss', person_id: 'p-nmcmullen', exec_title: 'Advisor, Culverhouse Registrar', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'mis-ambassadors', person_id: 'p-cbruyns', exec_title: 'President', term_semester: 'Fall 2026', is_primary_contact: true },
  { group_id: 'mis-ambassadors', person_id: 'p-epatterson', exec_title: 'Vice President', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'mis-ambassadors', person_id: 'p-ccunningham', exec_title: 'Treasurer', term_semester: 'Fall 2026', is_primary_contact: false },
  { group_id: 'mis-ambassadors', person_id: 'p-jlucas', exec_title: 'Advisor, Director of Capstone', term_semester: 'Fall 2026', is_primary_contact: false },
];

// MIS_COURSE
export const courses = [
  { course_id: 'mis-200', code: 'MIS 200', title: 'Intro to MIS' },
  { course_id: 'mis-221', code: 'MIS 221', title: 'Intro to Programming' },
  { course_id: 'mis-330', code: 'MIS 330', title: 'Database Administration' },
  { course_id: 'mis-321', code: 'MIS 321', title: 'Business Programming II' },
  { course_id: 'mis-405', code: 'MIS 405', title: 'Enterprise Network & Security' },
  { course_id: 'mis-430', code: 'MIS 430', title: 'Systems Analysis & Design I' },
  // Not a course: Program Support works for the MIS Program Office.
  { course_id: 'mis-program', code: 'MIS Program', title: 'Program Support' },
];

// STAFF_ROLE. lead_person_ids lists the lead TAs in order (the first is the
// contact for refresh requests) and may be empty. selection_process is a list of plain steps ("How you're
// selected"); selection_summary is the one-line version on the overview card.
// An empty selection_process means the role is Info pending.
export const staffRoles = [
  {
    staff_role_id: 'mis-200-ta',
    course_id: 'mis-200',
    role_title: 'Teaching Assistant',
    lead_person_ids: ['p-lsmith', 'p-crandall'],
    lead_title: 'Lead TA',
    selection_summary:
      'Finish MIS 200 with a B+ or better, submit the interest form by week 10, then a short interview with the lead TA.',
    selection_process: [
      'Finish MIS 200 with a B+ or better.',
      'Fill out the TA interest form by week 10 of the semester.',
      'The lead TA invites a few students to a 15-minute interview. Offers go out before the next semester starts.',
    ],
    how_to_apply:
      "Fill out the interest form. You don't need a recommendation, and first-year students are welcome to apply.",
    interest_link: 'https://forms.office.com/r/mis200-ta-interest',
    last_updated: '2026-11-06',
  },
  {
    staff_role_id: 'mis-221-ta',
    course_id: 'mis-221',
    role_title: 'Lab Assistant',
    lead_person_ids: ['p-jweaver'],
    lead_title: 'Lead TA',
    selection_summary:
      'Finish MIS 221 with an A- or better, then complete a short coding exercise and a lab-hours interview.',
    selection_process: [
      'Finish MIS 221 with an A- or better.',
      'Submit the interest form; it asks which lab hours you can cover.',
      'Complete a short take-home coding exercise.',
      'Meet the course coordinator for a 20-minute conversation about helping students debug.',
    ],
    how_to_apply: 'Fill out the interest form any time. It is reviewed in week 12 for the following semester.',
    interest_link: 'https://forms.office.com/r/mis221-lab-interest',
    last_updated: '2026-09-02',
  },
  {
    staff_role_id: 'mis-330-staff',
    course_id: 'mis-330',
    role_title: 'Student Staff',
    lead_person_ids: ['p-cbruyns'],
    lead_title: 'Lead TA',
    selection_summary: 'Recommended by the course instructor, then interviewed by the Head of Student Staff.',
    selection_process: [
      'Do well in MIS 330. The instructor recommends students near the end of the semester.',
      'If you are recommended, the Head of Student Staff emails you to set up an interview.',
      'You can also ask the instructor directly whether you would be considered.',
    ],
    how_to_apply: 'Email the course instructor to say you are interested.',
    interest_link: '',
    last_updated: '2025-01-21',
  },
  // Major courses (MIS 221 is a prerequisite for all of them). Selection details
  // aren't posted yet, so these show as Info pending until the Coordinator adds them.
  {
    staff_role_id: 'mis-321-staff',
    course_id: 'mis-321',
    role_title: 'Student Staff',
    lead_person_ids: ['p-mwaldron'],
    lead_title: 'Lead TA',
    selection_summary: '',
    selection_process: [],
    how_to_apply: '',
    interest_link: '',
    last_updated: null,
  },
  {
    staff_role_id: 'mis-405-staff',
    course_id: 'mis-405',
    role_title: 'Student Staff',
    lead_person_ids: [],
    lead_title: '',
    selection_summary: '',
    selection_process: [],
    how_to_apply: '',
    interest_link: '',
    last_updated: null,
  },
  {
    staff_role_id: 'mis-430-staff',
    course_id: 'mis-430',
    role_title: 'Student Staff',
    lead_person_ids: ['p-jmiller', 'p-egarcia', 'p-jnguyen'],
    lead_title: 'Lead TA',
    selection_summary: '',
    selection_process: [],
    how_to_apply: '',
    interest_link: '',
    last_updated: null,
  },
  // Program Support (made up for the demo): student assistants who help the
  // MIS Program Office with events, advising check-ins, and the MIS Hub.
  {
    staff_role_id: 'mis-program-support',
    course_id: 'mis-program',
    role_title: 'Student Assistant',
    lead_person_ids: ['p-mhayes'],
    lead_title: 'Lead Student Assistant',
    selection_summary:
      'Apply through the interest form, then a short interview with the Program Office. No specific course grade required.',
    selection_process: [
      'Be a declared MIS major with at least two semesters left before graduating.',
      'Fill out the Program Support interest form. It asks which weekday hours you can cover.',
      'The lead student assistant and a Program Office staff member hold a 15-minute interview.',
      'New assistants start at the beginning of the next semester and work about 8 hours a week.',
    ],
    how_to_apply:
      'Fill out the interest form any time. Applications are reviewed in week 10 for the next semester. Tasks include staffing MIS events, helping with advising check-ins, and keeping MIS Hub pages up to date.',
    interest_link: 'https://forms.office.com/r/mis-program-support-interest',
    last_updated: '2026-11-10',
  },
];

// JOIN_REQUEST. The join form adds records in the browser session; these
// three AIMS requests are waiting when the demo starts (Flow 4). One is
// 9 days older than DEMO_TODAY, so it shows "Waiting 9 days".
// Shape: { request_id, group_id, student_name, ua_email, interest_note,
//          submitted_at, status: 'New' | 'Added to channel' | 'Declined',
//          reviewed_by, reviewed_at }
export const joinRequests = [
  {
    request_id: 'jr-seed-1',
    group_id: 'aims',
    student_name: 'Jamal Wright',
    ua_email: 'jwright9@crimson.ua.edu',
    interest_note: "I transferred this fall and don't know anyone in MIS yet. Interested in the employer nights.",
    submitted_at: '2026-11-16',
    status: 'New',
    reviewed_by: null,
    reviewed_at: null,
  },
  {
    request_id: 'jr-seed-2',
    group_id: 'aims',
    student_name: 'Priya Shah',
    ua_email: 'pshah3@crimson.ua.edu',
    interest_note: 'Looking for resume help and internship leads.',
    submitted_at: '2026-11-21',
    status: 'New',
    reviewed_by: null,
    reviewed_at: null,
  },
  {
    request_id: 'jr-seed-3',
    group_id: 'aims',
    student_name: 'Ben Ortiz',
    ua_email: 'bortiz@crimson.ua.edu',
    interest_note: "I'm a marketing major. Is this the marketing club?",
    submitted_at: '2026-11-23',
    status: 'New',
    reviewed_by: null,
    reviewed_at: null,
  },
];

// UPDATE_SUBMISSION records are created in the browser session when an Exec
// submits an edit or a roster update. At most one open (Pending or Returned)
// per group. Shape: { submission_id, group_id,
//   source: 'Manual edit' | 'Roster update (AI)',
//   proposed_changes: { fields: { [field]: value },   // only changed fields
//                       roster: null | { officers, added, removed, changed } },
//   pasted_roster_text, ai_parsed_roster, submitted_by, submitted_at,
//   status: 'Pending' | 'Returned' | 'Approved', return_note,
//   reviewed_by, reviewed_at, published_at }
export const updateSubmissions = [];

// REFRESH_REQUEST (CAP-9). Created in the browser session by "Send N
// requests" on the refresh drafts page; nothing is emailed. status is 'Sent'
// while open and 'Published' once the entry is published (Fresh). Overdue is
// derived: due_date is before DEMO_TODAY and the entry is still not Fresh.
// follow_up_count counts sends after the first (max 2). sent_at is the most
// recent send and ai_draft_message the message sent then; a follow-up's
// message cites the send before it (previous_sent_at), worded exactly as
// draftRefreshMessage words it (checked in logic-content-health.test.js).
// Shape: { request_id, entry_type: 'group' | 'staff', entry_id, semester,
//   recipient_name, recipient_email, ai_draft_message, prefilled_snapshot,
//   first_sent_at, previous_sent_at, sent_at, due_date, follow_up_count,
//   status, closed_at }
// Two are waiting when the demo starts, on entries that are still stale:
// Women in Technology is Overdue with 1 follow-up sent (one more allowed): sent
// Oct 23, followed up Nov 6. MIS 330 is Overdue with 2 of 2 follow-ups sent:
// sent Oct 7, followed up Oct 21 and Nov 4.
export const refreshRequests = [
  {
    request_id: 'rr-seed-wit',
    entry_type: 'group',
    entry_id: 'women-in-tech',
    semester: 'Fall 2026',
    recipient_name: 'Diya Patel',
    recipient_email: 'djpatel3@crimson.ua.edu',
    ai_draft_message:
      "Hi Diya,\n\nFollowing up on my note from Oct 23, 2026: we still need the Fall 2026 refresh of Women in Technology's page in Get Involved on the MIS Hub. Here's what we have on file: meets Thursdays · 6:30–7:30 PM; officers Diya Patel (President), Chloe Eastis (Vice President), Sofia Balsamo (Treasurer), Anne Herfurth (Advisor), Jeff Lucas (Secondary Advisor). Could you confirm or correct this by Nov 20, 2026? Replying with your current officer list is enough.\n\nThanks,\nDana Ellis",
    prefilled_snapshot: {
      name: 'Women in Technology',
      description:
        'WIT is a student organization focused on professional development, outreach, community service, team building and supporting women in IT-related fields. While this organization is focused on women, anyone is welcome to join.',
      who_its_for: 'Supporting women in IT-related fields. Anyone is welcome to join.',
      meeting_cadence: 'Thursdays · 6:30–7:30 PM',
      how_to_join:
        "Send a join request below. An officer adds you to the group's GroupMe, where meetings and events are posted.",
      officers: [
        { name: 'Diya Patel', exec_title: 'President', ua_email: 'djpatel3@crimson.ua.edu' },
        { name: 'Chloe Eastis', exec_title: 'Vice President', ua_email: 'caeastis@crimson.ua.edu' },
        { name: 'Sofia Balsamo', exec_title: 'Treasurer', ua_email: 'sbalsamo@crimson.ua.edu' },
        { name: 'Anne Herfurth', exec_title: 'Advisor', ua_email: 'aherfurth@cba.ua.edu' },
        { name: 'Jeff Lucas', exec_title: 'Secondary Advisor', ua_email: 'jslucas@ua.edu' },
      ],
      last_updated: '2025-09-15',
    },
    first_sent_at: '2026-10-23',
    previous_sent_at: '2026-10-23',
    sent_at: '2026-11-06',
    due_date: '2026-11-20',
    follow_up_count: 1,
    status: 'Sent',
    closed_at: null,
  },
  {
    request_id: 'rr-seed-mis330',
    entry_type: 'staff',
    entry_id: 'mis-330-staff',
    semester: 'Fall 2026',
    recipient_name: 'Colin Bruyns',
    recipient_email: 'cwbruyns@crimson.ua.edu',
    ai_draft_message:
      "Hi Colin,\n\nFollowing up on my note from Oct 21, 2026: we still need the Fall 2026 refresh of the MIS 330 Student Staff page in Get Involved on the MIS Hub. Here's what we have on file: how students are selected: Do well in MIS 330. The instructor recommends students near the end of the semester. If you are recommended, the Head of Student Staff emails you to set up an interview. You can also ask the instructor directly whether you would be considered; how to apply: Email the course instructor to say you are interested. Could you confirm or correct this by Nov 18, 2026?\n\nThanks,\nDana Ellis",
    prefilled_snapshot: {
      name: 'MIS 330 Student Staff',
      selection_process: [
        'Do well in MIS 330. The instructor recommends students near the end of the semester.',
        'If you are recommended, the Head of Student Staff emails you to set up an interview.',
        'You can also ask the instructor directly whether you would be considered.',
      ],
      how_to_apply: 'Email the course instructor to say you are interested.',
      interest_link: '',
      leads: [{ name: 'Colin Bruyns', ua_email: 'cwbruyns@crimson.ua.edu' }],
      last_updated: '2025-01-21',
    },
    first_sent_at: '2026-10-07',
    previous_sent_at: '2026-10-21',
    sent_at: '2026-11-04',
    due_date: '2026-11-18',
    follow_up_count: 2,
    status: 'Sent',
    closed_at: null,
  },
];

export function createSeed() {
  // Deep copy so session edits never mutate the module-level seed.
  return structuredClone({
    people,
    groups,
    groupRoster,
    courses,
    staffRoles,
    joinRequests,
    updateSubmissions,
    refreshRequests,
  });
}
