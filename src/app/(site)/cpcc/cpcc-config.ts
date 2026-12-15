// src/app/cpcc/cpcc-config.ts
export const CPCC = {
  infoSession: {
    startsAt: "2027-01-19T18:00:00-05:00",
    endsAt: "2027-01-19T19:00:00-05:00",
    short: "January 19",
    label: "Tuesday, January 19, 6–7 PM ET",
    url: "", // from Jade
  },
  courseStart: { date: "2027-02-22", label: "Monday, February 22" },
  registration: {
    url: "https://continuinged.cpcc.edu/search/publicCourseSearchDetails.do?method=load&courseId=52828144#courseSectionDetails_52834658", // replace with the Feb 22 section once Jade confirms
    deadlineLabel: "",
  },
} as const;
