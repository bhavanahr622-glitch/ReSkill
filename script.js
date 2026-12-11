
"use strict";

/* -------------------- STORAGE -------------------- */

const STORAGE = {
    profile: "reskillProfile",
    career: "reskillCareer",
    assessments: "reskillAssessments",
    attempts: "reskillAttempts",
    reflection: "reskillReflection",
    code: "reskillCode"
};

function readData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

let profile = readData(STORAGE.profile, {});
let selectedCareer = localStorage.getItem(STORAGE.career) || "";
let assessments = readData(STORAGE.assessments, {});
let attempts = readData(STORAGE.attempts, []);
let currentSkill = "";
let currentChallengeIndex = {};
let currentChallenge = null;
let currentCodeLanguage = "javascript";

/* -------------------- CAREER SKILLS -------------------- */

const careerSkills = {
    "Software Developer": [
        "Programming", "SQL", "Problem Solving", "Debugging", "Communication"
    ],
    "Data Analyst": [
        "Data Analysis", "SQL", "Critical Thinking", "Problem Solving", "Communication"
    ],
    "UI/UX Designer": [
        "UI Design", "Creativity", "User Research", "Problem Solving", "Communication"
    ],
    "Digital Marketer": [
        "Digital Marketing", "Content Creation", "Analytics", "Critical Thinking", "Communication"
    ]
};

const careerDescriptions = {
    "Software Developer": "Build software solutions through programming, databases and logical thinking.",
    "Data Analyst": "Turn information into meaningful insights using analysis and data interpretation.",
    "UI/UX Designer": "Create useful, accessible and user-friendly digital experiences.",
    "Digital Marketer": "Reach audiences through content, campaigns and performance analysis."
};

/* -------------------- CHALLENGE LIBRARY -------------------- */

