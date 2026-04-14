const coursesSeed = [
  { id: 1, category: "Science", title: "HSC Physics", price: 3000 },
  { id: 2, category: "Admission", title: "Engineering Prep", price: 4500 },
  { id: 3, category: "Math", title: "SSC Math", price: 2500 },
  { id: 4, category: "Biology", title: "Medical Prep", price: 4800 },
  { id: 5, category: "English", title: "Spoken English", price: 1800 },
  { id: 6, category: "ICT", title: "Programming Basics", price: 3500 }
];

const defaultUsers = [
  { name: "Student Demo", email: "student@demo.com", password: "123456", role: "student", institute: "Demo College", levelOfStudy: "HSC" },
  { name: "Teacher Demo", email: "teacher@demo.com", password: "123456", role: "teacher", institute: "Demo College", qualification: "MSc" },
  { name: "Admin Demo", email: "admin@demo.com", password: "123456", role: "admin", phoneNumber: "01700000000" }
];

const store = {
  get(key, fallback) {
    const data = localStorage.getItem(key);
    if (!data) return fallback;
    try {
      return JSON.parse(data);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
  }
};

if (!localStorage.getItem("dd-users")) store.set("dd-users", defaultUsers);
if (!localStorage.getItem("dd-courses")) store.set("dd-courses", coursesSeed);
if (!localStorage.getItem("dd-enrollments")) store.set("dd-enrollments", {});
if (!localStorage.getItem("dd-questions")) {
  store.set("dd-questions", [
    { id: 1, studentEmail: "student@demo.com", title: "Newton's Law confusion", description: "Need derivation of F=ma.", status: "pending", answer: "" },
    { id: 2, studentEmail: "student@demo.com", title: "Calculus limit", description: "How to solve sinx/x?", status: "solved", answer: "Use standard limit as x -> 0." }
  ]);
}

const app = document.getElementById("app");

const rolePaths = {
  student: "/student/dashboard",
  teacher: "/teacher/dashboard",
  admin: "/admin/dashboard"
};

function currentUser() {
  return store.get("dd-session", null);
}

function setCurrentUser(user) {
  store.set("dd-session", user);
}

function route() {
  const hash = window.location.hash || "#/";
  return hash.startsWith("#") ? hash.slice(1) : hash;
}

function go(path) {
  window.location.hash = `#${path}`;
}

function navHtml() {
  const user = currentUser();
  const desktopPublic = `
    <a class="nav-link" href="#/" data-scroll-courses="1">Courses</a>
    <div class="dropdown" id="join-dropdown">
      <button class="nav-button" id="join-btn">Join as</button>
      <div class="menu">
        <a href="#/login/teacher">Teacher</a>
        <a href="#/login/student">Student</a>
        <a href="#/login/admin">Admin</a>
      </div>
    </div>
  `;

  const desktopPrivate = user
    ? `
    <a class="nav-link" href="#${rolePaths[user.role]}">Dashboard</a>
    ${user.role === "teacher" ? '<a class="nav-link" href="#/teacher/solved">Solved Questions</a>' : ""}
    ${user.role === "student" ? '<a class="nav-link" href="#/student/question-history">Q&A History</a>' : ""}
    <a class="nav-link" href="#/${user.role}/profile">Profile</a>
    <button class="cta" id="logout-btn">Logout</button>
  `
    : "";

  const mobilePublic = `
    <a class="nav-link" href="#/" data-scroll-courses="1">Courses</a>
    <a class="nav-link" href="#/login/teacher">Teacher Login</a>
    <a class="nav-link" href="#/login/student">Student Login</a>
    <a class="nav-link" href="#/login/admin">Admin Login</a>
  `;

  const mobilePrivate = user
    ? `
    <a class="nav-link" href="#${rolePaths[user.role]}">Dashboard</a>
    ${user.role === "teacher" ? '<a class="nav-link" href="#/teacher/solved">Solved Questions</a>' : ""}
    ${user.role === "student" ? '<a class="nav-link" href="#/student/question-history">Q&A History</a>' : ""}
    <a class="nav-link" href="#/${user.role}/profile">Profile</a>
    <button class="cta" id="mobile-logout-btn">Logout</button>
  `
    : "";

  return `
    <header class="navbar">
      <div class="nav-inner">
        <a class="brand" href="#${user ? rolePaths[user.role] : "/"}">
          <img src="./assets/logo.png" alt="DoubtDesk logo" />
          <span>DoubtDesk</span>
        </a>
        <div class="nav-links">${user ? desktopPrivate : desktopPublic}</div>
        <button class="mobile-toggle" id="mobile-toggle">☰</button>
      </div>
      <div class="mobile-panel" id="mobile-panel">${user ? mobilePrivate : mobilePublic}</div>
    </header>
  `;
}

function footerHtml() {
  return `
    <footer class="footer">
      <div class="footer-inner">
        <div>© ${new Date().getFullYear()} DoubtDesk. All rights reserved.</div>
        <div class="footer-links">
          <a href="#/">Privacy Policy</a>
          <a href="#/">Terms of Service</a>
          <a href="#/">FAQ</a>
        </div>
      </div>
    </footer>
  `;
}

function homePage() {
  const courses = store.get("dd-courses", []);
  const user = currentUser();
  const enrollments = store.get("dd-enrollments", {});
  const currentEnrollments = user && user.role === "student" ? enrollments[user.email] || [] : [];

  const cards = courses
    .map((course) => {
      const enrolled = currentEnrollments.includes(course.title);
      return `
        <article class="course-card">
          <div class="course-top">
            <h3>${course.category}</h3>
            <p>${course.title}</p>
          </div>
          <div class="course-main">
            <h4>${course.title}</h4>
            <ul>
              <li>All subjects covered</li>
              <li>Ask unlimited questions</li>
              <li>24/7 doubt posting facility</li>
            </ul>
            <div class="actions">
              <button class="pill purple">${course.price} BDT</button>
              <button class="pill ${enrolled ? "gray" : "green"}" data-enroll="${course.title}" ${enrolled ? "disabled" : ""}>
                ${enrolled ? "Already Enrolled" : "Enroll Now"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  return `
    <main class="main">
      <section class="section">
        <div class="hero-wrapper">
          <div class="hero-left">
            <span class="hero-badge">🎓 Bangladesh's #1 Doubt Platform</span>
            <h1 class="hero-title">From Confusion to Clarity — <span class="hero-highlight">DoubtDesk</span></h1>
            <p class="hero-subtitle">Struggling with a tough question? Get clear, subject-specific answers from verified expert teachers. Learn faster, understand deeper.</p>
            <div class="hero-actions">
              <a href="#/register/student" class="hero-cta-primary">Get Started Free →</a>
              <a href="#courses-section" class="hero-cta-secondary" data-scroll-courses="1">Explore Courses</a>
            </div>
            <div class="hero-stats">
              <div class="hero-stat"><span class="hero-stat-num">500+</span><span class="hero-stat-label">Students</span></div>
              <div class="hero-stat-divider"></div>
              <div class="hero-stat"><span class="hero-stat-num">50+</span><span class="hero-stat-label">Expert Teachers</span></div>
              <div class="hero-stat-divider"></div>
              <div class="hero-stat"><span class="hero-stat-num">1000+</span><span class="hero-stat-label">Doubts Solved</span></div>
            </div>
          </div>
          <div class="hero-right">
            <div class="hero-image-wrap">
              <img src="./assets/stress.png" alt="Student learning on DoubtDesk" class="hero-img" />
              <div class="hero-float-card hero-float-top">
                <span class="hero-float-icon">✅</span>
                <div>
                  <p class="hero-float-title">Doubt Solved!</p>
                  <p class="hero-float-sub">Newton's Law derivation</p>
                </div>
              </div>
              <div class="hero-float-card hero-float-bottom">
                <span class="hero-float-icon">⚡</span>
                <div>
                  <p class="hero-float-title">Instant Answers</p>
                  <p class="hero-float-sub">Avg. response in 10 minutes </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="hero-features">
          <div class="feature-card">
            <div class="feature-icon" style="background:#eef2ff; color:#4f46e5;">📚</div>
            <h3 class="feature-title">Expert Teachers</h3>
            <p class="feature-desc">All our teachers are verified subject matter experts ready to solve your doubts.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background:#dcfce7; color:#16a34a;">🎯</div>
            <h3 class="feature-title">Subject Specific</h3>
            <p class="feature-desc">Get targeted help for Physics, Chemistry, Math, Biology and more.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background:#ffedd5; color:#ea580c;">⚡</div>
            <h3 class="feature-title">Fast Responses</h3>
            <p class="feature-desc">Questions assigned directly to teachers so you get answers quickly.</p>
          </div>
          <div class="feature-card">
            <div class="feature-icon" style="background:#fce7f3; color:#be185d;">📎</div>
            <h3 class="feature-title">Rich Attachments</h3>
            <p class="feature-desc">Upload images, voice notes or PDFs to describe your problem clearly.</p>
          </div>
        </div>
      </section>

      <section class="section" id="courses-section">
        <h2 class="hero-title">Our Popular Courses</h2>
        <p style="text-align:center; color:var(--muted); margin-top:-10px; margin-bottom:24px;">Choose a course and start clearing your doubts today</p>
        <div class="cards">${cards}</div>
      </section>
    </main>
  `;
}

function authPanel(title, inner, hint = "") {
  return `<main class="main"><section class="section"><div class="panel"><h2>${title}</h2>${inner}${hint}</div></section></main>`;
}

function loginPage(role, title, registerPath) {
  return authPanel(
    title,
    `<form id="login-form" class="form-grid">
      <input type="email" name="email" placeholder="Enter your email" required />
      <input type="password" name="password" placeholder="Enter your password" required />
      <button class="cta" type="submit">Login</button>
      <div id="login-message"></div>
    </form>`,
    `<p>Don't have an account? <a href="#${registerPath}" style="color:#2563eb;font-weight:700">Register now.</a></p>`
  );
}

function registerPage(role, title) {
  const fields = {
    student: `
      <input name="name" placeholder="Enter your name" required />
      <input name="institute" placeholder="Enter your institute's name" required />
      <select name="levelOfStudy" required>
        <option value="">Select Study Level</option>
        <option>SSC</option>
        <option>HSC</option>
        <option>Admission</option>
      </select>
      <input name="email" type="email" placeholder="Enter your email address" required />
      <input name="password" type="password" placeholder="Enter password" required />
      <input name="confirmPassword" type="password" placeholder="Confirm password" required />
    `,
    teacher: `
      <input name="name" placeholder="Enter your name" required />
      <input name="institute" placeholder="Enter your institute's name" required />
      <input name="qualification" placeholder="Enter your qualification" required />
      <input name="email" type="email" placeholder="Enter your email address" required />
      <input name="password" type="password" placeholder="Enter password" required />
      <input name="confirmPassword" type="password" placeholder="Confirm password" required />
    `,
    admin: `
      <input name="name" placeholder="Enter your name" required />
      <input name="phoneNumber" placeholder="Enter your phone number" required />
      <input name="email" type="email" placeholder="Enter your email" required />
      <input name="password" type="password" placeholder="Enter password" required />
      <input name="confirmPassword" type="password" placeholder="Confirm password" required />
    `
  };

  return authPanel(
    title,
    `<form id="register-form" class="form-grid" data-role="${role}">${fields[role]}
      <button class="cta" type="submit">Submit</button>
      <div id="register-message"></div>
    </form>`,
    `<p>Already have an account? <a href="#/login/${role}" style="color:#2563eb;font-weight:700">Login now.</a></p>`
  );
}

function studentDashboard() {
  const user = guardRole("student");
  if (!user) return "";
  const courses = store.get("dd-enrollments", {})[user.email] || [];

  const rows = courses.length
    ? courses
      .map((course) => `<tr><td>${course}</td><td><button class="cta" data-go-course="${course}">Go to Course</button></td></tr>`)
      .join("")
    : `<tr><td colspan="2">You haven't enrolled in any courses yet.</td></tr>`;

  return `
    <main class="main"><section class="section">
      <div class="panel">
        <h2>Student Dashboard</h2>
        <table class="table">
          <thead><tr><th>Enrolled Course</th><th>Action</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
        <button class="cta" style="margin-top:14px" id="buy-course-btn">Buy Courses</button>
      </div>
    </section></main>
  `;
}

function studentCourseDetails() {
  const user = guardRole("student");
  if (!user) return "";
  const selected = sessionStorage.getItem("dd-selected-course") || (store.get("dd-enrollments", {})[user.email] || [])[0] || "No course selected";

  return `
    <main class="main"><section class="section">
      <div style="max-width: 800px; margin: 0 auto; background: linear-gradient(135deg, var(--primary), var(--blue-dark)); border-radius: 20px; color: white; overflow: hidden; box-shadow: 0 20px 40px rgba(0,0,0,0.15);">
        <div style="padding: 40px;">
          <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px;">
            <span style="background: rgba(255,255,255,0.2); padding: 6px 14px; border-radius: 20px; font-size: 14px; font-weight: bold; letter-spacing: 1px;">PREMIUM COURSE</span>
          </div>
          <h2 style="font-size: 36px; margin: 0 0 10px; font-weight: 800;">${selected}</h2>
          <p style="font-size: 16px; opacity: 0.9; margin: 0 0 30px; line-height: 1.6;">Dive deep into core concepts, solve challenging practice questions, and take weekly assessments. Perfect for your exam preparation!</p>
          
          <div style="background: white; color: var(--text); padding: 24px; border-radius: 16px; margin-bottom: 24px;">
            <h3 style="margin-top: 0; color: var(--blue-dark); font-size: 18px;">Course Highlights</h3>
            <ul style="list-style: none; padding: 0; margin: 0; display: grid; gap: 12px; grid-template-columns: 1fr 1fr;">
              <li style="display: flex; align-items: center; gap: 10px; font-weight: 500;">
                <span style="color: var(--green); font-size: 20px;">✓</span> Core Concepts Video Lectures
              </li>
              <li style="display: flex; align-items: center; gap: 10px; font-weight: 500;">
                <span style="color: var(--green); font-size: 20px;">✓</span> 500+ Practice Questions
              </li>
              <li style="display: flex; align-items: center; gap: 10px; font-weight: 500;">
                <span style="color: var(--green); font-size: 20px;">✓</span> Weekly Live Assessments
              </li>
              <li style="display: flex; align-items: center; gap: 10px; font-weight: 500;">
                <span style="color: var(--green); font-size: 20px;">✓</span> 24/7 Expert Support
              </li>
            </ul>
          </div>

          <div style="display: flex; gap: 16px; align-items: center; flex-wrap: wrap;">
            <button id="ask-doubt-nav" style="background: white; color: var(--primary); border: none; padding: 14px 28px; border-radius: 10px; font-size: 16px; font-weight: bold; cursor: pointer; display: flex; align-items: center; gap: 8px; box-shadow: 0 4px 10px rgba(0,0,0,0.1); transition: transform 0.2s;">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2" stroke="currentColor" style="width: 20px; height: 20px;"><path stroke-linecap="round" stroke-linejoin="round" d="M8.625 12a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H8.25m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0H12m4.125 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm0 0h-.375M21 12c0 4.556-4.03 8.25-9 8.25a9.764 9.764 0 0 1-2.555-.337A5.972 5.972 0 0 1 5.41 20.97a5.969 5.969 0 0 1-.474-.065 4.48 4.48 0 0 0 .978-2.025c.09-.457-.133-.901-.467-1.226C3.93 16.178 3 14.189 3 12c0-4.556 4.03-8.25 9-8.25s9 3.694 9 8.25Z" /></svg>
              Ask a Doubt
            </button>
            <span style="font-size: 14px; opacity: 0.9;">Got a question? Our teachers are ready to help!</span>
          </div>
        </div>
      </div>
    </section></main>
  `;
}

function studentAskDoubt() {
  guardRole("student");
  return authPanel(
    "Ask a Doubt",
    `<form id="ask-doubt-form" class="form-grid">
      <input name="title" placeholder="Question title" required />
      <textarea name="description" rows="5" placeholder="Question description" required></textarea>
      
      <div style="border: 1px dashed var(--border); padding: 16px; border-radius: 8px; margin-bottom: 10px;">
        <p style="margin: 0 0 10px; font-weight: 600; font-size: 14px; color: var(--text);">Attachments (Optional)</p>
        <div style="display: grid; gap: 10px;">
          <div>
            <label style="font-size: 13px; color: var(--muted); display: block; margin-bottom: 4px;">📸 Attach Image</label>
            <input type="file" name="image" accept="image/*" style="padding: 8px; font-size: 13px;" />
          </div>
          <div>
            <label style="font-size: 13px; color: var(--muted); display: block; margin-bottom: 4px;">🎤 Attach Voice Note</label>
            <input type="file" name="voice" accept="audio/*" style="padding: 8px; font-size: 13px;" />
          </div>
          <div>
            <label style="font-size: 13px; color: var(--muted); display: block; margin-bottom: 4px;">📄 Attach PDF Document</label>
            <input type="file" name="document" accept=".pdf" style="padding: 8px; font-size: 13px;" />
          </div>
        </div>
      </div>

      <button class="cta" type="submit">Post Question</button>
      <div id="doubt-message"></div>
    </form>`
  );
}

function studentQuestionHistory() {
  const user = guardRole("student");
  if (!user) return "";
  const questions = store.get("dd-questions", []).filter((q) => q.studentEmail === user.email);

  const pendingQs = questions.filter(q => q.status !== "solved");
  const solvedQs = questions.filter(q => q.status === "solved");

  const renderRow = (q) => {
    const attachStr = q.attachments && q.attachments.length ? `<br><small style="color:var(--primary); font-weight:600;">📎 ${q.attachments.map(a => a.name).join(', ')}</small>` : '';
    return `<tr><td style="max-width: 300px;"><b>${q.title}</b><br><small style="color:var(--muted)">${q.description}</small>${attachStr}</td><td><span class="badge ${q.status === "solved" ? "solved" : "pending"}">${q.status.toUpperCase()}</span></td><td>${q.answer ? `<div style="background:#f8fafc; padding:10px; border-radius:8px; border:1px solid #e2e8f0; line-height: 1.5;">${q.answer}</div>` : "<em style='color:var(--muted)'>Waiting for teacher...</em>"}</td></tr>`;
  };

  const pendingRows = pendingQs.map(renderRow).join("");
  const solvedRows = solvedQs.map(renderRow).join("");

  return `
    <main class="main"><section class="section">
      <div class="panel" style="margin-bottom: 24px; border-top: 4px solid #ea580c;">
        <h2 style="color: #ea580c; display: flex; align-items: center; justify-content: center; gap: 8px;">
          <svg style="width:28px;height:28px;color:#ea580c;" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
          Still Pending Questions
        </h2>
        <div style="overflow-x: auto;">
          <table class="table">
            <thead><tr><th>Question Summary</th><th>Status</th><th>Answer</th></tr></thead>
            <tbody>${pendingRows || "<tr><td colspan='3' style='text-align:center; padding: 20px; color: var(--muted);'>No pending questions.</td></tr>"}</tbody>
          </table>
        </div>
      </div>
      <div class="panel" style="border-top: 4px solid var(--green);">
        <h2 style="color: var(--green-dark); display: flex; align-items: center; justify-content: center; gap: 8px;">
          <svg style="width:28px;height:28px;color:var(--green-dark);" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>
          Already Solved Questions
        </h2>
        <div style="overflow-x: auto;">
          <table class="table">
            <thead><tr><th>Question Summary</th><th>Status</th><th>Solution</th></tr></thead>
            <tbody>${solvedRows || "<tr><td colspan='3' style='text-align:center; padding: 20px; color: var(--muted);'>No solved questions yet.</td></tr>"}</tbody>
          </table>
        </div>
      </div>
    </section></main>
  `;
}

function enrollPage() {
  const user = guardRole("student");
  if (!user) return "";
  const enrollments = store.get("dd-enrollments", {})[user.email] || [];
  return `<main class="main"><section class="section"><div class="panel"><h2>Enrollment Summary</h2><p>Current enrolled courses:</p><ul>${enrollments.map((c) => `<li>${c}</li>`).join("") || "<li>No courses</li>"}</ul></div></section></main>`;
}

function purchasePage() {
  const courseTitle = sessionStorage.getItem("dd-purchase-course") || "Course";
  const courses = store.get("dd-courses", []);
  const course = courses.find(c => c.title === courseTitle);
  const price = course ? course.price : 1000;
  return authPanel(
    "Course Purchase",
    `<form id="purchase-form" class="form-grid">
      <p style="text-align:center;font-weight:bold;margin-bottom:10px;font-size:18px;">Purchasing: <span style="color:var(--primary)">${courseTitle}</span></p>
      <p style="text-align:center;color:var(--green);font-weight:700;font-size:20px;margin-top:-8px;">Amount: ${price} BDT</p>
      <input name="name" placeholder="Student Name" required />
      <input name="institute" placeholder="Institution" required />
      <select name="levelOfStudy" required>
        <option value="">Select Study Level</option>
        <option>SSC</option>
        <option>HSC</option>
        <option>Admission</option>
      </select>
      <input name="email" type="email" placeholder="Email Address" required />
      <input name="password" type="password" placeholder="Password" required />
      <input name="confirmPassword" type="password" placeholder="Confirm Password" required />
      <select name="paymentMethod" required>
        <option value="">Select Payment Method</option>
        <option>Bkash</option>
        <option>Nagad</option>
        <option>Rocket</option>
        <option>Bank Transfer</option>
        <option>Cash</option>
      </select>
      <input name="transactionId" placeholder="Transaction ID" required />
      <button class="cta" type="submit" style="margin-top:10px">Confirm Purchase</button>
      <div id="purchase-message"></div>
    </form>`
  );
}

/*make the teacher profile perfect , add profile pic , name email and qualification in a nice card format and make it look good . also add total solved questions count and pending questions count with some nice icons 
*/

function profilePage(role) {
  const user = guardRole(role);
  if (!user) return "";

  if (role === "teacher" || role === "student" || role === "admin") {
    const questions = store.get("dd-questions", []);
    let statsHtml = "";

    const checkIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width:24px;height:24px"><path stroke-linecap="round" stroke-linejoin="round" d="m4.5 12.75 6 6 9-13.5" /></svg>`;
    const clockIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width:24px;height:24px"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>`;
    const listIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width:24px;height:24px"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75h12M8.25 12h12m-12 5.25h12M3.75 6.75h.007v.008H3.75V6.75Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0ZM3.75 12h.007v.008H3.75V12Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Zm-.375 5.25h.007v.008H3.75v-.008Zm.375 0a.375.375 0 1 1-.75 0 .375.375 0 0 1 .75 0Z" /></svg>`;

    if (role === "teacher") {
      const solvedCount = questions.filter(q => q.status === "solved").length;
      const pendingCount = questions.filter(q => q.status !== "solved").length;

      statsHtml = `
        <div class="stat-box">
          <div class="stat-icon solved-icon">${checkIcon}</div>
          <p class="stat-value" style="color: #16a34a">${solvedCount}</p>
          <p class="stat-label">Total Solved</p>
        </div>
        <div class="stat-box">
          <div class="stat-icon pending-icon">${clockIcon}</div>
          <p class="stat-value" style="color: #ea580c">${pendingCount}</p>
          <p class="stat-label">Pending Questions</p>
        </div>
      `;
    } else if (role === "student") {
      const studentQs = questions.filter(q => q.studentEmail === user.email);
      const totalAsked = studentQs.length;
      const solvedCount = studentQs.filter(q => q.status === "solved").length;
      const pendingCount = studentQs.filter(q => q.status !== "solved").length;

      statsHtml = `
        <div class="stat-box" style="grid-column: span 2;">
          <div class="stat-icon" style="background:#eef2ff; color:#4f46e5">${listIcon}</div>
          <p class="stat-value" style="color: #4f46e5">${totalAsked}</p>
          <p class="stat-label">Total Question Asked</p>
        </div>
        <div class="stat-box">
          <div class="stat-icon solved-icon">${checkIcon}</div>
          <p class="stat-value" style="color: #16a34a">${solvedCount}</p>
          <p class="stat-label">Total Solved</p>
        </div>
        <div class="stat-box">
          <div class="stat-icon pending-icon">${clockIcon}</div>
          <p class="stat-value" style="color: #ea580c">${pendingCount}</p>
          <p class="stat-label">Pending Now</p>
        </div>
      `;
    } else if (role === "admin") {
      const calendarIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width:24px;height:24px"><path stroke-linecap="round" stroke-linejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 0 1 2.25-2.25h13.5A2.25 2.25 0 0 1 21 7.5v11.25m-18 0A2.25 2.25 0 0 0 5.25 21h13.5A2.25 2.25 0 0 0 21 18.75m-18 0v-7.5A2.25 2.25 0 0 1 5.25 9h13.5A2.25 2.25 0 0 1 21 11.25v7.5" /></svg>`;
      const moneyIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="2.5" stroke="currentColor" style="width:24px;height:24px"><path stroke-linecap="round" stroke-linejoin="round" d="M12 6v12m-3-2.818.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>`;

      const joiningDate = user.joiningDate || "01 Jan 2026";
      const salary = user.salary || "50,000";

      statsHtml = `
        <div class="stat-box">
          <div class="stat-icon" style="background:#eef2ff; color:#4f46e5">${calendarIcon}</div>
          <p class="stat-value" style="color: #4f46e5; font-size: 20px; line-height: 28px;">${joiningDate}</p>
          <p class="stat-label">Joining Date</p>
        </div>
        <div class="stat-box">
          <div class="stat-icon solved-icon">${moneyIcon}</div>
          <p class="stat-value" style="color: #16a34a">${salary} ৳</p>
          <p class="stat-label">Salary</p>
        </div>
      `;
    }

    const emailIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 0 1-2.25 2.25h-15a2.25 2.25 0 0 1-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0 0 19.5 4.5h-15a2.25 2.25 0 0 0-2.25 2.25m19.5 0v.243a2.25 2.25 0 0 1-1.07 1.916l-7.5 4.615a2.25 2.25 0 0 1-2.36 0L3.32 8.91a2.25 2.25 0 0 1-1.07-1.916V6.75" /></svg>`;
    const eduIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5" /></svg>`;
    const phoneIcon = `<svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke-width="1.5" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 0 0 2.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-2.896-1.596-5.54-4.24-7.136-7.136l1.292-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 0 0-1.091-.852H4.5A2.25 2.25 0 0 0 2.25 4.5v2.25Z" /></svg>`;

    let roleName = "";
    let qualTitle = "";
    let qualVal = "";
    let secondaryIcon = eduIcon;

    if (role === "teacher") {
      roleName = "Expert Teacher";
      qualTitle = "Qualification & Institute";
      qualVal = user.qualification ? `${user.qualification} • ${user.institute || "N/A"}` : (user.institute || "N/A");
    } else if (role === "student") {
      roleName = `Student • ${user.levelOfStudy || "General"}`;
      qualTitle = "Institution";
      qualVal = user.institute || "N/A";
    } else if (role === "admin") {
      roleName = `System Administrator`;
      qualTitle = "Phone Number";
      qualVal = user.phoneNumber || "N/A";
      secondaryIcon = phoneIcon;
    }

    return `<main class="main"><section class="section">
      <div class="profile-card">
        <div class="profile-header">
          <div class="profile-avatar">
            <img src="https://ui-avatars.com/api/?name=${encodeURIComponent(user.name)}&background=random&size=128&bold=true" alt="Profile" />
          </div>
          <h2 class="profile-name">${user.name}</h2>
          <p class="profile-role">${roleName}</p>
        </div>
        <div class="profile-body">
          <div class="profile-info">
            <div class="info-item">
              ${emailIcon}
              <div class="info-item-content"><span class="info-label">Email Address</span><span class="info-val">${user.email}</span></div>
            </div>
            <div class="info-item">
              ${secondaryIcon}
              <div class="info-item-content"><span class="info-label">${qualTitle}</span><span class="info-val">${qualVal}</span></div>
            </div>
          </div>
          <div class="profile-stats">
            ${statsHtml}
          </div>
        </div>
      </div>
    </section></main>`;
  }

  return "";
}

function teacherDashboard() {
  const user = guardRole("teacher");
  if (!user) return "";
  const questions = store.get("dd-questions", []).filter((q) => q.status !== "solved" && q.assignedTeacher === user.email);
  const cards = questions
    .map(
      (q) => {
        const attachStr = q.attachments && q.attachments.length ? `<br><small style="color:var(--primary); font-weight:600;">📎 ${q.attachments.map(a => a.name).join(', ')}</small>` : '';
        return `<tr><td>${q.title}</td><td>${q.description}${attachStr}</td><td><span class="badge pending">${q.status}</span></td><td><button class="cta" data-solve="${q.id}">Solve</button></td></tr>`;
      }
    )
    .join("");
  return `<main class="main"><section class="section"><div class="panel"><h2>Pending Questions</h2><table class="table"><thead><tr><th>Question</th><th>Description</th><th>Status</th><th>Action</th></tr></thead><tbody>${cards || "<tr><td colspan='4'>No pending questions assigned.</td></tr>"}</tbody></table></div></section></main>`;
}


function teacherSolved() {
  const user = guardRole("teacher");
  if (!user) return "";
  const solved = store.get("dd-questions", []).filter((q) => q.status === "solved" && q.assignedTeacher === user.email);
  return `<main class="main"><section class="section"><div class="panel"><h2>Solved Questions</h2><table class="table"><thead><tr><th>Question</th><th>Answer</th><th>Action</th></tr></thead><tbody>${solved.map((q) => `<tr><td>${q.title}</td><td>${q.answer}</td><td><button class="cta" data-edit="${q.id}">Edit Answer</button></td></tr>`).join("") || "<tr><td colspan='3'>No solved questions found for your assignments.</td></tr>"}</tbody></table></div></section></main>`;
}

function adminDashboard() {
  guardRole("admin");
  const users = store.get("dd-users", []);
  const courses = store.get("dd-courses", []);
  const questions = store.get("dd-questions", []);
  const enrollments = Object.values(store.get("dd-enrollments", {})).flat().length;

  const stats = [
    { label: "Students", value: users.filter((u) => u.role === "student").length, link: "#/admin/students", btnLabel: "View Students" },
    { label: "Teachers", value: users.filter((u) => u.role === "teacher").length, link: "#/admin/teachers", btnLabel: "View Teachers" },
    { label: "Courses", value: courses.length, link: "#/admin/courses", btnLabel: "View Courses" },
    { label: "Pending Questions", value: questions.filter((q) => q.status !== "solved").length, link: "#/admin/qa-pending", btnLabel: "View Pending" },
    { label: "Solved Questions", value: questions.filter((q) => q.status === "solved").length, link: "#/admin/qa-solved", btnLabel: "View Solved" },
    { label: "Money Flow (BDT)", value: enrollments * 1000, link: "#/admin/money-flow", btnLabel: "View Money Flow" }
  ];

  return `<main class="main"><section class="section"><div class="panel"><h2>Admin Dashboard Overview</h2><div class="grid-3">${stats.map((s) => `<div class="stat"><h3>${s.label}</h3><p>${s.value}</p><div style="margin-top:12px"><a href="${s.link}" class="cta" style="display:inline-block; font-size:14px; padding: 6px 12px; text-align:center;">${s.btnLabel}</a></div></div>`).join("")}</div></div></section></main>`;
}

function adminTables(type) {
  guardRole("admin");
  const users = store.get("dd-users", []);
  const courses = store.get("dd-courses", []);
  const questions = store.get("dd-questions", []);

  if (type === "students") {
    const students = users.filter((u) => u.role === "student");
    return panelTable(
      "Students Management",
      ["Name", "Email", "Institute", "Action"],
      students.map((s) => [s.name, s.email, s.institute || "-", `<button class="cta" style="background:#ef4444;" data-remove-user="${s.email}">Remove</button>`]),
      `<div style="margin-top: 16px;"><button class="cta" onclick="window.location.hash='#/admin/add-student'">Add New Student</button></div>`
    );
  }
  if (type === "teachers") {
    const teachers = users.filter((u) => u.role === "teacher");
    return panelTable(
      "Teachers Management",
      ["Name", "Email", "Qualification", "Action"],
      teachers.map((t) => [t.name, t.email, t.qualification || "-", `<button class="cta" style="background:#ef4444;" data-remove-user="${t.email}">Remove</button>`]),
      `<div style="margin-top: 16px;"><button class="cta" onclick="window.location.hash='#/admin/add-teacher'">Add New Teacher</button></div>`
    );
  }
  if (type === "courses") {
    return panelTable(
      "Courses Management",
      ["Category", "Title", "Price", "Actions"],
      courses.map((c) => [c.category, c.title, `${c.price} BDT`, `<div style="display:flex;gap:8px;"><button class="pill" style="background:#f59e0b;cursor:pointer;padding:6px 12px;font-size:13px;" data-edit-course="${c.id}">Edit</button><button class="pill" style="background:#ef4444;cursor:pointer;padding:6px 12px;font-size:13px;" data-remove-course="${c.id}">Remove</button></div>`]),
      `<div style="margin-top: 16px;"><button class="cta" onclick="window.location.hash='#/admin/add-course'">Add New Course</button></div>`
    );
  }
  if (type === "qa") {
    return panelTable("Questions & Answers", ["Question", "Status", "Answer"], questions.map((q) => [q.title, q.status, q.answer || "-"]));
  }
  if (type === "qa-pending") {
    const pendingQuestions = questions.filter(q => q.status !== "solved");
    return panelTable(
      "Pending Questions",
      ["Question", "Status", "Student Name", "Course Name", "Action"],
      pendingQuestions.map((q) => {
        const studentName = users.find(u => u.email === q.studentEmail)?.name || "Unknown";
        const courseName = q.courseName || "General Course";
        const assignBtn = `<button class="pill" style="background:#8b5cf6; cursor:pointer; padding:6px 12px; font-size:13px;" data-assign-q="${q.id}">Assign to Teacher</button>`;
        const assignmentStatus = q.assignedTeacher ? `<br><small style="color:var(--green);">Assigned: ${users.find(u => u.email === q.assignedTeacher)?.name || q.assignedTeacher}</small>` : "";
        return [q.title + assignmentStatus, q.status, studentName, courseName, assignBtn];
      })
    );
  }
  if (type === "qa-solved") {
    const solvedQuestions = questions.filter(q => q.status === "solved");
    return panelTable(
      "Solved Questions",
      ["Question", "Status", "Answer", "Action"],
      solvedQuestions.map((q) => [q.title, q.status, q.answer || "-", `<button class="pill" style="background:#f59e0b; cursor:pointer; padding:6px 12px; font-size:13px;" data-edit-solution="${q.id}">Edit Solution</button>`])
    );
  }
  return `
    <main class="main"><section class="section">
      <div class="panel">
        <h2 style="color: var(--primary);">💰 Total Revenue</h2>
        <div style="overflow-x: auto;">
          <table class="table">
            <thead><tr>
              <th>Course Name</th>
              <th>Student Name</th>
              <th>Student Email</th>
              <th>Amount</th>
              <th>Payment Method</th>
              <th>Transaction ID</th>
              <th>Date</th>
            </tr></thead>
            <tbody>${(() => {
      const txs = store.get("dd-transactions", []);
      if (!txs.length) return "<tr><td colspan='7' style='text-align:center;color:var(--muted);padding:20px;'>No transactions recorded yet.</td></tr>";
      return txs.map(t => `<tr><td>${t.courseName}</td><td>${t.studentName}</td><td>${t.studentEmail || "-"}</td><td>${t.amount} BDT</td><td>${t.paymentMethod}</td><td><code>${t.transactionId}</code></td><td>${t.date || "-"}</td></tr>`).join("");
    })()}</tbody>
          </table>
        </div>
      </div>
      <div class="panel" style="margin-top: 24px;">
        <h2 style="color: var(--primary);">📊 Revenue Summary</h2>
        <div style="overflow-x: auto;">
          <table class="table">
            <thead><tr><th>Metric</th><th>Value</th></tr></thead>
            <tbody>
              <tr><td>Total Enrollments</td><td>${Object.values(store.get("dd-enrollments", {})).flat().length}</td></tr>
              <tr><td>Total Revenue Collected</td><td>${store.get("dd-transactions", []).reduce((s, t) => s + Number(t.amount), 0).toLocaleString()} BDT</td></tr>
              <tr><td>Total Transactions</td><td>${store.get("dd-transactions", []).length}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
      <div class="panel" style="margin-top: 24px; border-top: 4px solid #ef4444;">
        <h2 style="color: #ef4444;">💸 Total Cost</h2>
        <div style="overflow-x: auto;">
          <table class="table">
            <thead><tr>
              <th>Payment Description</th>
              <th>Amount</th>
              <th>Payment Date</th>
              <th>Payment Method</th>
              <th>Transaction ID</th>
            </tr></thead>
            <tbody>${(() => {
      const costs = store.get("dd-costs", []);
      if (!costs.length) return "<tr><td colspan='5' style='text-align:center;color:var(--muted);padding:20px;'>No expenses recorded yet.</td></tr>";
      return costs.map(c => `<tr><td>${c.description}</td><td>${c.amount} BDT</td><td>${c.date}</td><td>${c.paymentMethod}</td><td><code>${c.transactionId}</code></td></tr>`).join("");
    })()}</tbody>
          </table>
        </div>
        <div style="margin-top: 20px; border-top: 1px solid var(--border); padding-top: 16px;">
          <h3 style="margin-bottom: 14px;">+ Add New Expense</h3>
          <form id="add-expense-form" class="form-grid">
            <input name="description" placeholder="Payment Description (e.g. Teacher Salary, Server Cost)" required />
            <input name="amount" type="number" placeholder="Amount in BDT" required />
            <input name="date" type="date" required />
            <select name="paymentMethod" required>
              <option value="">Select Payment Method</option>
              <option>Bkash</option>
              <option>Nagad</option>
              <option>Rocket</option>
              <option>Bank Transfer</option>
              <option>Cash</option>
            </select>
            <input name="transactionId" placeholder="Transaction ID" required />
            <button class="cta" type="submit">Record Expense</button>
            <div id="expense-message"></div>
          </form>
        </div>
      </div>
    </section></main>
  `;
}

function editSolutionPage() {
  guardRole("admin");
  const idStr = sessionStorage.getItem("dd-edit-solution-id");
  if (!idStr) return authPanel("Error", "<p>No question selected.</p>");

  const id = Number(idStr);
  const questions = store.get("dd-questions", []);
  const question = questions.find((q) => q.id === id);
  if (!question) return authPanel("Error", "<p>Question not found.</p>");

  return authPanel(
    "Edit Solution",
    `<form id="edit-solution-form" class="form-grid">
      <input type="hidden" name="id" value="${question.id}" />
      <div style="padding: 12px; background: #f8fafc; border: 1px solid var(--border); border-radius: 8px;">
        <h4 style="margin: 0 0 6px; color: var(--primary);">${question.title}</h4>
        <p style="margin: 0; font-size: 14px; color: var(--muted);">${question.description}</p>
      </div>
      <label style="font-weight: 600;">Solution / Answer</label>
      <textarea name="answer" rows="6" placeholder="Write the solution here..." required style="resize: vertical;">${question.answer || ""}</textarea>
      <button class="cta" type="submit">Save Solution</button>
      <div id="edit-solution-message"></div>
    </form>`
  );
}

function addStudentPage() {
  guardRole("admin");
  return authPanel(
    "Add New Student",
    `<form id="admin-add-student-form" class="form-grid">
      <input name="name" placeholder="Student Name" required />
      <input name="email" type="email" placeholder="Email Address" required />
      <input name="password" type="password" placeholder="Password" required />
      <input name="institute" placeholder="Institution" required />
      <select name="levelOfStudy" required>
        <option value="">Select Study Level</option>
        <option>SSC</option>
        <option>HSC</option>
        <option>Admission</option>
      </select>
      <button class="cta" type="submit">Add Student</button>
      <div id="add-student-message"></div>
    </form>`
  );
}

function addTeacherPage() {
  guardRole("admin");
  return authPanel(
    "Add New Teacher",
    `<form id="admin-add-teacher-form" class="form-grid">
      <input name="name" placeholder="Teacher Name" required />
      <input name="email" type="email" placeholder="Email Address" required />
      <input name="password" type="password" placeholder="Password" required />
      <input name="institute" placeholder="Institution" required />
      <input name="qualification" placeholder="Qualification" required />
      <button class="cta" type="submit">Add Teacher</button>
      <div id="add-teacher-message"></div>
    </form>`
  );
}

function assignQuestionPage() {
  guardRole("admin");
  const idStr = sessionStorage.getItem("dd-assign-q-id");
  if (!idStr) return authPanel("Error", "<p>No question selected.</p>");

  const id = Number(idStr);
  const questions = store.get("dd-questions", []);
  const question = questions.find((q) => q.id === id);
  if (!question) return authPanel("Error", "<p>Question not found.</p>");

  const users = store.get("dd-users", []);
  const teachers = users.filter(u => u.role === "teacher");

  const options = teachers.map(t => `<option value="${t.email}">${t.name} (${t.email})</option>`).join("");

  return authPanel(
    "Assign Question",
    `<form id="assign-question-form" class="form-grid">
      <input type="hidden" name="id" value="${question.id}" />
      <div style="padding: 12px; background: #f8fafc; border: 1px solid var(--border); border-radius: 8px;">
        <h4 style="margin: 0 0 10px; color: var(--primary);">${question.title}</h4>
        <p style="margin: 0; font-size: 14px; color: var(--muted);">${question.description}</p>
      </div>
      <label style="margin-top: 10px; font-weight: 600;">Select Teacher</label>
      <select name="teacherEmail" required>
        <option value="">-- Choose a Teacher --</option>
        ${options}
      </select>
      <button class="cta" type="submit" style="margin-top: 10px;">Assign Question</button>
      <div id="assign-question-message"></div>
    </form>`
  );
}

function editCoursePage() {
  guardRole("admin");
  const idStr = sessionStorage.getItem("dd-edit-course-id");
  if (!idStr) return authPanel("Error", "<p>No course selected for editing.</p>");

  const id = Number(idStr);
  const courses = store.get("dd-courses", []);
  const course = courses.find((c) => c.id === id);
  if (!course) return authPanel("Error", "<p>Course not found.</p>");

  return authPanel(
    "Edit Course",
    `<form id="edit-course-form" class="form-grid">
      <input type="hidden" name="id" value="${course.id}" />
      <input name="category" placeholder="Category" value="${course.category}" required />
      <input name="title" placeholder="Course title" value="${course.title}" required />
      <input name="price" type="number" placeholder="Price in BDT" value="${course.price}" required />
      <button class="cta" type="submit">Save Changes</button>
      <div id="edit-course-message"></div>
    </form>`
  );
}

function addCoursePage() {
  guardRole("admin");
  return authPanel(
    "Add Course",
    `<form id="add-course-form" class="form-grid">
      <input name="category" placeholder="Category" required />
      <input name="title" placeholder="Course title" required />
      <input name="price" type="number" placeholder="Price in BDT" required />
      <button class="cta" type="submit">Add Course</button>
      <div id="add-course-message"></div>
    </form>`
  );
}

function panelTable(title, headers, rows, extraHtml = "") {
  return `<main class="main"><section class="section"><div class="panel"><h2>${title}</h2><table class="table"><thead><tr>${headers.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("") || `<tr><td colspan="${headers.length}">No data found.</td></tr>`}</tbody></table>${extraHtml}</div></section></main>`;
}

function guardRole(role) {
  const user = currentUser();
  if (!user || user.role !== role) {
    go(`/login/${role}`);
    return null;
  }
  return user;
}

function renderRoute(path) {
  switch (path) {
    case "/":
      return homePage();
    case "/login/student":
      return loginPage("student", "Student Login", "/register/student");
    case "/login/teacher":
      return loginPage("teacher", "Teacher Login", "/register/teacher");
    case "/login/admin":
      return loginPage("admin", "Admin Login", "/register/admin");
    case "/register/student":
      return registerPage("student", "Student Registration");
    case "/register/teacher":
      return registerPage("teacher", "Teacher Registration");
    case "/register/admin":
      return registerPage("admin", "Admin Registration");
    case "/student/dashboard":
      return studentDashboard();
    case "/student/course-details":
      return studentCourseDetails();
    case "/student/ask-doubt":
      return studentAskDoubt();
    case "/student/question-history":
      return studentQuestionHistory();
    case "/student/enroll":
      return enrollPage();
    case "/purchase":
      return purchasePage();
    case "/student/profile":
      return profilePage("student");
    case "/teacher/dashboard":
      return teacherDashboard();
    case "/teacher/solved":
      return teacherSolved();
    case "/teacher/profile":
      return profilePage("teacher");
    case "/admin/dashboard":
      return adminDashboard();
    case "/admin/students":
      return adminTables("students");
    case "/admin/teachers":
      return adminTables("teachers");
    case "/admin/courses":
      return adminTables("courses");
    case "/admin/add-student":
      return addStudentPage();
    case "/admin/add-teacher":
      return addTeacherPage();
    case "/admin/add-course":
      return addCoursePage();
    case "/admin/edit-course":
      return editCoursePage();
    case "/admin/assign-question":
      return assignQuestionPage();
    case "/admin/edit-solution":
      return editSolutionPage();
    case "/admin/qa":
      return adminTables("qa");
    case "/admin/qa-pending":
      return adminTables("qa-pending");
    case "/admin/qa-solved":
      return adminTables("qa-solved");
    case "/admin/money-flow":
      return adminTables("money");
    case "/admin/profile":
      return profilePage("admin");
    default:
      return authPanel("Page Not Found", `<p>Route <strong>${path}</strong> does not exist.</p><p><a href="#/">Go back home</a></p>`);
  }
}

function handleGlobalEvents() {
  const join = document.getElementById("join-dropdown");
  const joinBtn = document.getElementById("join-btn");
  const mobileToggle = document.getElementById("mobile-toggle");
  const mobilePanel = document.getElementById("mobile-panel");

  if (join && joinBtn) {
    joinBtn.addEventListener("click", () => join.classList.toggle("open"));
    document.addEventListener("click", (e) => {
      if (!join.contains(e.target)) join.classList.remove("open");
    });
  }

  if (mobileToggle && mobilePanel) {
    mobileToggle.addEventListener("click", () => mobilePanel.classList.toggle("open"));
  }

  const logout = document.getElementById("logout-btn");
  const mobileLogout = document.getElementById("mobile-logout-btn");
  [logout, mobileLogout].forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      setCurrentUser(null);
      go("/");
      render();
    });
  });

  document.querySelectorAll("[data-scroll-courses='1']").forEach((el) => {
    el.addEventListener("click", (e) => {
      const onHome = route() === "/";
      if (!onHome) return;
      e.preventDefault();
      document.getElementById("courses-section")?.scrollIntoView({ behavior: "smooth" });
    });
  });

  document.querySelectorAll("[data-enroll]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const courseTitle = btn.getAttribute("data-enroll");
      sessionStorage.setItem("dd-purchase-course", courseTitle);
      go("/purchase");
    });
  });

  const loginForm = document.getElementById("login-form");
  if (loginForm) {
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      const email = String(fd.get("email") || "").trim();
      const password = String(fd.get("password") || "");
      const currentPath = route();
      const role = currentPath.split("/").pop();
      const msg = document.getElementById("login-message");

      const users = store.get("dd-users", []);
      const user = users.find((u) => u.email === email && u.password === password);
      if (!user || user.role !== role) {
        msg.innerHTML = '<p class="error">Invalid email or password for this role.</p>';
        return;
      }

      setCurrentUser(user);
      msg.innerHTML = '<p class="success">Success! Logging in...</p>';

      const after = sessionStorage.getItem("dd-after-login");
      if (after === "enroll" && role === "student") {
        sessionStorage.removeItem("dd-after-login");
        setTimeout(() => go("/student/enroll"), 200);
        return;
      }
      setTimeout(() => go(rolePaths[role]), 200);
    });
  }

  const registerForm = document.getElementById("register-form");
  if (registerForm) {
    registerForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(registerForm);
      const role = registerForm.getAttribute("data-role");
      const data = Object.fromEntries(fd.entries());
      const msg = document.getElementById("register-message");
      const users = store.get("dd-users", []);

      if (data.password !== data.confirmPassword) {
        msg.innerHTML = '<p class="error">Passwords do not match.</p>';
        return;
      }
      if (users.some((u) => u.email === data.email)) {
        msg.innerHTML = '<p class="error">This email is already registered.</p>';
        return;
      }

      delete data.confirmPassword;
      data.role = role;
      users.push(data);
      store.set("dd-users", users);
      msg.innerHTML = '<p class="success">Registration successful. Redirecting...</p>';
      setTimeout(() => go(`/login/${role}`), 250);
    });
  }

  const buyBtn = document.getElementById("buy-course-btn");
  if (buyBtn) buyBtn.addEventListener("click", () => go("/"));

  document.querySelectorAll("[data-go-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      sessionStorage.setItem("dd-selected-course", btn.getAttribute("data-go-course"));
      go("/student/course-details");
    });
  });

  const askDoubtNav = document.getElementById("ask-doubt-nav");
  if (askDoubtNav) askDoubtNav.addEventListener("click", () => go("/student/ask-doubt"));

  const askDoubtForm = document.getElementById("ask-doubt-form");
  if (askDoubtForm) {
    askDoubtForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const user = currentUser();
      if (!user) return;
      const fd = new FormData(askDoubtForm);
      const questions = store.get("dd-questions", []);

      const imageFile = fd.get("image");
      const voiceFile = fd.get("voice");
      const documentFile = fd.get("document");

      let attachmentsData = [];
      if (imageFile && imageFile.name) attachmentsData.push({ type: 'image', name: imageFile.name });
      if (voiceFile && voiceFile.name) attachmentsData.push({ type: 'voice', name: voiceFile.name });
      if (documentFile && documentFile.name) attachmentsData.push({ type: 'pdf', name: documentFile.name });

      const courseNameInfo = sessionStorage.getItem("dd-selected-course") || "General Category";
      questions.unshift({
        id: Date.now(),
        studentEmail: user.email,
        title: fd.get("title"),
        description: fd.get("description"),
        courseName: courseNameInfo,
        attachments: attachmentsData,
        status: "pending",
        answer: ""
      });
      store.set("dd-questions", questions);
      document.getElementById("doubt-message").innerHTML = '<p class="success">Question posted successfully.</p>';
      askDoubtForm.reset();
    });
  }

  document.querySelectorAll("[data-remove-user]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("Are you sure you want to remove this user?")) return;
      const email = btn.getAttribute("data-remove-user");
      let users = store.get("dd-users", []);
      users = users.filter(u => u.email !== email);
      store.set("dd-users", users);
      render();
    });
  });

  const addStudentForm = document.getElementById("admin-add-student-form");
  if (addStudentForm) {
    addStudentForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(addStudentForm);
      const email = String(fd.get("email")).trim();
      const users = store.get("dd-users", []);

      if (users.some(u => u.email === email)) {
        document.getElementById("add-student-message").innerHTML = '<p class="error">Email already exists.</p>';
        return;
      }

      users.push({
        role: "student",
        name: fd.get("name"),
        email: email,
        password: fd.get("password"),
        institute: fd.get("institute"),
        levelOfStudy: fd.get("levelOfStudy")
      });
      store.set("dd-users", users);
      document.getElementById("add-student-message").innerHTML = '<p class="success">Student added successfully.</p>';
      addStudentForm.reset();
    });
  }

  const addTeacherForm = document.getElementById("admin-add-teacher-form");
  if (addTeacherForm) {
    addTeacherForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(addTeacherForm);
      const email = String(fd.get("email")).trim();
      const users = store.get("dd-users", []);

      if (users.some(u => u.email === email)) {
        document.getElementById("add-teacher-message").innerHTML = '<p class="error">Email already exists.</p>';
        return;
      }

      users.push({
        role: "teacher",
        name: fd.get("name"),
        email: email,
        password: fd.get("password"),
        institute: fd.get("institute"),
        qualification: fd.get("qualification")
      });
      store.set("dd-users", users);
      document.getElementById("add-teacher-message").innerHTML = '<p class="success">Teacher added successfully.</p>';
      addTeacherForm.reset();
    });
  }

  document.querySelectorAll("[data-solve]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = Number(btn.getAttribute("data-solve"));
      const questions = store.get("dd-questions", []);
      const target = questions.find((q) => q.id === id);
      if (target) {
        target.status = "solved";
        target.answer = "This is the teacher solution for your question.";
      }
      store.set("dd-questions", questions);
      render();
    });
  });

  const addCourseForm = document.getElementById("add-course-form");
  if (addCourseForm) {
    addCourseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(addCourseForm);
      const courses = store.get("dd-courses", []);
      courses.push({
        id: Date.now(),
        category: fd.get("category"),
        title: fd.get("title"),
        price: Number(fd.get("price"))
      });
      store.set("dd-courses", courses);
      document.getElementById("add-course-message").innerHTML = '<p class="success">Course added successfully.</p>';
      addCourseForm.reset();
    });
  }

  const assignQuestionForm = document.getElementById("assign-question-form");
  if (assignQuestionForm) {
    assignQuestionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(assignQuestionForm);
      const id = Number(fd.get("id"));
      const targetTeacher = fd.get("teacherEmail");
      let questions = store.get("dd-questions", []);
      const idx = questions.findIndex(q => q.id === id);
      if (idx !== -1) {
        questions[idx].assignedTeacher = targetTeacher;
        store.set("dd-questions", questions);
        document.getElementById("assign-question-message").innerHTML = '<p class="success">Question assigned successfully!</p>';
      }
    });
  }

  document.querySelectorAll("[data-edit-solution]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-edit-solution");
      sessionStorage.setItem("dd-edit-solution-id", id);
      go("/admin/edit-solution");
    });
  });

  const editSolutionForm = document.getElementById("edit-solution-form");
  if (editSolutionForm) {
    editSolutionForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(editSolutionForm);
      const id = Number(fd.get("id"));
      let questions = store.get("dd-questions", []);
      const idx = questions.findIndex(q => q.id === id);
      if (idx !== -1) {
        questions[idx].answer = fd.get("answer");
        store.set("dd-questions", questions);
        document.getElementById("edit-solution-message").innerHTML = '<p class="success">Solution updated successfully!</p>';
      }
    });
  }

  document.querySelectorAll("[data-assign-q]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-assign-q");
      sessionStorage.setItem("dd-assign-q-id", id);
      go("/admin/assign-question");
    });
  });

  const editCourseForm = document.getElementById("edit-course-form");
  if (editCourseForm) {
    editCourseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(editCourseForm);
      const id = Number(fd.get("id"));
      let courses = store.get("dd-courses", []);
      const idx = courses.findIndex(c => c.id === id);
      if (idx !== -1) {
        courses[idx].category = fd.get("category");
        courses[idx].title = fd.get("title");
        courses[idx].price = Number(fd.get("price"));
        store.set("dd-courses", courses);
        document.getElementById("edit-course-message").innerHTML = '<p class="success">Course updated successfully.</p>';
      }
    });
  }

  document.querySelectorAll("[data-edit-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-edit-course");
      sessionStorage.setItem("dd-edit-course-id", id);
      go("/admin/edit-course");
    });
  });

  document.querySelectorAll("[data-remove-course]").forEach((btn) => {
    btn.addEventListener("click", () => {
      if (!confirm("Are you sure you want to remove this course?")) return;
      const id = Number(btn.getAttribute("data-remove-course"));
      let courses = store.get("dd-courses", []);
      courses = courses.filter(c => c.id !== id);
      store.set("dd-courses", courses);
      render();
    });
  });

  const purchaseForm = document.getElementById("purchase-form");
  if (purchaseForm) {
    purchaseForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(purchaseForm);
      const msg = document.getElementById("purchase-message");
      const courseTitle = sessionStorage.getItem("dd-purchase-course") || "General Course";

      const password = fd.get("password");
      if (password !== fd.get("confirmPassword")) {
        msg.innerHTML = '<p class="error">Passwords do not match.</p>';
        return;
      }

      const email = fd.get("email");
      const users = store.get("dd-users", []);
      let user = users.find(u => u.email === email);

      if (!user) {
        user = {
          role: "student",
          name: fd.get("name"),
          institute: fd.get("institute"),
          levelOfStudy: fd.get("levelOfStudy"),
          email: email,
          password: password,
        };
        users.push(user);
        store.set("dd-users", users);
      } else if (user.role !== "student") {
        msg.innerHTML = '<p class="error">Email is associated with a non-student account.</p>';
        return;
      }

      const enrollments = store.get("dd-enrollments", {});
      const list = enrollments[email] || [];
      if (!list.includes(courseTitle)) {
        list.push(courseTitle);
      }
      enrollments[email] = list;
      store.set("dd-enrollments", enrollments);

      // Record transaction for money flow tracking
      const allCourses = store.get("dd-courses", []);
      const purchasedCourse = allCourses.find(c => c.title === courseTitle);
      const txAmount = purchasedCourse ? purchasedCourse.price : 1000;
      const transactions = store.get("dd-transactions", []);
      transactions.push({
        id: Date.now(),
        courseName: courseTitle,
        studentName: fd.get("name") || user.name || "Unknown",
        studentEmail: email,
        amount: txAmount,
        paymentMethod: fd.get("paymentMethod") || "Unknown",
        transactionId: fd.get("transactionId") || "N/A",
        date: new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })
      });
      store.set("dd-transactions", transactions);

      sessionStorage.setItem("dd-selected-course", courseTitle);
      setCurrentUser(user);

      msg.innerHTML = '<p class="success">Purchase confirmed! Redirecting...</p>';
      setTimeout(() => {
        go("/student/dashboard");
        render();
      }, 500);
    });
  }
}

function render() {
  const path = route();
  app.innerHTML = `
    <div class="site">
      ${navHtml()}
      ${renderRoute(path)}
      ${footerHtml()}
    </div>
  `;
  handleGlobalEvents();
}

window.addEventListener("hashchange", render);
window.addEventListener("load", render);
