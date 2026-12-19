// src/app/(site)/cpcc/cpcc-config.ts
export const CPCC = {
  infoSession: {
    startsAt: "2027-01-20T18:00:00-05:00",
    endsAt: "2027-01-20T19:00:00-05:00",
    short: "January 20",
    label: "Wednesday, January 20, 6–7 PM ET",
    url: "", // pending: info session signup link (Brittney/Mona)
  },
  courseStart: { date: "2027-02-22", label: "Monday, February 22" },
  registration: {
    url: "https://continuinged.cpcc.edu/search/publicCourseSearchDetails.do?method=load&courseId=52828144",
    deadlineLabel: "", // pending: registration deadline
  },
} as const;