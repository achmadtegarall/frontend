<template>
  <div class="visitor-submissions">
    <!-- Desktop Header -->
    <div class="page-header-row desktop-only">
      <h2 class="page-section-title">My Submissions</h2>
      <button class="btn-add-primary" @click="router.push('/type-form')">
        <i class="fas fa-plus"></i> {{ t.btnAddSubmission }}
      </button>
    </div>

    <!-- Filter Section -->
    <div class="search-section">
      <div class="search-bar">
        <i class="fas fa-search"></i>
        <input type="text" v-model="searchQuery" :placeholder="t.searchPlaceholder" />
      </div>
      
      <div class="filter-controls-group">
        <!-- Type Filter -->
        <div class="filter-dropdown-container">
          <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('type')">
            <span>{{ typeFilter === 'all' ? t.allTypes : typeFilter }}</span>
            <i class="fas fa-chevron-down" :class="{ rotated: activeFilterDropdown === 'type' }"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="activeFilterDropdown === 'type'" class="filter-dropdown-menu" @click.stop v-click-outside="() => activeFilterDropdown = null">
              <div class="filter-opt" :class="{ active: typeFilter === 'all' }" @click="selectFilter('type', 'all')">{{ t.allTypes }}</div>
              <div class="filter-opt" :class="{ active: typeFilter === 'EWP' }" @click="selectFilter('type', 'EWP')">EWP</div>
              <div class="filter-opt" :class="{ active: typeFilter === 'EAS' }" @click="selectFilter('type', 'EAS')">EAS</div>
            </div>
          </transition>
        </div>

        <!-- Status Filter -->
        <div class="filter-dropdown-container">
          <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('status')">
            <span>{{ statusFilter === 'all' ? t.allStatus : statusLabel(statusFilter) }}</span>
            <i class="fas fa-chevron-down" :class="{ rotated: activeFilterDropdown === 'status' }"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="activeFilterDropdown === 'status'" class="filter-dropdown-menu" @click.stop v-click-outside="() => activeFilterDropdown = null">
              <div class="filter-opt" :class="{ active: statusFilter === 'all' }" @click="selectFilter('status', 'all')">{{ t.allStatus }}</div>
              <div class="filter-opt" :class="{ active: statusFilter === 'pending' }" @click="selectFilter('status', 'pending')">{{ t.pending }}</div>
              <div class="filter-opt" :class="{ active: statusFilter === 'approved' }" @click="selectFilter('status', 'approved')">{{ t.approved }}</div>
              <div class="filter-opt" :class="{ active: statusFilter === 'rejected' }" @click="selectFilter('status', 'rejected')">{{ t.rejected }}</div>
            </div>
          </transition>
        </div>

        <!-- Location Filter -->
        <div class="filter-dropdown-container">
          <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('location')">
            <span>{{ ewpTypeFilter === 'all' ? t.allLocations : ewpTypeFilter }}</span>
            <i class="fas fa-chevron-down" :class="{ rotated: activeFilterDropdown === 'location' }"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="activeFilterDropdown === 'location'" class="filter-dropdown-menu" @click.stop v-click-outside="() => activeFilterDropdown = null">
              <div class="filter-opt" :class="{ active: ewpTypeFilter === 'all' }" @click="selectFilter('location', 'all')">{{ t.allLocations }}</div>
              <div class="filter-opt" :class="{ active: ewpTypeFilter === 'ID' }" @click="selectFilter('location', 'ID')">ID</div>
              <div class="filter-opt" :class="{ active: ewpTypeFilter === 'JC' }" @click="selectFilter('location', 'JC')">JC</div>
            </div>
          </transition>
        </div>

        <!-- Start Date Filter -->
        <div class="filter-dropdown-container">
          <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('start')">
            <span>{{ startDateFilter || 'Start Date' }}</span>
            <i class="far fa-calendar"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="activeFilterDropdown === 'start'" class="mini-calendar" @click.stop v-click-outside="() => activeFilterDropdown = null">
              <div class="calendar-header">
                <button @click="changeMonth('start', -1)"><i class="fas fa-chevron-left"></i></button>
                <span>{{ getMonthName('start') }}</span>
                <button @click="changeMonth('start', 1)"><i class="fas fa-chevron-right"></i></button>
              </div>
              <div class="calendar-grid">
                <div v-for="w in ['S','M','T','W','T','F','S']" :key="w" class="day-label">{{ w }}</div>
                <div 
                  v-for="(day, idx) in calendarDays('start')" 
                  :key="idx" 
                  class="calendar-day"
                  :class="{ 
                    'empty': !day, 
                    'today': isToday('start', day),
                    'selected': isSelected('start', day)
                  }"
                  @click="selectDate('start', day)"
                >
                  {{ day }}
                </div>
              </div>
            </div>
          </transition>
        </div>

        <!-- End Date Filter -->
        <div class="filter-dropdown-container">
          <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('end')">
            <span>{{ endDateFilter || 'End Date' }}</span>
            <i class="far fa-calendar"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="activeFilterDropdown === 'end'" class="mini-calendar" @click.stop v-click-outside="() => activeFilterDropdown = null">
              <div class="calendar-header">
                <button @click="changeMonth('end', -1)"><i class="fas fa-chevron-left"></i></button>
                <span>{{ getMonthName('end') }}</span>
                <button @click="changeMonth('end', 1)"><i class="fas fa-chevron-right"></i></button>
              </div>
              <div class="calendar-grid">
                <div v-for="w in ['S','M','T','W','T','F','S']" :key="w" class="day-label">{{ w }}</div>
                <div 
                  v-for="(day, idx) in calendarDays('end')" 
                  :key="idx" 
                  class="calendar-day"
                  :class="{ 
                    'empty': !day, 
                    'today': isToday('end', day),
                    'selected': isSelected('end', day)
                  }"
                  @click="selectDate('end', day)"
                >
                  {{ day }}
                </div>
              </div>
            </div>
          </transition>
        </div>
      </div>

      <!-- Mobile Only Button -->
      <button class="btn-add-primary mobile-only" @click="router.push('/type-form')">
        <i class="fas fa-plus"></i> {{ t.btnAddSubmission }}
      </button>
    </div>

    
    <div class="submission-grid">
      <template v-if="loading">
        <div v-for="i in 6" :key="i" class="shimmer-card"></div>
      </template>
      
      <div v-else-if="filteredSubmissions.length === 0" class="empty-results">
        <div class="empty-icon-wrapper">
          <i class="fas fa-folder-open empty-state-icon"></i>
        </div>
        <div class="empty-text-wrapper">
          <p class="empty-state-text">{{ t.noSubmissions }}</p>
        </div>
      </div>

      <div 
        v-else 
        v-for="sub in filteredSubmissions" 
        :key="sub.id" 
        class="submission-card"
        :class="sub.status"
      >
        <div class="card-top">
          <span class="type-tag" :class="sub.type.toLowerCase()">
            {{ sub.type }}
          </span>
          <span class="status-badge">{{ sub.statusLabel }}</span>
        </div>
        
        <div class="card-content">
          <h4 :class="{ 'subject-empty-warning': !(sub.subject_request && sub.subject_request !== '-') }">
            <i v-if="!(sub.subject_request && sub.subject_request !== '-')" class="fas fa-exclamation-triangle"></i>
            {{ (sub.subject_request && sub.subject_request !== '-') ? sub.subject_request : 'Subject Request Empty' }}
          </h4>
          <p class="company-sub"><i class="fas fa-building"></i> {{ sub.company }}</p>
          <p class="date-sub"><i class="far fa-calendar-alt"></i> {{ sub.date }}</p>
        </div>

        <div class="card-footer">
          <div class="footer-all-actions">
            <!-- Submission ID Dropdown -->
            <div class="id-dropdown-container">
              <div class="id-profile-style" @click="toggleDropdown(sub.id)">
                <span class="id-value">Form ID</span>
                <i class="fas fa-chevron-down id-chevron" :class="{ rotated: activeDropdownId === sub.id }"></i>
              </div>
              <transition name="dropdown-fade">
                <div v-if="activeDropdownId === sub.id" class="id-dropdown-menu" @click.stop>
                  <div class="id-dropdown-label">Form ID</div>
                  <div class="full-id-text">
                    {{ sub.submissionId }}
                  </div>
                  <button type="button" @click="copyDropdownId(sub.id, $event)" class="btn-copy-id" title="Copy Full ID">
                    <i class="far fa-copy"></i>
                    <span>Copy ID</span>
                  </button>
                </div>
              </transition>
            </div>

            <!-- Edit Button: Only for Pending or Rejected -->
            <button
              v-if="sub.status === 'pending' || sub.status === 'rejected'"
              @click="handleEdit(sub)"
              class="btn-text-action edit"
            >
              <i class="fas fa-edit"></i> {{ t.edit }}
            </button>
            <button @click="handleView(sub)" class="btn-text-action view">
              <i class="fas fa-eye"></i> {{ t.view }}
            </button>
          </div>
        </div>
      </div>
    </div>


    <!-- Form Type Selection Modal -->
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

    <!-- Preview Modal -->
    <teleport to="body">
      <transition name="modal-fade">
        <div v-if="previewSub" class="modal-overlay" @click.self="previewSub = null">
          <div class="modal-card detail-modal">
          <div class="modal-header">
            <h3>{{ t.previewTitle }}</h3>
            <button class="modal-close" @click="previewSub = null; fetchData()"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body detail-body">
            <SubmissionDetailContent 
              ref="detailRef"
              :id="previewSub.rawId || previewSub.id"
              :type="previewSub.type"
              :publicData="previewSub.originalSub"
              :hideLogs="true"
              @updated="handleUpdate"
            />
          </div>
        </div>
      </div>
      </transition>
    </teleport>

    <!-- Edit/Preview Modal (Editable as requested) -->
    <teleport to="body">
      <transition name="modal-fade">
        <div v-if="showEditModal" class="modal-overlay" @click.self="closeEdit">
          <div class="modal-card edit-modal">
            <div class="modal-header">
              <h3>Edit Submission</h3>
              <button class="modal-close" @click="closeEdit"><i class="fas fa-times"></i></button>
            </div>
            <div class="modal-body edit-body">
              <div class="edit-section-title">Requester Information</div>
              <div class="edit-grid">
                <div class="edit-field">
                  <label>Company</label>
                  <input v-model="editForm.company" type="text" />
                </div>
                <div class="edit-field">
                  <label>PIC Name</label>
                  <input v-model="editForm.pic_name" type="text" />
                </div>
                <div class="edit-field">
                  <label>Email</label>
                  <input v-model="editForm.email" type="email" />
                </div>
                <div class="edit-field">
                  <label>Phone</label>
                  <input v-model="editForm.phone" type="text" />
                </div>
                <div class="edit-field edit-field-full">
                  <label>Subject Request</label>
                  <input v-model="editForm.subject_request" type="text" maxlength="255" placeholder="Subject/Purpose..." />
                </div>
                <div class="edit-field">
                  <label>Request Date</label>
                  <input v-model="editForm.request_date" type="date" />
                </div>

                <div class="edit-field edit-field-full">
                  <label>Notes</label>
                  <textarea v-model="editForm.notes" rows="2" placeholder="Additional notes..."></textarea>
                </div>
              </div>

              <template v-if="editForm.type === 'EAS'">
                <div class="edit-section-title">EAS Details</div>
                <div class="edit-grid">
                  <div class="edit-field">
                    <label>Data Center</label>
                    <input v-model="editForm.data_center" type="text" />
                  </div>
                  <div class="edit-field">
                    <label>Working Area</label>
                    <input v-model="editForm.working_area" type="text" />
                  </div>
                  <div class="edit-field">
                    <label>Start Date</label>
                    <input v-model="editForm.start_date" type="date" />
                  </div>
                  <div class="edit-field">
                    <label>End Date</label>
                    <input v-model="editForm.end_date" type="date" />
                  </div>
                  <div class="edit-field edit-field-full">
                    <label>Workers (comma separated)</label>
                    <textarea v-model="editForm.workers" rows="2"></textarea>
                  </div>
                </div>

                
                <div class="edit-equipment-section">
                  <div class="section-subtitle-row">
                    <span class="section-subtitle">Equipment Details</span>
                    <button type="button" class="btn-add-item" @click="addEquipment">
                      <i class="fas fa-plus"></i> Add Equipment
                    </button>
                  </div>
                  <div class="table-responsive">
                    <table class="equipment-edit-table">
                      <thead>
                        <tr>
                          <th>NO</th>
                          <th>TYPE</th>
                          <th>IN/OUT</th>
                          <th>EQUIPMENT NAME</th>
                          <th>POWER (W)</th>
                          <th>RACK ID</th>
                          <th>FLOOR</th>
                          <th>ACTIONS</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr v-for="(q, idx) in editForm.equipment_details" :key="idx">
                          <td>{{ idx + 1 }}</td>
                          <td>
                            <select v-model="q.new_existing" class="small-select">
                              <option value="New">New</option>
                              <option value="Existing">Existing</option>
                            </select>
                          </td>
                          <td>
                            <select v-model="q.in_out" class="small-select">
                              <option value="In">In</option>
                              <option value="Out">Out</option>
                            </select>
                          </td>
                          <td><input v-model="q.equipment_name" type="text" class="small-input" /></td>
                          <td><input v-model="q.power" type="number" class="small-input" /></td>
                          <td><input v-model="q.rack_id" type="text" class="small-input" /></td>
                          <td><input v-model="q.floor" type="text" class="small-input" /></td>
                          <td class="text-center">
                            <button type="button" class="btn-remove-item" @click="removeEquipment(idx)">
                              <i class="fas fa-trash"></i>
                            </button>
                          </td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </template>

              <template v-if="editForm.type === 'EWP' || editForm.type === 'EAS'">
                <div class="edit-section-title">EWP Details</div>
                <div class="edit-grid">
                  <div class="edit-field">
                    <label>Vendor / Contractor</label>
                    <input v-model="editForm.vendor" type="text" />
                  </div>
                  <div class="edit-field">
                    <label>Workers Count</label>
                    <input v-model="editForm.num_workers" type="number" @input="updateEWPWorkerRows" />
                  </div>
                  <div class="edit-field">
                    <label>Location</label>
                    <input v-model="editForm.location" type="text" />
                  </div>
                  <div class="edit-field edit-field-full">
                    <label>Work Detail</label>
                    <textarea v-model="editForm.work_detail" rows="2"></textarea>
                  </div>
                </div>

                <div class="edit-workers-section">
                  <div class="section-subtitle-row">
                    <span class="section-subtitle">Worker List</span>
                    <button type="button" class="btn-add-item" @click="addWorker">
                      <i class="fas fa-plus"></i>
                    </button>
                  </div>
                  <div class="workers-edit-list">
                    <div v-for="(w, idx) in editForm.ewp_workers" :key="idx" class="worker-edit-card">
                      <div class="worker-edit-grid">
                        <input v-model="w.worker_name" type="text" placeholder="Nama..." />
                        <input v-model="w.id_card" type="text" placeholder="KTP..." />
                        <button type="button" class="btn-remove-item" @click="removeWorker(idx)"><i class="fas fa-times"></i></button>
                      </div>
                    </div>
                  </div>
                </div>
              </template>
            </div>
            <div class="modal-footer edit-footer">
              <button class="btn btn-cancel" @click="closeEdit" :disabled="editSaving">Exit</button>
              <button class="btn btn-save" @click="saveEdit" :disabled="editSaving">
                <i class="fas" :class="editSaving ? 'fa-spinner fa-spin' : 'fa-save'"></i>
                {{ editSaving ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </div>
        </div>
      </transition>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { usePreferenceStore } from '@/stores/preference';
import { useRouter } from 'vue-router';
import SubmissionDetailContent from '@/components/admin/SubmissionDetailContent.vue';
import adminService from '@/services/adminService';
import authService from '@/services/authService';

const vClickOutside = {
  mounted(el, binding) {
    el.clickOutsideEvent = (event) => {
      if (!(el === event.target || el.contains(event.target))) {
        binding.value(event);
      }
    };
    document.addEventListener('click', el.clickOutsideEvent);
  },
  unmounted(el) {
    document.removeEventListener('click', el.clickOutsideEvent);
  },
};

const preferenceStore = usePreferenceStore();
const lang = computed(() => preferenceStore.lang);
const router = useRouter();
const showSelection = ref(false);
const selectedSub = ref(null);

const loading = ref(true);
const searchQuery = ref('');
const statusFilter = ref('all');
const typeFilter = ref('all');
const ewpTypeFilter = ref('all');
const startDateFilter = ref('');
const endDateFilter = ref('');


const showEditModal = ref(false);
const editForm = ref({});
const editSaving = ref(false);
const editLoading = ref(false);
const previewSub = ref(null);
const detailRef = ref(null);

const activeDropdownId = ref(null);
const activeFilterDropdown = ref(null);

const toggleFilterDropdown = (name) => {
  if (activeFilterDropdown.value === name) {
    activeFilterDropdown.value = null;
  } else {
    activeFilterDropdown.value = name;
  }
};

const selectFilter = (type, val) => {
  if (type === 'type') typeFilter.value = val;
  if (type === 'status') statusFilter.value = val;
  if (type === 'location') ewpTypeFilter.value = val;
  activeFilterDropdown.value = null;
};


const currentViewDate = ref({
  start: new Date(),
  end: new Date()
});

const calendarDays = computed(() => {
  return (type) => {
    const d = currentViewDate.value[type];
    const year = d.getFullYear();
    const month = d.getMonth();
    
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const days = [];
    
    for (let i = 0; i < firstDay; i++) days.push(null);
    
    for (let i = 1; i <= daysInMonth; i++) days.push(i);
    
    return days;
  };
});

const changeMonth = (type, delta) => {
  const d = new Date(currentViewDate.value[type]);
  d.setMonth(d.getMonth() + delta);
  currentViewDate.value[type] = d;
};

const selectDate = (type, day) => {
  if (!day) return;
  const d = new Date(currentViewDate.value[type]);
  d.setDate(day);
  const formatted = d.toISOString().split('T')[0];
  if (type === 'start') startDateFilter.value = formatted;
  else endDateFilter.value = formatted;
  activeFilterDropdown.value = null;
};

const getMonthName = (type) => {
  return currentViewDate.value[type].toLocaleString('en-US', { month: 'long', year: 'numeric' });
};

const isToday = (type, day) => {
  if (!day) return false;
  const now = new Date();
  const d = currentViewDate.value[type];
  return now.getDate() === day && now.getMonth() === d.getMonth() && now.getFullYear() === d.getFullYear();
};

const isSelected = (type, day) => {
  if (!day) return false;
  const val = type === 'start' ? startDateFilter.value : endDateFilter.value;
  if (!val) return false;
  const sel = new Date(val);
  const v = currentViewDate.value[type];
  return sel.getDate() === day && sel.getMonth() === v.getMonth() && sel.getFullYear() === v.getFullYear();
};

const toggleDropdown = (id) => {
  if (activeDropdownId.value === id) {
    activeDropdownId.value = null;
  } else {
    activeDropdownId.value = id;
  }
};

const copyDropdownId = async (id, event) => {
  event.stopPropagation();
  try {
    const subObj = filteredSubmissions.value.find(s => s.id === id);
    const fullText = subObj ? subObj.submissionId : id;
    
    await navigator.clipboard.writeText(fullText);
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        icon: 'success',
        title: 'ID Copied!',
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    });
  } catch (err) {
    console.error('Failed to copy ID:', err);
  }
};

