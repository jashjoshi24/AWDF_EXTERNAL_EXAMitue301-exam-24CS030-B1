require('dotenv').config();
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');

const SEED_DOCTORS = [
  {
    name: 'Dr. Aarav Mehta',
    specialization: 'Cardiologist',
    consultationFee: 1200,
    isAvailable: true,
  },
  {
    name: 'Dr. Priya Nair',
    specialization: 'Dermatologist',
    consultationFee: 850,
    isAvailable: true,
  },
  {
    name: 'Dr. Rohan Kulkarni',
    specialization: 'General Physician',
    consultationFee: 500,
    isAvailable: false,
  },
  {
    name: 'Dr. Sneha Iyer',
    specialization: 'Cardiologist',
    consultationFee: 1500,
    isAvailable: true,
  },
];

const runSeed = async () => {
  try {
    await connectDB();

    // Ensure collections and indexes exist
    await User.createCollection();
    await Doctor.createCollection();
    await Appointment.createCollection();
    await Appointment.syncIndexes();

    // Idempotent doctor seeding
    for (const doc of SEED_DOCTORS) {
      await Doctor.findOneAndUpdate(
        { name: doc.name, specialization: doc.specialization },
        { $set: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const doctorEmail = (process.env.SEED_DOCTOR_EMAIL || 'doctor@medislot.local').toLowerCase();
    const doctorPassword = process.env.SEED_DOCTOR_PASSWORD;
    if (!doctorPassword) {
      throw new Error('SEED_DOCTOR_PASSWORD must be set in environment variables.');
    }

    const hashedDoctorPassword = await bcrypt.hash(doctorPassword, 10);
    await User.findOneAndUpdate(
      { email: doctorEmail },
      {
        $set: {
          name: 'Dr. Aarav Mehta',
          email: doctorEmail,
          password: hashedDoctorPassword,
          phone: '9876543210',
          role: 'doctor',
        },
      },
      { upsert: true, new: true, runValidators: true }
    );

    const patientEmail = (process.env.SEED_PATIENT_EMAIL || 'patient@medislot.local').toLowerCase();
    const patientPassword = process.env.SEED_PATIENT_PASSWORD;
    if (patientPassword) {
      const hashedPatientPassword = await bcrypt.hash(patientPassword, 10);
      await User.findOneAndUpdate(
        { email: patientEmail },
        {
          $set: {
            name: 'Demo Patient',
            email: patientEmail,
            password: hashedPatientPassword,
            phone: '9123456780',
            role: 'patient',
          },
        },
        { upsert: true, new: true, runValidators: true }
      );
    }

    const doctorCount = await Doctor.countDocuments();
    const userCount = await User.countDocuments();
    console.log(`Seed complete. Doctors in DB: ${doctorCount}, Users in DB: ${userCount}`);
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exitCode = 1;
  } finally {
    await mongoose.connection.close();
  }
};

runSeed();

