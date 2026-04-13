<template>
  <div class="visitor-dashboard">
    
    <div class="stats-grid">
      <div 
        v-for="stat in stats" 
        :key="stat.id" 
        class="stat-blob"
        :class="stat.id"
      >
        <div class="blob-icon">
          <i :class="stat.icon"></i>
        </div>
        <div class="blob-info">
          <h3>{{ stat.value }}</h3>
          <p>{{ stat.label }}</p>
        </div>
      </div>
    </div>

    <div class="dashboard-main-grid">
      
      <div class="glass-card activity-card">
        <div class="card-header">
          <h3><i class="fas fa-history"></i> {{ t.recentActivity }}</h3>
          <button @click="fetchData" class="refresh-btn" :class="{ 'spinning': loading }">
            <i class="fas fa-sync-alt"></i>
          </button>
        </div>
        
        <div class="activity-body">
          <div v-if="loading" class="placeholder-feed">
            <div v-for="i in 3" :key="i" class="shimmer-item"></div>
          </div>
          
          <div v-else-if="activities.length === 0" class="empty-state">
            <img src="/img/pdg.png" alt="Empty" class="empty-img" />
            <p>{{ t.noActivity }}</p>
            <router-link to="/type-form" class="btn-primary-ghost">{{ t.createFirst }}</router-link>
          </div>

          <div v-else class="activity-items">
            <div v-for="act in activities" :key="act.id" class="activity-row">
              <div class="status-dot-container">
                <div class="status-dot" :class="act.status"></div>
                <div class="status-line"></div>
              </div>
              <div class="activity-content">
                <div class="activity-meta">
                  <span class="act-type">{{ act.type }}</span>
                  <span class="act-time">{{ act.time }}</span>
                </div>
                <h4 class="act-title">{{ act.title }}</h4>
                <p class="act-desc">{{ act.desc }}</p>
                <div class="act-footer">
                  <span class="status-pill" :class="act.status">{{ act.statusLabel }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="side-modules">
        
        <div class="glass-card quick-form-card">
          <h4>{{ t.quickAction }}</h4>
          <p>{{ t.quickActionDesc }}</p>
          <button @click="showSelection = true" class="btn-create-new">
            <i class="fas fa-plus-circle"></i> {{ t.btnNewForm }}
          </button>
        </div>

        <div class="glass-card feedback-summary" v-if="unreadFeedback > 0">
          <div class="alert-pulse"></div>
          <div class="fb-content">
            <h4>{{ t.newFeedback }}</h4>
            <p>{{ t.newFeedbackDesc.replace('{count}', unreadFeedback) }}</p>
            <router-link to="/visitor/feedback" class="btn-view-feedback">
              {{ t.btnViewFeedback }} <i class="fas fa-arrow-right"></i>
            </router-link>
          </div>
        </div>
      </div>
    </div>

    <transition name="modal-fade">
      <div v-if="showSelection" class="selection-modal-overlay" @click.self="showSelection = false">
        <div class="selection-modal-card">
          <button class="close-modal" @click="showSelection = false"><i class="fas fa-times"></i></button>
          
          <div class="selection-header">
            <img src="/img/pdg.png" alt="PDG Logo" class="modal-logo" />
            <p>{{ t.selectionSubtitle }}</p>
          </div>

          <div class="selection-options">
            <div class="opt-card ewp" @click="navigateTo('/type-form')">
              <div class="opt-icon"><i class="fas fa-user"></i></div>
              <h3>EWP</h3>
              <p>Electronic Working Permit</p>
            </div>

            <div class="opt-card eas" @click="navigateTo('/type-form')">
              <div class="opt-icon"><i class="fas fa-people-carry"></i></div>
              <h3>EAS</h3>
              <p>Electronic Access Submission</p>
            </div>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue';
import { usePreferenceStore } from '@/stores/preference';
import { useRouter } from 'vue-router';

const preferenceStore = usePreferenceStore();
const router = useRouter();

const loading = ref(true);
const unreadFeedback = ref(2);
const showSelection = ref(false);

const translations = {
  en: {
    total: 'Total Submissions',
    approved: 'Approved',
    pending: 'Pending',
    rejected: 'Rejected',
    recentActivity: 'Recent Activity',
    noActivity: 'No submission activity yet',
    createFirst: 'Create First Submission',
    quickAction: 'New Submission',
    quickActionDesc: 'Submit a new data center access request quickly.',
    btnNewForm: 'Create New Form',
    newFeedback: 'New Feedback',
    newFeedbackDesc: 'You have {count} new replies from Admin.',
    btnViewFeedback: 'View Feedback',
    loading: 'Loading data...',
    selectionSubtitle: 'Please select the type of form you want to complete.',
  }
};

const t = computed(() => translations.en);

const stats = ref([
  { id: 'total', label: '', value: '0', icon: 'fas fa-layer-group' },
  { id: 'approved', label: '', value: '0', icon: 'fas fa-check-circle' },
  { id: 'pending', label: '', value: '0', icon: 'fas fa-hourglass-half' },
  { id: 'rejected', label: '', value: '0', icon: 'fas fa-exclamation-circle' }
]);

const activities = ref([]);

const navigateTo = (path) => {
  showSelection.value = false;
  router.push(path);
};

const fetchData = async () => {
  loading.value = true;

  await new Promise(r => setTimeout(r, 1000));

  stats.value[0].label = t.value.total;
  stats.value[1].label = t.value.approved;
  stats.value[2].label = t.value.pending;
  stats.value[3].label = t.value.rejected;

  stats.value[0].value = '12';
  stats.value[1].value = '8';
  stats.value[2].value = '3';
  stats.value[3].value = '1';

  activities.value = [
    { 
      id: 1, 
      type: 'EAS', 
      status: 'pending', 
      statusLabel: t.value.pending,
      title: 'Permohonan Instalasi Server Rack 02', 
      desc: 'Pengajuan sedang ditinjau oleh Team Leader.',
      time: '2 hours ago' 
    },
    { 
      id: 2, 
      type: 'EWP', 
      status: 'approved', 
      statusLabel: t.value.approved,
      title: 'Akses Maintenance Bulanan', 
      desc: 'Dokumen telah disetujui. QR Code sudah aktif.',
      time: '1 day ago' 
    },
    { 
      id: 3, 
      type: 'EAS', 
      status: 'rejected', 
      statusLabel: t.value.rejected,
      title: 'Relokasi Switch Cisco', 
      desc: 'Ditolak: Mohon lampirkan datasheet perangkat.',
      time: '3 days ago' 
    }
  ];
  
  loading.value = false;
};


onMounted(fetchData);
</script>

<style scoped>
.visitor-dashboard {
  display: flex;
  flex-direction: column;
  gap: 30px;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
}

.stat-blob {
  background: white;
  padding: 24px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 18px;
  box-shadow: 0 4px 15px rgba(0,0,0,0.03);
  transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  border: 1px solid #f1f5f9;
}

.stat-blob:hover {
  transform: translateY(-5px);
}

.blob-icon {
  width: 50px;
  height: 50px;
  border-radius: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.4rem;
}

.total .blob-icon { background: #eef5ff; color: #004999; }
.approved .blob-icon { background: #ecfdf5; color: #10b981; }
.pending .blob-icon { background: #fffbeb; color: #f59e0b; }
.rejected .blob-icon { background: #fef2f2; color: #ef4444; }

.blob-info h3 { font-size: 1.6rem; font-weight: 800; margin: 0; color: #1e293b; }
.blob-info p { font-size: 0.85rem; color: #64748b; font-weight: 600; text-transform: uppercase; margin: 4px 0 0; }

.dashboard-main-grid {
  display: grid;
  grid-template-columns: 1fr 320px;
  gap: 30px;
  align-items: start;
}

.glass-card {
  background: white;
  border-radius: 24px;
  padding: 25px;
  border: 1px solid #f1f5f9;
  box-shadow: 0 4px 20px rgba(0,0,0,0.03);
}

.activity-card { min-height: 400px; }

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 25px;
}

.card-header h3 { font-size: 1.1rem; font-weight: 700; color: #1e293b; margin: 0; }

.refresh-btn {
  background: #f1f5f9;
  border: none;
  width: 36px;
  height: 36px;
  border-radius: 10px;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s;
}

.refresh-btn.spinning i { animation: spin 0.8s linear infinite; }

.activity-items { display: flex; flex-direction: column; }

.activity-row {
  display: flex;
  gap: 20px;
}

.status-dot-container {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.status-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  border: 2px solid white;
  box-shadow: 0 0 0 2px #e2e8f0;
}

.status-dot.pending { background: #f59e0b; box-shadow: 0 0 0 2px #fef3c7; }
.status-dot.approved { background: #10b981; box-shadow: 0 0 0 2px #d1fae5; }
.status-dot.rejected { background: #ef4444; box-shadow: 0 0 0 2px #fee2e2; }

.status-line { width: 2px; flex: 1; background: #f1f5f9; margin: 5px 0; }
.activity-row:last-child .status-line { display: none; }

.activity-content { padding-bottom: 30px; flex: 1; }

.activity-meta { display: flex; justify-content: space-between; margin-bottom: 6px; }
.act-type { font-size: 0.75rem; font-weight: 800; color: #004999; }
.act-time { font-size: 0.75rem; color: #94a3b8; }
.act-title { font-size: 1rem; font-weight: 700; color: #334155; margin: 0 0 5px; }
.act-desc { font-size: 0.88rem; color: #64748b; line-height: 1.5; margin: 0 0 12px; }

.status-pill {
  font-size: 0.7rem;
  padding: 4px 12px;
  border-radius: 20px;
  font-weight: 700;
  text-transform: uppercase;
}

.status-pill.pending { background: #fff7ed; color: #c2410c; }
.status-pill.approved { background: #f0fdf4; color: #15803d; }
.status-pill.rejected { background: #fef2f2; color: #b91c1c; }

.side-modules { display: flex; flex-direction: column; gap: 24px; }

.btn-create-new {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  background: #004999;
  color: white;
  text-decoration: none;
  padding: 14px;
  border-radius: 12px;
  font-weight: 700;
  margin-top: 15px;
  transition: all 0.3s;
}

.btn-create-new:hover { background: #003670; transform: translateY(-2px); }

.quick-form-card h4 { margin: 0 0 8px; color: #1e293b; }
.quick-form-card p { font-size: 0.85rem; color: #64748b; margin: 0; line-height: 1.4; }

.feedback-summary {
  position: relative;
  overflow: hidden;
  background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
  border: 1px solid #bfdbfe;
}

.alert-pulse {
  position: absolute;
  top: 15px;
  right: 15px;
  width: 10px;
  height: 10px;
  background: #3b82f6;
  border-radius: 50%;
  animation: pulse 1.5s infinite;
}

@keyframes pulse {
  0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.7); }
  70% { box-shadow: 0 0 0 10px rgba(59, 130, 246, 0); }
  100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
}

.fb-content h4 { margin: 0 0 8px; color: #1e3a8a; }
.fb-content p { font-size: 0.85rem; color: #3b82f6; margin: 0 0 15px; font-weight: 600; }

.btn-view-feedback {
  font-size: 0.85rem;
  font-weight: 700;
  color: #1a56db;
  text-decoration: none;
  display: flex;
  align-items: center;
  gap: 6px;
}

@keyframes spin { to { transform: rotate(360deg); } }

.selection-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.4);
  backdrop-filter: blur(8px);
  z-index: 2000;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

.selection-modal-card {
  background: #fdf6f0;
  width: 100%;
  max-width: 700px;
  border-radius: 24px;
  padding: 50px 40px;
  position: relative;
  text-align: center;
  box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.15);
}

.close-modal {
  position: absolute;
  top: 20px;
  right: 20px;
  background: none;
  border: none;
  font-size: 1.2rem;
  color: #94a3b8;
  cursor: pointer;
  transition: color 0.2s;
}

.close-modal:hover { color: #1e293b; }

.modal-logo {
  height: 50px;
  margin-bottom: 25px;
}

.selection-header p {
  color: #64748b;
  font-size: 1rem;
  margin-bottom: 40px;
}

.selection-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 25px;
}

.opt-card {
  padding: 35px 25px;
  border-radius: 20px;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 15px;
}

.opt-card:hover {
  transform: translateY(-8px);
}

.opt-card.ewp {
  background: white;
  color: #1e293b;
  border: 2px solid #1182cf;
  box-shadow: 0 4px 12px rgba(17, 130, 207, 0.1);
}

.opt-card.eas {
  background: white;
  color: #1e293b;
  border: 2px solid #e9b924;
  box-shadow: 0 4px 12px rgba(233, 185, 36, 0.1);
}

.opt-icon {
  width: 65px;
  height: 65px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.ewp .opt-icon { 
  color: #1182cf; 
  background: #eff6ff;
}

.eas .opt-icon { 
  color: #e9b924; 
  background: #fffbeb;
}

.opt-card h3 {
  font-size: 1.4rem;
  font-weight: 800;
  margin: 0;
}

.opt-card p {
  font-size: 0.85rem;
  opacity: 0.9;
  margin: 0;
  font-weight: 500;
}

@media (max-width: 1024px) {
  .dashboard-main-grid {
    grid-template-columns: 1fr;
    gap: 20px;
  }
  
  .side-modules {
    order: -1; 
  }
}

@media (max-width: 768px) {
  .visitor-dashboard {
    gap: 20px;
  }

  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
    gap: 12px;
  }

  .stat-blob {
    padding: 14px;
    gap: 10px;
    border-radius: 16px;
  }

  .blob-icon {
    width: 36px;
    height: 36px;
    font-size: 1rem;
    border-radius: 10px;
  }

  .blob-info h3 {
    font-size: 1.15rem;
  }

  .blob-info p {
    font-size: 0.6rem;
  }

  .glass-card {
    padding: 18px;
    border-radius: 18px;
  }

  .selection-modal-card {
    padding: 30px 20px;
    border-radius: 20px;
  }

  .modal-logo {
    height: 40px;
    margin-bottom: 15px;
  }

  .selection-header p {
    font-size: 0.9rem;
    margin-bottom: 25px;
  }

  .opt-card {
    padding: 20px 15px;
  }

  .opt-icon {
    width: 46px;
    height: 46px;
    font-size: 1.25rem;
  }

  .opt-card h3 {
    font-size: 1.1rem;
  }
}

@media (max-width: 600px) {
  .stats-grid {
    grid-template-columns: 1fr;
  }

  .stat-blob {
    padding: 16px;
    justify-content: flex-start;
  }

  .blob-info h3 {
    font-size: 1.4rem;
  }

  .activity-card {
    min-height: auto;
  }

  .activity-row {
    gap: 12px;
  }

  .activity-content {
    padding-bottom: 20px;
  }

  .act-title {
    font-size: 0.92rem;
  }

  .act-desc {
    font-size: 0.8rem;
  }
}

.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}

.modal-fade-enter-from,
.modal-fade-leave-to {
  opacity: 0;
  transform: scale(0.95);
}
</style>
