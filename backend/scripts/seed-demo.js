const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const dotenv = require("dotenv");
const bcrypt = require("bcryptjs");
const { Client } = require("pg");

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const values = dotenv.parse(fs.readFileSync(filePath));
  for (const [key, value] of Object.entries(values)) {
    if (process.env[key] === undefined) process.env[key] = value;
  }
}

loadEnvFile(path.resolve(__dirname, "../.env"));
loadEnvFile(path.resolve(__dirname, "../../.env"));

const expectedTables = new Set([
  "assignment_groups",
  "assignments",
  "course_enrollments",
  "courses",
  "group_members",
  "groups",
  "individual_submissions",
  "submissions",
  "users",
]);

const requiredColumns = {
  assignment_groups: ["assignment_id", "group_id"],
  assignments: [
    "id",
    "title",
    "description",
    "due_date",
    "onedrive_link",
    "created_by",
    "assigned_to_all",
    "course_id",
    "professor_id",
    "submission_type",
  ],
  course_enrollments: ["id", "course_id", "student_id"],
  courses: ["id", "course_name", "course_code", "professor_id"],
  group_members: ["id", "group_id", "user_id"],
  groups: ["id", "group_name", "created_by"],
  individual_submissions: ["id", "assignment_id", "student_id"],
  submissions: ["id", "assignment_id", "group_id", "confirmed_by"],
  users: ["id", "name", "email", "student_id", "password_hash", "role"],
};

const accountSeeds = [
  {
    key: "admin",
    name: "Platform Administrator",
    email: "admin@example.com",
    studentId: null,
    role: "admin",
  },
  {
    key: "arjun",
    name: "Dr. Arjun Kumar",
    email: "arjun.kumar@example.com",
    studentId: null,
    role: "professor",
  },
  {
    key: "priya",
    name: "Dr. Priya Sharma",
    email: "priya.sharma@example.com",
    studentId: null,
    role: "professor",
  },
  {
    key: "ananya",
    name: "Ananya Iyer",
    email: "ananya.iyer@example.com",
    studentId: "DEMO-STU-001",
    role: "student",
  },
  {
    key: "rahul",
    name: "Rahul Menon",
    email: "rahul.menon@example.com",
    studentId: "DEMO-STU-002",
    role: "student",
  },
  {
    key: "meera",
    name: "Meera Krishnan",
    email: "meera.krishnan@example.com",
    studentId: "DEMO-STU-003",
    role: "student",
  },
  {
    key: "karthik",
    name: "Karthik Raj",
    email: "karthik.raj@example.com",
    studentId: "DEMO-STU-004",
    role: "student",
  },
  {
    key: "divya",
    name: "Divya Nair",
    email: "divya.nair@example.com",
    studentId: "DEMO-STU-005",
    role: "student",
  },
];

const courseSeeds = [
  {
    code: "DS101",
    name: "Data Science Fundamentals",
    description:
      "Foundations of data analysis, visualization, and evidence-based reasoning.",
    professorKey: "arjun",
  },
  {
    code: "AIDS101",
    name: "Introduction to Artificial Intelligence",
    description:
      "Core artificial intelligence concepts, machine learning, and responsible practice.",
    professorKey: "arjun",
  },
  {
    code: "DBMS101",
    name: "Database Management Systems",
    description:
      "Relational modeling, SQL, normalization, and reliable data management.",
    professorKey: "priya",
  },
];

const groupSeeds = [
  {
    name: "Innovators",
    leaderKey: "ananya",
    memberKeys: ["ananya", "rahul", "meera"],
  },
  {
    name: "Data Explorers",
    leaderKey: "karthik",
    memberKeys: ["karthik", "divya"],
  },
];

const courseEnrollmentSeeds = [
  ["DS101", "ananya"],
  ["DS101", "rahul"],
  ["DS101", "meera"],
  ["DS101", "karthik"],
  ["DS101", "divya"],
  ["AIDS101", "ananya"],
  ["AIDS101", "rahul"],
  ["AIDS101", "meera"],
  ["DBMS101", "karthik"],
  ["DBMS101", "divya"],
];

