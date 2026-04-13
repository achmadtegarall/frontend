<template>
  <div class="dashboard">
    <div class="filter-bar">
      <button
        v-for="f in filters"
        :key="f.value"
        :class="['filter-btn', { active: activeFilter === f.value }]"
        @click="activeFilter = f.value"
      >
        {{ f.label }}
      </button>
    </div>

    <div class="stats-row">
      <div 
        :class="['stat-card', stat.id]" 
        v-for="stat in statsCards" 
        :key="stat.label" 
        :style="{ background: stat.bg }"
      >
        <span class="stat-label">{{ stat.label }}</span>
        <div class="stat-footer">
          <span class="stat-number">{{ stat.value }}</span>
          <div class="stat-icon-wrapper">
            <div class="stat-icon-circle">
              <img v-if="stat.image" :src="stat.image" alt="icon" class="icon-img-new" />
              <i v-else :class="stat.icon"></i>
            </div>
          </div>
        </div>
      </div>
    </div>

    <div class="section-card">
      <div class="chart-header">
        <h3 class="section-title">{{ t.trendTitle }}</h3>
        <div class="chart-controls">
          <select v-model="selectedPeriod" class="chart-select">
            <option v-for="p in periodOptions" :key="p.value" :value="p.value">{{ p.label }}</option>
          </select>
          <select v-model="selectedYear" class="chart-select">
            <option v-for="y in yearOptions" :key="y" :value="y">{{ y }}</option>
          </select>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot eas"></span> EAS</span>
            <span class="legend-item"><span class="legend-dot ewp"></span> EWP</span>
          </div>
        </div>
      </div>

      <div v-if="trendLoading" class="chart-loading">
        <i class="fas fa-spinner fa-spin"></i> {{ t.loading }}
      </div>

      <div v-else class="trend-chart-container">
        <VueApexCharts 
          type="bar" 
          height="350" 
          :options="chartOptions" 
          :series="chartSeries" 
        />
      </div>
    </div>

    <!-- Recent Activities Section -->
    <div class="page-header-row">
      <h3 class="page-section-title">{{ t.recentTitle }}</h3>
    </div>
    <div class="table-container list-container">
      <div class="activity-list">
        <div class="activity-item" v-for="activity in recentActivities" :key="activity.id">
          <div class="activity-icon">
            <i class="fas fa-edit"></i>
          </div>
          <div class="activity-info">
            <span class="activity-title">{{ activity.title }}</span>
            <span class="activity-desc">{{ activity.description }}</span>
          </div>
          <span class="activity-date">{{ activity.date }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import VueApexCharts from 'vue3-apexcharts';
import adminService from '@/services/adminService';
import { usePreferenceStore } from '@/stores/preference';

const preferenceStore = usePreferenceStore();

const translations = {
  en: {
    tabAll: 'All',
    tabToday: 'Today',
    tabWeek: 'This Week',
    tabMonth: 'This Month',
    statEWP: 'EWP\nSUBMISSIONS',
    statEAS: 'EAS\nSUBMISSIONS',
    statApproved: 'APPROVED',
    statPending: 'PENDING',
    statRejected: 'REJECTED',
    statTotal: 'TOTAL',
    trendTitle: 'Submission Trend',
    loading: 'Loading data...',
    recentTitle: 'Recent Activities',
    period6Last: 'Last 6 Months',
    period6Prev: 'Previous 6 Months',
    noActivity: 'No recent activities',
  }
};

const t = computed(() => translations.en);

const activeFilter = ref('all');
const filters = computed(() => [
  { label: t.value.tabAll, value: 'all' },
  { label: t.value.tabToday, value: 'today' },
  { label: t.value.tabWeek, value: 'week' },
  { label: t.value.tabMonth, value: 'month' },
]);

const MONTHS = computed(() => {
  return ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
});

const allTrendData = ref([]);
const trendLoading = ref(true);
const statsLoading = ref(true);

const currentYear = new Date().getFullYear();
const currentMonth = new Date().getMonth();

const selectedYear = ref(currentYear);
const selectedPeriod = ref('last6');

const yearOptions = computed(() => {
  const years = [];
  for (let y = currentYear; y >= currentYear - 4; y--) years.push(y);
  return years;
});

const periodOptions = computed(() => [
  { label: t.value.period6Last, value: 'last6' },
  { label: t.value.period6Prev, value: 'prev6' },
]);

const trendData = computed(() => {
  const year = selectedYear.value;

  let endMonthIdx, endYear;
  if (selectedPeriod.value === 'last6') {
    endMonthIdx = (year === currentYear) ? currentMonth : 11;
    endYear = year;
  } else {
    const rawEnd = (year === currentYear) ? currentMonth - 6 : 5;
    if (rawEnd < 0) {
      endMonthIdx = rawEnd + 12;
      endYear = year - 1;
    } else {
      endMonthIdx = rawEnd;
      endYear = year;
    }
  }

  const months = [];
  for (let i = 5; i >= 0; i--) {
    let m = endMonthIdx - i;
    let y = endYear;
    if (m < 0) { m += 12; y -= 1; }
    months.push({ month: MONTHS.value[m], monthIdx: m, year: y });
  }

  return months.map(({ month, monthIdx, year: y }) => {
    const found = allTrendData.value.find(d => d.monthIdx === monthIdx && d.year === y);
    return { 
      month, 
      eas_approved: found ? found.eas_approved : 0, 
      eas_pending: found ? found.eas_pending : 0,
      eas_rejected: found ? found.eas_rejected : 0,
      ewp_approved: found ? found.ewp_approved : 0,
      ewp_pending: found ? found.ewp_pending : 0,
      ewp_rejected: found ? found.ewp_rejected : 0
    };
  });
});

const chartSeries = computed(() => [
  { 
    name: 'EAS Submissions', 
    data: trendData.value.map(d => d.eas_approved + d.eas_pending + d.eas_rejected) 
  },
  { 
    name: 'EWP Submissions', 
    data: trendData.value.map(d => d.ewp_approved + d.ewp_pending + d.ewp_rejected) 
  },
]);

const chartOptions = computed(() => ({
  chart: {
    type: 'bar',
    stacked: false,
    height: 350,
    toolbar: { show: false },
    animations: { enabled: true, easing: 'easeinout', speed: 800 }
  },
  colors: ['#80CBC4', '#004999'],
  plotOptions: {
    bar: {
      horizontal: false,
      columnWidth: '55%',
      borderRadius: 6,
      borderRadiusApplication: 'around'
    },
  },
  dataLabels: { enabled: false },
  xaxis: {
    categories: trendData.value.map(d => d.month),
    axisBorder: { show: false },
    axisTicks: { show: false },
    labels: { style: { colors: '#1e293b', fontWeight: 400, fontSize: '14px', fontFamily: "'Inter', sans-serif" } }
  },
  yaxis: {
    labels: { style: { colors: '#1e293b', fontWeight: 400, fontSize: '12px', fontFamily: "'Inter', sans-serif" } }
  },
  grid: {
    borderColor: '#f1f5f9',
    strokeDashArray: 4,
    xaxis: { lines: { show: false } }
  },
  legend: {
    show: false,
    position: 'top',
    horizontalAlign: 'right',
    fontWeight: 600,
    markers: { radius: 12 }
  },
  tooltip: {
    theme: 'light',
    y: { formatter: (val) => val + ' submissions' }
  }
}));

const statsCards = computed(() => [
  { id: 'ewp', label: 'EWP SUBMISSIONS', value: statsData.value.ewpTotal, icon: 'fas fa-user', bg: 'linear-gradient(135deg, #1e3a8a, #3b82f6)' },
  { id: 'eas', label: t.value.statEAS, value: statsData.value.easTotal, icon: 'fas fa-people-carry-box', bg: 'linear-gradient(135deg, #22d3ee, #06b6d4)' },
  { id: 'approved', label: 'APPROVED', value: statsData.value.approvedTotal, icon: 'fas fa-check-circle', bg: 'linear-gradient(135deg, #4ade80, #22c55e)' },
  { id: 'pending', label: 'PENDING', value: statsData.value.pendingTotal, icon: 'fas fa-hourglass-half', bg: 'linear-gradient(135deg, #fbbf24, #f59e0b)' },
  { id: 'rejected', label: 'REJECTED', value: statsData.value.rejectedTotal, icon: 'fas fa-times-circle', bg: 'linear-gradient(135deg, #fb7185, #f43f5e)' },
  { id: 'total', label: 'TOTAL', value: statsData.value.totalCount, icon: 'fas fa-layer-group', bg: 'linear-gradient(135deg, #94a3b8, #64748b)' },
]);

const statsData = ref({
  ewpTotal: 0,
  easTotal: 0,
  approvedTotal: 0,
  pendingTotal: 0,
  rejectedTotal: 0,
  totalCount: 0
});

const router = useRouter();
const goToSubmissions = (type) => {
  router.push('/admin/submissions');
};

const recentActivities = ref([]);


const fetchStats = async (period = 'all') => {
  statsLoading.value = true;
  try {
    const res = await adminService.getStats(period);
    
    const stats = res.data || res;

    statsData.value = {
      ewpTotal: stats?.ewp?.total ?? 0,
      easTotal: stats?.eas?.total ?? 0,
      approvedTotal: (stats?.eas?.approved ?? 0) + (stats?.ewp?.approved ?? 0),
      pendingTotal: (stats?.eas?.pending ?? 0) + (stats?.ewp?.pending ?? 0),
      rejectedTotal: (stats?.eas?.rejected ?? 0) + (stats?.ewp?.rejected ?? 0),
      totalCount: (stats?.eas?.total ?? 0) + (stats?.ewp?.total ?? 0)
    };

    // If still zero after fetch, use dummy for demo
    if (statsData.value.totalCount === 0) {
      statsData.value = {
        ewpTotal: 25,
        easTotal: 18,
        approvedTotal: 30,
        pendingTotal: 10,
        rejectedTotal: 3,
        totalCount: 43
      };
    }
  } catch (e) {
    console.error('Error fetching stats:', e);
  } finally {
    statsLoading.value = false;
  }
};


const fetchTrendData = async () => {
  trendLoading.value = true;
  try {
    const res = await adminService.getTrendData(selectedYear.value);
    const trends = res.data || res; // Expecting simple array from backend
    
    if (Array.isArray(trends) && trends.length > 0) {
      const year = selectedYear.value;
      allTrendData.value = trends.map(item => ({
        monthIdx: (item.month || 1) - 1,
        year: year,
        eas_approved: item.eas_approved || 0,
        eas_pending: item.eas_pending || 0,
        eas_rejected: item.eas_rejected || 0,
        ewp_approved: item.ewp_approved || 0,
        ewp_pending: item.ewp_pending || 0,
        ewp_rejected: item.ewp_rejected || 0
      }));
    } else {
      allTrendData.value = [];
    }
    
    // Support synchronized dummy data if database is empty
    const hasData = allTrendData.value.some(d => d.eas_approved > 0 || d.ewp_approved > 0);
    if (!hasData) {
      const year = selectedYear.value;
      allTrendData.value = Array.from({ length: 12 }, (_, i) => {
        const isCurrentMonth = i === currentMonth;
        return {
          monthIdx: i,
          year: year,
          eas_approved: isCurrentMonth ? 10 : Math.floor(Math.random() * 5 + 2),
          eas_pending: isCurrentMonth ? 5 : Math.floor(Math.random() * 3 + 1),
          eas_rejected: isCurrentMonth ? 3 : Math.floor(Math.random() * 2),
          ewp_approved: isCurrentMonth ? 20 : Math.floor(Math.random() * 5 + 5),
          ewp_pending: isCurrentMonth ? 5 : Math.floor(Math.random() * 3 + 2),
          ewp_rejected: isCurrentMonth ? 0 : Math.floor(Math.random() * 1)
        };
      });
    }
  } catch (e) {
    console.error('Error fetching trend data:', e);
    allTrendData.value = [];
  } finally {
    trendLoading.value = false;
  }
};


const fetchRecentActivities = async () => {
  try {
    const res = await adminService.getActivities(10);
    
    const list = res.data || [];

    recentActivities.value = list.map(log => {
      const type = log.form_type || 'EWP';
      const action = log.action || 'submitted';
      const userStr = log.user ? ` (${log.user.full_name || log.user.username})` : '';
      
      let title = `${type}-${log.form_id} was ${action}${userStr}`;
      let desc = log.details || `System activity on ${type} form`;

      return {
        id: log.id,
        title,
        description: desc,
        date: log.created_at ? new Date(log.created_at).toLocaleDateString('en-US', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        }) : '-'
      };
    });
  } catch (e) {
    console.error('Error fetching recent activities:', e);
  }
};