const translations = {
  en: {
    btnAddSubmission: 'Add Submission',
    selectionSubtitle: 'Please select the type of form you want to complete.',
    searchPlaceholder: 'Search submissions by project or company name...',
    allStatus: 'All Status',
    allTypes: 'All Types',
    allLocations: 'All Location',
    startDate: 'From',
    endDate: 'To',
    pending: 'Pending',
    approved: 'Approved',
    rejected: 'Rejected',
    noSubmissions: 'No submissions found.',
    edit: 'Edit',
    view: 'Preview',
    editTooltip: 'Edit Submission',
    viewTooltip: 'View Details',
    submitting: 'Submitting...',
    previewTitle: 'Submission Preview',
  }
};

const t = computed(() => translations.en);

const submissions = ref([]);

const filteredSubmissions = computed(() => {
  let result = submissions.value;
  
  if (searchQuery.value) {
    const q = searchQuery.value.toLowerCase();
    result = result.filter(s => 
      s.company?.toLowerCase().includes(q) || 
      s.pic_name?.toLowerCase().includes(q) || 
      s.projectName?.toLowerCase().includes(q) ||
      s.subject_request?.toLowerCase().includes(q)
    );
  }

  if (statusFilter.value !== 'all') {
    result = result.filter(s => s.status === statusFilter.value);
  }

  if (typeFilter.value !== 'all') {
    result = result.filter(s => s.type === typeFilter.value);
  }

  if (ewpTypeFilter.value !== 'all') {
    result = result.filter(s => {
      const target = ewpTypeFilter.value; 
      
      
      const ewpType = s.originalSub?.ewp_data?.type || (s.type === 'EWP' ? s.originalSub?.type : null);
      if (ewpType === target) return true;

      
      const easLoc = s.originalSub?.eas_data?.data_center || (s.type === 'EAS' ? s.originalSub?.data_center : '');
      if (easLoc) {
        const locLower = easLoc.toLowerCase();
        if (target === 'ID') {
          
          return locLower.includes('bintaro') || locLower.includes('bandung') || 
                 locLower.includes('surabaya') || locLower.includes('pekanbaru');
        } else if (target === 'JC') {
          
          return locLower.includes('cibitung');
        }
      }
      
      return false;
    });
  }

  if (startDateFilter.value) {
    const start = new Date(startDateFilter.value);
    result = result.filter(s => new Date(s.originalSub.created_at) >= start);
  }

  if (endDateFilter.value) {
    const end = new Date(endDateFilter.value);
    end.setHours(23, 59, 59, 999);
    result = result.filter(s => new Date(s.originalSub.created_at) <= end);
  }

  return result;
});

