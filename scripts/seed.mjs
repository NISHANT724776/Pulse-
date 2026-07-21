import { MongoClient } from "mongodb";
import bcrypt from "bcryptjs";

const uri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/pulse";
console.log(`Connecting to MongoDB at: ${uri}`);
const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(process.env.MONGODB_DB || "pulse");
  const passwordHash = await bcrypt.hash(process.env.PULSE_INITIAL_PASSWORD || "Pulse@123", 12);

  const users = [
    { externalId: "admin-gaurav", name: "Gaurav Sharma", username: "gaurav.sharma", email: "gaurav.sharma@pulse.local", role: "admin", initials: "GS", color: "#9f7aea", title: "AVP - Admin" },
    { externalId: "user-arun", name: "Arun Semwal", username: "arun.semwal", email: "arun.semwal@pulse.local", role: "user", initials: "AS", color: "#ff6b9d", title: "Lead Business Analyst" },
    { externalId: "user-sumit", name: "Sumit Sharma", username: "sumit.sharma", email: "sumit.sharma@pulse.local", role: "user", initials: "SS", color: "#5eead4", title: "Business Analyst" },
    { externalId: "user-vaibhav", name: "Vaibhav Kr. Singh", username: "vaibhav.singh", email: "vaibhav.singh@pulse.local", role: "user", initials: "VS", color: "#fbbf24", title: "Associate Business Analyst" },
    { externalId: "user-nishant", name: "Nishant Samdhia", username: "nishant.samdhia", email: "nishant.samdhia@pulse.local", role: "user", initials: "NS", color: "#60a5fa", title: "Associate Business Analyst" },
    { externalId: "user-ananya", name: "Ananya Roy", username: "ananya.roy", email: "ananya.roy@pulse.local", role: "user", initials: "AR", color: "#ec4899", title: "Lead Product Manager" },
    { externalId: "user-rajesh", name: "Rajesh Kumar", username: "rajesh.kumar", email: "rajesh.kumar@pulse.local", role: "user", initials: "RK", color: "#8b5cf6", title: "Senior Solution Architect" },
    { externalId: "user-priya", name: "Priya Nair", username: "priya.nair", email: "priya.nair@pulse.local", role: "user", initials: "PN", color: "#10b981", title: "Principal Data Engineer" },
    { externalId: "user-vikram", name: "Vikram Patel", username: "vikram.patel", email: "vikram.patel@pulse.local", role: "user", initials: "VP", color: "#f59e0b", title: "DevOps & Infrastructure Lead" },
    { externalId: "user-meera", name: "Meera Joshi", username: "meera.joshi", email: "meera.joshi@pulse.local", role: "user", initials: "MJ", color: "#3b82f6", title: "Senior QA Automation Engineer" },
    { externalId: "user-rohan", name: "Rohan Verma", username: "rohan.verma", email: "rohan.verma@pulse.local", role: "user", initials: "RV", color: "#6366f1", title: "Full-Stack Engineer" },
    { externalId: "user-sneha", name: "Sneha Kapoor", username: "sneha.kapoor", email: "sneha.kapoor@pulse.local", role: "user", initials: "SK", color: "#d946ef", title: "UX/UI Lead Designer" },
    { externalId: "user-aditya", name: "Aditya Rao", username: "aditya.rao", email: "aditya.rao@pulse.local", role: "user", initials: "AR", color: "#ef4444", title: "Security & Compliance Lead" },
    { externalId: "user-kavita", name: "Kavita Reddy", username: "kavita.reddy", email: "kavita.reddy@pulse.local", role: "user", initials: "KR", color: "#14b8a6", title: "Cloud Solutions Architect" },
    { externalId: "user-manish", name: "Manish Gupta", username: "manish.gupta", email: "manish.gupta@pulse.local", role: "user", initials: "MG", color: "#84cc16", title: "Backend Team Lead" },
    { externalId: "user-divya", name: "Divya Sharma", username: "divya.sharma", email: "divya.sharma@pulse.local", role: "user", initials: "DS", color: "#a855f7", title: "Senior Scrum Master" },
    { externalId: "user-amit", name: "Amit Trivedi", username: "amit.trivedi", email: "amit.trivedi@pulse.local", role: "user", initials: "AT", color: "#06b6d4", title: "Mobile Engineering Lead" },
    { externalId: "user-ritu", name: "Ritu Malhotra", username: "ritu.malhotra", email: "ritu.malhotra@pulse.local", role: "user", initials: "RM", color: "#f97316", title: "Business Intelligence Lead" },
    { externalId: "user-tarun", name: "Tarun Saxena", username: "tarun.saxena", email: "tarun.saxena@pulse.local", role: "user", initials: "TS", color: "#64748b", title: "Frontend Developer" },
    { externalId: "user-neha", name: "Neha Agarwal", username: "neha.agarwal", email: "neha.agarwal@pulse.local", role: "user", initials: "NA", color: "#eab308", title: "Senior Data Scientist" },
    { externalId: "user-deepak", name: "Deepak Chawla", username: "deepak.chawla", email: "deepak.chawla@pulse.local", role: "user", initials: "DC", color: "#22c55e", title: "Systems Administrator" },
    { externalId: "user-pooja", name: "Pooja Sundaram", username: "pooja.sundaram", email: "pooja.sundaram@pulse.local", role: "user", initials: "PS", color: "#38bdf8", title: "Lead Technical Writer" },
    { externalId: "user-harish", name: "Harish Iyer", username: "harish.iyer", email: "harish.iyer@pulse.local", role: "user", initials: "HI", color: "#a855f7", title: "Database Administrator" },
    { externalId: "user-simran", name: "Simran Gill", username: "simran.gill", email: "simran.gill@pulse.local", role: "user", initials: "SG", color: "#f43f5e", title: "Customer Success Lead" },
    { externalId: "user-alok", name: "Alok Verma", username: "alok.verma", email: "alok.verma@pulse.local", role: "user", initials: "AV", color: "#0284c7", title: "Operations Director" }
  ];

  for (const user of users) {
    await db.collection("users").updateOne(
      { username: user.username },
      { $set: { ...user, passwordHash, active: true, updatedAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { upsert: true }
    );
  }

  const seededUsers = await db.collection("users").find({ username: { $in: users.map(u => u.username) } }).toArray();

  const sampleTasks = [
    ["seed-arun-1", "arun.semwal", "BA-2041", "Finalize BRD for customer onboarding revamp", "Business Requirements", "In Progress", "Digital Transformation", "High"],
    ["seed-arun-2", "arun.semwal", "BA-2045", "Review payment reconciliation gap analysis", "Gap Analysis", "Completed", "Finance Operations", "Medium"],
    ["seed-sumit-1", "sumit.sharma", "BA-2042", "Map current-state claims processing workflow", "Process Mapping", "Completed", "Insurance Operations", "High"],
    ["seed-sumit-2", "sumit.sharma", "BA-2047", "Document API requirements for partner integration", "Functional Requirements", "In Progress", "Partner Platform", "High"],
    ["seed-vaibhav-1", "vaibhav.singh", "BA-2044", "Prepare requirement traceability matrix", "Documentation", "Blocked", "Core Platform", "High"],
    ["seed-vaibhav-2", "vaibhav.singh", "BA-2048", "Update acceptance criteria for dashboard stories", "User Stories", "In Progress", "Analytics", "Medium"],
    ["seed-nishant-1", "nishant.samdhia", "BA-2049", "Conduct stakeholder interviews for service portal", "Discovery", "In Progress", "Customer Service", "Medium"],
    ["seed-nishant-2", "nishant.samdhia", "BA-2051", "Draft as-is and to-be comparison", "Gap Analysis", "Pending", "Customer Service", "Low"],
    ["seed-ananya-1", "ananya.roy", "PM-301", "Define Q3 Product Roadmap & Feature Milestones", "Product Strategy", "Completed", "Digital Transformation", "High"],
    ["seed-ananya-2", "ananya.roy", "PM-305", "Conduct User Feedback Analysis on Self-Service Portal", "User Research", "In Progress", "Customer Service", "Medium"],
    ["seed-rajesh-1", "rajesh.kumar", "ARCH-101", "Design Microservices Architecture Blueprint for Payment Gateway", "Architecture Design", "Completed", "Finance Operations", "High"],
    ["seed-rajesh-2", "rajesh.kumar", "ARCH-104", "Evaluate Event-Driven Messaging Queue (Kafka vs RabbitMQ)", "Technical Evaluation", "In Progress", "Core Platform", "High"],
    ["seed-priya-1", "priya.nair", "DATA-201", "Build Automated ETL Pipeline for Executive BI Dashboard", "Data Pipeline", "Completed", "Analytics", "High"],
    ["seed-priya-2", "priya.nair", "DATA-208", "Optimize MongoDB Aggregation Queries for Real-time Reports", "Database Optimization", "In Progress", "Analytics", "High"],
    ["seed-vikram-1", "vikram.patel", "DEVOPS-501", "Set up Kubernetes Cluster Auto-Scaling & Load Balancing", "Infrastructure", "Completed", "Cloud Infrastructure", "High"],
    ["seed-vikram-2", "vikram.patel", "DEVOPS-509", "Implement Zero-Downtime Deployment Pipeline", "CI/CD Pipeline", "In Progress", "Cloud Infrastructure", "High"],
    ["seed-meera-1", "meera.joshi", "QA-401", "Develop Cypress E2E Test Suite for Checkout Flow", "Test Automation", "Completed", "Insurance Operations", "Medium"],
    ["seed-meera-2", "meera.joshi", "QA-408", "Execute Performance & Load Testing for Sprint Release", "Performance Testing", "In Progress", "Core Platform", "High"],
    ["seed-rohan-1", "rohan.verma", "DEV-601", "Implement Multi-Factor Authentication (MFA) Flow", "Security Feature", "Completed", "Security & Compliance", "High"],
    ["seed-rohan-2", "rohan.verma", "DEV-608", "Refactor Next.js Server Components for Optimised SSR", "Performance Optimization", "In Progress", "Digital Transformation", "Medium"],
    ["seed-sneha-1", "sneha.kapoor", "UX-101", "Redesign Enterprise BI Dashboard UI & Theme System", "UI/UX Design", "Completed", "Analytics", "High"],
    ["seed-sneha-2", "sneha.kapoor", "UX-105", "Create High-Fidelity Figma Prototypes for Mobile Portal", "Design Prototype", "In Progress", "Customer Service", "Medium"],
    ["seed-aditya-1", "aditya.rao", "SEC-301", "Perform SOC2 Type II Compliance Audit & Evidence Gathering", "Compliance Audit", "Completed", "Security & Compliance", "High"],
    ["seed-kavita-1", "kavita.reddy", "CLOUD-201", "Migrate On-Premise Legacy Database to MongoDB Atlas Cluster", "Cloud Migration", "In Progress", "Cloud Infrastructure", "High"],
    ["seed-manish-1", "manish.gupta", "API-401", "Implement GraphQL Subscriptions for Real-time Task Updates", "API Engineering", "Completed", "Core Platform", "High"],
    ["seed-divya-1", "divya.sharma", "SCRUM-101", "Facilitate Sprint 25 Planning & Backlog Refinement", "Agile Management", "Completed", "Digital Transformation", "Medium"],
    ["seed-ritu-1", "ritu.malhotra", "BI-201", "Create Executive Power BI Reports for Quarterly Revenue", "Reporting", "Completed", "Finance Operations", "High"]
  ];

  for (const [externalId, username, issueId, description, category, taskStatus, organization, priority] of sampleTasks) {
    const owner = seededUsers.find(u => u.username === username);
    if (owner) {
      await db.collection("tasks").updateOne(
        { externalId },
        {
          $set: {
            externalId,
            ownerId: owner._id.toString(),
            date: "2026-07-21",
            issueId,
            description,
            category,
            specStatus: taskStatus === "Completed" ? "Approved" : "In Review",
            responsibility: owner.name,
            taskStatus,
            organization,
            targetDate: "2026-07-30",
            revisedDate: "",
            actualDate: taskStatus === "Completed" ? "2026-07-21" : "",
            remarks: taskStatus === "Blocked" ? "Blocked pending external dependency" : "",
            customFields: { Priority: priority, Sprint: "Sprint 25" },
            comments: [],
            attachments: [],
            activity: [],
            updatedAt: new Date()
          },
          $setOnInsert: { createdAt: new Date() }
        },
        { upsert: true }
      );
    }
  }

  // Create Indexes
  await db.collection("users").createIndex({ username: 1 }, { unique: true });
  await db.collection("tasks").createIndex({ ownerId: 1, date: -1 });
  await db.collection("notifications").createIndex({ userId: 1, read: 1, createdAt: -1 });
  await db.collection("dashboards").createIndex({ id: 1 }, { unique: true });

  console.log(`✅ MongoDB Seed Completed Successfully!`);
  console.log(`Seeded ${users.length} Enterprise Team Members and ${sampleTasks.length} Production Tasks into database '${db.databaseName}'.`);
  console.log(`Default login password for all users: ${process.env.PULSE_INITIAL_PASSWORD || "Pulse@123"}`);

} catch (err) {
  console.error("❌ MongoDB Seed Error:", err);
} finally {
  await client.close();
}
