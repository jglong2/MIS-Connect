---
title: "Product Brief: MIS Connect"
status: final
created: 2026-11-18
updated: 2026-11-18
---

# Product Brief: MIS Connect

## Executive Summary

In the UA MIS program, getting involved depends on who you already know. Information about affinity groups, officer contacts, and student staff (TA) openings exists, but it lives in Teams channels and GroupMes that only insiders belong to. Students who are already connected find what they need. Transfers, students who switch into MIS mid-degree, and first-semester students with no contacts in the program miss events, don't know who to email, and don't know that paid student staff roles exist.

MIS Connect is a front door for those students. It is one page, reachable from the MIS Hub, that lists every MIS affinity group: what it does, who it's for, when it meets, how to join, and a current UA-issued contact. It also explains how student staff are selected for each MIS course. When a student finds a group they want, they submit a short join request, and the group's executives use it to add them to the live channel where the ongoing conversation happens. The page does not try to replace Teams.

The page is only useful while it is accurate. The MIS Hub already lists officers who have graduated, and in our interviews that cost the Hub one student's trust for good. So keeping the page current is part of the product: the program coordinator owns the page, each group has a named contact for updates, information is refreshed every semester, each entry shows a visible "last updated" date, and an AI-assisted update workflow makes refreshes cheap enough that they actually happen.

## The Problem

We interviewed nine people on 10/28–10/29/26: six students and three group or student-staff executives. Several of our starting assumptions turned out to be wrong.

- **The gap is access, not information.** Three of six students reported no trouble at all, and all three were already connected. The two who described real failures were a transfer (S5) and a mid-degree major switcher (S4). S5 missed a recruiter resume review because it was announced in a GroupMe she wasn't in: "It made me feel like you have to already be 'in' to hear about things." S4 missed an employer networking night while he was looking for an internship.
- **Finding a contact requires knowing a person.** Four of six students couldn't name a contact without asking someone. S4 learned that TA roles exist only because a professor mentioned it after class. After a full semester, S5 still didn't know how student staff are chosen: "I think you just get asked?"
- **Stale content destroys trust.** S4 found graduated officers listed on the MIS Hub and stopped using it: "If it's outdated once, people stop trusting it."
- **Executives answer the same questions repeatedly and have no update process.** The repeat questions are "how do I get involved?" and "how are student staff chosen?" Group information is kept by hand across MySOURCE, SharePoint, and Teams, and nobody owns it.
- **What isn't a problem:** recruiting. None of the three executives has ever failed to fill a role. Our original SOW assumed they had, and we removed that claim.

## Who This Serves

- **Primary: the unconnected student.** A transfer, a student who switched into MIS late, or a first-semester student with no one in the program. They get a route in that doesn't depend on luck. They will use the page quietly and won't promote it, so they show up very little in usage data.
- **Secondary: the group executive.** Officers spend less time answering repeat questions, and their semester update takes minutes. They are the most likely to resist, because the page adds a maintenance obligation on top of three systems they already maintain.
- **The content owner: the MIS program coordinator.** This person owns the page and the refresh cycle. The role is being filled, and we assume the incoming coordinator will take it on.
- **Not served: connected students.** They already have Teams. They matter only as people who might point newcomers to the page.

## The Solution

1. **Group directory.** Each MIS affinity group has a plain-language description, who it's for, meeting cadence, the exact steps to join, an application link, and a current executive roster with UA-issued contacts only.
2. **Join request into the live channel.** A student submits a short form (name, UA email, interest) for a group. The group's executives review requests in their update screen and add the student to the Teams channel or GroupMe. A channel link may not work for a non-member, and this way the student doesn't need to know anyone to get in.
3. **Student staff by course.** For each MIS course: which TA or student staff role supports it, how selection works, and how to express interest.
4. **Freshness you can see.** Every entry shows a "last updated" date. Entries past the staleness threshold are flagged, and groups whose content hasn't been submitted show an "information pending" state instead of blocking the launch.
5. **AI-assisted refresh workflow** (behind the scenes, never shown to students):
   - The system drafts each semester's refresh request to every group, prefilled with what's on file.
   - It flags stale entries, so the owner follows up only on the exceptions.
   - It turns a pasted roster into the standard template.

   The owner reviews everything before it's published. No AI-generated text goes to students.

