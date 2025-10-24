
const express = require('express');
const mongoose = require('mongoose');
const path = require('path');
const bodyParser = require('body-parser');

const app = express();

// MongoDB connection
mongoose
  .connect(
    'mongodb+srv://jayasankarkiran594_db_user:vcho9Wv9Um2RF5wB@dbms.504ss6h.mongodb.net/test_db?appName=DBMS'
  )
  .then(() => console.log('✅ MongoDB connected'))
  .catch((err) => console.log('❌ Error connecting to MongoDB:', err));

// Patient schema to match required fields
const PatientSchema = new mongoose.Schema(
  {
    firstName: { type: String, required: true, trim: true },
    lastName: { type: String, required: true, trim: true },
    doctorAssigned: { type: String, required: true, trim: true },
    dateOfAdmission: { type: Date, required: true },
    diagnosis: { type: String, required: true, trim: true },
    treatmentPrescribed: { type: String, required: true, trim: true },
    costOfTreatment: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const PatientRecord = mongoose.model('PatientRecord', PatientSchema);

// Middleware
app.use(bodyParser.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Insert data
app.post('/insert', async (req, res) => {
  try {
    const {
      firstName,
      lastName,
      doctorAssigned,
      dateOfAdmission,
      diagnosis,
      treatmentPrescribed,
      costOfTreatment,
    } = req.body;

    const record = new PatientRecord({
      firstName,
      lastName,
      doctorAssigned,
      dateOfAdmission: new Date(dateOfAdmission),
      diagnosis,
      treatmentPrescribed,
      costOfTreatment: Number(costOfTreatment),
    });

    await record.save();
    res.redirect('/insert.html?success=1');
  } catch (err) {
    console.error('Insert error:', err);
    res.status(400).send('Error inserting data: ' + err.message);
  }
});

// Fetch all data
app.get('/api/data', async (req, res) => {
  try {
    const data = await PatientRecord.find().sort({ createdAt: -1 });
    res.json(data);
  } catch (err) {
    res.status(500).send('Error fetching data');
  }
});

// Delete data by ID
app.post('/delete', async (req, res) => {
  try {
    const { id } = req.body;
    if (!id) {
      return res.status(400).send('Missing id');
    }
    await PatientRecord.findByIdAndDelete(id);
    // Redirect back to delete page with a success query param
    res.redirect('/delete.html?deleted=1');
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).send('Error deleting data');
  }
});

// Server
app.listen(3000, () => {
  console.log('🚀 Server running on http://localhost:3000');
});