const practiceLibrary = {
    "Programming": [
        {
            title: "Find the Largest Number",
            level: "Beginner",
            type: "code",
            prompt: "Write a JavaScript program to find the largest number in the array [4, 9, 2, 15, 6].",
            starter: "const numbers = [4, 9, 2, 15, 6];\n\n// Find and print the largest number",
            expected: "15",
            explanation: "Compare the values and keep track of the largest value found. The largest number is 15."
        },
        {
            title: "Calculate the Sum",
            level: "Beginner",
            type: "code",
            prompt: "Write JavaScript code to calculate and print the sum of [5, 10, 15].",
            starter: "const numbers = [5, 10, 15];\n\n// Calculate and print the sum",
            expected: "30",
            explanation: "Add all three array elements. The result is 30."
        },
        {
            title: "Count Even Numbers",
            level: "Intermediate",
            type: "code",
            prompt: "Count the even numbers in [2, 5, 8, 11, 14, 17] and print the count.",
            starter: "const numbers = [2, 5, 8, 11, 14, 17];\n\n// Count even numbers",
            expected: "3",
            explanation: "The even numbers are 2, 8 and 14. Therefore, the count is 3."
        }
    ],

    "SQL": [
        {
            title: "Filter Employees",
            level: "Beginner",
            type: "sql",
            prompt: "Write a query to display employees whose salary is greater than 30000.",
            starter: "SELECT * FROM employee WHERE ",
            expected: "salary > 30000",
            explanation: "Use a WHERE condition to filter rows based on salary."
        },
        {
            title: "Sort Employee Salaries",
            level: "Beginner",
            type: "sql",
            prompt: "Write a query to display all employees in descending order of salary.",
            starter: "SELECT * FROM employee ",
            expected: "order by salary desc",
            explanation: "ORDER BY salary DESC sorts the highest salary first."
        },
        {
            title: "Department Salary",
            level: "Intermediate",
            type: "sql",
            prompt: "Write a query to calculate the average salary of employees in each department.",
            starter: "SELECT department_id, ",
            expected: "avg(salary)",
            explanation: "Use AVG(salary) with GROUP BY department_id to calculate department-wise averages."
        }
    ],

    "Problem Solving": [
        {
            title: "Number Sequence",
            level: "Beginner",
            type: "text",
            prompt: "Find the next number: 2, 4, 8, 16, 32, ?",
            expected: ["64"],
            explanation: "Each number is multiplied by 2. The next number is 64."
        },
        {
            title: "Logical Planning",
            level: "Intermediate",
            type: "text",
            prompt: "A student has 3 assignments and 2 hours. Each assignment takes 30 minutes. Explain how the student can complete all assignments and use the remaining time effectively.",
            keywords: ["90", "30", "priorit", "plan"],
            explanation: "Three assignments take 90 minutes in total, leaving 30 minutes. A good answer plans the work and uses the remaining time for review."
        }
    ],

    "Debugging": [
        {
            title: "Fix the Loop",
            level: "Beginner",
            type: "text",
            prompt: "The following loop should print numbers from 1 to 5, but it has a condition error. What should replace the condition?\n\nfor (let i = 1; i < 5; i++)",
            expected: ["i <= 5", "i<=5"],
            explanation: "The condition i <= 5 includes 5. The original condition stops at 4."
        },
        {
            title: "Find the Error",
            level: "Intermediate",
            type: "text",
            prompt: "A programmer wants to compare two values for equality in JavaScript. They accidentally use a single = sign. Which operator should they use for comparison?",
            expected: ["==", "==="],
            explanation: "Use == for equality comparison or === for strict equality. A single = is assignment."
        }
    ],

    "Communication": [
        {
            title: "Explain a Technical Concept",
            level: "Beginner",
            type: "rubric",
            prompt: "Explain what a database is to a person who has never studied computers. Use simple language and an example.",
            keywords: ["store", "organ", "data", "information", "example"],
            explanation: "A good explanation uses simple language, explains the purpose of a database and gives an understandable example."
        },
        {
            title: "Present Your Idea",
            level: "Intermediate",
            type: "rubric",
            prompt: "Imagine your team has developed a student learning application. Write a short presentation introduction explaining its purpose and benefit.",
            keywords: ["student", "problem", "solution", "benefit", "learn"],
            explanation: "A strong introduction identifies the audience, problem, solution and benefit."
        }
    ],

    "Data Analysis": [
        {
            title: "Interpret Student Scores",
            level: "Beginner",
            type: "data",
            prompt: "The table shows the marks of five students. Which student scored the highest, and what is the highest score?",
            table: [
                ["Student", "Marks"],
                ["A", "72"],
                ["B", "85"],
                ["C", "91"],
                ["D", "68"],
                ["E", "79"]
            ],
            expected: ["c 91", "student c 91", "c, 91", "91"],
            explanation: "Student C scored the highest with 91 marks."
        },
        {
            title: "Find the Average",
            level: "Intermediate",
            type: "data",
            prompt: "The monthly sales values are 100, 150, 200 and 250. Calculate the average sales.",
            table: [
                ["Month", "Sales"],
                ["January", "100"],
                ["February", "150"],
                ["March", "200"],
                ["April", "250"]
            ],
            expected: ["175"],
            explanation: "Average = (100 + 150 + 200 + 250) / 4 = 175."
        }
    ],

    "Critical Thinking": [
        {
            title: "Evaluate a Claim",
            level: "Beginner",
            type: "rubric",
            prompt: "A website claims that students who study for 10 hours every day always get high marks. What questions would you ask before accepting this claim?",
            keywords: ["evidence", "source", "study", "quality", "result", "individual"],
            explanation: "Critical thinking means checking evidence, considering other factors and avoiding unsupported conclusions."
        },
        {
            title: "Choose a Solution",
            level: "Intermediate",
            type: "rubric",
            prompt: "A college wants to reduce long queues at its canteen. Suggest a practical solution and explain why it may work.",
            keywords: ["order", "online", "queue", "time", "system", "student"],
            explanation: "A good response identifies the problem, proposes a practical solution and explains its expected impact."
        }
    ],

    "UI Design": [
        {
            title: "Improve a Login Page",
            level: "Beginner",
            type: "rubric",
            prompt: "A login page has tiny text, unclear buttons and too many colours. Suggest at least three improvements.",
            keywords: ["read", "button", "contrast", "simple", "layout", "clear", "access"],
            explanation: "Good interface design focuses on readability, clear actions, consistency and accessibility."
        },
        {
            title: "Design a Student Dashboard",
            level: "Intermediate",
            type: "rubric",
            prompt: "Plan the main sections of a student dashboard. Explain what information should appear first and why.",
            keywords: ["progress", "schedule", "course", "task", "navigation", "important"],
            explanation: "A useful dashboard prioritises important information and provides clear navigation."
        }
    ],

    "Creativity": [
        {
            title: "Redesign a Daily Activity",
            level: "Beginner",
            type: "rubric",
            prompt: "Suggest a creative way to make students remember their daily college tasks without relying only on a normal checklist.",
            keywords: ["reminder", "visual", "reward", "game", "calendar", "creative"],
            explanation: "Creative thinking explores different approaches while keeping the solution useful."
        },
        {
            title: "Develop a New Feature",
            level: "Intermediate",
            type: "rubric",
            prompt: "Suggest one useful feature for an online learning platform that could make students more consistent.",
            keywords: ["progress", "reminder", "goal", "practice", "feedback", "motivation"],
            explanation: "A good idea addresses a real user need and explains how the feature helps."
        }
    ],

    "User Research": [
        {
            title: "Understand Student Needs",
            level: "Beginner",
            type: "rubric",
            prompt: "You are designing a college timetable application. Write three questions you would ask students before developing it.",
            keywords: ["schedule", "class", "notification", "user", "need", "feedback"],
            explanation: "Useful research questions are open-ended and help discover actual user needs."
        },
        {
            title: "Identify a User Problem",
            level: "Intermediate",
            type: "rubric",
            prompt: "Students often miss assignment deadlines. Describe how you would find out why this happens before designing a solution.",
            keywords: ["interview", "survey", "student", "reason", "observe", "feedback"],
            explanation: "Research should gather evidence from users instead of assuming the reason."
        }
    ],

    "Digital Marketing": [
        {
            title: "Plan a Campaign",
            level: "Beginner",
            type: "rubric",
            prompt: "A college is organising a technical event. Suggest a simple digital marketing campaign to reach students.",
            keywords: ["social", "audience", "poster", "platform", "content", "registration"],
            explanation: "A useful campaign identifies the audience, chooses suitable platforms and gives a clear call to action."
        },
        {
            title: "Choose a Target Audience",
            level: "Intermediate",
            type: "rubric",
            prompt: "A beginner coding workshop is being organised. Describe the target audience and how you would reach them online.",
            keywords: ["beginner", "student", "social", "coding", "interest", "audience"],
            explanation: "A strong marketing plan identifies the audience and selects relevant communication channels."
        }
    ],

    "Content Creation": [
        {
            title: "Write a Social Media Caption",
            level: "Beginner",
            type: "rubric",
            prompt: "Write an engaging social media caption promoting a free college coding workshop.",
            keywords: ["coding", "workshop", "free", "register", "learn", "join"],
            explanation: "An effective caption is relevant, clear and encourages the reader to take action."
        },
        {
            title: "Create a Content Idea",
            level: "Intermediate",
            type: "rubric",
            prompt: "Suggest a short video idea that would encourage beginners to learn programming.",
            keywords: ["beginner", "video", "learn", "problem", "solution", "engage"],
            explanation: "Good content has a clear audience, purpose and engaging message."
        }
    ],

    "Analytics": [
        {
            title: "Understand Campaign Results",
            level: "Beginner",
            type: "data",
            prompt: "Two campaigns received the following clicks. Which campaign received more clicks?",
            table: [
                ["Campaign", "Clicks"],
                ["A", "450"],
                ["B", "720"]
            ],
            expected: ["b", "720", "campaign b"],
            explanation: "Campaign B received 720 clicks, which is more than Campaign A."
        },
        {
            title: "Calculate Conversion Rate",
            level: "Intermediate",
            type: "data",
            prompt: "A campaign received 500 visitors and 50 registrations. What is the conversion rate as a percentage?",
            table: [
                ["Metric", "Value"],
                ["Visitors", "500"],
                ["Registrations", "50"]
            ],
            expected: ["10", "10%"],
            explanation: "Conversion rate = (50 / 500) × 100 = 10%."
        }
    ]
};