const assignmentSeeds = [
  {
    key: "ds-individual",
    title: "Exploratory Data Analysis and Insight Report",
    description:
      "Select a suitable dataset, document cleaning decisions, analyze key patterns, and submit a concise report with clearly labeled visualizations. Submit your own report through the course workflow.",
    dueDate: "2027-01-20 23:59:00",
    courseCode: "DS101",
    submissionType: "individual",
    targetGroups: [],
  },
  {
    key: "ai-individual",
    title: "Machine Learning Model Evaluation",
    description:
      "Train a baseline model, select appropriate evaluation metrics, compare results, and explain limitations. Submit your own analysis and reproducible evaluation summary.",
    dueDate: "2027-01-27 23:59:00",
    courseCode: "AIDS101",
    submissionType: "individual",
    targetGroups: [],
  },
  {
    key: "db-individual",
    title: "Relational Schema Design and SQL Queries",
    description:
      "Model a small information system, justify normalization choices, and provide tested SQL queries for representative data operations. Submit your individual schema and query explanations.",
    dueDate: "2027-02-03 23:59:00",
    courseCode: "DBMS101",
    submissionType: "individual",
    targetGroups: [],
  },
  {
    key: "ds-group",
    title: "Campus Data Insights Team Project",
    description:
      "As a group, define an answerable question, analyze a suitable dataset, and prepare a short report with documented methods and visual evidence. The group leader confirms submission for the team.",
    dueDate: "2027-02-10 23:59:00",
    courseCode: "DS101",
    submissionType: "group",
    targetGroups: ["Innovators", "Data Explorers"],
  },
  {
    key: "ai-group",
    title: "Responsible AI Case Study",
    description:
      "As a group, examine an AI use case, identify potential risks and affected stakeholders, and recommend proportionate safeguards. The group leader confirms submission for the team.",
    dueDate: "2027-02-17 23:59:00",
    courseCode: "AIDS101",
    submissionType: "group",
    targetGroups: ["Innovators"],
  },
  {
    key: "db-group",
    title: "Collaborative Database Application",
    description:
      "Design a normalized relational model, implement representative SQL operations, and document integrity rules for a small application. The group leader confirms submission for the team.",
    dueDate: "2027-02-24 23:59:00",
    courseCode: "DBMS101",
    submissionType: "group",
    targetGroups: ["Data Explorers"],
  },
];

const individualSubmissionSeeds = [
  ["ds-individual", "ananya"],
  ["ds-individual", "rahul"],
  ["ds-individual", "meera"],
  ["ai-individual", "ananya"],
  ["ai-individual", "meera"],
  ["db-individual", "karthik"],
];

const groupSubmissionSeeds = [
  ["ds-group", "Innovators", "ananya"],
  ["db-group", "Data Explorers", "karthik"],
];

function localTarget() {
  const host = process.env.DB_HOST;
  const user = process.env.DB_USER;
  const password = process.env.DB_PASSWORD;
  const database = process.env.DB_NAME;
  const port = Number(process.env.DB_PORT || 5432);
  if (
    !host ||
    !user ||
    !password ||
    !database ||
    !Number.isInteger(port) ||
    !["localhost", "127.0.0.1", "::1"].includes(host.toLowerCase())
  ) {
    throw new Error("A loopback-only local DB_* configuration is required.");
  }
  return {
    label: "LOCAL",
    expectedDatabase: process.env.DEMO_EXPECTED_LOCAL_DATABASE || database,
    config: {
      host,
      user,
      password,
      database,
      port,
      ssl: false,
    },
  };
}