const fetchDashboardData = async () => {
  await Promise.all([
    fetchStats(activeFilter.value),
    fetchTrendData(),
    fetchRecentActivities()
  ]);
};


watch(activeFilter, async (newPeriod) => {
  await fetchStats(newPeriod);
});

watch(selectedYear, async () => {
  await fetchTrendData();
});

onMounted(fetchDashboardData);

</script>

<style scoped>
.dashboard { 
  display: flex; 
  flex-direction: column; 
  gap: 24px; 
  font-family: 'Inter', sans-serif;
}
.filter-bar { display: flex; gap: 8px; flex-wrap: wrap; }
.filter-btn { 
  height: 48px; 
  padding: 0 32px; 
  border: 1.5px solid #cbd5e1; 
  background: #fff; 
  border-radius: 5px; 
  font-size: 1.05rem; 
  font-weight: 500; 
  color: #475569; 
  cursor: pointer; 
  transition: all 0.2s; 
  display: inline-flex; 
  align-items: center; 
  justify-content: center; 
}
.filter-btn:hover { background: #e3f2fd; border-color: #90caf9; }
.filter-btn.active { background: #1977F2; color: #fff; border-color: #1977F2; }
.stats-row { 
  display: grid; 
  grid-template-columns: repeat(6, 1fr); 
  gap: 12px; 
}
.stat-card { 
  border-radius: 6px; 
  padding: 24px; 
  display: flex; 
  flex-direction: column;
  gap: 12px;
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06);
  transition: all 0.2s ease;
  min-width: 0;
  color: #fff;
  border: none;
  overflow: hidden;
}
.stat-card:hover {
  box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05);
}
.stat-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.stat-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.stat-label { 
  font-size: 0.9rem; 
  color: rgba(255, 255, 255, 0.9); 
  font-weight: 500; 
  text-transform: capitalize; 
  letter-spacing: 0.3px; 
  font-family: 'Inter', sans-serif;
  height: 2.4rem;
  display: flex;
  align-items: flex-start;
}
.stat-number { 
  font-size: 2rem; 
  font-weight: 500; 
  color: #fff; 
  line-height: 1.2; 
  font-family: 'Inter', sans-serif; 
}
.stat-trend {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  background: rgba(255, 255, 255, 0.2);
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 0.75rem;
  font-weight: 500;
  width: fit-content;
  margin-top: 8px;
}
.stat-icon-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
}
.stat-icon-circle {
  width: 46px;
  height: 46px;
  border-radius: 50%;
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.15);
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.2rem;
  color: #fff;
  backdrop-filter: blur(4px);
}
.icon-img-new {
  width: 32px;
  height: 32px;
  object-fit: contain;
  filter: brightness(0) invert(1);
}
.section-card { background: #fff; border-radius: 12px; padding: 24px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); }
.section-title { font-size: 1.40rem; font-weight: 500; color: #334155; margin: 0; font-family: 'Inter', 'Segoe UI', sans-serif; }

.page-header-row { display: flex; justify-content: space-between; align-items: center; background: #fff; padding: 20px 24px; border-radius: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); margin-bottom: 20px; }
.page-section-title { font-size: 1.40rem; font-weight: 500; color: #334155; margin: 0; font-family: 'Inter', 'Segoe UI', sans-serif; }

.table-container { background: #fff; border-radius: 12px; box-shadow: 0 1px 4px rgba(0,0,0,0.06); overflow: hidden; }
.list-container { padding: 0 24px; }

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  flex-wrap: wrap;
  gap: 12px;
}

.chart-controls {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}

.chart-select {
  padding: 0 32px 0 12px;
  height: 38px;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  font-size: 0.9rem;
  color: #1e293b;
  background: #f8fafc;
  cursor: pointer;
  outline: none;
  transition: all 0.2s ease;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23334155' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5' /%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 14px;
}

.chart-select:focus {
  border-color: #004999;
  background-color: #fff;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%23004999' stroke-width='2.5'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M4.5 15.75l7.5-7.5 7.5 7.5' /%3E%3C/svg%3E");
}

.chart-legend { display: flex; gap: 12px; }
.legend-item { display: flex; align-items: center; gap: 8px; font-size: 14px; color: #1e293b; font-weight: 500; font-family: 'Inter', sans-serif; }
.legend-dot { width: 12px; height: 12px; border-radius: 4px; }
.legend-dot.eas { background: #00897b; }
.legend-dot.ewp { background: #004999; }

.chart-loading { text-align: center; padding: 60px 0; color: #94a3b8; font-size: 0.9rem; }

.trend-chart-container {
  min-height: 350px;
  width: 100%;
  margin-top: 10px;
}

.activity-list { display: flex; flex-direction: column; }
.activity-item { display: flex; align-items: center; gap: 18px; padding: 18px 0; border-bottom: 1px solid #f1f5f9; }
.activity-item:last-child { border-bottom: none; }
.activity-icon { width: 56px; height: 56px; border-radius: 50%; background: #e2e8f0; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
.activity-icon i { color: #475569; font-size: 1.4rem; }
.activity-info { flex: 1; min-width: 0; }
.activity-title { display: block; font-size: 1.15rem; font-weight: 500; color: #1e293b; }
.activity-desc { display: block; font-size: 0.95rem; color: #64748b; margin-top: 3px; }
.activity-date { font-size: 0.95rem; color: #94a3b8; white-space: nowrap; flex-shrink: 0; }

@media (max-width: 1400px) {
  .stat-number { font-size: 1.6rem; }
  .stat-label { font-size: 0.85rem; }
}

@media (max-width: 1100px) { 
  .stats-row { grid-template-columns: repeat(3, 1fr); } 
}

@media (max-width: 768px) {
  .stats-row { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .bar { width: 16px; }
  .bar-month { font-size: 0.6rem; }
  .chart-header { flex-direction: column; align-items: stretch; gap: 15px; }
  .chart-controls { width: 100%; justify-content: space-between; flex-wrap: wrap; }
  .chart-legend { width: 100%; justify-content: flex-start; margin-top: 5px; }
  
  .trend-chart {
    overflow-x: auto;
    padding-bottom: 12px;
  }
  
  .chart-area {
    min-width: 500px; 
  }

  .activity-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    padding: 16px 0;
  }

  .activity-date {
    align-self: flex-end;
    font-size: 0.75rem;
  }
}

@media (max-width: 600px) {
  .dashboard { gap: 16px; }
  .stats-row { grid-template-columns: repeat(2, 1fr); gap: 10px; }
  .stat-card { padding: 12px; flex-direction: column; align-items: flex-start; gap: 4px; }
  .stat-icon { margin-bottom: 8px; width: 30px; height: 30px; }
  .stat-icon i { font-size: 0.85rem; }
  .stat-number { font-size: 1.4rem; }
  .stat-label { font-size: 0.75rem; white-space: pre-line; margin-top: 4px; }
  
  .filter-bar { gap: 6px; }
  .filter-btn { padding: 6px 12px; font-size: 0.72rem; }
  
  .section-card { padding: 16px; }
  .chart-controls { flex-direction: row; align-items: center; justify-content: space-between; }
  .chart-select { width: 48%; font-size: 0.75rem; }
  
  .activity-item { padding: 12px 0; }
  .activity-title { font-size: 0.82rem; }
  .activity-desc { font-size: 0.75rem; }
  .activity-date { font-size: 0.7rem; }
}
</style>