/* -------------------- ASSESSMENT -------------------- */

const assessmentQuestions = [
    {
        question: "How confident are you in performing practical tasks related to this career?",
        options: ["Not confident", "Slightly confident", "Moderately confident", "Very confident"],
        scores: [1, 2, 3, 4]
    },
    {
        question: "How often do you practise skills outside your regular classes?",
        options: ["Never", "Rarely", "Sometimes", "Frequently"],
        scores: [1, 2, 3, 4]
    },
    {
        question: "When you face a difficult task, what do you usually do?",
        options: ["Avoid it", "Look for a complete solution", "Try with some help", "Break it down and solve it"],
        scores: [1, 2, 3, 4]
    },
    {
        question: "How well can you explain your work or decisions to others?",
        options: ["Not yet", "With difficulty", "Fairly well", "Confidently"],
        scores: [1, 2, 3, 4]
    }
];

function createAssessment() {
    if (!selectedCareer) {
        document.getElementById("assessment-container").innerHTML =
            '<p>Please select a career first.</p><button class="primary-btn" onclick="showPage(\'careers\')">Choose Career</button>';
        return;
    }

    const container = document.getElementById("assessment-container");

    container.innerHTML = `
        <h3>${escapeHTML(selectedCareer)} Assessment</h3>
        <p>This initial assessment measures your self-reported confidence and learning habits. Practical sessions provide additional performance evidence.</p>
        <form id="assessment-form">
            ${assessmentQuestions.map((q, i) => `
                <div class="question-block">
                    <h4>${i + 1}. ${escapeHTML(q.question)}</h4>
                    ${q.options.map((option, j) => `
                        <label class="option-label">
                            <input type="radio" name="q${i}" value="${q.scores[j]}" required>
                            ${escapeHTML(option)}
                        </label>
                    `).join("")}
                </div>
            `).join("")}
            <button class="primary-btn" type="submit">Submit Assessment</button>
        </form>
    `;

    document.getElementById("assessment-form").addEventListener("submit", submitAssessment);
}