function productionTarget() {
  const connectionString = process.env.DEMO_NEON_DATABASE_URL;
  const expectedHost = process.env.DEMO_EXPECTED_NEON_HOST?.toLowerCase();
  const expectedDatabase = process.env.DEMO_EXPECTED_NEON_DATABASE;
  if (!connectionString || !expectedHost || !expectedDatabase) {
    throw new Error(
      "The Neon URL and expected Neon host/database identity are required."
    );
  }
  let parsed;
  try {
    parsed = new URL(connectionString);
  } catch {
    throw new Error("The configured Neon URL is invalid; value suppressed.");
  }
  if (
    !["postgres:", "postgresql:"].includes(parsed.protocol) ||
    !parsed.hostname.toLowerCase().endsWith(".neon.tech") ||
    parsed.hostname.toLowerCase() !== expectedHost
  ) {
    throw new Error(
      "The production URL does not match the explicitly expected Neon host."
    );
  }
  return {
    label: "PRODUCTION",
    expectedDatabase,
    config: {
      connectionString,
      ssl: { rejectUnauthorized: false },
    },
  };
}

function getArguments() {
  const targetArg = process.argv.find((arg) => arg.startsWith("--target="));
  const target = targetArg?.slice("--target=".length) || "both";
  const confirmationArg = process.argv.find((arg) =>
    arg.startsWith("--confirm-reset=")
  );
  if (!["local", "production", "both"].includes(target)) {
    throw new Error("Use --target=local, --target=production, or --target=both.");
  }
  return {
    target,
    apply: process.argv.includes("--apply"),
    confirmation: confirmationArg?.slice("--confirm-reset=".length),
  };
}

async function readSchema(client) {
  const tables = (
    await client.query(
      `SELECT table_name
       FROM information_schema.tables
       WHERE table_schema = 'public'
         AND table_type = 'BASE TABLE'
       ORDER BY table_name`
    )
  ).rows;
  const columns = (
    await client.query(
      `SELECT table_name, column_name, data_type, udt_name,
              is_nullable, column_default
       FROM information_schema.columns
       WHERE table_schema = 'public'
       ORDER BY table_name, ordinal_position`
    )
  ).rows;
  const constraints = (
    await client.query(
      `SELECT t.relname AS table_name,
              c.conname AS constraint_name,
              c.contype AS constraint_type,
              c.convalidated AS validated,
              pg_get_constraintdef(c.oid, true) AS definition
       FROM pg_constraint c
       JOIN pg_class t ON t.oid = c.conrelid
       JOIN pg_namespace n ON n.oid = t.relnamespace
       WHERE n.nspname = 'public'
       ORDER BY t.relname, c.contype, c.conname`
    )
  ).rows;
  const indexes = (
    await client.query(
      `SELECT tablename, indexname, indexdef
       FROM pg_indexes
       WHERE schemaname = 'public'
       ORDER BY tablename, indexname`
    )
  ).rows;

  const tableNames = new Set(tables.map((table) => table.table_name));
  if (
    tableNames.size !== expectedTables.size ||
    [...expectedTables].some((table) => !tableNames.has(table))
  ) {
    throw new Error(
      "The public schema has missing or unexpected tables; replacement aborted."
    );
  }
  const columnsByTable = new Map();
  for (const column of columns) {
    const columnNames = columnsByTable.get(column.table_name) || new Set();
    columnNames.add(column.column_name);
    columnsByTable.set(column.table_name, columnNames);
  }
  for (const [table, required] of Object.entries(requiredColumns)) {
    if (
      !tableNames.has(table) ||
      required.some((column) => !columnsByTable.get(table)?.has(column))
    ) {
      throw new Error(`Required Task 2 schema is missing for ${table}.`);
    }
  }

  const roleCheck = constraints.some(
    (constraint) =>
      constraint.table_name === "users" &&
      constraint.constraint_type === "c" &&
      constraint.definition.toLowerCase().includes("professor")
  );
  const typeCheck = constraints.some(
    (constraint) =>
      constraint.table_name === "assignments" &&
      constraint.constraint_type === "c" &&
      constraint.definition.toLowerCase().includes("individual") &&
      constraint.definition.toLowerCase().includes("group")
  );
  if (!roleCheck || !typeCheck) {
    throw new Error("Task 2 role or assignment-type constraints are missing.");
  }
  if (constraints.some((constraint) => !constraint.validated)) {
    throw new Error("The public schema contains an unvalidated constraint.");
  }

  return {
    signature: JSON.stringify({
      tables: tables.map((table) => table.table_name),
      columns: columns.map((column) => ({
        table: column.table_name,
        name: column.column_name,
        type:
          column.data_type === "USER-DEFINED"
            ? column.udt_name
            : column.data_type,
        nullable: column.is_nullable,
        default: column.column_default,
      })),
      constraints: constraints.map((constraint) => ({
        table: constraint.table_name,
        name: constraint.constraint_name,
        type: constraint.constraint_type,
        validated: constraint.validated,
        definition: constraint.definition,
      })),
      indexes: indexes.map((index) => ({
        table: index.tablename,
        name: index.indexname,
        definition: index.indexdef,
      })),
    }),
    constraints,
  };
}

