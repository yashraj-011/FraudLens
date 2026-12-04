import { z } from 'zod';

export const createIncidentSchema = z.object({
  title: z.string().min(3, 'Incident title must be at least 3 characters').max(200),
  fraud_category: z.string().min(2, 'Fraud category is required'),
  incident_date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Valid incident date is required (YYYY-MM-DD)'),
  platform: z.string().min(1, 'Platform is required'),
  contact_channel: z.string().optional().default(''),
  payment_method: z.string().optional().default(''),
  loss_range: z.string().optional().default('None'),
  reported_loss_amount: z.number().optional().default(0),
  description: z.string().min(10, 'Incident description must be at least 10 characters').max(5000),
  start_description: z.string().optional().default(''),
  progression_description: z.string().optional().default(''),
  conclusion_description: z.string().optional().default(''),
  actions_taken: z.string().optional().default(''),
  category_questions: z.record(z.string()).optional().default({}),
  fraud_techniques: z.array(z.string()).optional().default([]),
  fraud_journey_stages: z.array(z.string()).optional().default([]),
  warning_signs: z.array(z.string()).optional().default([]),
  is_anonymous: z.boolean().optional().default(true),
  consent_to_share: z.boolean().optional().default(true),
  session_token: z.string().optional().default(''),
});

export const feedbackSchema = z.object({
  feedback_type: z.enum(['helpful', 'not_helpful', 'inaccurate', 'flag_content']),
  comment: z.string().max(1000).optional().default(''),
});

