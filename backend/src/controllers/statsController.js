import { IncidentService } from '../services/incidentService.js';

export class StatsController {
  static async getOverview(req, res, next) {
    try {
      const incidents = await IncidentService.getIncidents({ limit: 1000 });

      const totalReported = incidents.length + 1237; // Sample baseline + dynamic
      const financialFraud = incidents.filter(i => i.loss_range && i.loss_range !== 'None').length + 678;
      const similarPatterns = 36;
      const reportsThisMonth = 128;

      // Platform distribution
      const platforms = {};
      for (const inc of incidents) {
        platforms[inc.platform] = (platforms[inc.platform] || 0) + 1;
      }

      res.json({
        success: true,
        data: {
          kpis: {
            total_reported: totalReported.toLocaleString(),
            financial_fraud: financialFraud.toLocaleString(),
            similar_patterns: similarPatterns,
            reports_this_month: reportsThisMonth,
          },
          category_distribution: [
            { label: 'Payment / UPI', percentage: 28, count: 284, color: 'blue' },
            { label: 'Investment', percentage: 22, count: 221, color: 'cyan' },
            { label: 'Phishing', percentage: 18, count: 186, color: 'purple' },
            { label: 'Shopping', percentage: 14, count: 143, color: 'gold' },
            { label: 'Other', percentage: 18, count: 121, color: 'gray' },
          ],
          common_methods: [
            { method: 'Urgent payment request', frequency: 86 },
            { method: 'Unknown messaging contact', frequency: 74 },
            { method: 'Suspicious external link', frequency: 62 },
            { method: 'Blocked withdrawal', frequency: 53 },
            { method: 'Impersonation', frequency: 41 },
          ],
          monthly_trend: [
            { month: 'Oct', volume: 160 },
            { month: 'Nov', volume: 132 },
            { month: 'Dec', volume: 105 },
            { month: 'Jan', volume: 78 },
            { month: 'Feb', volume: 66 },
            { month: 'Mar', volume: 36 },
          ],
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTrends(req, res, next) {
    try {
      res.json({
        success: true,
        data: {
          category_bars: [
            { category: 'Payment / UPI', count: 284, width: 100 },
            { category: 'Investment scams', count: 221, width: 78 },
            { category: 'Phishing links', count: 186, width: 65 },
            { category: 'Online shopping', count: 143, width: 50 },
            { category: 'Job scams', count: 112, width: 39 },
            { category: 'Online blackmail', count: 76, width: 27 },
          ],
          platforms: [
            { platform: 'WhatsApp', percentage: '34%' },
            { platform: 'Telegram', percentage: '21%' },
            { platform: 'Instagram', percentage: '17%' },
            { platform: 'Websites', percentage: '16%' },
            { platform: 'Other', percentage: '12%' },
          ],
          outcomes: [
            { outcome: 'Financial loss reported', percentage: '46%' },
            { outcome: 'Account secured', percentage: '27%' },
            { outcome: 'Reported to provider', percentage: '22%' },
            { outcome: 'Contact stopped', percentage: '18%' },
            { outcome: 'No payment made', percentage: '14%' },
          ],
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