const handleView = (sub) => {
  previewSub.value = sub;
};

const handleEdit = (sub) => {
  const loc = sub.originalSub?.ewp_data?.location || sub.originalSub?.location || sub.originalSub?.eas_data?.data_center || sub.originalSub?.data_center || '';
  const ewpType = loc.toLowerCase().includes('jc1') ? 'JC' : 'ID';
  
  router.push({
    name: 'FormFilling',
    params: {
      formMode: sub.type,
      ewpType: ewpType,
      id: sub.rawId || sub.id,
      action: 'edit'
    }
  });
};

const handleUpdate = () => {
  fetchData();
};

const navigateTo = (path) => {
  showSelection.value = false;
  router.push(path);
};

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    day: 'numeric', month: 'short', year: 'numeric'
  });
};

const statusLabel = (status) => {
  if (status === 'pending') return t.value.pending;
  if (status === 'approved') return t.value.approved;
  if (status === 'rejected') return t.value.rejected;
  return status;
};

const fetchData = async () => {
  loading.value = true;
  try {
    const currentUser = authService.getCurrentUser();
    const userId = currentUser?.id;
    
    
    const res = await adminService.getAllSubmissions(userId ? { user_id: userId } : {});
    
    if (!res || !res.data) {
      submissions.value = [];
      return;
    }

    
    const rawData = res.data;
    submissions.value = rawData.map(sub => {
      
      const formType = sub.form_type || sub.type;
      let type = 'EAS'; 
      if (formType === 'EWP' && !sub.eas_data && !sub.group_ref) {
        type = 'EWP';
      }
      

      let status = sub.status || 'pending';
      const company = sub.company || sub.eas_data?.company || sub.ewp_data?.company || '-';
      const subjectRequest = sub.subject_request || sub.eas_data?.subject_request || sub.ewp_data?.subject_request || '';
      const picName = sub.pic_name || sub.eas_data?.pic_name || sub.ewp_data?.pic_name || '-';
      const date = formatDate(sub.created_at);
      const id = sub.public_id || sub.group_ref || sub.id;

      return {
        id,
        rawId: sub.id,
        type,
        submissionId: sub.submissionId,
        status,
        statusLabel: statusLabel(status),
        company,
        projectName: company,
        subject_request: subjectRequest,
        pic_name: picName,
        date,
        originalSub: sub
      };
    });
  } catch (err) {
    console.error('Failed to fetch submissions:', err);
    submissions.value = [];
  } finally {
    loading.value = false;
  }
};

