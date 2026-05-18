const Prescription = require('./prescriptionModel');
const Patient = require('../patients/patientModel');
const User = require('../users/userModel');
const PDFDocument = require('pdfkit');

// @desc    Get all prescriptions (with filters)
// @route   GET /api/prescriptions
// @access  Private
const getPrescriptions = async (req, res, next) => {
  try {
    let query = {};

    // Role restrictions
    if (req.user.role === 'patient') {
      // Patients can only see their own prescriptions
      // Find patient document linked to this user
      const patientRecord = await Patient.findOne({ userId: req.user._id });
      if (!patientRecord) {
        return res.json({ success: true, count: 0, data: [] });
      }
      query.patient = patientRecord._id;
    } else if (req.user.role === 'doctor') {
      // Doctors can only see their prescribed ones by default (or can see all if they query)
      if (req.query.all !== 'true') {
        query.doctor = req.user._id;
      }
    }

    // Additional filters
    if (req.query.patientId) {
      query.patient = req.query.patientId;
    }
    if (req.query.doctorId) {
      query.doctor = req.query.doctorId;
    }

    const prescriptions = await Prescription.find(query)
      .populate('patient', 'firstName lastName dateOfBirth gender phone')
      .populate('doctor', 'name email')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: prescriptions.length,
      data: prescriptions
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single prescription
// @route   GET /api/prescriptions/:id
// @access  Private
const getPrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient', 'firstName lastName dateOfBirth gender phone address')
      .populate('doctor', 'name email');

    if (!prescription) {
      res.status(404);
      throw new Error('Prescription not found');
    }

    // Access control check
    if (req.user.role === 'patient') {
      const patientRecord = await Patient.findOne({ userId: req.user._id });
      if (!patientRecord || prescription.patient._id.toString() !== patientRecord._id.toString()) {
        res.status(403);
        throw new Error('Not authorized to access this prescription');
      }
    }

    res.json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new prescription
// @route   POST /api/prescriptions
// @access  Private (Doctor, Admin)
const createPrescription = async (req, res, next) => {
  try {
    const { patientId, diagnosis, medicines, notes } = req.body;

    if (!patientId || !diagnosis || !medicines || medicines.length === 0) {
      res.status(400);
      throw new Error('Please provide all required fields including at least one medicine');
    }

    // Check if patient exists
    const patientExists = await Patient.findById(patientId);
    if (!patientExists) {
      res.status(404);
      throw new Error('Patient not found');
    }

    const prescription = await Prescription.create({
      patient: patientId,
      doctor: req.user._id,
      diagnosis,
      medicines,
      notes
    });

    res.status(201).json({
      success: true,
      data: prescription
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete prescription
// @route   DELETE /api/prescriptions/:id
// @access  Private (Admin, Doctor)
const deletePrescription = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id);

    if (!prescription) {
      res.status(404);
      throw new Error('Prescription not found');
    }

    // Access control
    if (req.user.role === 'doctor' && prescription.doctor.toString() !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to delete another doctor\'s prescription');
    }

    await prescription.deleteOne();

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Generate PDF and download
// @route   GET /api/prescriptions/:id/pdf
// @access  Private
const downloadPDF = async (req, res, next) => {
  try {
    const prescription = await Prescription.findById(req.params.id)
      .populate('patient')
      .populate('doctor', 'name email');

    if (!prescription) {
      res.status(404);
      throw new Error('Prescription not found');
    }

    // Access check for patients
    if (req.user.role === 'patient') {
      const patientRecord = await Patient.findOne({ userId: req.user._id });
      if (!patientRecord || prescription.patient._id.toString() !== patientRecord._id.toString()) {
        res.status(403);
        throw new Error('Not authorized to view this prescription PDF');
      }
    }

    // Create dynamic PDF using pdfkit
    const doc = new PDFDocument({ margin: 50 });

    // Set headers
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=prescription_${prescription._id}.pdf`);

    doc.pipe(res);

    // --- Header / Logo ---
    doc.fillColor('#0f172a') // slate-900
       .fontSize(22)
       .text('ClinicSaaS', 50, 50, { bold: true });
    
    doc.fontSize(10)
       .fillColor('#64748b') // slate-500
       .text('Smart Digital Clinic Management System', 50, 75);

    // Prescription Title on right side
    doc.fillColor('#0d9488') // teal-600
       .fontSize(20)
       .text('PRESCRIPTION', 380, 50, { align: 'right' });

    doc.fontSize(10)
       .fillColor('#64748b')
       .text(`Date: ${new Date(prescription.date).toLocaleDateString()}`, 380, 75, { align: 'right' });

    // Draw horizontal line
    doc.strokeColor('#cbd5e1') // slate-300
       .lineWidth(1)
       .moveTo(50, 95)
       .lineTo(550, 95)
       .stroke();

    // --- Section: Professional & Patient Details ---
    // Doctor Details (Left Column)
    doc.fillColor('#0f172a')
       .fontSize(12)
       .text('DOCTOR', 50, 115, { bold: true });
    
    doc.fontSize(10)
       .fillColor('#334155') // slate-700
       .text(`Dr. ${prescription.doctor.name}`, 50, 132)
       .text(`Email: ${prescription.doctor.email}`, 50, 147);

    // Patient Details (Right Column)
    doc.fillColor('#0f172a')
       .fontSize(12)
       .text('PATIENT', 300, 115, { bold: true });
    
    doc.fontSize(10)
       .fillColor('#334155')
       .text(`Name: ${prescription.patient.firstName} ${prescription.patient.lastName}`, 300, 132)
       .text(`Gender: ${prescription.patient.gender}`, 300, 147)
       .text(`DOB: ${new Date(prescription.patient.dateOfBirth).toLocaleDateString()}`, 300, 162);

    // Draw horizontal line
    doc.strokeColor('#cbd5e1')
       .moveTo(50, 185)
       .lineTo(550, 185)
       .stroke();

    // --- Section: Diagnosis ---
    doc.fillColor('#0f172a')
       .fontSize(12)
       .text('DIAGNOSIS', 50, 205, { bold: true });

    doc.fontSize(10)
       .fillColor('#334155')
       .text(prescription.diagnosis, 50, 222);

    // Draw horizontal line
    doc.strokeColor('#cbd5e1')
       .moveTo(50, 245)
       .lineTo(550, 245)
       .stroke();

    // --- Section: Rx (Medicines) ---
    doc.fillColor('#0d9488') // Teal-600
       .fontSize(16)
       .text('Rx (Medications)', 50, 265, { bold: true });

    let currentY = 295;

    // Table Header
    doc.fillColor('#0f172a')
       .fontSize(10)
       .text('Medicine Name', 50, currentY, { bold: true })
       .text('Dosage', 200, currentY, { bold: true })
       .text('Frequency', 300, currentY, { bold: true })
       .text('Duration', 400, currentY, { bold: true })
       .text('Instructions', 480, currentY, { bold: true });

    // Header divider line
    doc.strokeColor('#94a3b8') // slate-400
       .lineWidth(1)
       .moveTo(50, currentY + 15)
       .lineTo(550, currentY + 15)
       .stroke();

    currentY += 25;

    // Iterate through medicines
    prescription.medicines.forEach((med) => {
      // Ensure space is sufficient, if not add page
      if (currentY > 650) {
        doc.addPage();
        currentY = 50;
      }

      doc.fillColor('#334155')
         .fontSize(10)
         .text(med.name, 50, currentY, { bold: true, width: 140 })
         .text(med.dosage, 200, currentY, { width: 90 })
         .text(med.frequency, 300, currentY, { width: 90 })
         .text(med.duration, 400, currentY, { width: 70 })
         .text(med.instructions || '-', 480, currentY, { width: 70 });

      // Add small sub-divider
      doc.strokeColor('#f1f5f9') // slate-100
         .moveTo(50, currentY + 18)
         .lineTo(550, currentY + 18)
         .stroke();

      currentY += 25;
    });

    // Notes Section
    if (prescription.notes) {
      if (currentY > 600) {
        doc.addPage();
        currentY = 50;
      }
      
      doc.strokeColor('#cbd5e1')
         .moveTo(50, currentY + 10)
         .lineTo(550, currentY + 10)
         .stroke();

      currentY += 25;

      doc.fillColor('#0f172a')
         .fontSize(12)
         .text('ADDITIONAL NOTES', 50, currentY, { bold: true });

      doc.fontSize(10)
         .fillColor('#475569') // slate-600
         .text(prescription.notes, 50, currentY + 18, { width: 500 });
    }

    // --- Footer / Signoff ---
    const pageHeight = doc.page.height;
    
    // Signature block
    doc.strokeColor('#cbd5e1')
       .lineWidth(1)
       .moveTo(380, pageHeight - 110)
       .lineTo(520, pageHeight - 110)
       .stroke();

    doc.fillColor('#334155')
       .fontSize(9)
       .text('Authorized Signature / Digital Signoff', 380, pageHeight - 95, { align: 'center', width: 140 });

    // Official System Footer
    doc.fillColor('#94a3b8')
       .fontSize(8)
       .text('This is a digitally generated medical prescription validated by ClinicSaaS.', 50, pageHeight - 50, { align: 'center', width: 500 });

    doc.end();
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getPrescriptions,
  getPrescription,
  createPrescription,
  deletePrescription,
  downloadPDF
};
