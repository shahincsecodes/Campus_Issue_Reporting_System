const storageKey = "campusCareVivaReports";
const savedReports = localStorage.getItem(storageKey);
let reports = savedReports ? JSON.parse(savedReports) : [];
let selectedRole = "student";

function saveReports() {
    localStorage.setItem(storageKey, JSON.stringify(reports));
}

const loginSection = document.getElementById("loginSection");
const studentSection = document.getElementById("studentSection");
const adminSection = document.getElementById("adminSection");
const logoutButton = document.getElementById("logoutButton");

function chooseRole(role) {
    selectedRole = role;
    document.getElementById("studentButton").classList.toggle("selected", role === "student");
    document.getElementById("adminButton").classList.toggle("selected", role === "admin");
    document.getElementById("loginRole").textContent = role === "student"
        ? "Student login details" : "Admin login details";
    document.getElementById("demoUsername").textContent = role;
    document.getElementById("demoPassword").textContent = role === "student"
        ? "student123" : "admin123";
    document.getElementById("loginMessage").textContent = "";
}

document.getElementById("studentButton").addEventListener("click", function () {
    chooseRole("student");
});

document.getElementById("adminButton").addEventListener("click", function () {
    chooseRole("admin");
});

document.getElementById("loginForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const username = document.getElementById("username").value.trim();
    const password = document.getElementById("password").value;

    if (username !== selectedRole || password !== selectedRole + "123") {
        document.getElementById("loginMessage").textContent = "Incorrect login details.";
        return;
    }

    loginSection.hidden = true;
    studentSection.hidden = selectedRole !== "student";
    adminSection.hidden = selectedRole !== "admin";
    logoutButton.hidden = false;
    logoutButton.textContent = selectedRole === "student" ? "Student Logout" : "Admin Logout";
    document.getElementById("roleLabel").textContent = selectedRole === "student"
        ? "Student Portal" : "Admin Portal";
    showReports();
});

logoutButton.addEventListener("click", function () {
    loginSection.hidden = false;
    studentSection.hidden = true;
    adminSection.hidden = true;
    logoutButton.hidden = true;
    document.getElementById("roleLabel").textContent = "";
    document.getElementById("loginForm").reset();
    document.getElementById("reportMessage").textContent = "";
    window.scrollTo(0, 0);
});

document.getElementById("reportForm").addEventListener("submit", function (event) {
    event.preventDefault();

    const title = document.getElementById("issueTitle").value.trim();
    const category = document.getElementById("category").value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();

    if (!title || !category || !location || description.length < 8) {
        document.getElementById("reportMessage").textContent =
            "Complete all fields. Description needs at least 8 characters.";
        return;
    }

    reports.push({ title, category, location, description, status: "Open" });
    saveReports();
    document.getElementById("reportForm").reset();
    document.getElementById("reportMessage").textContent = "Issue submitted successfully!";
    showReports();
});

function addText(parent, tag, value, className = "") {
    const element = document.createElement(tag);
    element.textContent = value;
    element.className = className;
    parent.appendChild(element);
}

function showReports() {
    const studentList = document.getElementById("studentReports");
    const adminList = document.getElementById("adminReports");
    studentList.innerHTML = "";
    adminList.innerHTML = "";

    document.getElementById("totalCount").textContent = reports.length;
    document.getElementById("openCount").textContent =
        reports.filter(report => report.status === "Open").length;
    document.getElementById("resolvedCount").textContent =
        reports.filter(report => report.status === "Resolved").length;

    if (reports.length === 0) {
        addText(studentList, "p", "No issues reported yet.");
        addText(adminList, "p", "No issues reported yet.");
        return;
    }

    reports.forEach(function (report, index) {
        [studentList, adminList].forEach(function (list) {
            const card = document.createElement("article");
            card.className = "report";
            addText(card, "h4", report.title);
            addText(card, "p", report.category + " · " + report.location);
            addText(card, "p", report.description);
            addText(card, "span", report.status,
                report.status === "Resolved" ? "status resolved" : "status");

            if (list === adminList && report.status === "Open") {
                const button = document.createElement("button");
                button.className = "resolve-button";
                button.textContent = "Resolve";
                button.addEventListener("click", function () {
                    reports[index].status = "Resolved";
                    saveReports();
                    showReports();
                });
                card.appendChild(button);
            }
            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-button";
            deleteButton.textContent = "Delete";
            deleteButton.type = "button";
            deleteButton.addEventListener("click", function () {
                if (confirm("Delete this issue from both portals?")) {
                    reports.splice(index, 1);
                    saveReports();
                    showReports();
                }
            });
            card.appendChild(deleteButton);
            list.appendChild(card);
        });
    });
}

showReports();