// scripts/generateMockCaseDetails.ts
import * as fs from 'fs';
import * as path from 'path';
import * as cheerio from 'cheerio';

interface MockHearing {
  dateTime: string;
  type: string;
  department?: string;
  judge?: string;
  result?: string;
}

interface MockFinancial {
  fines?: number;
  fees?: number;
  balance?: number;
  description?: string;
}

interface CaseInfo {
  caseNumber: string;
  caseType: string;
  status: string;
  filingDate: string;
}

// Generate mock hearings based on case type
function generateHearingsForCase(caseInfo: CaseInfo): MockHearing[] {
  const hearings: MockHearing[] = [];
  const caseType = caseInfo.caseType.toLowerCase();
  const filingDate = new Date(caseInfo.filingDate);
  
  if (caseType.includes('traffic')) {
    // Traffic cases typically have 1-2 hearings
    hearings.push({
      dateTime: addDays(filingDate, 30).toISOString(),
      type: 'Arraignment',
      department: `Department ${Math.floor(Math.random() * 20) + 1}`,
      judge: getRandomJudge(),
      result: caseInfo.status === 'Closed' ? 'Fine Paid' : 'Pending'
    });
    
    if (caseInfo.status !== 'Closed') {
      hearings.push({
        dateTime: addDays(filingDate, 60).toISOString(),
        type: 'Trial',
        department: `Department ${Math.floor(Math.random() * 20) + 1}`,
        judge: getRandomJudge(),
        result: 'Scheduled'
      });
    }
  } else if (caseType.includes('felony') || caseType.includes('criminal')) {
    // Criminal cases have multiple hearings
    hearings.push({
      dateTime: addDays(filingDate, 14).toISOString(),
      type: 'Arraignment',
      department: `Department ${Math.floor(Math.random() * 20) + 1}`,
      judge: getRandomJudge(),
      result: 'Bail Set'
    });
    
    hearings.push({
      dateTime: addDays(filingDate, 45).toISOString(),
      type: 'Preliminary Hearing',
      department: `Department ${Math.floor(Math.random() * 20) + 1}`,
      judge: getRandomJudge(),
      result: caseInfo.status === 'Sentenced' ? 'Held to Answer' : 'Pending'
    });
    
    if (caseInfo.status === 'Sentenced') {
      hearings.push({
        dateTime: addDays(filingDate, 90).toISOString(),
        type: 'Sentencing',
        department: `Department ${Math.floor(Math.random() * 20) + 1}`,
        judge: getRandomJudge(),
        result: 'Sentenced - Terms Imposed'
      });
    }
  } else if (caseType.includes('civil') || caseType.includes('breach') || caseType.includes('contract')) {
    // Civil cases
    hearings.push({
      dateTime: addDays(filingDate, 90).toISOString(),
      type: 'Case Management Conference',
      department: `Department ${Math.floor(Math.random() * 20) + 1}`,
      judge: getRandomJudge(),
      result: caseInfo.status.includes('Closed') ? 'Settled' : 'Continued'
    });
    
    if (!caseInfo.status.includes('Closed')) {
      hearings.push({
        dateTime: addDays(filingDate, 180).toISOString(),
        type: 'Trial',
        department: `Department ${Math.floor(Math.random() * 20) + 1}`,
        judge: getRandomJudge(),
        result: 'Scheduled'
      });
    }
  } else if (caseType.includes('dissolution') || caseType.includes('family')) {
    // Family law cases
    hearings.push({
      dateTime: addDays(filingDate, 30).toISOString(),
      type: 'Case Management Conference',
      department: 'Family Law Department',
      judge: getRandomJudge(),
      result: 'Financial Disclosures Ordered'
    });
    
    if (caseInfo.status === 'Active') {
      hearings.push({
        dateTime: addDays(filingDate, 120).toISOString(),
        type: 'Trial Setting Conference',
        department: 'Family Law Department',
        judge: getRandomJudge(),
        result: 'Scheduled'
      });
    }
  } else {
    // Default hearings for other case types
    hearings.push({
      dateTime: addDays(filingDate, 30).toISOString(),
      type: 'Hearing',
      department: `Department ${Math.floor(Math.random() * 20) + 1}`,
      judge: getRandomJudge(),
      result: caseInfo.status.includes('Closed') ? 'Concluded' : 'Pending'
    });
  }
  
  return hearings;
}