const openEdit = async (sub) => {
  editLoading.value = true;
  try {
    let detail;
    const orig = sub.originalSub || sub;
    const id = sub.rawId || sub.id;

    if (sub.type === 'EAS') {
      const res = await adminService.getUnifiedDetail(sub.id);
      detail = res.data;
    } else if (sub.type === 'EWP') {
      const res = await adminService.getEWPDetail(id);
      detail = res.data;
    } else {
      const res = await adminService.getEASDetail(id);
      detail = res.data;
    }

    const ewp = detail.ewp_data || detail;
    const eas = detail.eas_data || detail;

    editForm.value = {
      id: detail.uuid || detail.id,
      type: sub.type,
      company: detail.company || eas.company || ewp.company || '',
      pic_name: detail.pic_name || eas.pic_name || ewp.pic_name || '',
      email: detail.email || eas.email || ewp.email || '',
      phone: detail.phone || eas.phone || ewp.phone || '',
      subject_request: detail.subject_request || eas.subject_request || ewp.subject_request || '',
      
      
      data_center: (detail.eas_data?.data_center || detail.data_center || ''),
      working_area: (detail.eas_data?.working_area || detail.working_area || ''),
      workers: (detail.eas_data?.workers || detail.workers || ''),
      
      
      vendor: (detail.ewp_data?.vendor || detail.vendor || ''),
      location: (detail.ewp_data?.location || detail.location || ''),
      work_detail: (detail.ewp_data?.work_detail || detail.work_detail || ''),
      num_workers: (detail.ewp_data?.num_workers || detail.num_workers || 0),

      
      notes: detail.notes || eas.notes || ewp.notes || '',

      
      request_date: (detail.request_date || ewp.request_date || detail.created_at || '').slice(0, 10),
      start_date: (detail.start_date || ewp.start_date || eas.start_date || '').slice(0, 10),
      end_date: (detail.end_date || ewp.end_date || eas.end_date || '').slice(0, 10),

      
      ewp_workers: Array.isArray(detail.ewp_data?.ewp_workers) ? detail.ewp_data.ewp_workers.map(w => ({ ...w })) : 
                  (Array.isArray(detail.ewp_workers) ? detail.ewp_workers.map(w => ({ ...w })) : []),

      
      equipment_details: Array.isArray(detail.eas_data?.equipment_details) ? detail.eas_data.equipment_details.map(q => ({ ...q })) : 
                        (Array.isArray(detail.equipment_details) ? detail.equipment_details.map(q => ({ ...q })) : [])
    };
    showEditModal.value = true;
  } catch (err) {
    console.error('Failed to fetch detail:', err);
  } finally {
    editLoading.value = false;
  }
};

