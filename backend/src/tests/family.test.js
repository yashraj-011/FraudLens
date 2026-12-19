import test from 'node:test';
import assert from 'node:assert/strict';
import app from '../app.js';
import { FamilyService, analyzeSuspiciousMessage } from '../services/familyService.js';
import { IncidentService } from '../services/incidentService.js';

test('FamilyService: catalogs include checklist, Indian bank helplines, and EN/HI/MR poster content', () => {
  const catalogs = FamilyService.getCatalogs();
  assert.ok(catalogs.checklist.length >= 5);
  assert.ok(catalogs.banks.some((b) => b.id === 'sbi' && b.phone.includes('1800')));
  assert.ok(catalogs.posterContent.en.scams.length === 5);
  assert.ok(catalogs.posterContent.hi.rules.length === 5);
  assert.ok(catalogs.posterContent.mr.rules.length === 5);
});

test('analyzeSuspiciousMessage: detects Digital Arrest and UPI Collect traps accurately', () => {
  const arrest = analyzeSuspiciousMessage('CBI officer on video call threatening digital arrest unless you pay');
  assert.equal(arrest.riskLevel, 'High');
  assert.equal(arrest.category, 'Digital Arrest / KYC');

  const upi = analyzeSuspiciousMessage('Scan this QR code and enter your UPI PIN to receive refund');
  assert.equal(upi.riskLevel, 'High');
  assert.equal(upi.category, 'UPI or Payment Fraud');
});

test('FamilyService: enforces explicit consent when joining, gates shared reports, and tracks triage & checklist', async () => {
  const organizerToken = 'org-user-token-1';
  const parentToken = 'parent-user-token-1';

  const { circle } = await FamilyService.createCircle({
    name: 'Kulkarni Family Shield',
    ownerName: 'Aarav',
    city: 'Pune',
    callerToken: organizerToken,
  });
  assert.ok(circle.invite_code.startsWith('FAM-'));

  // Joining without explicit consentConfirmed must fail with 400
  await assert.rejects(
    () =>
      FamilyService.joinCircle({
        inviteCode: circle.invite_code,
        displayName: 'Sunita',
        email: 'sunita@example.com',
        relation: 'Mother',
        city: 'Nashik',
        consentConfirmed: false,
        callerToken: parentToken,
      }),
    (err) => err.statusCode === 400
  );

  // Joining with explicit consentConfirmed succeeds (with consent_share_reports: false)
  const joined = await FamilyService.joinCircle({
    inviteCode: circle.invite_code,
    displayName: 'Sunita',
    email: 'sunita@example.com',
    relation: 'Mother',
    city: 'Pune',
    consent_share_checks: true,
    consent_share_reports: false,
    consent_receive_alerts: true,
    consentConfirmed: true,
    callerToken: parentToken,
  });
  assert.equal(joined.member.display_name, 'Sunita');
  assert.equal(joined.member.email, 'sunita@example.com');

  // Create an incident under parentToken — should NOT appear in family dashboard while consent_share_reports is false
  await IncidentService.createIncident({
    title: 'Fake electricity bill SMS',
    fraud_category: 'Phishing or Malicious Link',
    incident_date: '2026-12-18',
    platform: 'SMS',
    description: 'Received urgent SMS claiming power cut tonight unless bill paid via link.',
    session_token: parentToken,
  });

  const dashBefore = await FamilyService.getCircleDashboard(circle.id, [organizerToken]);
  assert.equal(dashBefore.sharedReports.some((r) => r.memberName === 'Sunita'), false);

  // Parent opts in to sharing reports
  await FamilyService.updateMemberConsent(circle.id, joined.member.id, [parentToken], {
    consent_share_reports: true,
  });

  const dashAfter = await FamilyService.getCircleDashboard(circle.id, [organizerToken]);
  assert.equal(dashAfter.sharedReports.some((r) => r.memberName === 'Sunita'), true);

  // Parent sends a "Check With Family" request
  const triage = await FamilyService.createTriageRequest(circle.id, [parentToken], {
    message_text: 'Your bank KYC will expire today, click bit.ly/kyc-fix immediately',
    channel: 'SMS',
    amount_requested: '₹1',
  });
  assert.equal(triage.status, 'pending');
  assert.equal(triage.auto_risk_level, 'High');

  // Organizer advises on the request
  const resolved = await FamilyService.resolveTriageRequest(circle.id, triage.id, [organizerToken], {
    status: 'scam_confirmed',
    advisor_note: 'Do not click, this is a fake KYC phishing link.',
  });
  assert.equal(resolved.status, 'scam_confirmed');

  // Toggle checklist item for parent
  const chk = await FamilyService.toggleChecklistItem(
    circle.id,
    joined.member.id,
    'fam-aadhaar-lock',
    true,
    [organizerToken]
  );
  assert.equal(chk.completed, true);

  const finalDash = await FamilyService.getCircleDashboard(circle.id, [organizerToken]);
  assert.ok(finalDash.checklist.readinessScore > 0);
  assert.ok(finalDash.cityAlerts.some((c) => c.city === 'Pune'));
});