// Generate mock financials based on case type
function generateFinancialsForCase(caseInfo: CaseInfo): MockFinancial | undefined {
  const caseType = caseInfo.caseType.toLowerCase();
  
  if (caseType.includes('traffic')) {
    const baseFine = Math.floor(Math.random() * 400) + 100; // $100-$500
    const fees = Math.floor(Math.random() * 200) + 50; // $50-$250
    const paid = caseInfo.status === 'Closed' ? baseFine + fees : 0;
    const balance = baseFine + fees - paid;
    
    return {
      fines: baseFine,
      fees: fees,
      balance: balance,
      description: `Traffic violation fines and court fees. ${caseInfo.status === 'Closed' ? 'Paid in full.' : 'Payment due.'}`
    };
  } else if (caseType.includes('felony') || caseType.includes('criminal')) {
    const fines = Math.floor(Math.random() * 2000) + 500; // $500-$2500
    const fees = Math.floor(Math.random() * 500) + 100; // $100-$600
    const restitution = Math.floor(Math.random() * 5000);
    const total = fines + fees + restitution;
    const paid = caseInfo.status === 'Sentenced' ? Math.floor(total * 0.3) : 0;
    const balance = total - paid;
    
    return {
      fines: total,
      fees: fees,
      balance: balance,
      description: `Criminal fines, fees, and restitution. ${caseInfo.status === 'Sentenced' ? 'Payment plan active.' : 'Assessment pending.'}`
    };
  } else if (caseType.includes('small claims')) {
    const amount = Math.floor(Math.random() * 4000) + 1000; // $1000-$5000
    
    return {
      fines: amount,
      fees: 75,
      balance: caseInfo.status.includes('Closed') ? 0 : amount + 75,
      description: `Small claims judgment amount and filing fees.`
    };
  }
  
  // No financials for family law, civil, etc. unless they're collections
  if (caseType.includes('collections')) {
    const amount = Math.floor(Math.random() * 8000) + 2000;
    return {
      fines: amount,
      fees: 150,
      balance: caseInfo.status.includes('Closed') ? 0 : amount + 150,
      description: 'Collection amount and court costs.'
    };
  }
  
  return undefined;
}

function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

function getRandomJudge(): string {
  const judges = [
    'Hon. Maria Garcia',
    'Hon. James Chen',
    'Hon. Patricia Williams',
    'Hon. Robert Johnson',
    'Hon. Lisa Anderson',
    'Hon. Michael Rodriguez',
    'Hon. Sarah Martinez',
    'Hon. David Lee',
    'Hon. Jennifer Taylor',
    'Hon. Christopher Brown'
  ];
  return judges[Math.floor(Math.random() * judges.length)];
}

// Process a single fixture file
function processFixture(fixtureName: string): void {
  const fixturesDir = path.join(__dirname, '../fixtures');
  const searchHtmlPath = path.join(fixturesDir, `search_${fixtureName}.html`);
  
  if (!fs.existsSync(searchHtmlPath)) {
    console.error(`❌ Fixture not found: ${searchHtmlPath}`);
    return;
  }
  
  console.log(`\n📄 Processing: ${fixtureName}`);
  
  // Read and parse the HTML
  const html = fs.readFileSync(searchHtmlPath, 'utf-8');
  const $ = cheerio.load(html);
  
  const cases: CaseInfo[] = [];
  
  // Extract case information from the table
  $('#tblPartySearchResults tbody tr').each((_, element) => {
    const row = $(element);
    const caseNumber = row.find('td').eq(1).text().trim();
    const status = row.find('td').eq(3).text().trim();
    const caseType = row.find('td').eq(4).text().trim();
    const filingDate = row.find('td').eq(5).text().trim();
    
    if (caseNumber) {
      cases.push({ caseNumber, caseType, status, filingDate });
    }
  });
  
  console.log(`   Found ${cases.length} cases`);
  
  // Generate mock data for each case
  const mockCaseDetails: Record<string, { hearings: MockHearing[], financials?: MockFinancial }> = {};
  
  cases.forEach(caseInfo => {
    const hearings = generateHearingsForCase(caseInfo);
    const financials = generateFinancialsForCase(caseInfo);
    
    mockCaseDetails[caseInfo.caseNumber] = {
      hearings,
      financials
    };
  });
  
  // Write the output
  const outputPath = path.join(fixturesDir, `${fixtureName}_case_details.json`);
  fs.writeFileSync(outputPath, JSON.stringify(mockCaseDetails, null, 2));
  
  console.log(`   ✅ Generated mock case details for ${cases.length} cases`);
  console.log(`   📁 Output: ${outputPath}`);
  
  // Print some examples
  console.log(`\n   📊 Example cases:`);
  Object.entries(mockCaseDetails).slice(0, 3).forEach(([caseNum, details]) => {
    console.log(`     ${caseNum}: ${details.hearings.length} hearings, ${details.financials ? `$${details.financials.balance} balance` : 'no financials'}`);
  });
}

// Main function
function generateMockCaseDetailsFixtures() {
  console.log('🔧 Generating Mock Case Details\n');
  console.log('=' .repeat(50));
  
  const fixturesDir = path.join(__dirname, '../fixtures');
  
  // Find all search fixture files
  const fixtureFiles = fs.readdirSync(fixturesDir)
    .filter(file => file.startsWith('search_') && file.endsWith('.html'))
    .map(file => file.replace('search_', '').replace('.html', ''));
  
  if (fixtureFiles.length === 0) {
    console.error('❌ No search fixture files found!');
    process.exit(1);
  }
  
  console.log(`Found ${fixtureFiles.length} fixture(s): ${fixtureFiles.join(', ')}\n`);
  
  // Process each fixture
  fixtureFiles.forEach(fixtureName => {
    processFixture(fixtureName);
  });
  
  console.log('\n' + '='.repeat(50));
  console.log('✨ All fixtures processed successfully!\n');
}

// Run the script
generateMockCaseDetailsFixtures();