const closeEdit = () => {
  showEditModal.value = false;
  editForm.value = {};
};

const addWorker = () => {
  if (!editForm.value.ewp_workers) editForm.value.ewp_workers = [];
  editForm.value.ewp_workers.push({ worker_name: '', id_card: '' });
  editForm.value.num_workers = editForm.value.ewp_workers.length;
};

const removeWorker = (index) => {
  editForm.value.ewp_workers.splice(index, 1);
  editForm.value.num_workers = editForm.value.ewp_workers.length;
};

const updateEWPWorkerRows = () => {
  const num = Math.max(1, parseInt(editForm.value.num_workers) || 0);
  if (!editForm.value.ewp_workers) editForm.value.ewp_workers = [];
  const currentCount = editForm.value.ewp_workers.length;
  if (num < currentCount) {
    editForm.value.ewp_workers = editForm.value.ewp_workers.slice(0, num);
  } else if (num > currentCount) {
    for (let i = currentCount; i < num; i++) {
      editForm.value.ewp_workers.push({ worker_name: '', id_card: '' });
    }
  }
};

const addEquipment = () => {
  if (!editForm.value.equipment_details) editForm.value.equipment_details = [];
  editForm.value.equipment_details.push({
    equipment_name: '', new_existing: 'New', in_out: 'In',
    power: '', heat: '', weight: '', dimension: '', rack_id: '', floor: ''
  });
};

const removeEquipment = (index) => {
  editForm.value.equipment_details.splice(index, 1);
};

const saveEdit = async () => {
  editSaving.value = true;
  try {
    const { id, type, ...payload } = editForm.value;
    await adminService.updateSubmission(type, id, payload);
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({
        icon: 'success',
        title: 'Saved!',
        timer: 1500,
        showConfirmButton: false,
        toast: true,
        position: 'top-end'
      });
    });
    closeEdit();
    fetchData();
  } catch (e) {
    console.error('Save error:', e);
    import('sweetalert2').then((Swal) => {
      Swal.default.fire({ icon: 'error', title: 'Error', text: 'Failed to save changes' });
    });
  } finally {
    editSaving.value = false;
  }
};

onMounted(fetchData);
</script>

<style scoped>
.visitor-submissions {
  display: flex;
  flex-direction: column;
  gap: 25px;
}

.page-header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
  padding: 20px 24px;
  border-radius: 6px;
  box-shadow: 0 1px 4px rgba(0,0,0,0.06);
  margin-bottom: 24px;
}
.page-section-title {
  font-size: 1.40rem;
  font-weight: 500;
  color: #334155;
  margin: 0;
  font-family: 'Inter', 'Segoe UI', sans-serif;
}
.mobile-only {
  display: none !important;
}

