import puppeteer from 'puppeteer';
import fs from 'fs/promises';
import path from 'path';
import { config } from '../config/env.js';

class PDFGenerator {
  async generateContractPDF(contract, customer, vehicle) {
    const html = this.getContractTemplate(contract, customer, vehicle);
    
    // Ensure PDF directory exists
    await fs.mkdir(config.storage.pdfDir, { recursive: true });
    
    const filename = `contract-${contract.contractNumber}-${Date.now()}.pdf`;
    const filepath = path.join(config.storage.pdfDir, filename);
    
    const browser = await puppeteer.launch({
      headless: 'new',
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });
    
    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });
      
      await page.pdf({
        path: filepath,
        format: 'A4',
        printBackground: true,
        margin: {
          top: '20mm',
          right: '15mm',
          bottom: '20mm',
          left: '15mm',
        },
      });
      
      return filepath;
    } finally {
      await browser.close();
    }
  }
  
  getContractTemplate(contract, customer, vehicle) {
    const startDate = new Date(contract.startDatetime).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    
    const endDate = new Date(contract.endDatetime).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
    
    const totalDays = Math.ceil(
      (new Date(contract.endDatetime) - new Date(contract.startDatetime)) / (1000 * 60 * 60 * 24)
    );
    
    return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Rental Contract - ${contract.contractNumber}</title>
  <style>
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    
    body {
      font-family: 'Arial', sans-serif;
      line-height: 1.6;
      color: #333;
    }
    
    .container {
      max-width: 800px;
      margin: 0 auto;
      padding: 20px;
    }
    
    .header {
      text-align: center;
      border-bottom: 3px solid #2563eb;
      padding-bottom: 20px;
      margin-bottom: 30px;
    }
    
    .header h1 {
      color: #2563eb;
      font-size: 28px;
      margin-bottom: 10px;
    }
    
    .header .business-info {
      font-size: 14px;
      color: #666;
    }
    
    .contract-number {
      background: #f3f4f6;
      padding: 15px;
      border-radius: 8px;
      margin-bottom: 30px;
      text-align: center;
    }
    
    .contract-number h2 {
      color: #1f2937;
      font-size: 20px;
    }
    
    .section {
      margin-bottom: 25px;
    }
    
    .section-title {
      background: #2563eb;
      color: white;
      padding: 10px 15px;
      border-radius: 5px;
      font-size: 16px;
      font-weight: bold;
      margin-bottom: 15px;
    }
    
    .info-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 15px;
      margin-bottom: 15px;
    }
    
    .info-item {
      padding: 10px;
      background: #f9fafb;
      border-left: 3px solid #2563eb;
    }
    
    .info-label {
      font-weight: bold;
      color: #4b5563;
      font-size: 12px;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    
    .info-value {
      color: #1f2937;
      font-size: 14px;
    }
    
    .pricing-table {
      width: 100%;
      border-collapse: collapse;
      margin-top: 15px;
    }
    
    .pricing-table th,
    .pricing-table td {
      padding: 12px;
      text-align: left;
      border-bottom: 1px solid #e5e7eb;
    }
    
    .pricing-table th {
      background: #f3f4f6;
      font-weight: bold;
      color: #1f2937;
    }
    
    .pricing-table .total-row {
      background: #fef3c7;
      font-weight: bold;
      font-size: 16px;
    }
    
    .terms {
      background: #fef3c7;
      padding: 15px;
      border-radius: 8px;
      margin-top: 30px;
    }
    
    .terms h3 {
      color: #92400e;
      margin-bottom: 10px;
    }
    
    .terms ul {
      margin-left: 20px;
      color: #78350f;
    }
    
    .terms li {
      margin-bottom: 8px;
    }
    
    .signatures {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 40px;
      margin-top: 50px;
      padding-top: 30px;
      border-top: 2px solid #e5e7eb;
    }
    
    .signature-box {
      text-align: center;
    }
    
    .signature-line {
      border-top: 2px solid #333;
      margin-top: 60px;
      padding-top: 10px;
      font-weight: bold;
    }
    
    .footer {
      text-align: center;
      margin-top: 40px;
      padding-top: 20px;
      border-top: 2px solid #e5e7eb;
      color: #6b7280;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h1>${config.business.name}</h1>
      <div class="business-info">
        <p>${config.business.address}</p>
        <p>Phone: ${config.business.phone} | Email: ${config.business.email}</p>
      </div>
    </div>
    
    <div class="contract-number">
      <h2>Rental Contract #${contract.contractNumber}</h2>
      <p>Date Issued: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</p>
    </div>
    
    <div class="section">
      <div class="section-title">Customer Information</div>
      <div class="info-grid">
        <div class="info-item">
          <div class="info-label">Full Name</div>
          <div class="info-value">${customer.fullName}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Phone</div>
          <div class="info-value">${customer.phones.join(', ')}</div>
        </div>
        ${customer.email ? `
        <div class="info-item">
          <div class="info-label">Email</div>
          <div class="info-value">${customer.email}</div>
        </div>
        ` : ''}
        ${customer.passportNumber ? `
        <div class="info-item">
          <div class="info-label">Passport Number</div>
          <div class="info-value">${customer.passportNumber}</div>
        </div>
        ` : ''}
        ${customer.licenseNumber ? `
        <div class="info-item">
          <div class="info-label">License Number</div>
          <div class="info-value">${customer.licenseNumber}</div>
        </div>
        ` : ''}
        ${customer.address ? `
        <div class="info-item" style="grid-column: 1 / -1;">
          <div class="info-label">Address</div>
          <div class="info-value">${customer.address}</div>
        </div>
        ` : ''}
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Vehicle Information</div>
      <div class="info-grid">
        <div class="info-item">
          <div class="info-label">Make & Model</div>
          <div class="info-value">${vehicle.make} ${vehicle.model}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Year</div>
          <div class="info-value">${vehicle.year}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Plate Number</div>
          <div class="info-value">${vehicle.plate}</div>
        </div>
        ${vehicle.vin ? `
        <div class="info-item">
          <div class="info-label">VIN</div>
          <div class="info-value">${vehicle.vin}</div>
        </div>
        ` : ''}
        <div class="info-item">
          <div class="info-label">Current Mileage</div>
          <div class="info-value">${vehicle.mileage.toLocaleString()} km</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Rental Period</div>
      <div class="info-grid">
        <div class="info-item">
          <div class="info-label">Start Date & Time</div>
          <div class="info-value">${startDate}</div>
        </div>
        <div class="info-item">
          <div class="info-label">End Date & Time</div>
          <div class="info-value">${endDate}</div>
        </div>
        <div class="info-item">
          <div class="info-label">Total Days</div>
          <div class="info-value">${totalDays} day(s)</div>
        </div>
      </div>
    </div>
    
    <div class="section">
      <div class="section-title">Pricing Details</div>
      <table class="pricing-table">
        <thead>
          <tr>
            <th>Description</th>
            <th>Rate</th>
            <th>Quantity</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Daily Rental Rate</td>
            <td>${parseFloat(contract.pricePerDay).toLocaleString()} ${config.business.currency}</td>
            <td>${totalDays} day(s)</td>
            <td>${parseFloat(contract.totalPrice).toLocaleString()} ${config.business.currency}</td>
          </tr>
          <tr>
            <td><strong>Security Deposit</strong></td>
            <td colspan="2">Refundable upon return</td>
            <td><strong>${parseFloat(contract.depositAmount).toLocaleString()} ${config.business.currency}</strong></td>
          </tr>
          <tr class="total-row">
            <td colspan="3"><strong>Total Amount Due</strong></td>
            <td><strong>${(parseFloat(contract.totalPrice) + parseFloat(contract.depositAmount)).toLocaleString()} ${config.business.currency}</strong></td>
          </tr>
        </tbody>
      </table>
    </div>
    
    <div class="terms">
      <h3>Terms and Conditions</h3>
      <ul>
        <li>The renter must return the vehicle in the same condition as received.</li>
        <li>The security deposit will be refunded upon satisfactory return of the vehicle.</li>
        <li>Any damages, fines, or additional charges will be deducted from the deposit.</li>
        <li>The renter is responsible for all traffic violations during the rental period.</li>
        <li>Late returns may incur additional charges at the daily rate.</li>
        <li>The vehicle must not be used for illegal purposes or subleased to third parties.</li>
        <li>Insurance coverage is included as per local regulations.</li>
      </ul>
    </div>
    
    ${contract.notes ? `
    <div class="section">
      <div class="section-title">Additional Notes</div>
      <div class="info-item" style="margin-top: 10px;">
        <div class="info-value">${contract.notes}</div>
      </div>
    </div>
    ` : ''}
    
    <div class="signatures">
      <div class="signature-box">
        <div class="signature-line">Customer Signature</div>
        <p>${customer.fullName}</p>
      </div>
      <div class="signature-box">
        <div class="signature-line">Company Representative</div>
        <p>${config.business.name}</p>
      </div>
    </div>
    
    <div class="footer">
      <p>This is a legally binding contract. Please read all terms carefully before signing.</p>
      <p>Generated on ${new Date().toLocaleString('en-US')}</p>
    </div>
  </div>
</body>
</html>
    `;
  }
}

export default new PDFGenerator();
