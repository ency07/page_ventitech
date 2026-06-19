// test-manual-flow.mjs
import { calculateFlowAndInvestment, diagnoseSymptoms, calculateDynamicPricing } from './lib/calculations/flow.ts';
import { FlowCalculatorSchema, LeadFormSchema } from './lib/validations/cotizacion.schema.ts';

console.log('=== VENTITECH PRE-ENGINEERING LOGIC & SCHEMA VALIDATION TESTS ===\n');

let failedTests = 0;
let passedTests = 0;

function assert(condition, message) {
  if (condition) {
    console.log(`[PASS] ${message}`);
    passedTests++;
  } else {
    console.log(`[FAIL] ${message}`);
    failedTests++;
  }
}

// ----------------------------------------------------
// TEST 1: Volumetric calculations for Flow & Investment (Fabricacion/Venta)
// ----------------------------------------------------
try {
  console.log('Testing Flow Calculator...');
  const inputs = {
    length: 20,
    width: 15,
    height: 6,
    environment: 'heavy_plant', // renewalCoef = 35
  };
  
  const result = calculateFlowAndInvestment(inputs);
  
  // Volume = 20 * 15 * 6 = 1800 m3
  assert(result.volume === 1800, `Volume should be 1800 m3, got ${result.volume}`);
  
  // estimatedFlow = (1800 * 35 * 35.3147) / 60 = 37080.435 CFM
  const expectedCFM = Math.round(((1800 * 35 * 35.3147) / 60) * 100) / 100;
  assert(result.estimatedFlow === expectedCFM, `Estimated flow should be ${expectedCFM} CFM, got ${result.estimatedFlow}`);
  
  // Category check: >25000 and <=60000 -> CLASE A / ALTA PRESIÓN
  assert(result.category.includes('ALTA PRESIÓN'), `Category should mention ALTA PRESIÓN, got "${result.category}"`);
  assert(result.investmentRange.includes('Clase A'), `Investment tier should be Clase A, got "${result.investmentRange}"`);
  assert(result.materialSuggestions.includes('Acero Inoxidable 304'), `Materials should suggest Acero Inoxidable 304, got "${result.materialSuggestions}"`);
  
} catch (e) {
  console.error('[ERROR] Flow calculation test crashed:', e);
  failedTests++;
}

console.log('');

// ----------------------------------------------------
// TEST 2: Symptoms Diagnoses & Complexity Score (Mantenimiento)
// ----------------------------------------------------
try {
  console.log('Testing Symptoms Diagnoses (Maintenance)...');
  const symptoms = {
    vibracion_sutil: true, // 20
    desgaste: true,        // 20
    monitoreo: false,      // 0
    eficiencia: true,      // 15
    consumo: false,        // 0
    preventivo: true,      // 10
  };
  
  const result = diagnoseSymptoms(symptoms, 'mantenimiento');
  
  // Complexity score = 20 + 20 + 15 + 10 = 65%
  assert(result.complexityScore === 65, `Complexity score should be 65%, got ${result.complexityScore}`);
  assert(result.severity === 'high', `Severity should be high for score >= 60, got ${result.severity}`);
  assert(result.alertMessage.includes('CRÍTICO'), `Alert message should include CRÍTICO, got "${result.alertMessage}"`);
  
} catch (e) {
  console.error('[ERROR] Symptoms maintenance test crashed:', e);
  failedTests++;
}

console.log('');

// ----------------------------------------------------
// TEST 3: Dynamic Pricing Estimation
// ----------------------------------------------------
try {
  console.log('Testing Dynamic Pricing ranges...');
  const flowResult = {
    volume: 1800,
    estimatedFlow: 37080,
    category: 'FLUJO INDUSTRIAL DE ALTA PRESIÓN Y CAUDAL ELEVADO',
    recommendation: '',
    investmentRange: '',
    technicalObservations: '',
    materialSuggestions: '',
    ductingObservations: '',
    inspectionRecommendations: '',
  };
  
  const prices = calculateDynamicPricing('fabricacion', flowResult, null, 'alta');
  
  // Base = 12M
  // flowFactor = 37080 / 10000 = 3.708
  // budget = 12M + 3.708 * 2.2M = 12M + 8,157,600 = 20,157,600
  // category factor (ALTA PRESIÓN) = +7.5M -> 27,657,600
  // urgency multiplier (alta) = 1.35 -> 37,337,760 COP
  // Range is +/- 15%, rounded to nearest 50,000 COP
  // MinCOP ~ 37,337,760 * 0.85 = 31,737,096 -> rounded to 31,750,000 COP
  // MaxCOP ~ 37,337,760 * 1.15 = 42,938,424 -> rounded to 42,950,000 COP
  
  assert(prices.minCOP > 0 && prices.maxCOP > prices.minCOP, `Pricing ranges should be valid numbers and max > min, got min=${prices.minCOP}, max=${prices.maxCOP}`);
  assert(prices.minUSD > 0 && prices.maxUSD > prices.minUSD, `USD converted ranges should be valid, got minUSD=${prices.minUSD}, maxUSD=${prices.maxUSD}`);
  
  console.log(`Computed Price Range: ${prices.minCOP.toLocaleString()} COP to ${prices.maxCOP.toLocaleString()} COP`);
  console.log(`USD Range (Exchange 1:4000): $${prices.minUSD} USD to $${prices.maxUSD} USD`);
  
} catch (e) {
  console.error('[ERROR] Pricing test crashed:', e);
  failedTests++;
}

console.log('');

// ----------------------------------------------------
// TEST 4: Input Validation Schemas (Zod)
// ----------------------------------------------------
try {
  console.log('Testing Validation Schemas (Zod)...');
  
  // Valid Colombian cell phone and corporate email
  const validLead = {
    nombre: 'Ing. Carlos Ortiz',
    empresa: 'Acerías S.A.',
    cargo: 'Gerente de Mantenimiento',
    telefono: '3001234567',
    email: 'c.ortiz@acerias.com.co',
    ciudad: 'Barranquilla',
    urgencia: 'media',
  };
  
  const parseResult = LeadFormSchema.safeParse(validLead);
  assert(parseResult.success === true, 'Valid lead inputs should pass schema validation');
  if (parseResult.success) {
    // Phone must be normalized to E.164 +57 prefix
    assert(parseResult.data.telefono === '+573001234567', `Phone should be normalized to +573001234567, got ${parseResult.data.telefono}`);
  }
  
  // Invalid Colombian cell phone
  const invalidPhoneLead = { ...validLead, telefono: '12345' };
  const parseResultPhone = LeadFormSchema.safeParse(invalidPhoneLead);
  assert(parseResultPhone.success === false, 'Invalid phone number should fail schema validation');
  
  // Blacklisted/Temporary email domain
  const tempEmailLead = { ...validLead, email: 'user@yopmail.com' };
  const parseResultEmail = LeadFormSchema.safeParse(tempEmailLead);
  assert(parseResultEmail.success === false, 'Disposable/Temporary email domain should fail schema validation');
  
} catch (e) {
  console.error('[ERROR] Zod schemas test crashed:', e);
  failedTests++;
}

console.log('\n=== TEST RUN SUMMARY ===');
console.log(`Passed: ${passedTests}`);
console.log(`Failed: ${failedTests}`);
process.exit(failedTests > 0 ? 1 : 0);