.search-section {
  background: #fff;
  border-radius: 5px;
  padding: 14px 20px;
  display: flex;
  gap: 10px;
  align-items: center;
  box-shadow: 0 4px 15px rgba(0,0,0,0.04);
  flex-wrap: nowrap;
  border: none;
  margin-bottom: 24px;
}

.search-bar {
  flex: 1;
  position: relative;
  min-width: 250px;
}

.search-bar i {
  position: absolute;
  left: 16px;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 0.9rem;
}

.search-bar input {
  width: 100%;
  height: 48px;
  padding: 0 16px 0 48px;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  font-size: 1.05rem;
  box-sizing: border-box;
  transition: all 0.2s;
  background: #f8fafc;
}

.search-bar input:focus {
  outline: none;
  border-color: #1977F2;
  background: #fff;
  box-shadow: 0 0 0 4px rgba(25, 119, 242, 0.1);
}

.filter-controls-group {
  display: flex;
  gap: 8px;
  align-items: center;
  flex-wrap: nowrap;
}

.filter-dropdown-container {
  position: relative;
  flex: 1;
}

.filter-dropdown-trigger {
  width: 100%;
  height: 48px;
  padding: 0 12px;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  font-size: 1.05rem;
  color: #475569;
  background: #f8fafc;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transition: all 0.2s;
}

.filter-dropdown-trigger:hover {
  border-color: #1977F2;
  background: #fff;
}

.filter-dropdown-trigger i {
  font-size: 0.75rem;
  opacity: 0.7;
  transition: transform 0.3s;
}

.filter-dropdown-trigger i.rotated {
  transform: rotate(180deg);
}

.filter-dropdown-menu {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  width: 100%;
  min-width: 110px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 10px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  z-index: 1000;
  overflow: hidden;
  padding: 4px;
}

.filter-opt {
  padding: 10px 14px;
  font-size: 0.85rem;
  color: #1e293b;
  cursor: pointer;
  border-radius: 6px;
  transition: all 0.2s;
}

.filter-opt:hover {
  background: #f1f5f9;
  color: #004999;
}

.filter-opt.active {
  background: #eef5ff;
  color: #004999;
  font-weight: 700;
}

.date-input-single {
  height: 42px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  padding: 0 12px;
  display: flex;
  align-items: center;
  width: 130px;
  box-sizing: border-box;
}

.mini-calendar {
  position: absolute;
  top: calc(100% + 8px);
  left: 50%;
  transform: translateX(-50%);
  width: 220px;
  background: #fff;
  border: 1px solid #e2e8f0;
  border-radius: 14px;
  box-shadow: 0 12px 30px rgba(0,0,0,0.12);
  z-index: 1100;
  padding: 10px;
  user-select: none;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  padding: 0 2px;
}

.calendar-header span {
  font-size: 0.8rem;
  font-weight: 700;
  color: #1e293b;
}

.calendar-header button {
  background: #f1f5f9;
  border: none;
  width: 24px;
  height: 24px;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  color: #004999;
  transition: all 0.2s;
  font-size: 0.7rem;
}

.calendar-header button:hover {
  background: #004999;
  color: #fff;
}

.calendar-grid {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 2px;
}

.day-label {
  font-size: 0.65rem;
  font-weight: 700;
  color: #94a3b8;
  text-align: center;
  padding-bottom: 4px;
}

.calendar-day {
  height: 28px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.75rem;
  font-weight: 500;
  color: #475569;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.calendar-day:hover:not(.empty) {
  background: #f1f5f9;
  color: #004999;
}

.calendar-day.today {
  color: #004999;
  font-weight: 800;
  background: #f0f7ff;
}

.calendar-day.selected {
  background: #004999 !important;
  color: #fff !important;
  font-weight: 700;
}

.calendar-day.empty {
  cursor: default;
}

.clear-date {
  background: #f1f5f9;
  border: none;
  color: #64748b;
  width: 32px;
  height: 42px;
  border-radius: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.2s;
}

.btn-add-primary {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 48px;
  padding: 0 24px;
  background: #1977F2;
  color: #fff;
  border: none;
  border-radius: 5px;
  font-size: 1.05rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s;
  white-space: nowrap;
  flex-shrink: 0;
  box-shadow: 0 4px 12px rgba(25, 119, 242, 0.2);
}

.btn-add-primary:hover {
  background: #1066d6;
  transform: translateY(-1px);
  box-shadow: 0 6px 15px rgba(25, 119, 242, 0.3);
}

@media (max-width: 1200px) {
  .search-section {
    flex-wrap: wrap;
  }
  .filter-controls-group {
    order: 3;
    width: 100%;
    justify-content: flex-start;
    flex-wrap: wrap;
  }
  .filter-dropdown-container {
    flex: 1 1 calc(33.333% - 6px);
    min-width: 0;
  }
  .date-input-single {
    flex: 1 1 calc(50% - 20px);
    min-width: 0;
  }
  .search-bar {
    order: 1;
  }
  .btn-add-primary {
    order: 2;
  }
}


.submission-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
  gap: 20px;
}

@media (max-width: 640px) {
  .submission-grid { grid-template-columns: 1fr; }
}

.submission-card {
  background: white;
  border-radius: 10px;
  padding: 20px;
  border: 1px solid #f1f5f9;
  display: flex;
  flex-direction: column;
  gap: 15px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.02);
  transition: all 0.2s;
}

.submission-card.pending {
  background: #fffaf0;
  border-color: #ffedd5;
}

.submission-card.approved {
  background: #f7fff9;
  border-color: #dcfce7;
}

.submission-card.rejected {
  background: #fff8f8;
  border-color: #fee2e2;
}

.submission-card:hover {
  box-shadow: 0 4px 15px rgba(0,0,0,0.05);
}

