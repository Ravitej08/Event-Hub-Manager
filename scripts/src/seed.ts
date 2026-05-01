import { db } from "@workspace/db";
import {
  schoolsTable,
  categoriesTable,
  rolesTable,
  usersTable,
  eventsTable,
  participantsTable,
  eventParticipantsTable,
  eventResultsTable,
  competitionsTable,
} from "@workspace/db";
import { sql } from "drizzle-orm";
import { randomUUID } from "crypto";

async function seed() {
  console.log("Resetting database...");

  await db.execute(sql`TRUNCATE TABLE event_results, event_participants, competitions, portal_events, participants, portal_users, schools, categories, roles RESTART IDENTITY CASCADE`);

  console.log("Seeding roles...");
  const [adminRole, coordRole, studentRole] = await db
    .insert(rolesTable)
    .values([{ name: "Admin" }, { name: "Coordinator" }, { name: "Student" }])
    .returning();

  console.log("Seeding schools...");
  const [scs, sme, sls, sba, ssp, sph] = await db
    .insert(schoolsTable)
    .values([
      { name: "School of Computer Science" },
      { name: "School of Mechanical Engineering" },
      { name: "School of Life Sciences" },
      { name: "School of Business Administration" },
      { name: "School of Social and Political Sciences" },
      { name: "School of Pharmacy" },
    ])
    .returning();

  console.log("Seeding categories...");
  const [techCat, culturalCat, sportsCat, workshopCat, seminarCat] = await db
    .insert(categoriesTable)
    .values([
      { name: "Technical" },
      { name: "Cultural" },
      { name: "Sports" },
      { name: "Workshop" },
      { name: "Seminar" },
    ])
    .returning();

  console.log("Seeding users...");
  await db.insert(usersTable).values([
    {
      name: "Admin User",
      email: "admin@chanakya.edu",
      passwordHash: "hashed_ad123",
      roleId: adminRole.id,
      isActive: true,
    },
    {
      name: "Dr. Priya Sharma",
      email: "priya.sharma@chanakya.edu",
      passwordHash: "hashed_coord123",
      roleId: coordRole.id,
      schoolId: scs.id,
      isActive: true,
    },
    {
      name: "Dr. Rajesh Kumar",
      email: "rajesh.kumar@chanakya.edu",
      passwordHash: "hashed_coord123",
      roleId: coordRole.id,
      schoolId: sme.id,
      isActive: true,
    },
    {
      name: "Anjali Singh",
      email: "anjali.singh@student.chanakya.edu",
      passwordHash: "hashed_cu123",
      roleId: studentRole.id,
      schoolId: scs.id,
      isActive: true,
    },
    {
      name: "Rohit Verma",
      email: "rohit.verma@student.chanakya.edu",
      passwordHash: "hashed_cu123",
      roleId: studentRole.id,
      schoolId: sme.id,
      isActive: true,
    },
    {
      name: "Neha Patel",
      email: "neha.patel@student.chanakya.edu",
      passwordHash: "hashed_cu123",
      roleId: studentRole.id,
      schoolId: sba.id,
      isActive: true,
    },
  ]);

  console.log("Seeding events...");
  const events = await db
    .insert(eventsTable)
    .values([
      {
        code: "EVT-001",
        name: "National Hackathon 2024",
        festName: "TechFest 2024",
        schoolId: scs.id,
        categoryId: techCat.id,
        eventDate: "2024-10-15",
        venue: "Main Auditorium",
        description: "24-hour national level hackathon for innovative tech solutions",
        isCompetition: true,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-002",
        name: "Robotic Challenge 2024",
        festName: "TechFest 2024",
        schoolId: sme.id,
        categoryId: techCat.id,
        eventDate: "2024-11-05",
        venue: "Engineering Lab Block A",
        description: "Robotics design and programming competition",
        isCompetition: true,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-003",
        name: "Classical Dance Competition",
        festName: "Tarang 2024",
        schoolId: sls.id,
        categoryId: culturalCat.id,
        eventDate: "2024-11-20",
        venue: "Open Air Theatre",
        description: "Classical Indian dance forms competition open to all students",
        isCompetition: true,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-004",
        name: "Business Plan Competition",
        festName: "BizFest 2025",
        schoolId: sba.id,
        categoryId: techCat.id,
        eventDate: "2025-01-25",
        venue: "Business School Conference Hall",
        description: "Students pitch their innovative business ideas to industry judges",
        isCompetition: true,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-005",
        name: "Annual Sports Meet 2025",
        festName: "Champions League 2025",
        schoolId: null,
        categoryId: sportsCat.id,
        eventDate: "2025-02-28",
        venue: "University Sports Complex",
        description: "Inter-school annual sports competition covering all major sports",
        isCompetition: true,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-006",
        name: "AI & ML Workshop 2025",
        festName: "EduFest 2025",
        schoolId: scs.id,
        categoryId: workshopCat.id,
        eventDate: "2025-04-10",
        venue: "Computer Science Building, Lab 3",
        description: "Hands-on workshop on Artificial Intelligence and Machine Learning",
        isCompetition: false,
        status: "Completed",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-007",
        name: "Digital Art Competition",
        festName: "Tarang 2025",
        schoolId: sls.id,
        categoryId: culturalCat.id,
        eventDate: "2025-06-15",
        venue: "Fine Arts Gallery",
        description: "Digital art and design competition for creative minds",
        isCompetition: true,
        status: "Published",
        registrationToken: randomUUID(),
      },
      {
        code: "EVT-008",
        name: "Pharmacy Innovations Summit",
        festName: "MedFest 2025",
        schoolId: sph.id,
        categoryId: seminarCat.id,
        eventDate: "2025-07-10",
        venue: "Pharmacy Department Hall",
        description: "Annual summit on pharmaceutical innovations and drug development",
        isCompetition: false,
        status: "Published",
        registrationToken: randomUUID(),
      },
    ])
    .returning();

  console.log("Seeding competitions...");
  await db.insert(competitionsTable).values([
    {
      eventId: events[0].id,
      name: "Open Innovation Track",
      participationMode: "Group",
      maxTeamSize: 5,
      prize1st: "50000",
      prize2nd: "25000",
      prize3rd: "15000",
    },
    {
      eventId: events[0].id,
      name: "Solo Coding Challenge",
      participationMode: "Solo",
      prize1st: "20000",
      prize2nd: "10000",
      prize3rd: "5000",
    },
    {
      eventId: events[1].id,
      name: "Autonomous Robot Race",
      participationMode: "Group",
      maxTeamSize: 3,
      prize1st: "30000",
      prize2nd: "15000",
      prize3rd: "8000",
    },
    {
      eventId: events[2].id,
      name: "Bharatanatyam",
      participationMode: "Solo",
      prize1st: "10000",
      prize2nd: "5000",
      prize3rd: "2500",
    },
    {
      eventId: events[2].id,
      name: "Kathak",
      participationMode: "Solo",
      prize1st: "10000",
      prize2nd: "5000",
      prize3rd: "2500",
    },
    {
      eventId: events[3].id,
      name: "Business Pitch",
      participationMode: "Group",
      maxTeamSize: 4,
      prize1st: "100000",
      prize2nd: "50000",
      prize3rd: "25000",
    },
    {
      eventId: events[6].id,
      name: "2D Digital Art",
      participationMode: "Solo",
      prize1st: "8000",
      prize2nd: "4000",
      prize3rd: "2000",
    },
    {
      eventId: events[6].id,
      name: "3D Animation",
      participationMode: "Solo",
      prize1st: "10000",
      prize2nd: "5000",
      prize3rd: "2500",
    },
  ]);

  console.log("Seeding participants...");
  const participants = await db
    .insert(participantsTable)
    .values([
      { name: "Arjun Mehta", rollNumber: "CS21001", schoolId: scs.id, participantType: "internal", email: "arjun.m@student.chanakya.edu", phone: "9876543210" },
      { name: "Sneha Kapoor", rollNumber: "CS21002", schoolId: scs.id, participantType: "internal", email: "sneha.k@student.chanakya.edu", phone: "9876543211" },
      { name: "Vikram Nair", rollNumber: "ME21001", schoolId: sme.id, participantType: "internal", email: "vikram.n@student.chanakya.edu", phone: "9876543212" },
      { name: "Pooja Iyer", rollNumber: "LS21001", schoolId: sls.id, participantType: "internal", email: "pooja.i@student.chanakya.edu", phone: "9876543213" },
      { name: "Amit Gupta", rollNumber: "BA21001", schoolId: sba.id, participantType: "internal", email: "amit.g@student.chanakya.edu", phone: "9876543214" },
      { name: "Riya Joshi", rollNumber: "CS21003", schoolId: scs.id, participantType: "internal", email: "riya.j@student.chanakya.edu", phone: "9876543215" },
      { name: "Karan Sharma", rollNumber: "SP21001", schoolId: ssp.id, participantType: "internal", email: "karan.s@student.chanakya.edu", phone: "9876543216" },
      { name: "Priya Reddy", rollNumber: null, schoolId: null, participantType: "external", email: "priya.r@iit.ac.in", phone: "9876543217" },
      { name: "Rahul Desai", rollNumber: null, schoolId: null, participantType: "external", email: "rahul.d@nit.ac.in", phone: "9876543218" },
      { name: "Meera Pillai", rollNumber: "PH21001", schoolId: sph.id, participantType: "internal", email: "meera.p@student.chanakya.edu", phone: "9876543219" },
      { name: "Suresh Kumar", rollNumber: "ME21002", schoolId: sme.id, participantType: "internal", email: "suresh.k@student.chanakya.edu", phone: "9876543220" },
      { name: "Ananya Singh", rollNumber: "LS21002", schoolId: sls.id, participantType: "internal", email: "ananya.s@student.chanakya.edu", phone: "9876543221" },
    ])
    .returning();

  console.log("Seeding event participants...");
  await db.insert(eventParticipantsTable).values([
    { eventId: events[0].id, participantId: participants[0].id, participationMode: "Group" },
    { eventId: events[0].id, participantId: participants[1].id, participationMode: "Group" },
    { eventId: events[0].id, participantId: participants[7].id, participationMode: "Solo" },
    { eventId: events[0].id, participantId: participants[8].id, participationMode: "Solo" },
    { eventId: events[1].id, participantId: participants[2].id, participationMode: "Group" },
    { eventId: events[1].id, participantId: participants[10].id, participationMode: "Group" },
    { eventId: events[2].id, participantId: participants[3].id, participationMode: "Solo" },
    { eventId: events[2].id, participantId: participants[11].id, participationMode: "Solo" },
    { eventId: events[3].id, participantId: participants[4].id, participationMode: "Group" },
    { eventId: events[3].id, participantId: participants[5].id, participationMode: "Group" },
    { eventId: events[4].id, participantId: participants[0].id, participationMode: "Solo" },
    { eventId: events[4].id, participantId: participants[2].id, participationMode: "Solo" },
    { eventId: events[4].id, participantId: participants[6].id, participationMode: "Solo" },
    { eventId: events[5].id, participantId: participants[1].id, participationMode: "Solo" },
    { eventId: events[5].id, participantId: participants[5].id, participationMode: "Solo" },
    { eventId: events[5].id, participantId: participants[9].id, participationMode: "Solo" },
  ]);

  console.log("Seeding event results...");
  await db.insert(eventResultsTable).values([
    { eventId: events[0].id, participantId: participants[0].id, position: 1, score: "950", prizeAmount: "50000", resultStatus: "Published" },
    { eventId: events[0].id, participantId: participants[7].id, position: 2, score: "880", prizeAmount: "25000", resultStatus: "Published" },
    { eventId: events[0].id, participantId: participants[1].id, position: 3, score: "830", prizeAmount: "15000", resultStatus: "Published" },
    { eventId: events[1].id, participantId: participants[2].id, position: 1, score: "920", prizeAmount: "30000", resultStatus: "Published" },
    { eventId: events[1].id, participantId: participants[10].id, position: 2, score: "870", prizeAmount: "15000", resultStatus: "Published" },
    { eventId: events[2].id, participantId: participants[3].id, position: 1, score: "95", prizeAmount: "10000", resultStatus: "Published" },
    { eventId: events[2].id, participantId: participants[11].id, position: 2, score: "88", prizeAmount: "5000", resultStatus: "Published" },
    { eventId: events[3].id, participantId: participants[4].id, position: 1, score: "975", prizeAmount: "100000", resultStatus: "Published" },
    { eventId: events[3].id, participantId: participants[5].id, position: 2, score: "940", prizeAmount: "50000", resultStatus: "Published" },
    { eventId: events[4].id, participantId: participants[0].id, position: 1, score: "850", prizeAmount: "5000", resultStatus: "Published" },
    { eventId: events[4].id, participantId: participants[6].id, position: 2, score: "820", prizeAmount: "3000", resultStatus: "Published" },
    { eventId: events[4].id, participantId: participants[2].id, position: 3, score: "800", prizeAmount: "1500", resultStatus: "Published" },
  ]);

  console.log("Seed complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