test('HTTP Integration: full /api/family/* end-to-end workflow', async () => {
  let server;
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', resolve);
  });
  const baseUrl = `http://127.0.0.1:${server.address().port}/api/family`;

  try {
    const orgHeaders = { 'Content-Type': 'application/json', 'x-session-token': 'http-org-1' };
    const memHeaders = { 'Content-Type': 'application/json', 'x-session-token': 'http-mem-1' };

    // 1. Catalogs
    const catRes = await fetch(`${baseUrl}/catalogs`);
    assert.equal(catRes.status, 200);
    const catJson = await catRes.json();
    assert.equal(catJson.success, true);
    assert.ok(catJson.data.banks.length >= 10);

    // 2. Create circle
    const createRes = await fetch(`${baseUrl}/circles`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({ name: 'Patil Family', ownerName: 'Rohan', ownerEmail: 'rohan@example.com', city: 'Mumbai' }),
    });
    assert.equal(createRes.status, 201);
    const createJson = await createRes.json();
    const circleId = createJson.data.circle.id;
    const inviteCode = createJson.data.circle.invite_code;

    // 3. List circles
    const listRes = await fetch(`${baseUrl}/circles`, { headers: orgHeaders });
    assert.equal(listRes.status, 200);
    const listJson = await listRes.json();
    assert.ok(listJson.data.some((c) => c.id === circleId));

    // 4. Join without consent -> 400
    const badJoin = await fetch(`${baseUrl}/circles/join`, {
      method: 'POST',
      headers: memHeaders,
      body: JSON.stringify({ inviteCode, displayName: 'Meera', email: 'meera@example.com', consentConfirmed: false }),
    });
    assert.equal(badJoin.status, 400);

    // 4b. Join without email -> 400
    const missingEmailJoin = await fetch(`${baseUrl}/circles/join`, {
      method: 'POST',
      headers: memHeaders,
      body: JSON.stringify({ inviteCode, displayName: 'Meera', consentConfirmed: true }),
    });
    assert.equal(missingEmailJoin.status, 400);

    // 5. Join with consent & email -> 201
    const okJoin = await fetch(`${baseUrl}/circles/join`, {
      method: 'POST',
      headers: memHeaders,
      body: JSON.stringify({
        inviteCode,
        displayName: 'Meera',
        email: 'meera@example.com',
        relation: 'Mother',
        city: 'Pune',
        consentConfirmed: true,
        consent_share_checks: true,
        consent_share_reports: false,
        consent_receive_alerts: true,
      }),
    });
    assert.equal(okJoin.status, 201);
    const joinJson = await okJoin.json();
    const memberId = joinJson.data.member.id;

    // 6. Non-self cannot update another member's consent -> 403
    const forbiddenConsent = await fetch(`${baseUrl}/circles/${circleId}/members/${memberId}/consent`, {
      method: 'PATCH',
      headers: orgHeaders,
      body: JSON.stringify({ consent_share_reports: true }),
    });
    assert.equal(forbiddenConsent.status, 403);

    // 7. Member updates own consent -> 200
    const okConsent = await fetch(`${baseUrl}/circles/${circleId}/members/${memberId}/consent`, {
      method: 'PATCH',
      headers: memHeaders,
      body: JSON.stringify({ consent_share_reports: true }),
    });
    assert.equal(okConsent.status, 200);

    // 8. Add managed dependent without email -> 400, then with valid email -> 201
    const badDep = await fetch(`${baseUrl}/circles/${circleId}/members`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({
        display_name: 'Dada',
        relation: 'Father',
        city: 'Pune',
        consent_confirmed: true,
      }),
    });
    assert.equal(badDep.status, 400);

    const addDep = await fetch(`${baseUrl}/circles/${circleId}/members`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({
        display_name: 'Dada',
        email: 'dada@example.com',
        relation: 'Father',
        city: 'Pune',
        consent_confirmed: true,
      }),
    });
    assert.equal(addDep.status, 201);
    const depId = (await addDep.json()).data.id;

    // 9. Check With Family triage -> 201, High risk, and identifies family emails to notify
    const triageRes = await fetch(`${baseUrl}/circles/${circleId}/triage`, {
      method: 'POST',
      headers: memHeaders,
      body: JSON.stringify({
        message_text: 'Police digital arrest warrant on video call, pay immediately',
        channel: 'Phone / Video Call',
        amount_requested: '₹50,000',
      }),
    });
    assert.equal(triageRes.status, 201);
    const triageData = (await triageRes.json()).data;
    const triageId = triageData.id;
    assert.ok(triageData.notified_emails_count >= 2);

    // 10. Resolve triage -> 200
    const resolveRes = await fetch(`${baseUrl}/circles/${circleId}/triage/${triageId}`, {
      method: 'PATCH',
      headers: orgHeaders,
      body: JSON.stringify({ status: 'scam_confirmed', advisor_note: 'Hang up immediately!' }),
    });
    assert.equal(resolveRes.status, 200);

    // 11. Toggle checklist -> 200
    const chkRes = await fetch(`${baseUrl}/circles/${circleId}/checklist`, {
      method: 'POST',
      headers: orgHeaders,
      body: JSON.stringify({ member_id: memberId, item_id: 'fam-upi-limit', completed: true }),
    });
    assert.equal(chkRes.status, 200);

    // 12. Dashboard -> 200 with all sections populated
    const dashRes = await fetch(`${baseUrl}/circles/${circleId}/dashboard`, { headers: orgHeaders });
    assert.equal(dashRes.status, 200);
    const dash = (await dashRes.json()).data;
    assert.equal(dash.members.length, 3);
    assert.equal(dash.triageRequests[0].status, 'scam_confirmed');
    assert.ok(dash.cityAlerts.some((c) => c.city === 'Mumbai'));
    assert.ok(dash.cityAlerts.some((c) => c.city === 'Pune'));
    assert.ok(dash.checklist.readinessScore > 0);

    // 13. Rename family group (non-organizer -> 403, organizer -> 200)
    const forbiddenRename = await fetch(`${baseUrl}/circles/${circleId}`, {
      method: 'PATCH',
      headers: memHeaders,
      body: JSON.stringify({ name: 'Hacked Name' }),
    });
    assert.equal(forbiddenRename.status, 403);

    const okRename = await fetch(`${baseUrl}/circles/${circleId}`, {
      method: 'PATCH',
      headers: orgHeaders,
      body: JSON.stringify({ name: 'Patil Household Shield' }),
    });
    assert.equal(okRename.status, 200);
    assert.equal((await okRename.json()).data.name, 'Patil Household Shield');

    // 14. Edit family member name, relation & city -> 200
    const editMemRes = await fetch(`${baseUrl}/circles/${circleId}/members/${memberId}`, {
      method: 'PATCH',
      headers: orgHeaders,
      body: JSON.stringify({ display_name: 'Meera Aai', relation: 'Mother', city: 'Nashik' }),
    });
    assert.equal(editMemRes.status, 200);
    const editedMem = (await editMemRes.json()).data;
    assert.equal(editedMem.display_name, 'Meera Aai');
    assert.equal(editedMem.city, 'Nashik');

    // 15. Remove managed dependent -> 200
    const delRes = await fetch(`${baseUrl}/circles/${circleId}/members/${depId}`, {
      method: 'DELETE',
      headers: orgHeaders,
    });
    assert.equal(delRes.status, 200);

    // 16. Delete family group (non-organizer -> 403, organizer -> 200, then dashboard -> 404)
    const forbiddenDel = await fetch(`${baseUrl}/circles/${circleId}`, {
      method: 'DELETE',
      headers: memHeaders,
    });
    assert.equal(forbiddenDel.status, 403);

    const okDelCircle = await fetch(`${baseUrl}/circles/${circleId}`, {
      method: 'DELETE',
      headers: orgHeaders,
    });
    assert.equal(okDelCircle.status, 200);

    const afterDelDash = await fetch(`${baseUrl}/circles/${circleId}/dashboard`, { headers: orgHeaders });
    assert.equal(afterDelDash.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
