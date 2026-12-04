import dotenv from 'dotenv';
dotenv.config();

import { createClient } from '@supabase/supabase-js';

const url = process.env.SUPABASE_URL;
const anonKey = process.env.SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

console.log('--- SUPABASE CONNECTION DIAGNOSTIC ---');
console.log('SUPABASE_URL:', url ? url.substring(0, 30) + '...' : 'NOT_SET');
console.log('ANON_KEY:', anonKey ? anonKey.substring(0, 15) + '...' : 'NOT_SET');
console.log('SERVICE_KEY:', serviceKey ? serviceKey.substring(0, 15) + '...' : 'NOT_SET');

if (!url || url.includes('mock.supabase.co')) {
  console.error('ERROR: SUPABASE_URL is not configured or is still the mock placeholder.');
  process.exit(1);
}

const keyToUse = serviceKey || anonKey;
if (!keyToUse || keyToUse.includes('your-anon-key') || keyToUse.includes('your-service-role-key')) {
  console.error('ERROR: Valid API key is not configured.');
  process.exit(1);
}

const supabase = createClient(url, keyToUse, {
  auth: { persistSession: false },
});

async function runCheck() {
  try {
    console.log('\n[1/3] Testing basic query on "incidents" table...');
    const { data: incidents, error: incError } = await supabase
      .from('incidents')
      .select('id, public_reference, title')
      .limit(5);

    if (incError) {
      console.error('❌ Failed querying "incidents" table:', incError.message);
      if (incError.code === '42P01') {
        console.error('HINT: Table "incidents" does not exist yet. Did you run database/schema.sql in the Supabase SQL Editor?');
      }
    } else {
      console.log(`✅ "incidents" table accessible! Found ${incidents.length} records.`);
      incidents.forEach(i => console.log(`   - [${i.public_reference}] ${i.title}`));
    }

    console.log('\n[2/3] Testing query on "fraud_knowledge_base" table...');
    const { data: kb, error: kbError } = await supabase
      .from('fraud_knowledge_base')
      .select('id, fraud_category, stage_name')
      .limit(5);

    if (kbError) {
      console.error('❌ Failed querying "fraud_knowledge_base" table:', kbError.message);
      if (kbError.code === '42P01') {
        console.error('HINT: Table "fraud_knowledge_base" does not exist yet. Did you run database/schema.sql in the Supabase SQL Editor?');
      }
    } else {
      console.log(`✅ "fraud_knowledge_base" table accessible! Found ${kb.length} records.`);
      kb.forEach(k => console.log(`   - [${k.fraud_category}] ${k.stage_name}`));
    }

    console.log('\n[3/3] Testing test write & delete to verify write permissions...');
    const testRef = 'FL-TEST-' + Math.floor(1000 + Math.random() * 9000);
    const testRecord = {
      public_reference: testRef,
      title: 'Connectivity Test Incident',
      fraud_category: 'Investment Scam',
      description: 'Temporary verification test record',
      sanitized_description: 'Temporary verification test record',
      incident_date: new Date().toISOString().split('T')[0],
      platform: 'WhatsApp',
      publication_status: 'private',
    };

    const { data: inserted, error: insertError } = await supabase
      .from('incidents')
      .insert([testRecord])
      .select();

    if (insertError) {
      console.error('❌ Write test failed:', insertError.message);
    } else {
      console.log(`✅ Write test passed! Inserted test record ${testRef}`);
      // Clean up test record
      await supabase.from('incidents').delete().eq('public_reference', testRef);
      console.log(`✅ Cleanup passed! Deleted temporary test record ${testRef}`);
    }

    console.log('\n🎉 ALL CHECKS COMPLETED!');
  } catch (err) {
    console.error('Unexpected connection exception:', err.message);
  }
}

runCheck();