function submitAssessment(event) {
    event.preventDefault();

    const formData = new FormData(event.target);
    let total = 0;

    assessmentQuestions.forEach((q, i) => {
        total += Number(formData.get(`q${i}`));
    });

    const score = Math.round((total / 16) * 100);
    assessments[selectedCareer] = {
        score,
        date: new Date().toISOString()
    };

    saveData(STORAGE.assessments, assessments);

    document.getElementById("assessment-container").innerHTML = `
        <div class="feedback">
            <h3>Assessment Completed</h3>
            <h2>${score}%</h2>
            <p>This score reflects your self-reported confidence and habits, not a verified practical ability score.</p>
            <button class="primary-btn" onclick="displayResults()">View Results</button>
        </div>
    `;

    updateDashboard();
    updateProgress();
}

function displayResults() {
    showPage("results");

    const result = assessments[selectedCareer];

    document.getElementById("results-container").innerHTML = result ? `
        <h3>${escapeHTML(selectedCareer)}</h3>
        <h2 class="result-score">${result.score}%</h2>
        <p>Self-assessment score</p>
        <p>${result.score < 50
            ? "Start with beginner challenges and build your confidence through practice."
            : result.score < 75
                ? "You have a foundation. Focus on practical tasks to strengthen your abilities."
                : "You report strong confidence. Try more challenging practical sessions to test your skills."
        }</p>
        <button class="primary-btn" onclick="showPage('practice')">Start Practical Practice</button>
    ` : "No assessment result found for this career.";
}

/* -------------------- CAREER SELECTION -------------------- */

function selectCareer(career) {
    selectedCareer = career;
    localStorage.setItem(STORAGE.career, career);

    document.getElementById("career-details").classList.remove("hidden");
    document.getElementById("career-details").innerHTML = `
        <h3>${escapeHTML(career)}</h3>
        <p>${escapeHTML(careerDescriptions[career])}</p>
        <h4>Skills covered</h4>
        <div class="challenge-meta">
            ${careerSkills[career].map(skill => `<span class="tag">${escapeHTML(skill)}</span>`).join("")}
        </div>
        <button class="primary-btn" onclick="showPage('assessment')">Start Assessment</button>
        <button class="secondary-btn" onclick="showPage('practice')" style="color:var(--primary);background:white;border:1px solid var(--border)">Explore Practice</button>
    `;

    updateDashboard();
    updateProgress();
    renderPracticeSkills();
    generateRoadmap();
}

/* -------------------- PRACTICE LAB -------------------- */

function renderPracticeSkills() {
    const container = document.getElementById("practice-skill-list");

    if (!selectedCareer) {
        container.innerHTML = `<div class="panel">Choose a career to see its practical skill sessions.</div>`;
        return;
    }

    container.innerHTML = careerSkills[selectedCareer].map(skill => {
        const score = getSkillScore(skill);
        const count = attempts.filter(a => a.career === selectedCareer && a.skill === skill).length;

        return `
            <button class="skill-choice ${currentSkill === skill ? "selected" : ""}"
                onclick="openPractice('${escapeHTML(skill)}')">
                <strong>${escapeHTML(skill)}</strong>
                <span>${count} attempts · ${score === null ? "Not practised" : score + "% average"}</span>
            </button>
        `;
    }).join("");
}

function openPractice(skill) {
    currentSkill = skill;

    const challenges = practiceLibrary[skill];

    if (!challenges) {
        document.getElementById("practice-details").innerHTML = "<p>No activities available for this skill yet.</p>";
        return;
    }

    const index = currentChallengeIndex[skill] || 0;
    currentChallenge = challenges[index % challenges.length];

    renderPracticeSkills();
    renderChallenge();
}

function nextChallenge() {
    if (!currentSkill) return;

    const total = practiceLibrary[currentSkill].length;
    currentChallengeIndex[currentSkill] = ((currentChallengeIndex[currentSkill] || 0) + 1) % total;

    currentChallenge = practiceLibrary[currentSkill][currentChallengeIndex[currentSkill]];
    renderChallenge();
}

