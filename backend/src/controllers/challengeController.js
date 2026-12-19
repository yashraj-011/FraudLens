import crypto from 'crypto';
import { config } from '../config/env.js';
import { ChallengeService } from '../services/challengeService.js';

export const getChallengeQuestions = (req, res) => {
  res.json({ success: true, data: ChallengeService.getPublicQuestions() });
};

export const gradeFreeChallenge = (req, res) => {
  const { answers, question_ids } = req.body || {};
  const result = ChallengeService.gradeAnswers(answers || {}, question_ids);
  res.json({ success: true, data: result });
};

export const listPublicContests = async (req, res, next) => {
  try {
    const contests = await ChallengeService.listPublicContests();
    res.json({ success: true, data: contests });
  } catch (error) {
    next(error);
  }
};

export const getContestDetails = async (req, res, next) => {
  try {
    const data = await ChallengeService.getContestByCode(req.params.code);
    res.json({ success: true, data });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const createContestOrder = async (req, res, next) => {
  try {
    const { contest } = await ChallengeService.getContestByCode(req.params.code);
    const amountPaise = Math.max(0, Number(contest.entry_fee) || 0) * 100;
    if (amountPaise <= 0) {
      return res.json({ success: true, data: { free: true, amount: 0 } });
    }

    if (config.razorpayKeyId && config.razorpayKeySecret) {
      const auth = Buffer.from(`${config.razorpayKeyId}:${config.razorpayKeySecret}`).toString('base64');
      const rzpRes = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `cnt_${contest.code}_${Date.now().toString().slice(-6)}`,
          notes: { contest_code: contest.code, contest_title: contest.title },
        }),
      });
      const orderData = await rzpRes.json();
      if (!rzpRes.ok) {
        return res.status(502).json({
          success: false,
          error: orderData?.error?.description || 'Failed to create Razorpay order.',
        });
      }
      return res.json({
        success: true,
        data: {
          mode: 'razorpay',
          key_id: config.razorpayKeyId,
          order_id: orderData.id,
          amount: amountPaise,
          currency: 'INR',
          contest_title: contest.title,
        },
      });
    }

    // Demo fallback if Razorpay keys are not configured
    return res.json({
      success: true,
      data: {
        mode: 'demo',
        order_id: `demo_order_${Date.now()}`,
        amount: amountPaise,
        currency: 'INR',
        contest_title: contest.title,
      },
    });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const verifyContestPayment = async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature, mode } = req.body || {};
  if (mode === 'demo' || !config.razorpayKeySecret) {
    return res.json({
      success: true,
      data: { verified: true, payment_status: 'demo_paid', razorpay_order_id, razorpay_payment_id },
    });
  }

  const expected = crypto
    .createHmac('sha256', config.razorpayKeySecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  if (expected !== razorpay_signature) {
    return res.status(400).json({ success: false, error: 'Invalid payment signature.' });
  }

  return res.json({
    success: true,
    data: { verified: true, payment_status: 'paid', razorpay_order_id, razorpay_payment_id },
  });
};

export const startContestAttempt = async (req, res, next) => {
  try {
    const result = await ChallengeService.startContestAttempt({
      code: req.params.code,
      email: req.body?.email,
      participant_name: req.body?.participant_name,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const submitContestEntry = async (req, res, next) => {
  try {
    const result = await ChallengeService.submitContestEntry({
      code: req.params.code,
      user_id: req.user?.id || null,
      ...req.body,
    });
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const listAdminContests = async (req, res, next) => {
  try {
    const contests = await ChallengeService.listAllAdminContests();
    res.json({ success: true, data: contests });
  } catch (error) {
    next(error);
  }
};

export const createAdminContest = async (req, res, next) => {
  try {
    const contest = await ChallengeService.createContest(req.body || {}, req.user?.email);
    res.status(201).json({ success: true, data: contest });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const updateAdminContestStatus = async (req, res, next) => {
  try {
    const contest = await ChallengeService.updateContestStatus(req.params.code, req.body?.status);
    res.json({ success: true, data: contest });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const deleteAdminContest = async (req, res, next) => {
  try {
    const removed = await ChallengeService.deleteContest(req.params.code);
    res.json({ success: true, data: removed });
  } catch (error) {
    if (error.statusCode) {
      return res.status(error.statusCode).json({ success: false, error: error.message });
    }
    next(error);
  }
};

export const exportAdminContestCsv = async (req, res, next) => {
  try {
    const entries = await ChallengeService.getAdminContestEntries(req.params.code);
    const header = ['Rank', 'Name', 'Email', 'Phone', 'Institution', 'Score', 'Total', 'Time (s)', 'Payment Status', 'Submitted At'];
    const rows = entries.map((e, i) => [
      i + 1,
      `"${String(e.participant_name || '').replace(/"/g, '""')}"`,
      `"${String(e.email || '').replace(/"/g, '""')}"`,
      `"${String(e.phone || '').replace(/"/g, '""')}"`,
      `"${String(e.institution || '').replace(/"/g, '""')}"`,
      e.score,
      e.total_questions,
      (e.time_taken_ms / 1000).toFixed(2),
      e.payment_status,
      e.created_at,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="contest-${req.params.code}-results.csv"`);
    res.send(csv);
  } catch (error) {
    next(error);
  }
};
