import type { NirmaCoverMetadata } from "@/types/cover";
import type { LabProject } from "@/types/lab";
import type { ProjectReport } from "@/types/project";

/**
 * Proper-noun-free universal academic cover used on the public landing page.
 */
export const SHOWCASE_UNIVERSAL_COVER: NirmaCoverMetadata = {
  subjectName: "Data Structures & Algorithms",
  courseCode: "CS-301",
  submissionType: "LAB PRACTICAL FILE",
  reportTitle: "Searching, Sorting & Stack Applications",
  students: [{ id: "u1", name: "Candidate Name", rollNumber: "24CS042" }],
  facultyGuide: "Faculty Advisor",
  instituteName: "DEPARTMENT OF COMPUTER SCIENCE",
  universityName: "INSTITUTE OF ENGINEERING",
  locationLine: "ACADEMIC SESSION 2026",
  monthYear: "December 2026",
};

export const SAMPLE_NIRMA_LAB: LabProject = {
  id: "sample-nirma-lab",
  cover: {
    subjectName: "Data Structures & Algorithms",
    courseCode: "2CS301CC24",
    submissionType: "LAB PRACTICAL FILE",
    reportTitle: "Implementation of Searching, Sorting & Stack Applications",
    students: [
      { id: "s1", name: "Divy R Mevada", rollNumber: "24BCE282" },
    ],
    facultyGuide: "Prof. Ananya Patel",
    instituteName: "INSTITUTE OF TECHNOLOGY",
    universityName: "NIRMA UNIVERSITY",
    locationLine: "AHMEDABAD – 382481",
    monthYear: "December 2026",
  },
  templateOptions: {
    showCoverPage: true,
    showIndexTable: true,
    showLineNumbers: true,
    showInputSection: true,
    pageSize: "A4",
  },
  updatedAt: 1700000000000,
  practicals: [
    {
      id: "prac-1",
      order: 1,
      title: "Binary Search on Sorted Array",
      date: "2026-08-14",
      aim: "To implement iterative Binary Search on a sorted integer array and analyze O(log n) search steps.",
      inputNotes: "Sorted array size n = 6, elements: 10 22 35 48 64 90, target = 48",
      language: "cpp",
      code: `#include <iostream>
#include <vector>
using namespace std;

int binarySearch(const vector<int>& arr, int target) {
    int low = 0, high = static_cast<int>(arr.size()) - 1;
    while (low <= high) {
        int mid = low + (high - low) / 2;
        if (arr[mid] == target) return mid;
        if (arr[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1;
}

int main() {
    vector<int> arr = {10, 22, 35, 48, 64, 90};
    int target = 48;
    int idx = binarySearch(arr, target);
    cout << "Element " << target << " found at index: " << idx << endl;
    return 0;
}`,
      outputText: "Element 48 found at index: 3",
      outputImages: [],
    },
    {
      id: "prac-2",
      order: 2,
      title: "Balanced Parentheses Using Stack",
      date: "2026-08-21",
      aim: "To verify balanced brackets in an algebraic expression using a stack data structure in Python.",
      inputNotes: "Expression: {[a + b] * (c - d)}",
      language: "python",
      code: `def is_balanced(expr: str) -> bool:
    pairs = {")": "(", "]": "[", "}": "{"}
    stack = []
    for ch in expr:
        if ch in "([{":
            stack.append(ch)
        elif ch in pairs:
            if not stack or stack.pop() != pairs[ch]:
                return False
    return len(stack) == 0


sample = "{[a + b] * (c - d)}"
print("Expression:", sample)
print("Balanced:", is_balanced(sample))`,
      outputText: `Expression: {[a + b] * (c - d)}\nBalanced: True`,
      outputImages: [],
    },
    {
      id: "prac-3",
      order: 3,
      title: "Student Course Enrollment Joins",
      date: "2026-09-02",
      aim: "To retrieve student enrollments and course credits using INNER JOIN and GROUP BY in SQL.",
      inputNotes: "Tables: Students(roll_no, name), Enrollments(roll_no, course_code, credits)",
      language: "sql",
      code: `SELECT
    s.roll_no,
    s.name,
    COUNT(e.course_code) AS total_courses,
    SUM(e.credits) AS total_credits
FROM Students s
INNER JOIN Enrollments e
    ON s.roll_no = e.roll_no
GROUP BY s.roll_no, s.name
ORDER BY total_credits DESC;`,
      outputText: `roll_no   | name          | total_courses | total_credits
----------+---------------+---------------+--------------
24BCE282  | Divy R Mevada | 5             | 20`,
      outputImages: [],
    },
  ],
};