.card-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.type-tag {
  background: #eef5ff;
  color: #004999;
  font-weight: 800;
  padding: 4px 10px;
  border-radius: 8px;
  font-size: 0.75rem;
}
.type-tag.eas  { background: #fffbeb; color: #d97706; }
.type-tag.ewp  { background: #fef3c7; color: #92400e; }
.type-tag.eas  { background: #f3e8ff; color: #6d28d9; }

.status-badge {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  padding: 4px 10px;
  border-radius: 20px;
}

.pending .status-badge { background: #ffedd5; color: #c2410c; }
.approved .status-badge { background: #dcfce7; color: #15803d; }
.rejected .status-badge { background: #fee2e2; color: #b91c1c; }

.card-content h4 {
  font-size: 1.1rem;
  font-weight: 800;
  color: #1e293b;
  margin: 0 0 8px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.subject-empty-warning {
  color: #ef4444 !important;
  display: flex;
  align-items: center;
  gap: 8px;
}

.company-sub, .date-sub {
  font-size: 0.85rem;
  color: #64748b;
  margin: 4px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.card-footer {
  margin-top: auto;
  padding-top: 15px;
  border-top: 1px solid #f1f5f9;
}

.footer-all-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: nowrap;
}

.id-tag { font-size: 0.75rem; font-weight: 700; color: #94a3b8; }

.footer-actions { display: flex; gap: 10px; }

.btn-text-action {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  border-radius: 6px;
  border: none;
  cursor: pointer;
  font-size: 0.8rem;
  font-weight: 700;
  transition: all 0.2s;
}

.btn-text-action.edit { background: #fef3c7; color: #d97706; }
.btn-text-action.edit:hover { background: #f59e0b; color: white; }

.btn-text-action.view { background: #e0f2fe; color: #0369a1; }
.btn-text-action.view:hover { background: #004999; color: white; }


.shimmer-card {
  height: 180px;
  background: linear-gradient(90deg, #f1f5f9 25%, #f8fafc 50%, #f1f5f9 75%);
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
  border-radius: 20px;
}

@keyframes shimmer { 0% { background-position: 200% 0; } 100% { background-position: -200% 0; } }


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
  background: #1182cf;
  color: white;
}

.opt-card.eas {
  background: #e9b924;
  color: #003670;
}

.opt-icon {
  width: 65px;
  height: 65px;
  background: white;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 1.8rem;
}

.ewp .opt-icon { color: #1182cf; }
.eas .opt-icon { color: #003670; }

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

@media (max-width: 640px) {
  .selection-options { grid-template-columns: 1fr; }
  .selection-modal-card { padding: 40px 20px; }
}

@media (max-width: 768px) {
  .preview-modal-overlay { padding: 10px; }
  .preview-modal-card { height: 100%; max-height: 100%; border-radius: 0; }
  .preview-modal-body { padding: 15px; }
}


.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-card { background: #fff; border-radius: 16px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; display: flex; flex-direction: column; max-height: 90vh; font-family: 'Segoe UI', 'Inter', sans-serif; }
.detail-modal { max-width: 1100px; width: 95%; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; flex-shrink: 0; }
.modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 700; color: #1e293b; }
.modal-close { 
  background: #fef2f2; 
  border: none; 
  color: #ef4444; 
  font-size: 0.95rem; 
  cursor: pointer; 
  padding: 8px; 
  border-radius: 8px;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s ease;
}
.modal-close:hover { 
  background: #fee2e2;
  color: #b91c1c; 
}
.modal-close:active {
  background: #ef4444;
  color: #ffffff;
}

.modal-body { padding: 24px; overflow-y: auto; flex: 1; }

.modal-body::-webkit-scrollbar,
.table-responsive::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

.modal-body::-webkit-scrollbar-track,
.table-responsive::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.modal-body::-webkit-scrollbar-thumb,
.table-responsive::-webkit-scrollbar-thumb {
  background: #eab308;
  border-radius: 10px;
}

.modal-body::-webkit-scrollbar-thumb:hover,
.table-responsive::-webkit-scrollbar-thumb:hover {
  filter: brightness(0.9);
}

.modal-body {
  scrollbar-width: thin;
  scrollbar-color: #eab308 #f1f5f9;
}


.modal-fade-enter-active,
.modal-fade-leave-active {
  transition: all 0.3s ease;
}


.edit-modal { max-width: 680px; width: 95%; }
.edit-body { display: flex; flex-direction: column; gap: 16px; padding: 24px; overflow-y: auto; flex: 1; }
.edit-section-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: #004999;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  padding-bottom: 6px;
  border-bottom: 2px solid #e3f2fd;
  margin-top: 4px;
}
.edit-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; }
.edit-field { display: flex; flex-direction: column; gap: 4px; }
.edit-field-full { grid-column: 1 / -1; }
.edit-field label { font-size: 0.75rem; font-weight: 600; color: #64748b; }
.edit-field input, .edit-field textarea {
  padding: 8px 12px;
  border: 1px solid #e2e8f0;
  border-radius: 7px;
  font-size: 0.85rem;
  color: #1e293b;
  width: 100%;
  box-sizing: border-box;
  transition: border-color 0.2s;
  background: #f8fafc;
}
.edit-field input:focus, .edit-field textarea:focus {
  outline: none;
  border-color: #004999;
  background: #fff;
}

.edit-equipment-section, .edit-workers-section { margin-top: 12px; padding-top: 12px; border-top: 1px dashed #e2e8f0; }
.section-subtitle-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
.section-subtitle { font-size: 0.85rem; font-weight: 700; color: #1e293b; }
.btn-add-item { padding: 4px 8px; background: #e3f2fd; color: #004999; border: none; border-radius: 4px; font-size: 0.75rem; cursor: pointer; }

.table-responsive { overflow-x: auto; border: 1px solid #e2e8f0; border-radius: 8px; margin-top: 8px; }
.equipment-edit-table { width: 100%; border-collapse: collapse; min-width: 600px; }
.equipment-edit-table th { background: #f8fafc; padding: 10px; font-size: 0.7rem; color: #64748b; border-bottom: 1px solid #e2e8f0; text-align: left; }
.equipment-edit-table td { padding: 6px 10px; border-bottom: 1px solid #f1f5f9; }
.small-input, .small-select { padding: 4px 8px; border: 1px solid #e2e8f0; border-radius: 4px; font-size: 0.8rem; width: 100%; box-sizing: border-box; }

.workers-edit-list { display: flex; flex-direction: column; gap: 8px; }
.worker-edit-card { padding: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; }
.worker-edit-grid { display: grid; grid-template-columns: 1fr 1fr 32px; gap: 8px; }
.btn-remove-item { background: #fee2e2; color: #ef4444; border: none; border-radius: 4px; cursor: pointer; size: 32px; display: flex; align-items: center; justify-content: center; }

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  background: #fff;
}
.btn { padding: 10px 20px; border-radius: 8px; font-weight: 700; border: none; cursor: pointer; font-size: 0.85rem; }
.btn-save { background: #004999; color: #fff; display: flex; align-items: center; gap: 8px; }
.btn-cancel { background: #f1f5f9; color: #64748b; }

@media (max-width: 1024px) {
  .search-section {
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }

  .filter-controls-group {
    flex-wrap: wrap;
    justify-content: flex-start;
  }
}

@media (max-width: 768px) {
  .visitor-submissions {
    padding: 4px;
  }

  .search-bar {
    min-width: 0;
  }

  .filter-dropdown-container {
    flex: 1 1 calc(33.333% - 8px);
    min-width: 0 !important;
  }
  
  .filter-dropdown-trigger {
    padding: 0 8px;
    font-size: 0.8rem;
  }
  
  
  .filter-dropdown-container:nth-child(n+4) {
    flex: 1 1 calc(50% - 10px);
  }

  .desktop-only { display: none !important; }
  .mobile-only { display: flex !important; margin-top: 8px !important; width: 100% !important; justify-content: center !important; }

  .btn-add-primary {
    width: 100%;
    margin-top: 8px;
    justify-content: center;
  }

  .submission-grid {
    grid-template-columns: 1fr;
  }

  .footer-all-actions {
    display: flex !important;
    width: 100% !important;
    gap: 8px !important;
    justify-content: center !important;
  }

  .id-dropdown-container, 
  .btn-text-action {
    flex: 1 !important;
    min-width: 0 !important;
  }

  .id-profile-style,
  .btn-text-action {
    width: 100% !important;
    justify-content: center !important;
    padding: 10px 4px !important;
    font-size: 0.75rem !important;
  }
}


@media (min-width: 1024px) {
  .search-section {
    gap: 24px;
    padding: 20px 25px;
  }

  .filter-controls-group {
    gap: 12px;
  }

  .filter-dropdown-container {
    min-width: 140px;
  }

  .footer-all-actions {
    gap: 12px;
  }

  .id-dropdown-container,
  .btn-text-action {
    flex: 1;
    min-width: 0;
  }

  .id-profile-style,
  .btn-text-action {
    justify-content: center;
    padding: 10px 15px;
    font-size: 0.85rem;
  }
}

@media (max-width: 480px) {
  .filter-dropdown-container {
    flex: 1 1 calc(33.333% - 6px) !important;
  }
  
  .filter-dropdown-trigger {
    font-size: 0.75rem !important;
  }
  
  .filter-dropdown-container:nth-child(n+4) {
    flex: 1 1 calc(50% - 6px) !important;
  }

  .edit-grid {
    grid-template-columns: 1fr;
  }

  .worker-edit-grid {
    grid-template-columns: 1fr;
  }
}


.id-dropdown-container {
  position: relative;
}

.id-profile-style {
  display: flex;
  align-items: center;
  gap: 8px;
  background: #eef5ff;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  transition: all 0.2s;
  border: 1px solid transparent;
  color: #004999;
}

.id-profile-style:hover {
  background: #004999;
  color: #fff;
}

.id-icon-wrapper {
  width: 18px;
  height: 18px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.8rem;
  flex-shrink: 0;
}

.id-value {
  font-family: 'Inter', 'Segoe UI', sans-serif;
  font-size: 0.8rem;
  font-weight: 700;
  white-space: nowrap;
}

.id-chevron {
  font-size: 0.6rem;
  opacity: 0.7;
  transition: transform 0.3s ease;
  flex-shrink: 0;
}

.id-chevron.rotated {
  transform: rotate(180deg);
}

.id-dropdown-menu {
  position: absolute;
  top: calc(100% + 6px);
  left: 0;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.15);
  padding: 10px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-width: 240px;
  border: 1px solid #e2e8f0;
}

.id-dropdown-label {
  font-size: 0.7rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.6px;
  color: #94a3b8;
  padding: 0 2px;
}

.full-id-text {
  font-family: 'SFMono-Regular', Consolas, 'Liberation Mono', Menlo, monospace;
  font-size: 0.78rem;
  color: #1e293b;
  word-break: break-all;
  background: #f8fafc;
  padding: 8px 10px;
  border-radius: 6px;
  border: 1px dashed #cbd5e1;
  line-height: 1.5;
}

.btn-copy-id {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  width: 100%;
  padding: 7px;
  background: #f1f5f9;
  border: none;
  color: #475569;
  font-size: 0.82rem;
  font-weight: 600;
  cursor: pointer;
  border-radius: 7px;
  transition: all 0.2s;
}

.btn-copy-id:hover {
  background: #dbeafe;
  color: #004999;
}

.dropdown-fade-enter-active,
.dropdown-fade-leave-active {
  transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
}
.dropdown-fade-enter-from,
.dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-4px);
}
.empty-results {
  grid-column: 1 / -1;
  display: flex !important;
  flex-direction: column !important;
  justify-content: center !important;
  align-items: center !important;
  width: 100% !important;
  min-height: 300px;
  margin: 0 auto !important;
  padding: 20px 20px 80px !important; 
}

.empty-icon-wrapper {
  width: 100% !important;
  display: flex !important;
  justify-content: center !important;
  margin-left: 0 !important; 
}

.empty-state-icon {
  font-size: 4.5rem !important;
  color: #94a3b8;
  margin-bottom: 24px;
}

.empty-text-wrapper {
  width: 100% !important;
  display: flex !important;
  justify-content: center !important;
  margin-left: 0 !important; 
}

.empty-state-text {
  font-family: 'Inter', sans-serif;
  font-size: 1.4rem;
  font-weight: 400;
  color: #94a3b8;
  margin: 0;
  letter-spacing: -0.01em;
  text-align: center !important;
}
</style>
