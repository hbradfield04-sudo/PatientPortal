// backend/scripts/importData.js
require('dotenv').config();
const ExcelJS = require('exceljs');
const path = require('path');
const { Pool } = require('pg');

// Create database connection directly
const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  database: 'patient_portal',
  password: 'Emme89213!',
  port: 5432,
});

const db = {
  query: (text, params) => pool.query(text, params),
};

async function importData() {
  try {
    // Update this path to your Excel file location
    const excelFilePath = path.join(__dirname, '../patient_data.xlsx');
    
    console.log('Reading Excel file...');
    const workbook = new ExcelJS.Workbook();
    await workbook.xlsx.readFile(excelFilePath);
    
    const worksheet = workbook.getWorksheet(1); // Get first worksheet
    const data = [];
    
    // Get headers from first row
    const headers = [];
    worksheet.getRow(1).eachCell((cell) => {
      headers.push(cell.value);
    });
    
    console.log('Headers found:', headers);
    
    // Convert rows to objects
    worksheet.eachRow((row, rowNumber) => {
      if (rowNumber === 1) return; // Skip header row
      
      const rowData = {};
      row.eachCell((cell, colNumber) => {
        rowData[headers[colNumber - 1]] = cell.value;
      });
      data.push(rowData);
    });

    console.log(`Found ${data.length} records to import`);

    // Clear existing data (optional - comment out if you want to keep existing data)
    await db.query('TRUNCATE TABLE patients RESTART IDENTITY CASCADE');
    console.log('Cleared existing patient data');

    let imported = 0;
    let errors = 0;

    for (const row of data) {
      try {
        // Map your Excel columns to database columns
        // Extract age from AgeCategory (e.g., "Age 65 to 69" -> 67)
        const ageCategory = row.AgeCategory || '';
        let age = null;
        if (ageCategory.includes('18 to 24')) age = 21;
        else if (ageCategory.includes('25 to 29')) age = 27;
        else if (ageCategory.includes('30 to 34')) age = 32;
        else if (ageCategory.includes('35 to 39')) age = 37;
        else if (ageCategory.includes('40 to 44')) age = 42;
        else if (ageCategory.includes('45 to 49')) age = 47;
        else if (ageCategory.includes('50 to 54')) age = 52;
        else if (ageCategory.includes('55 to 59')) age = 57;
        else if (ageCategory.includes('60 to 64')) age = 62;
        else if (ageCategory.includes('65 to 69')) age = 67;
        else if (ageCategory.includes('70 to 74')) age = 72;
        else if (ageCategory.includes('75 to 79')) age = 77;
        else if (ageCategory.includes('80 or older')) age = 82;

        await db.query(
          `INSERT INTO patients 
           (age, sex, state, general_health, bmi, heart_disease, stroke, 
            diabetes, asthma, smoking_status, alcohol_consumption, vaccination_status)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)`,
          [
            age,
            row.Sex,
            row.State,
            row.GeneralHealth,
            parseFloat(row.BMI) || null,
            convertToBoolean(row.HadHeartAttack),
            false, // No stroke column in your data
            convertToBoolean(row.HadDiabetes),
            false, // No asthma column in your data
            row.SmokerStatus,
            row.AlcoholDrinkers,
            row.FluVaxLast12 ? 'Vaccinated' : 'Not Vaccinated',
          ]
        );
        imported++;
        
        if (imported % 100 === 0) {
          console.log(`Imported ${imported} records...`);
        }
      } catch (err) {
        errors++;
        console.error(`Error importing row ${imported + errors}:`, err.message);
      }
    }

    console.log('\n=== Import Complete ===');
    console.log(`Successfully imported: ${imported} records`);
    console.log(`Errors: ${errors} records`);
    
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('Import failed:', err);
    await pool.end();
    process.exit(1);
  }
}

function convertToBoolean(value) {
  if (typeof value === 'boolean') return value;
  if (typeof value === 'string') {
    const lower = value.toLowerCase();
    return lower === 'yes' || lower === 'true' || lower === '1';
  }
  if (typeof value === 'number') return value === 1;
  return false;
}

importData();