function renderChallenge() {
    const challenge = currentChallenge;
    const container = document.getElementById("practice-details");

    let inputHTML = "";

    if (challenge.type === "code") {
        inputHTML = `
            <label>Programming Language
                <select id="code-language" onchange="changeLanguage(this.value)">
                    <option value="javascript">JavaScript (runnable here)</option>
                    <option value="c">C (code review only)</option>
                    <option value="java">Java (code review only)</option>
                    <option value="python">Python (code review only)</option>
                </select>
            </label>
            <textarea id="code-editor" class="code-editor" spellcheck="false">${escapeHTML(challenge.starter)}</textarea>
            <div class="editor-controls">
                <button class="primary-btn" onclick="runCode()">Run JavaScript</button>
                <button class="secondary-btn" style="color:var(--primary);background:white;border:1px solid var(--border)" onclick="resetCode()">Reset Code</button>
                <button class="secondary-btn" style="color:var(--primary);background:white;border:1px solid var(--border)" onclick="submitCode()">Submit Attempt</button>
            </div>
            <div id="code-output" class="output-box">Output will appear here.</div>
            <p class="answer-details">JavaScript can run in this browser. C, Java and Python code can be written and submitted for a basic task review, but this prototype does not connect to external compilers.</p>
        `;
    } else if (challenge.type === "sql") {
        inputHTML = `
            <div class="challenge-prompt">
                <strong>Sample employee table</strong>
                <table class="data-table">
                    <tr><th>id</th><th>name</th><th>salary</th><th>department_id</th></tr>
                    <tr><td>1</td><td>Asha</td><td>25000</td><td>1</td></tr>
                    <tr><td>2</td><td>Rahul</td><td>40000</td><td>2</td></tr>
                    <tr><td>3</td><td>Meera</td><td>55000</td><td>1</td></tr>
                    <tr><td>4</td><td>Arun</td><td>35000</td><td>2</td></tr>
                </table>
            </div>
            <textarea id="challenge-answer" class="challenge-input" placeholder="Write your SQL query here...">${escapeHTML(challenge.starter)}</textarea>
            <button class="primary-btn" onclick="submitPractice()">Check Query</button>
            <p class="answer-details">This is a local SQL practice simulator using sample data, not a live MySQL database.</p>
        `;
    } else {
        inputHTML = `
            ${challenge.table ? `
                <table class="data-table">
                    ${challenge.table.map((row, i) => `
                        <tr>${row.map(cell => i === 0 ? `<th>${escapeHTML(cell)}</th>` : `<td>${escapeHTML(cell)}</td>`).join("")}</tr>
                    `).join("")}
                </table>
            ` : ""}
            <textarea id="challenge-answer" class="challenge-input" placeholder="Write your answer here..."></textarea>
            <button class="primary-btn" onclick="submitPractice()">Submit Answer</button>
        `;
    }

    container.innerHTML = `
        <div class="challenge-meta">
            <span class="tag">${escapeHTML(currentSkill)}</span>
            <span class="tag">${escapeHTML(challenge.level)}</span>
            <span class="tag">Practical Session</span>
        </div>
        <h3>${escapeHTML(challenge.title)}</h3>
        <div class="challenge-prompt">${escapeHTML(challenge.prompt).replace(/\n/g, "<br>")}</div>
        ${inputHTML}
        <div id="practice-feedback"></div>
        <button class="secondary-btn" style="color:var(--primary);background:white;border:1px solid var(--border);margin-top:15px" onclick="nextChallenge()">Next Challenge →</button>
    `;
}

function changeLanguage(language) {
    currentCodeLanguage = language;

    const editor = document.getElementById("code-editor");
    const output = document.getElementById("code-output");

    if (!editor || !currentChallenge) return;

    const templates = {
        javascript: currentChallenge.starter,
        c: `#include <stdio.h>\n\nint main() {\n    // Write your solution here\n    return 0;\n}`,
        java: `public class Main {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}`,
        python: `# Write your solution here\n`
    };

    editor.value = templates[language];
    output.textContent = language === "javascript"
        ? "JavaScript is ready to run."
        : "No compiler is connected for this language. You can still write and submit your code for a basic review.";
}

function resetCode() {
    const editor = document.getElementById("code-editor");
    if (editor && currentChallenge) editor.value = currentChallenge.starter;

    const output = document.getElementById("code-output");
    if (output) output.textContent = "Code reset.";
}