**Form factor:** A clickable front-end mockup built through BMAD, using sample data shaped to match our data model, and readable on a phone. It covers both the student-facing page and the owner and executive screens. The join-request form and the AI refresh workflow are simulated: submitting goes nowhere, and the AI steps are shown as screens. Because we have no publishing access to the MIS Hub, the deliverable is a handoff to the Hub owner (mockup, data model, and content package), not a live page.

## What Makes This Different

- **It sends students into the existing channels instead of competing with them.** Teams works for people who are inside it, so the page's job is to get students inside.
- **Keeping it current is a feature.** The existing Hub listing went stale because nobody owned it. MIS Connect has an owner, a schedule, a visible date, and automation that does the tedious part.
- **The AI points at the maintenance burden, not at students.** We dropped the student-facing chatbot on purpose: it would repeat stale content with false confidence and hide the freshness signal that lets students judge it.

## Scope

**In (v1):** the group directory with descriptions, joining steps, and meeting cadence (M1, M3); UA-issued contacts (M2); student staff selection process by course (M4); last-updated dates and stale flags (M5); the ownership and refresh process, with the coordinator as owner (M6); a join request form with executive review (M7); a two-click entry point from the Hub, delivered as a recommendation (M8); the AI-assisted refresh workflow; a phone-friendly layout.

**Should, if time allows:** a single update channel for executives (S1), a first-semester "start here" path (S2), answers to the two most-asked questions on each group (S3).

**Could:** interest-area filter, events per group, weekly digest, calendar subscription, in-page search.

**Out:** recruiting and role-filling tools, in-page group applications (the join request only asks to be added to the channel), messaging or chat, non-MIS orgs, personal phone numbers and emails, student accounts or personalization, and a student-facing AI chatbot.

## Success Criteria

Success is measured by whether the content stays healthy, not by traffic. Pageviews are deliberately excluded because connected students browsing would inflate them.

- **Prototype test (six participants, four of them unconnected; pass bar is four of six per task):**
  - A participant picks a group based on its description, not just its name, in under 90 seconds.
  - They name a concrete next step within 30 seconds.
  - They can explain how student staff are selected.
  - They notice the last-updated date without being prompted.
- **After launch:**
  - At least 70% of groups are updated within the current semester by midterm.
  - Zero reports of a dead contact.
  - Join requests are submitted, and executives review them within one week.
  - Unaided recall of groups among new students beats the 2-of-5 baseline.
  - Executives report fewer repeat questions.

## Open Questions and Risks

- **Coordinator ownership is assumed.** Ownership (M6), the student staff process (M4), and Hub navigation (M8) all depend on the incoming program coordinator. The brief assumes they accept the role once hired.
- **Join requests add work for executives.** Reviewing requests is a new recurring task for the group that already resists maintenance. If requests sit unanswered, a student who did everything right hears nothing back. The review should be quick, and stale requests should be flagged, just like stale entries.
- **Consent for listed contacts.** Do we use role-based aliases or individual opt-in? The data model supports opt-in dates and removal requests.
- **Reaching the people the page is for.** Unconnected students aren't in the channels where announcements go, so launch placement (orientation, intro courses, the transfer office) matters as much as the page itself.

## Vision

If the ownership model holds through one officer turnover, MIS Connect becomes the default answer to "how do I get involved?" in advising and orientation. It is linked from intro courses and the transfer office, and it is maintained mostly by exception. Later it could add a first-semester checklist, an events digest, and a calendar feed, without ever becoming a replacement for the channels where the program's community actually lives.