async function readIdentity(client, target) {
  const identity = (
    await client.query(
      "SELECT current_database() AS database_name"
    )
  ).rows[0];
  if (identity.database_name !== target.expectedDatabase) {
    throw new Error(
      `${target.label} database identity does not match its expected name.`
    );
  }
  return identity.database_name;
}

async function readCounts(client) {
  const counts = {};
  for (const [table, key] of [
    ["users", "users"],
    ["courses", "courses"],
    ["course_enrollments", "courseEnrollments"],
    ["groups", "groups"],
    ["group_members", "groupMemberships"],
    ["assignments", "assignments"],
    ["assignment_groups", "assignmentGroupTargets"],
    ["submissions", "groupSubmissions"],
    ["individual_submissions", "individualSubmissions"],
  ]) {
    const result = await client.query(
      `SELECT COUNT(*)::int AS count FROM public.${table}`
    );
    counts[key] = result.rows[0].count;
  }
  counts.usersByRole = (
    await client.query(
      `SELECT role, COUNT(*)::int AS count
       FROM public.users
       GROUP BY role
       ORDER BY role`
    )
  ).rows;
  counts.assignmentsByType = (
    await client.query(
      `SELECT submission_type AS type, COUNT(*)::int AS count
       FROM public.assignments
       GROUP BY submission_type
       ORDER BY submission_type`
    )
  ).rows;
  return counts;
}