function runCode() {
    const editor = document.getElementById("code-editor");
    const output = document.getElementById("code-output");

    if (!editor || !output) return;

    if (currentCodeLanguage !== "javascript") {
        output.textContent = "A compiler is not connected for this language. Switch to JavaScript to run code in this prototype.";
        return;
    }

    const code = editor.value;

    const workerCode = `
        self.onmessage = function(event) {
            const logs = [];
            const originalLog = console.log;
            console.log = (...args) => logs.push(args.join(" "));
            try {
                const result = (new Function(event.data))();
                if (result !== undefined) logs.push(String(result));
                self.postMessage({ output: logs.join("\\n") || "Program executed with no printed output." });
            } catch(error) {
                self.postMessage({ error: error.message });
            } finally {
                console.log = originalLog;
            }
        };
    `;

    let worker;
    let workerURL;

    try {
        workerURL = URL.createObjectURL(new Blob([workerCode], { type: "text/javascript" }));
        worker = new Worker(workerURL);

        const timeout = setTimeout(() => {
            worker.terminate();
            URL.revokeObjectURL(workerURL);
            output.textContent = "Execution stopped: time limit reached.";
        }, 2000);

        worker.onmessage = event => {
            clearTimeout(timeout);
            worker.terminate();
            URL.revokeObjectURL(workerURL);
            output.textContent = event.data.error
                ? "Error: " + event.data.error
                : event.data.output;
        };

        worker.onerror = () => {
            clearTimeout(timeout);
            worker.terminate();
            URL.revokeObjectURL(workerURL);
            output.textContent = "The program could not be executed.";
        };

        worker.postMessage(code);
    } catch {
        if (worker) worker.terminate();
        if (workerURL) URL.revokeObjectURL(workerURL);
        output.textContent = "Your browser could not start the code runner.";
    }
}

function submitCode() {
    const editor = document.getElementById("code-editor");
    if (!editor) return;

    const code = editor.value.trim();

    if (!code) {
        showFeedback("Please write some code before submitting.", false);
        return;
    }

    if (currentCodeLanguage !== "javascript") {
        const hasCode = code.length > 15 && !code.includes("Write your solution here");
        const score = hasCode ? 50 : 0;

        saveAttempt(currentSkill, score, currentChallenge.title);
        showFeedback(
            hasCode
                ? "Your code has been saved as an attempt. A basic writing check was completed, but correctness has not been verified by a compiler."
                : "Add more of your solution before submitting.",
            hasCode,
            currentChallenge.explanation
        );
        return;
    }

    const output = document.getElementById("code-output").textContent.trim();
    const expected = currentChallenge.expected;

    const passed = output === expected;
    const score = passed ? 100 : 30;

    saveAttempt(currentSkill, score, currentChallenge.title);
    showFeedback(
        passed ? "Excellent! Your output matches the expected answer." : "Your output does not match the expected answer yet. Review your logic and try again.",
        passed,
        currentChallenge.explanation
    );
}

/* -------------------- PRACTICE EVALUATION -------------------- */

function submitPractice() {
    const input = document.getElementById("challenge-answer");

    if (!input) return;

    const answer = input.value.trim();

    if (!answer) {
        showFeedback("Please enter your answer before submitting.", false);
        return;
    }

    const challenge = currentChallenge;
    const normal = answer.toLowerCase().replace(/\s+/g, " ").trim();

    let score = 0;
    let passed = false;
    let feedback = "";

    if (challenge.type === "sql") {
        const expected = challenge.expected.toLowerCase();
        const normalized = normal.replace(/;$/, "");

        passed = normalized.includes(expected);
        score = passed ? 100 : 25;

        feedback = passed
            ? "Good query! Your answer contains the required SQL condition."
            : "Review the required SQL clause and try again.";
    } else if (challenge.expected) {
        passed = challenge.expected.some(value => normal.includes(value.toLowerCase()));
        score = passed ? 100 : 25;

        feedback = passed
            ? "Correct! You identified the expected answer."
            : "Not quite. Review the explanation and try another challenge.";
    } else {
        const keywords = challenge.keywords || [];
        const matched = keywords.filter(word => normal.includes(word.toLowerCase()));
        const coverage = matched.length / keywords.length;
        const lengthBonus = normal.split(" ").length >= 15 ? 15 : 0;

        score = Math.min(100, Math.round(coverage * 85 + lengthBonus));
        passed = score >= 55;

        feedback = passed
            ? "Good attempt! Your answer covers several important points."
            : "Your answer needs more detail. Consider the key points in the feedback.";
    }

    saveAttempt(currentSkill, score, challenge.title);
    showFeedback(feedback, passed, challenge.explanation, score);
}

function showFeedback(message, passed, explanation, score) {
    const container = document.getElementById("practice-feedback");
    if (!container) return;

    container.innerHTML = `
        <div class="feedback ${passed ? "" : "error"}">
            <h4>${passed ? "✓ Attempt Recorded" : "Keep Improving"}</h4>
            <p>${escapeHTML(message)}</p>
            ${score !== undefined ? `<p><strong>Attempt score: ${score}%</strong></p>` : ""}
            <p class="answer-details"><strong>Learning feedback:</strong> ${escapeHTML(explanation || "")}</p>
        </div>
    `;

    updateDashboard();
    updateProgress();
    renderPracticeSkills();
    generateRoadmap();
}