export const SAMPLE_NIRMA_PROJECT: ProjectReport = {
  id: "sample-nirma-project",
  cover: {
    subjectName: "Environmental Science",
    courseCode: "1CL501CC22",
    submissionType: "CASE STUDY REPORT",
    reportTitle: "Chernobyl Disaster",
    students: [{ id: "ps1", name: "Divy R Mevada", rollNumber: "24BCE282" }],
    facultyGuide: "Prof. Meera Desai",
    instituteName: "INSTITUTE OF TECHNOLOGY",
    universityName: "NIRMA UNIVERSITY",
    locationLine: "AHMEDABAD – 382481",
    monthYear: "February 2025",
  },
  sources: {
    githubUrl: "",
    chatTranscript: "",
    extraNotes: "",
  },
  sections: {
    abstract:
      "This case study examines the 1986 Chernobyl nuclear accident at Reactor No. 4 in Pripyat, Ukraine, focusing on engineering design flaws in the RBMK-1000 reactor, human-factor errors during the safety test, immediate radiological fallout, and long-term environmental remediation policies.",
    introduction:
      "On April 26, 1986, Reactor No. 4 at the Chernobyl Nuclear Power Plant experienced an uncontrolled power surge during a late-night turbine rundown test. Understanding the interaction between reactor physics, operator decision-making, and emergency containment provides critical lessons for modern safety-critical engineering.",
    problemStatement:
      "Evaluate how positive void coefficient characteristics combined with disabled emergency cooling protocols led to a catastrophic thermal explosion, and summarize modern nuclear containment safeguards.",
    objectives: [
      "Analyze the technical sequence of events on April 26, 1986.",
      "Assess atmospheric dispersion of Iodine-131 and Cesium-137 across Europe.",
      "Document New Safe Confinement engineering standards adopted post-disaster.",
    ],
    systemArchitecture:
      "RBMK-1000 graphite-moderated, water-cooled channel reactor comparison against modern pressurized water reactor (PWR) negative void feedback loops and passive containment domes.",
    architectureFlow: [
      { id: "af1", label: "Turbine Test Initiation", detail: "Power lowered to 200 MWt" },
      { id: "af2", label: "Xenon Poisoning & Rod Removal", detail: "Manual control override" },
      { id: "af3", label: "AZ-5 Emergency SCRAM", detail: "Graphite tips displace water" },
      { id: "af4", label: "Thermal Steam Explosion", detail: "Containment breach & fallout" },
    ],
    techStack: ["Nuclear Safety Analysis", "Radiological Mapping", "Containment Engineering"],
    tables: [
      {
        id: "tbl-1",
        title: "Comparison of RBMK-1000 vs Modern Generation III+ Reactor Safeguards",
        headers: ["Design Parameter", "RBMK-1000 (1986)", "Modern PWR (Gen III+)"],
        rows: [
          ["Void Coefficient", "Positive at low power", "Strictly negative"],
          ["Containment Dome", "No full pressure dome", "Reinforced double concrete"],
          ["SCRAM Tip Material", "Graphite displacer tips", "Boron carbide absorber"],
        ],
      },
    ],
    modules: [
      {
        id: "m1",
        title: "Root Cause & Reactor Physics",
        description:
          "During the low-power turbine rundown test, xenon poisoning reduced core reactivity, prompting operators to withdraw control rods beyond safe limits before triggering an emergency SCRAM.",
      },
      {
        id: "m2",
        title: "Environmental & Exclusion Zone Impact",
        description:
          "Over 115,000 residents were evacuated initially, establishing a 30 km Exclusion Zone monitored continuously for soil and groundwater radionuclide migration.",
      },
    ],
    resultsAndDiscussion:
      "International nuclear regulatory frameworks (IAEA) instituted mandatory safety culture audits, automated shutdown interlocks, and secondary containment structures across global installations.",
    screenshots: [],
    conclusionAndFutureScope:
      "Modern Generation III+ reactors eliminate positive void instabilities by design, ensuring passive heat removal even under total station blackout scenarios.",
    references: [
      "IAEA INSAG-7: The Chernobyl Accident Updating of INSAG-1 (1992).",
      "UNSCEAR 2008 Report: Health Effects due to Radiation from the Chernobyl Accident.",
    ],
  },
  updatedAt: 1700000000000,
};