async function insertUser(client, account, passwordHash) {
  const result = await client.query(
    `INSERT INTO users (name, email, student_id, password_hash, role)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [
      account.name,
      account.email,
      account.studentId,
      passwordHash,
      account.role,
    ]
  );
  return result.rows[0].id;
}

async function seedDatabase(client, passwordHashes) {
  await client.query("DELETE FROM individual_submissions");
  await client.query("DELETE FROM submissions");
  await client.query("DELETE FROM assignment_groups");
  await client.query("DELETE FROM group_members");
  await client.query("DELETE FROM course_enrollments");
  await client.query("DELETE FROM assignments");
  await client.query("DELETE FROM groups");
  await client.query("DELETE FROM courses");
  await client.query("DELETE FROM users");

  const userIds = new Map();
  for (const account of accountSeeds) {
    userIds.set(
      account.key,
      await insertUser(client, account, passwordHashes.get(account.key))
    );
  }

  const courseIds = new Map();
  for (const course of courseSeeds) {
    const result = await client.query(
      `INSERT INTO courses
         (course_name, course_code, description, professor_id)
       VALUES ($1, $2, $3, $4)
       RETURNING id`,
      [
        course.name,
        course.code,
        course.description,
        userIds.get(course.professorKey),
      ]
    );
    courseIds.set(course.code, result.rows[0].id);
  }

  const groupIds = new Map();
  for (const group of groupSeeds) {
    const result = await client.query(
      `INSERT INTO groups (group_name, created_by)
       VALUES ($1, $2)
       RETURNING id`,
      [group.name, userIds.get(group.leaderKey)]
    );
    const groupId = result.rows[0].id;
    groupIds.set(group.name, groupId);
    for (const memberKey of group.memberKeys) {
      await client.query(
        `INSERT INTO group_members (group_id, user_id)
         VALUES ($1, $2)`,
        [groupId, userIds.get(memberKey)]
      );
    }
  }

  for (const [courseCode, studentKey] of courseEnrollmentSeeds) {
    await client.query(
      `INSERT INTO course_enrollments (course_id, student_id)
       VALUES ($1, $2)`,
      [courseIds.get(courseCode), userIds.get(studentKey)]
    );
  }

  const assignmentIds = new Map();
  for (const assignment of assignmentSeeds) {
    const course = courseSeeds.find(
      (item) => item.code === assignment.courseCode
    );
    const professorId = userIds.get(course.professorKey);
    const result = await client.query(
      `INSERT INTO assignments
         (title, description, due_date, onedrive_link, created_by,
          assigned_to_all, course_id, professor_id, submission_type)
       VALUES ($1, $2, $3, NULL, $4, FALSE, $5, $4, $6)
       RETURNING id`,
      [
        assignment.title,
        assignment.description,
        assignment.dueDate,
        professorId,
        courseIds.get(assignment.courseCode),
        assignment.submissionType,
      ]
    );
    const assignmentId = result.rows[0].id;
    assignmentIds.set(assignment.key, assignmentId);
    for (const groupName of assignment.targetGroups) {
      await client.query(
        `INSERT INTO assignment_groups (assignment_id, group_id)
         VALUES ($1, $2)`,
        [assignmentId, groupIds.get(groupName)]
      );
    }
  }

  for (const [assignmentKey, studentKey] of individualSubmissionSeeds) {
    await client.query(
      `INSERT INTO individual_submissions (assignment_id, student_id)
       VALUES ($1, $2)`,
      [assignmentIds.get(assignmentKey), userIds.get(studentKey)]
    );
  }

  for (const [assignmentKey, groupName, leaderKey] of groupSubmissionSeeds) {
    await client.query(
      `INSERT INTO submissions (assignment_id, group_id, confirmed_by)
       VALUES ($1, $2, $3)`,
      [
        assignmentIds.get(assignmentKey),
        groupIds.get(groupName),
        userIds.get(leaderKey),
      ]
    );
  }
}

function assertCounts(counts) {
  const expected = {
    users: 8,
    courses: 3,
    courseEnrollments: 10,
    groups: 2,
    groupMemberships: 5,
    assignments: 6,
    assignmentGroupTargets: 4,
    groupSubmissions: 2,
    individualSubmissions: 6,
  };
  for (const [key, count] of Object.entries(expected)) {
    if (counts[key] !== count) {
      throw new Error(`Seed validation failed for ${key}.`);
    }
  }
  const roles = Object.fromEntries(
    counts.usersByRole.map(({ role, count }) => [role, count])
  );
  if (
    roles.admin !== 1 ||
    roles.professor !== 2 ||
    roles.student !== 5 ||
    counts.usersByRole.length !== 3
  ) {
    throw new Error("Seed validation failed for user roles.");
  }
  const types = Object.fromEntries(
    counts.assignmentsByType.map(({ type, count }) => [type, count])
  );
  if (
    types.individual !== 3 ||
    types.group !== 3 ||
    counts.assignmentsByType.length !== 2
  ) {
    throw new Error("Seed validation failed for assignment types.");
  }
}

async function verifyRelationships(client, password) {
  const checks = await client.query(
    `SELECT
       (SELECT COUNT(*) FROM groups g
        WHERE NOT EXISTS (
          SELECT 1 FROM group_members gm
          WHERE gm.group_id = g.id AND gm.user_id = g.created_by
        ))::int AS groups_without_member_leader,
       (SELECT COUNT(*) FROM courses c
        JOIN users u ON u.id = c.professor_id
        WHERE u.role <> 'professor')::int AS courses_with_invalid_owner,
       (SELECT COUNT(*) FROM assignments a
        JOIN courses c ON c.id = a.course_id
        WHERE a.professor_id <> c.professor_id
           OR a.created_by <> c.professor_id)::int AS assignments_with_invalid_owner,
       (SELECT COUNT(*) FROM submissions s
        JOIN groups g ON g.id = s.group_id
        WHERE s.confirmed_by <> g.created_by)::int AS group_submissions_not_by_leader,
       (SELECT COUNT(*) FROM submissions s
        JOIN assignments a ON a.id = s.assignment_id
        JOIN groups g ON g.id = s.group_id
        WHERE a.submission_type <> 'group'
           OR NOT EXISTS (
             SELECT 1 FROM assignment_groups ag
             WHERE ag.assignment_id = a.id AND ag.group_id = g.id
           ))::int AS invalid_group_submission_recipients,
       (SELECT COUNT(*) FROM individual_submissions s
        JOIN assignments a ON a.id = s.assignment_id
        WHERE a.submission_type <> 'individual'
           OR NOT EXISTS (
             SELECT 1 FROM course_enrollments ce
             WHERE ce.course_id = a.course_id AND ce.student_id = s.student_id
           ))::int AS invalid_individual_submission_recipients`
  );
  const relationships = checks.rows[0];
  if (Object.values(relationships).some((count) => count !== 0)) {
    throw new Error("Seed validation failed for ownership or recipients.");
  }

  const accountRows = (
    await client.query(
      `SELECT email, password_hash
       FROM users
       ORDER BY email`
    )
  ).rows;
  if (accountRows.length !== accountSeeds.length) {
    throw new Error("Seed validation failed for account authentication rows.");
  }
  for (const account of accountRows) {
    if (!(await bcrypt.compare(password, account.password_hash))) {
      throw new Error("Seed validation failed for account password hashes.");
    }
  }
  return relationships;
}

async function logicalSnapshot(client) {
  const queries = [
    `SELECT name, email, COALESCE(student_id, '') AS student_id, role
     FROM users ORDER BY email`,
    `SELECT c.course_code, c.course_name, p.email AS professor_email
     FROM courses c JOIN users p ON p.id = c.professor_id
     ORDER BY c.course_code`,
    `SELECT c.course_code, u.email AS student_email
     FROM course_enrollments ce
     JOIN courses c ON c.id = ce.course_id
     JOIN users u ON u.id = ce.student_id
     ORDER BY c.course_code, u.email`,
    `SELECT g.group_name, leader.email AS leader_email, member.email AS member_email
     FROM groups g
     JOIN users leader ON leader.id = g.created_by
     JOIN group_members gm ON gm.group_id = g.id
     JOIN users member ON member.id = gm.user_id
     ORDER BY g.group_name, member.email`,
    `SELECT a.title, a.description, a.due_date::text, a.submission_type,
            c.course_code, p.email AS professor_email, creator.email AS creator_email,
            a.onedrive_link, a.assigned_to_all
     FROM assignments a
     JOIN courses c ON c.id = a.course_id
     JOIN users p ON p.id = a.professor_id
     JOIN users creator ON creator.id = a.created_by
     ORDER BY a.title`,
    `SELECT a.title, g.group_name
     FROM assignment_groups ag
     JOIN assignments a ON a.id = ag.assignment_id
     JOIN groups g ON g.id = ag.group_id
     ORDER BY a.title, g.group_name`,
    `SELECT a.title, u.email AS student_email
     FROM individual_submissions s
     JOIN assignments a ON a.id = s.assignment_id
     JOIN users u ON u.id = s.student_id
     ORDER BY a.title, u.email`,
    `SELECT a.title, g.group_name, u.email AS confirmed_by_email
     FROM submissions s
     JOIN assignments a ON a.id = s.assignment_id
     JOIN groups g ON g.id = s.group_id
     JOIN users u ON u.id = s.confirmed_by
     ORDER BY a.title, g.group_name`,
  ];
  const rows = [];
  for (const query of queries) {
    rows.push((await client.query(query)).rows);
  }
  return crypto
    .createHash("sha256")
    .update(JSON.stringify(rows))
    .digest("hex");
}

async function closeAll(targets) {
  await Promise.all(
    targets.map(async (target) => {
      try {
        await target.client.end();
      } catch {
        // Preserve the original audit or seed error.
      }
    })
  );
}

async function main() {
  const args = getArguments();
  if (args.apply && args.confirmation !== args.target) {
    throw new Error(`Writes require --confirm-reset=${args.target}.`);
  }
  if (args.apply && args.target === "production") {
    throw new Error(
      "Production resets must use the reviewed Neon SQL Editor script."
    );
  }

  const targets =
    args.target === "local"
      ? [localTarget()]
      : args.target === "production"
        ? [productionTarget()]
        : [localTarget(), productionTarget()];

  if (args.apply && !process.env.DEMO_ACCOUNT_PASSWORD) {
    throw new Error("DEMO_ACCOUNT_PASSWORD must be provided in the environment.");
  }

  for (const target of targets) {
    target.client = new Client({
      ...target.config,
      connectionTimeoutMillis: 10000,
      statement_timeout: 20000,
    });
  }

  try {
    await Promise.all(targets.map((target) => target.client.connect()));
    for (const target of targets) await target.client.query("BEGIN READ ONLY");

    const preflight = [];
    for (const target of targets) {
      const databaseName = await readIdentity(target.client, target);
      const schema = await readSchema(target.client);
      const counts = await readCounts(target.client);
      preflight.push({ target, databaseName, schema, counts });
    }
    if (
      preflight.length === 2 &&
      preflight[0].schema.signature !== preflight[1].schema.signature
    ) {
      throw new Error("Local and production schemas differ; reset aborted.");
    }
    for (const target of targets) await target.client.query("ROLLBACK");

    if (!args.apply) {
      console.log(
        JSON.stringify(
          {
            mode: "dry-run; no records changed",
            targets: preflight.map(({ target, databaseName, counts }) => ({
              environment: target.label,
              databaseName,
              counts,
            })),
            schemasMatch: preflight.length === 2,
          },
          null,
          2
        )
      );
      return;
    }

    const passwordHashes = new Map(
      await Promise.all(
        accountSeeds.map(async (account) => [
          account.key,
          await bcrypt.hash(process.env.DEMO_ACCOUNT_PASSWORD, 10),
        ])
      )
    );
    const begun = [];
    const committed = [];
    try {
      for (const target of targets) {
        await target.client.query("BEGIN");
        begun.push(target);
      }
      for (const target of targets) {
        await seedDatabase(target.client, passwordHashes);
      }

      const results = [];
      for (const target of targets) {
        const counts = await readCounts(target.client);
        assertCounts(counts);
        const relationships = await verifyRelationships(
          target.client,
          process.env.DEMO_ACCOUNT_PASSWORD
        );
        const logicalDigest = await logicalSnapshot(target.client);
        results.push({ target, counts, relationships, logicalDigest });
      }
      if (
        results.length === 2 &&
        results[0].logicalDigest !== results[1].logicalDigest
      ) {
        throw new Error("Local and production logical datasets differ.");
      }

      for (const target of targets) {
        await target.client.query("COMMIT");
        committed.push(target.label);
      }
      console.log(
        JSON.stringify(
          {
            mode: "applied and validated",
            committedTargets: committed,
            results: results.map(({ target, counts, logicalDigest }) => ({
              environment: target.label,
              databaseName: target.expectedDatabase,
              counts,
              logicalDigest,
            })),
            note:
              results.length === 2
                ? "Database commits are individually transactional; PostgreSQL does not provide an atomic commit across separate servers."
                : "This run targeted only the local database.",
          },
          null,
          2
        )
      );
    } catch (error) {
      await Promise.all(
        begun
          .filter((target) => !committed.includes(target.label))
          .map(async (target) => {
          try {
            await target.client.query("ROLLBACK");
          } catch {
            // Report the original failure without exposing SQL values.
          }
          })
      );
      if (committed.length) {
        throw new Error(
          `Commit failed after ${committed.join(", ")} committed; database states may differ.`
        );
      }
      throw error;
    }
  } finally {
    await closeAll(targets);
  }
}

main().catch((error) => {
  console.error(
    JSON.stringify({
      status: "aborted",
      reason: error.message,
      code: error.code || null,
      credentialsSuppressed: true,
    })
  );
  process.exitCode = 1;
});
