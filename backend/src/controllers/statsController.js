import { IncidentService } from '../services/incidentService.js';

const COLORS = ['blue', 'cyan', 'purple', 'gold', 'gray'];

function pct(part, total) {
  return total > 0 ? Math.round((part / total) * 100) : 0;
}

export class StatsController {
  static async getOverview(req, res, next) {
    try {
      const incidents = await IncidentService.getIncidents({ limit: 1000 });
      const total = incidents.length;

      const financialCount = incidents.filter(
        (i) => i.loss_range && i.loss_range !== 'None' && !i.loss_range.toLowerCase().includes('no financial')
      ).length;

      const uniqueCategories = new Set(incidents.map((i) => i.fraud_category).filter(Boolean));

      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();
      const thisMonthCount = incidents.filter((i) => {
        const d = new Date(i.created_at || i.incident_date);
        return !Number.isNaN(d.getTime()) && d.getMonth() === currentMonth && d.getFullYear() === currentYear;
      }).length;

      // Category distribution (top 4 + Other)
      const catCounts = {};
      for (const inc of incidents) {
        const cat = inc.fraud_category || 'Other';
        catCounts[cat] = (catCounts[cat] || 0) + 1;
      }
      const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
      const topCats = sortedCats.slice(0, 4);
      const otherCount = sortedCats.slice(4).reduce((sum, [, c]) => sum + c, 0);
      if (otherCount > 0) topCats.push(['Other', otherCount]);

      const category_distribution = topCats.map(([label, count], idx) => ({
        label,
        count,
        percentage: pct(count, total),
        color: COLORS[idx % COLORS.length],
      }));

      // Common methods from warning_signs & fraud_techniques
      const methodCounts = {};
      for (const inc of incidents) {
        const tags = [...(inc.warning_signs || []), ...(inc.fraud_techniques || [])];
        for (const tag of tags) {
          if (tag) methodCounts[tag] = (methodCounts[tag] || 0) + 1;
        }
      }
      const common_methods = Object.entries(methodCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([method, frequency]) => ({ method, frequency }));

      // Last 6 months trend
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthly_trend = [];
      for (let offset = 5; offset >= 0; offset--) {
        const d = new Date(currentYear, currentMonth - offset, 1);
        const m = d.getMonth();
        const y = d.getFullYear();
        const volume = incidents.filter((inc) => {
          const idate = new Date(inc.incident_date || inc.created_at);
          return !Number.isNaN(idate.getTime()) && idate.getMonth() === m && idate.getFullYear() === y;
        }).length;
        monthly_trend.push({ month: monthNames[m], volume });
      }

      res.json({
        success: true,
        data: {
          kpis: {
            total_reported: total.toLocaleString(),
            financial_fraud: financialCount.toLocaleString(),
            similar_patterns: uniqueCategories.size,
            reports_this_month: thisMonthCount,
          },
          category_distribution,
          common_methods,
          monthly_trend,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  static async getTrends(req, res, next) {
    try {
      const incidents = await IncidentService.getIncidents({ limit: 1000 });
      const total = incidents.length;

      // Category bars
      const catCounts = {};
      for (const inc of incidents) {
        const cat = inc.fraud_category || 'Other';
        catCounts[cat] = (catCounts[cat] || 0) + 1;
      }
      const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]).slice(0, 6);
      const maxCat = sortedCats[0]?.[1] || 1;
      const category_bars = sortedCats.map(([category, count]) => ({
        category,
        count,
        width: Math.round((count / maxCat) * 100),
      }));

      // Platform breakdown
      const platCounts = {};
      for (const inc of incidents) {
        const plat = inc.platform || 'Other';
        platCounts[plat] = (platCounts[plat] || 0) + 1;
      }
      const platforms = Object.entries(platCounts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 5)
        .map(([platform, count]) => ({
          platform,
          percentage: `${pct(count, total)}%`,
        }));

      // Outcomes breakdown
      const lossCount = incidents.filter(
        (i) => i.loss_range && i.loss_range !== 'None' && !i.loss_range.toLowerCase().includes('no financial')
      ).length;
      const noLossCount = total - lossCount;
      const reportedProviderCount = incidents.filter(
        (i) => i.actions_taken && /bank|1930|police|cyber|provider/i.test(i.actions_taken)
      ).length;

      const outcomes = [
        { outcome: 'Financial loss reported', percentage: `${pct(lossCount, total)}%` },
        { outcome: 'No payment made', percentage: `${pct(noLossCount, total)}%` },
        { outcome: 'Reported to provider / 1930', percentage: `${pct(reportedProviderCount, total)}%` },
      ];

      res.json({
        success: true,
        data: {
          category_bars,
          platforms,
          outcomes,
        },
      });
    } catch (error) {
      next(error);
    }
  }
}