function saveAttempt(skill, score, title) {
    attempts.push({
        career: selectedCareer,
        skill,
        title,
        score,
        date: new Date().toISOString()
    });

    saveData(STORAGE.attempts, attempts);
}

function getSkillScore(skill) {
    const records = attempts.filter(a => a.career === selectedCareer && a.skill === skill);

    if (!records.length) return null;

    const total = records.reduce((sum, item) => sum + item.score, 0);
    return Math.round(total / records.length);
}

/* -------------------- DASHBOARD -------------------- */

function updateDashboard() {
    const careerAttempts = attempts.filter(a => a.career === selectedCareer);
    const completedSkills = new Set(careerAttempts.map(a => a.skill));

    const average = careerAttempts.length
        ? Math.round(careerAttempts.reduce((sum, a) => sum + a.score, 0) / careerAttempts.length)
        : 0;

    document.getElementById("overall-score").textContent = average + "%";
    document.getElementById("skills-assessed").textContent = completedSkills.size;
    document.getElementById("tasks-completed").textContent = careerAttempts.length;
    document.getElementById("dashboard-streak").textContent = calculateStreak() + " days";

    document.getElementById("welcome-message").textContent =
        profile.name ? `Welcome back, ${profile.name}!` : "Welcome to your ReSkill dashboard.";

    document.getElementById("career-goal").textContent =
        selectedCareer || "No career selected yet.";

    const overview = document.getElementById("skill-overview");

    if (!selectedCareer) {
        overview.innerHTML = "<p>Select a career to view your skill overview.</p>";
        document.getElementById("next-step").textContent = "Choose a career and complete your assessment.";
        return;
    }

    overview.innerHTML = careerSkills[selectedCareer].map(skill => {
        const score = getSkillScore(skill);
        const value = score === null ? 0 : score;

        return `
            <div class="skill-row">
                <div class="skill-row-header">
                    <span>${escapeHTML(skill)}</span>
                    <span>${score === null ? "Not practised" : score + "%"}</span>
                </div>
                <div class="progress-track">
                    <div class="progress-fill" style="width:${value}%"></div>
                </div>
            </div>
        `;
    }).join("");

    const weakSkill = careerSkills[selectedCareer]
        .map(skill => ({ skill, score: getSkillScore(skill) }))
        .sort((a, b) => (a.score ?? -1) - (b.score ?? -1))[0];

    document.getElementById("next-step").textContent =
        weakSkill.score === null
            ? `Start a practical session in ${weakSkill.skill}.`
            : `Focus on improving ${weakSkill.skill}, your current lowest-scoring skill.`;
}

/* -------------------- ROADMAP -------------------- */

function generateRoadmap() {
    const container = document.getElementById("roadmap-container");

    if (!selectedCareer) {
        container.innerHTML = "Select a career to generate your roadmap.";
        return;
    }

    container.innerHTML = `
        <h3>${escapeHTML(selectedCareer)} Development Plan</h3>
        <p>Complete the practical activities for each skill and review your scores.</p>
        ${careerSkills[selectedCareer].map((skill, index) => {
            const score = getSkillScore(skill);
            const done = score !== null;

            return `
                <div class="roadmap-item">
                    <div class="roadmap-check">${done ? "✓" : index + 1}</div>
                    <div>
                        <strong>${escapeHTML(skill)}</strong>
                        <p>${done ? `Practised · Average score ${score}%` : "Not practised yet"}</p>
                        <button class="text-btn" onclick="showPage('practice');openPractice('${escapeHTML(skill)}')">
                            ${done ? "Practise Again →" : "Start Session →"}
                        </button>
                    </div>
                </div>
            `;
        }).join("")}
    `;
}

/* -------------------- PROGRESS -------------------- */

function calculateStreak() {
    const dates = [...new Set(attempts.map(a =>
        new Date(a.date).toDateString()
    ))].map(date => new Date(date).setHours(0, 0, 0, 0)).sort((a, b) => b - a);

    if (!dates.length) return 0;

    const today = new Date().setHours(0, 0, 0, 0);
    const yesterday = today - 86400000;

    if (dates[0] !== today && dates[0] !== yesterday) return 0;

    let streak = 1;

    for (let i = 1; i < dates.length; i++) {
        if (dates[i - 1] - dates[i] === 86400000) {
            streak++;
        } else {
            break;
        }
    }

    return streak;
}

