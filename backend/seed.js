
require("dotenv").config();

const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");

const Organisation = require("./models/Organisation");
const User = require("./models/User");
const PermissionTemplate = require("./models/PermissionTemplate");
const Lead = require("./models/Lead");

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("MongoDB connected for seeding");

    // Prevent accidentally creating duplicate demo data.
    const existingUser = await User.findOne({
      email: "owner@techcorp.com",
    });

    if (existingUser) {
      console.log("Demo data already exists. Skipping seed.");
      return;
    }

    const hashedPassword = await bcrypt.hash("Password@123", 10);

    // 1. Create Organisations
    const org1 = await Organisation.create({
      name: "TechCorp",
    });

    const org2 = await Organisation.create({
      name: "InnovateX",
    });

    // 2. Create Permission Templates
    const adminTemplate = await PermissionTemplate.create({
      name: "Full Access",
      organisationId: org1._id,
      permissions: {
        leads: {
          view: true,
          create: true,
          edit: true,
          delete: true,
          export: true,
        },
      },
      leadVisibility: "ALL",
    });

    const salesTemplate = await PermissionTemplate.create({
      name: "Sales Executive",
      organisationId: org1._id,
      permissions: {
        leads: {
          view: true,
          create: true,
          edit: true,
          delete: false,
          export: false,
        },
      },
      leadVisibility: "ASSIGNED",
    });

    const innovateTemplate = await PermissionTemplate.create({
      name: "Team Member",
      organisationId: org2._id,
      permissions: {
        leads: {
          view: true,
          create: true,
          edit: false,
          delete: false,
          export: false,
        },
      },
      leadVisibility: "ASSIGNED",
    });

    // 3. Create Users
    const owner1 = await User.create({
      name: "TechCorp Owner",
      email: "owner@techcorp.com",
      password: hashedPassword,
      organisationId: org1._id,
      role: "OWNER",
    });

    const member1 = await User.create({
      name: "TechCorp Employee",
      email: "employee@techcorp.com",
      password: hashedPassword,
      organisationId: org1._id,
      role: "MEMBER",
      templateId: salesTemplate._id,
    });

    const owner2 = await User.create({
      name: "InnovateX Owner",
      email: "owner@innovatex.com",
      password: hashedPassword,
      organisationId: org2._id,
      role: "OWNER",
    });

    const member2 = await User.create({
      name: "InnovateX Employee",
      email: "employee@innovatex.com",
      password: hashedPassword,
      organisationId: org2._id,
      role: "MEMBER",
      templateId: innovateTemplate._id,
    });

    // 4. Link organisation owners
    org1.ownerId = owner1._id;
    org2.ownerId = owner2._id;

    await org1.save();
    await org2.save();

    // 5. Create Sample Leads
    await Lead.insertMany([
      {
        name: "Rahul Sharma",
        email: "rahul@example.com",
        phone: "9876543210",
        company: "ABC Technologies",
        status: "NEW",
        organisationId: org1._id,
        assignedTo: member1._id,
      },
      {
        name: "Priya Verma",
        email: "priya@example.com",
        phone: "9876543211",
        company: "XYZ Solutions",
        status: "CONTACTED",
        organisationId: org1._id,
        assignedTo: owner1._id,
      },
      {
        name: "Amit Kumar",
        email: "amit@example.com",
        phone: "9876543212",
        company: "Innovate Systems",
        status: "NEW",
        organisationId: org2._id,
        assignedTo: member2._id,
      },
    ]);

    console.log("Demo data created successfully!");
  } catch (error) {
    console.error("Seeding failed:", error.message);
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