function updateProgress() {
    const careerAttempts = attempts.filter(a => a.career === selectedCareer);

    document.getElementById("practice-count").textContent = careerAttempts.length;
    document.getElementById("challenge-count").textContent =
        careerAttempts.filter(a => a.score >= 55).length;
    document.getElementById("streak-count").textContent = calculateStreak();

    const history = document.getElementById("progress-history");

    if (!careerAttempts.length) {
        history.innerHTML = "<p>No practical attempts recorded yet. Start a session to see your performance.</p>";
    } else {
        const skills = careerSkills[selectedCareer] || [];

        history.innerHTML = skills.map(skill => {
            const records = careerAttempts.filter(a => a.skill === skill);
            if (!records.length) return "";

            const average = getSkillScore(skill);

            return `
                <div class="skill-row">
                    <div class="skill-row-header">
                        <span>${escapeHTML(skill)}</span>
                        <span>${average}% average · ${records.length} attempts</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width:${average}%"></div>
                    </div>
                </div>
            `;
        }).join("");
    }
}

function saveReflection() {
    const value = document.getElementById("weekly-reflection").value.trim();

    saveData(STORAGE.reflection, value);

    document.getElementById("reflection-message").textContent =
        "Your reflection has been saved in this browser.";
}

/* -------------------- STUDENT PROFILE -------------------- */

function loadProfile() {
    document.getElementById("student-name").value = profile.name || "";
    document.getElementById("student-college").value = profile.college || "";
    document.getElementById("student-course").value = profile.course || "";
    document.getElementById("student-year").value = profile.year || "";
    document.getElementById("student-semester").value = profile.semester || "";

    renderProfileSummary();
}

function renderProfileSummary() {
    const container = document.getElementById("profile-summary");

    if (!profile.name) {
        container.innerHTML = "<p>Your profile details will appear here after you save them.</p>";
        return;
    }

    container.innerHTML = `
        <h3>Profile Saved</h3>
        <p><strong>Name:</strong> ${escapeHTML(profile.name)}</p>
        <p><strong>College:</strong> ${escapeHTML(profile.college)}</p>
        <p><strong>Course:</strong> ${escapeHTML(profile.course)}</p>
        <p><strong>Year:</strong> ${escapeHTML(profile.year)}</p>
        <p><strong>Semester:</strong> ${escapeHTML(profile.semester)}</p>
        <p><strong>Career Goal:</strong> ${escapeHTML(selectedCareer || "Not selected yet")}</p>
        <p class="answer-details">Your profile is saved locally in this browser.</p>
    `;
}

document.getElementById("profile-form").addEventListener("submit", event => {
    event.preventDefault();

    profile = {
        name: document.getElementById("student-name").value.trim(),
        college: document.getElementById("student-college").value.trim(),
        course: document.getElementById("student-course").value.trim(),
        year: document.getElementById("student-year").value,
        semester: document.getElementById("student-semester").value
    };

    saveData(STORAGE.profile, profile);
    renderProfileSummary();
    updateDashboard();

    alert("Student profile saved successfully!");
});

/* -------------------- NAVIGATION -------------------- */

function showPage(pageId) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active");
    });

    const page = document.getElementById(pageId);
    if (page) page.classList.add("active");

    if (pageId === "assessment") createAssessment();
    if (pageId === "practice") renderPracticeSkills();
    if (pageId === "roadmap") generateRoadmap();
    if (pageId === "dashboard") updateDashboard();
    if (pageId === "progress") updateProgress();
    if (pageId === "profile") renderProfileSummary();
    if (pageId === "results") {
        const result = assessments[selectedCareer];
        document.getElementById("results-container").innerHTML = result
            ? `<h3>${escapeHTML(selectedCareer)}</h3><h2>${result.score}%</h2><p>Self-assessment score</p>`
            : "Complete an assessment to view your results.";
    }

    window.scrollTo({ top: 0, behavior: "smooth" });
}

/* -------------------- RESET -------------------- */

function resetAllData() {
    const confirmed = confirm(
        "Are you sure you want to clear your ReSkill profile, assessments and all practice records from this browser?"
    );

    if (!confirmed) return;

    Object.values(STORAGE).forEach(key => localStorage.removeItem(key));

    profile = {};
    selectedCareer = "";
    assessments = {};
    attempts = [];
    currentSkill = "";

    loadProfile();
    renderPracticeSkills();
    updateDashboard();
    updateProgress();
    generateRoadmap();

    document.getElementById("weekly-reflection").value = "";
    document.getElementById("reflection-message").textContent = "";

    alert("Your ReSkill data has been reset.");
    showPage("home");
}

/* -------------------- INITIAL LOAD -------------------- */

document.addEventListener("DOMContentLoaded", () => {
    loadProfile();

    document.getElementById("weekly-reflection").value =
        readData(STORAGE.reflection, "");

    updateDashboard();
    updateProgress();
    renderPracticeSkills();
    generateRoadmap();
});
