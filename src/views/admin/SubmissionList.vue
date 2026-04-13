<template>
  <div class="submissions-page">
    <div class="search-section">
      <div class="search-bar">
        <i class="fas fa-search"></i>
        <input type="text" v-model="searchQuery" :placeholder="t.searchHint" />
      </div>

      <!-- DESKTOP FILTERS: Original Native Style -->
      <div class="filter-controls-group desktop-only">
        <select v-model="filterType" class="filter-select">
          <option value="">{{ t.allTypes }}</option>
          <option value="EAS">EAS</option>
          <option value="EWP">EWP</option>
        </select>

        <select v-model="filterChannel" class="filter-select">
          <option value="">All Channels</option>
          <option value="JC">JC</option>
          <option value="ID">ID</option>
        </select>

        <div class="date-input-single">
          <input :type="filterStartDate ? 'date' : 'text'" v-model="filterStartDate" class="date-input" @focus="$event.target.type = 'date'" @blur="$event.target.type = filterStartDate ? 'date' : 'text'" placeholder="Start Date" />
        </div>

        <div class="date-input-single">
          <input :type="filterEndDate ? 'date' : 'text'" v-model="filterEndDate" class="date-input" @focus="$event.target.type = 'date'" @blur="$event.target.type = filterEndDate ? 'date' : 'text'" placeholder="End Date" />
        </div>

        <button v-if="filterStartDate || filterEndDate" @click="filterStartDate = ''; filterEndDate = ''" class="clear-date" title="Clear Date">
          <i class="fas fa-times"></i>
        </button>
      </div>

      <!-- MOBILE FILTERS: New Premium Style -->
      <div class="filter-controls-group mobile-only">
        <div class="mobile-filter-dropdowns">
          <div class="filter-dropdown-container">
            <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('type')">
              <span>{{ filterType || t.allTypes }}</span>
              <i class="fas fa-chevron-down" :class="{ rotated: activeFilterDropdown === 'type' }"></i>
            </button>
            <transition name="dropdown-fade">
              <div v-if="activeFilterDropdown === 'type'" class="filter-dropdown-menu" v-click-outside="() => closeFilterDropdown('type')">
                <div class="filter-opt" :class="{ active: !filterType }" @click="selectFilter('type', '')">{{ t.allTypes }}</div>
                <div class="filter-opt" :class="{ active: filterType === 'EAS' }" @click="selectFilter('type', 'EAS')">EAS</div>
                <div class="filter-opt" :class="{ active: filterType === 'EWP' }" @click="selectFilter('type', 'EWP')">EWP</div>
              </div>
            </transition>
          </div>

          <div class="filter-dropdown-container">
            <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('channel')">
              <span>{{ filterChannel || 'All Channels' }}</span>
              <i class="fas fa-chevron-down" :class="{ rotated: activeFilterDropdown === 'channel' }"></i>
            </button>
            <transition name="dropdown-fade">
              <div v-if="activeFilterDropdown === 'channel'" class="filter-dropdown-menu" v-click-outside="() => closeFilterDropdown('channel')">
                <div class="filter-opt" :class="{ active: !filterChannel }" @click="selectFilter('channel', '')">All Channels</div>
                <div class="filter-opt" :class="{ active: filterChannel === 'JC' }" @click="selectFilter('channel', 'JC')">JC</div>
                <div class="filter-opt" :class="{ active: filterChannel === 'ID' }" @click="selectFilter('channel', 'ID')">ID</div>
              </div>
            </transition>
          </div>

          <div class="filter-dropdown-container">
            <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('start')">
              <span>{{ filterStartDate || 'Start Date' }}</span>
              <i class="far fa-calendar"></i>
            </button>
            <transition name="dropdown-fade">
              <div v-if="activeFilterDropdown === 'start'" class="mini-calendar" v-click-outside="() => closeFilterDropdown('start')">
                <div class="calendar-header">
                  <button @click="changeMonth('start', -1)"><i class="fas fa-chevron-left"></i></button>
                  <span>{{ getMonthName('start') }}</span>
                  <button @click="changeMonth('start', 1)"><i class="fas fa-chevron-right"></i></button>
                </div>
                <div class="calendar-grid">
                  <div v-for="w in ['S','M','T','W','T','F','S']" :key="w" class="day-label">{{ w }}</div>
                  <div v-for="(day, idx) in calendarDays('start')" :key="idx" class="calendar-day" 
                       :class="{ 'empty': !day, 'today': isToday('start', day), 'selected': isSelected('start', day) }" 
                       @click="selectDate('start', day)">
                    {{ day }}
                  </div>
                </div>
              </div>
            </transition>
          </div>

          <div class="filter-dropdown-container">
            <button class="filter-dropdown-trigger" @click.stop="toggleFilterDropdown('end')">
              <span>{{ filterEndDate || 'End Date' }}</span>
              <i class="far fa-calendar"></i>
            </button>
            <transition name="dropdown-fade">
              <div v-if="activeFilterDropdown === 'end'" class="mini-calendar" v-click-outside="() => closeFilterDropdown('end')">
                <div class="calendar-header">
                  <button @click="changeMonth('end', -1)"><i class="fas fa-chevron-left"></i></button>
                  <span>{{ getMonthName('end') }}</span>
                  <button @click="changeMonth('end', 1)"><i class="fas fa-chevron-right"></i></button>
                </div>
                <div class="calendar-grid">
                  <div v-for="w in ['S','M','T','W','T','F','S']" :key="w" class="day-label">{{ w }}</div>
                  <div v-for="(day, idx) in calendarDays('end')" :key="idx" class="calendar-day" 
                       :class="{ 'empty': !day, 'today': isToday('end', day), 'selected': isSelected('end', day) }" 
                       @click="selectDate('end', day)">
                    {{ day }}
                  </div>
                </div>
              </div>
            </transition>
          </div>
        </div>
      </div>

      <!-- EXPORT ACTIONS -->
      <div class="export-actions desktop-only">
        <button class="btn-export excel" @click="exportExcel">
          <svg width="24" height="24" viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M28 6H12C10.8954 6 10 6.89543 10 8V40C10 41.1046 10.8954 42 12 42H36C37.1046 42 38 41.1046 38 40V16L28 6Z" fill="#146631"/>
            <path d="M28 6V16H38L28 6Z" fill="#21A355"/>
            <path d="M6 14H30V34H6V14Z" fill="#21A355"/>
            <path d="M13 19L17.5 24L13 29H15.5L18.5 25.5L21.5 29H24L19.5 24L24 19H21.5L18.5 22.5L15.5 19H13Z" fill="white"/>
          </svg>
          <span class="btn-text">Export Excel</span>
        </button>
      </div>

      <div class="export-actions mobile-only">
        <button class="btn-export excel" @click="exportExcel">
          <span class="btn-text">Export Excel</span>
        </button>
      </div>
    </div>

    <div class="tabs-pagination-row">
      <div class="status-tabs">
        <button v-for="tab in statusTabs" :key="tab.value" :class="['status-tab', { active: activeStatus === tab.value }]" @click="activeStatus = tab.value">
          <span class="tab-label-text">{{ tab.label }}</span>
          <span class="tab-count-badge" v-if="tab.count > 0">{{ tab.count }}</span>
        </button>
      </div>
      
      <div v-if="filteredSubmissions.length > 0" class="items-per-page top-items desktop-only">
        <div class="custom-per-page-dropdown" :class="{ active: showItemsPerPageDropdown }" v-click-outside="() => showItemsPerPageDropdown = false">
          <button class="per-page-trigger" @click.stop="toggleItemsPerPageDropdown">
            <span>{{ itemsPerPage }}</span>
            <i class="fas fa-chevron-down"></i>
          </button>
          <transition name="dropdown-fade">
            <div v-if="showItemsPerPageDropdown" class="per-page-menu">
              <div v-for="val in [10, 25, 50, 100]" :key="val" 
                   class="per-page-opt" :class="{ selected: itemsPerPage === val }"
                   @click="selectItemsPerPage(val)">
                {{ val }}
              </div>
            </div>
          </transition>
        </div>
      </div>
    </div>

    <div class="table-container desktop-only">
      <table class="data-table">
        <thead>
          <tr>
            <th class="text-center">{{ t.colNo }}</th>
            <th class="text-center">{{ t.colId }}</th>
            <th>Subject</th>
            <th class="text-center">{{ t.colType }}</th>
            <th class="text-center">{{ t.colLoc }}</th>
            <th class="text-center">{{ t.colStatus }}</th>
            <th class="text-center">{{ t.colDate }}</th>
            <th class="text-center">{{ t.colPreview }}</th>
          </tr>
        </thead>
        <tbody>
          <tr v-if="paginatedSubmissions.length === 0">
            <td colspan="8" class="empty-row">No submissions found matching your filters.</td>
          </tr>
          <tr v-for="(sub, idx) in paginatedSubmissions" :key="sub.submissionId">
            <td class="text-center">{{ (currentPage - 1) * itemsPerPage + idx + 1 }}</td>
            <td class="submission-id text-center">{{ sub.submissionId || '-' }}</td>
            <td class="font-medium subject-cell">{{ sub.subject_request || '-' }}</td>
            <td class="text-center font-medium">
              <div class="type-cell-wrapper">
                <span :class="['type-badge', sub.type.toLowerCase()]">{{ sub.type }}</span>
                <span v-if="sub.type === 'EAS' && sub.is_partial" class="partial-icon" title="Visitor has not completed the linked EWP form">
                  <i class="fas fa-exclamation-triangle"></i>
                </span>
              </div>
            </td>
            <td class="text-center font-medium">{{ sub.location || sub.data_center || '-' }}</td>
            <td class="text-center font-medium"><span :class="['status-badge', sub.status]">{{ statusLabel(sub.status) }}</span></td>
            <td class="text-center font-medium">{{ formatDate(sub.created_at) }}</td>
            <td class="text-center action-cell">
              <div class="action-buttons">
                <button @click="copyPublicLink(sub)" class="copy-btn" :title="t.btnCopyLink">
                  <i class="fas fa-link"></i>
                </button>
                <button @click="openPreview(sub)" class="preview-btn">
                  <i class="fas fa-eye"></i> {{ t.btnPreview }}
                </button>
                <button @click="confirmDelete(sub)" class="delete-btn" :title="t.btnDelete">
                  <i class="fas fa-trash-alt"></i>
                </button>
              </div>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <div class="mobile-submission-cards mobile-only">
      <div v-if="filteredSubmissions.length === 0" class="mobile-empty-state">
        <i class="fas fa-search"></i>
        <p>{{ t.noData }}</p>
      </div>
      <div v-for="(sub, idx) in paginatedSubmissions" :key="'mob-'+sub.submissionId" class="sub-mobile-card" :class="sub.status">
        <div class="mob-card-top">
          <span class="type-tag" :class="sub.type.toLowerCase()">
            {{ sub.type }}
          </span>
          <span :class="['status-badge', sub.status]">{{ statusLabel(sub.status) }}</span>
        </div>
        
        <div class="mob-card-body">
          <h4 class="mob-subject">
            {{ sub.subject_request || 'No Subject Request' }}
          </h4>
          <p class="mob-info-row"><i class="far fa-calendar-alt"></i> {{ formatDate(sub.created_at) }}</p>
          <p class="mob-info-row"><i class="fas fa-map-marker-alt"></i> {{ sub.location || sub.data_center || '-' }}</p>
        </div>

        <div class="mob-card-footer">
          <div class="id-dropdown-container">
            <div class="id-trigger" @click="toggleDropdown(sub.id)">
              <span class="id-label">Form ID</span>
              <i class="fas fa-chevron-down" :class="{ rotated: activeDropdownId === sub.id }"></i>
            </div>
            <transition name="dropdown-fade">
              <div v-if="activeDropdownId === sub.id" class="id-dropdown-menu">
                <div class="id-full-val">{{ sub.submissionId || sub.id }}</div>
                <button @click="copyDropdownId(sub, $event)" class="btn-copy-id">
                  <i class="far fa-copy"></i> Copy ID
                </button>
              </div>
            </transition>
          </div>

          <div class="mob-footer-actions">
            <button @click="openPreview(sub)" class="btn-mob-action view">
              <i class="fas fa-eye"></i> Preview
            </button>
            <button @click="copyPublicLink(sub)" class="btn-mob-action link">
              <i class="fas fa-link"></i>
            </button>
            <button @click="confirmDelete(sub)" class="btn-mob-action delete">
              <i class="fas fa-trash-alt"></i>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="filteredSubmissions.length > 0" class="pagination-bar">
      <div class="pagination-info desktop-only">
        <span>Showing {{ Math.min((currentPage - 1) * itemsPerPage + 1, totalItems) }} to {{ Math.min(currentPage * itemsPerPage, totalItems) }} of {{ totalItems }} entries</span>
      </div>
      <div class="pagination-controls">
        <button class="pag-btn prev-next" :disabled="currentPage === 1" @click="currentPage--">
          «
        </button>
        <div class="pag-numbers">
          <template v-for="page in displayedPages" :key="page">
            <span v-if="page === '...'" class="pag-dots">...</span>
            <button 
              v-else
              :class="['pag-num', { active: currentPage === page }]"
              @click="currentPage = page"
            >
              {{ page }}
            </button>
          </template>
        </div>
        <button class="pag-btn prev-next" :disabled="currentPage === totalPages || totalPages === 0" @click="currentPage++">
          »
        </button>
      </div>
    </div>

    <teleport to="body">
      <div v-if="showPreviewModal" class="modal-overlay" @click.self="closePreview">
        <div :class="['modal-card', 'preview-modal', previewSub ? previewSub.status.toLowerCase() : '']">
          <div class="modal-header">
            <h3>{{ t.modalTitle }}</h3>
            <button class="modal-close" @click="closePreview"><i class="fas fa-times"></i></button>
          </div>
          <div class="modal-body">
            <SubmissionDetailContent 
              v-if="showPreviewModal && previewId !== null" 
              ref="detailRef"
              :id="previewId" 
              :type="previewType"
              :readonly="true"
              :show-admin-actions="canEdit"
              @edit="openEdit(previewSub)"
              @updated="handleUpdate" 
            />
          </div>


        </div>
      </div>
    </teleport>

    
    <teleport to="body">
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
                <input v-model="editForm.subject_request" type="text" maxlength="255" />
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
                        <th>{{ 'TYPE (N/E)' }}</th>
                        <th>{{ 'IN/OUT' }}</th>
                        <th>{{ 'EQUIPMENT NAME' }}</th>
                        <th>{{ 'POWER (W)' }}</th>
                        <th>{{ 'HEAT' }}</th>
                        <th>{{ 'WEIGHT' }}</th>
                        <th>{{ 'DIMENSION' }}</th>
                        <th>{{ 'PHASE' }}</th>
                        <th>{{ 'POWER TYPE' }}</th>
                        <th>{{ 'REDUNDANT' }}</th>
                        <th>{{ 'RACK ID' }}</th>
                        <th>{{ 'FLOOR' }}</th>
                        <th>{{ 'PROJECT NAME' }}</th>
                        <th>{{ 'USER' }}</th>
                        <th>{{ 'VENDOR' }}</th>
                        <th>{{ 'ACTIONS' }}</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr v-for="(q, idx) in editForm.equipment_details" :key="idx">
                        <td class="text-center">{{ idx + 1 }}</td>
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
                        <td><input v-model="q.equipment_name" type="text" class="small-input" style="width:140px;" /></td>
                        <td><input v-model="q.power" type="number" class="small-input" style="width:70px;" /></td>
                        <td><input v-model="q.heat" type="number" class="small-input" style="width:70px;" /></td>
                        <td><input v-model="q.weight" type="number" class="small-input" style="width:70px;" /></td>
                        <td><input v-model="q.dimension" type="text" class="small-input" style="width:90px;" /></td>
                        <td><input v-model="q.phase" type="text" class="small-input" style="width:60px;" /></td>
                        <td><input v-model="q.power_type" type="text" class="small-input" style="width:80px;" /></td>
                        <td><input v-model="q.redundant" type="text" class="small-input" style="width:80px;" /></td>
                        <td><input v-model="q.rack_id" type="text" class="small-input" style="width:80px;" /></td>
                        <td><input v-model="q.floor" type="text" class="small-input" style="width:70px;" /></td>
                        <td><input v-model="q.project_name" type="text" class="small-input" style="width:120px;" /></td>
                        <td><input v-model="q.user" type="text" class="small-input" style="width:100px;" /></td>
                        <td><input v-model="q.vendor" type="text" class="small-input" style="width:120px;" /></td>
                        <td class="text-center">
                          <button type="button" class="btn-remove-item" @click="removeEquipment(idx)" title="Delete">
                            <i class="fas fa-trash"></i>
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </template>

            
            <template v-if="editForm.type === 'EWP' || editForm.has_ewp">
              <div class="edit-section-title">EWP Details</div>
              <div class="edit-grid">
                <div class="edit-field">
                  <label>Vendor / Contractor</label>
                  <input v-model="editForm.vendor" type="text" />
                </div>
                <div class="edit-field">
                  <label>Category</label>
                  <input v-model="editForm.category" type="text" />
                </div>
                <div v-if="editForm.category === 'Other'" class="edit-field">
                  <label>Other Category</label>
                  <input v-model="editForm.other_category" type="text" />
                </div>
                <div class="edit-field">
                  <label>Number of Workers</label>
                  <input v-model="editForm.num_workers" type="number" min="1" @input="updateEWPWorkerRows" />
                </div>
                <div class="edit-field">
                  <label>Floor</label>
                  <input v-model="editForm.floor" type="text" />
                </div>
                <div class="edit-field">
                  <label>DC Location</label>
                  <input v-model="editForm.location" type="text" />
                </div>
                <div class="edit-field">
                  <label>Working Area</label>
                  <input v-model="editForm.work_area" type="text" />
                </div>
                <div v-if="editForm.type === 'EWP'" class="edit-field">
                  <label>Start Date</label>
                  <input v-model="editForm.start_date" type="date" />
                </div>
                <div v-if="editForm.type === 'EWP'" class="edit-field">
                  <label>End Date</label>
                  <input v-model="editForm.end_date" type="date" />
                </div>
                <div class="edit-field edit-field-full">
                  <label>Work Detail</label>
                  <textarea v-model="editForm.work_detail" rows="3"></textarea>
                </div>
              </div>

              
              <div v-if="editForm.type === 'EWP' || editForm.has_ewp" class="edit-workers-section">
                <div class="section-subtitle-row">
                  <span class="section-subtitle">Worker List</span>
                  <button type="button" class="btn-add-item" @click="addWorker">
                    <i class="fas fa-plus"></i> Add Worker
                  </button>
                </div>
                <div class="workers-edit-list">
                  <div v-for="(w, idx) in editForm.ewp_workers" :key="idx" class="worker-edit-card">
                    <div class="worker-edit-grid">
                      <div class="edit-field">
                        <label>Worker Name</label>
                        <input v-model="w.worker_name" type="text" placeholder="Name..." />
                      </div>
                      <div class="edit-field">
                        <label>ID Card Number</label>
                        <input v-model="w.id_card" type="text" placeholder="ID Number..." />
                      </div>
                      <button type="button" class="btn-remove-item" @click="removeWorker(idx)">
                        <i class="fas fa-trash"></i>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </template>
          </div>
          <div class="modal-footer edit-footer">
            <div class="edit-footer-buttons">
              <button class="btn btn-cancel" @click="closeEdit" :disabled="editSaving">Cancel</button>
              <button class="btn btn-save" @click="saveEdit" :disabled="editSaving">
                {{ editSaving ? 'Saving...' : 'Save' }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </teleport>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import adminService from '@/services/adminService';
import SubmissionDetailContent from '@/components/admin/SubmissionDetailContent.vue';
import { usePreferenceStore } from '@/stores/preference';
import authService from '@/services/authService';
import { useRouter } from 'vue-router';
import Swal from 'sweetalert2';

const router = useRouter();

const preferenceStore = usePreferenceStore();
const lang = computed(() => preferenceStore.lang);
const currentUser = computed(() => authService.getCurrentUser());
const canEdit = computed(() => {
  const role = currentUser.value?.role;
  return role === 'agent' || role === 'superadmin';
});

const translations = {
  en: {
    searchHint: 'Search by company, PIC, or Submission ID...',
    allTypes: 'All Types',
    tabAll: 'All',
    tabPending: 'Pending',
    tabApproved: 'Approved',
    tabRejected: 'Rejected',
    colNo: 'NO',
    colId: 'SUBMISSION ID',
    colCompany: 'COMPANY',
    colPic: 'PIC',
    colType: 'TYPE',
    colLoc: 'LOCATION',
    colStatus: 'STATUS',
    colDate: 'DATE',
    colPreview: 'PREVIEW',
    noData: 'No submissions found',
    btnPreview: 'Preview',
    modalTitle: 'Submission Preview',
    btnReject: 'Reject',
    btnApprove: 'Approve',
    btnDelete: 'Delete',
    confDeleteTitle: 'Delete Submission',
    confDeleteText: 'Are you sure you want to permanently delete this submission?',
    btnCopyLink: 'Copy Public Link',
    copySuccess: 'Link copied to clipboard!',
    copyError: 'Failed to copy link',
    btnExportExcel: 'Export Excel'
  }
};

const t = computed(() => translations.en);
const showEditModal = ref(false);
const editForm = ref({});
const editSaving = ref(false);

const openEdit = (sub) => {
  
  const ewp = sub.ewp_data || sub;
  const eas = sub.eas_data || sub;

  editForm.value = {
    id: sub.id,
    type: sub.type,
    company: sub.company || '',
    pic_name: sub.pic_name || '',
    email: sub.email || '',
    phone: sub.phone || '',
    subject_request: sub.subject_request || '',
    
    
    data_center: sub.data_center || eas.data_center || '',
    working_area: sub.working_area || eas.working_area || '',
    workers: sub.workers || eas.workers || '',
    
    
    vendor: sub.vendor || ewp.vendor || '',
    category: sub.category || ewp.category || '',
    other_category: sub.other_category || ewp.other_category || '',
    work_detail: sub.work_detail || ewp.work_detail || '',
    num_workers: sub.num_workers || ewp.num_workers || '',
    floor: sub.floor || ewp.floor || '',
    location: sub.location || ewp.location || '',
    work_area: sub.work_area || ewp.work_area || '',

    
    notes: sub.notes || eas.notes || ewp.notes || '',

    
    request_date: (sub.request_date || ewp.request_date || sub.created_at || '').slice(0, 10),
    start_date: (sub.start_date || ewp.start_date || eas.start_date || '').slice(0, 10),
    end_date: (sub.end_date || ewp.end_date || eas.end_date || '').slice(0, 10),

    
    ewp_workers: Array.isArray(ewp.ewp_workers) ? ewp.ewp_workers.map(w => ({ ...w })) : [],

    equipment_details: Array.isArray(eas.equipment_details) ? eas.equipment_details.map(q => ({ ...q })) : [],
    has_ewp: !!sub.ewp_data
  };
  showEditModal.value = true;
};

const addWorker = () => {
  if (!editForm.value.ewp_workers) editForm.value.ewp_workers = [];
  editForm.value.ewp_workers.push({ worker_name: '', id_card: '' });
  editForm.value.num_workers = editForm.value.ewp_workers.length;
};

const removeWorker = (index) => {
  if (editForm.value.ewp_workers.length > 1) {
    editForm.value.ewp_workers.splice(index, 1);
    editForm.value.num_workers = editForm.value.ewp_workers.length;
  }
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
    equipment_name: '',
    new_existing: 'New',
    in_out: 'In',
    power: '',
    heat: '',
    weight: '',
    dimension: '',
    phase: '',
    power_type: '',
    redundant: '',
    rack_id: '',
    floor: '',
    project_name: '',
    user: '',
    vendor: ''
  });
};

const removeEquipment = (index) => {
  editForm.value.equipment_details.splice(index, 1);
};

const closeEdit = () => {
  showEditModal.value = false;
  editForm.value = {};
};

const saveEdit = async () => {
  editSaving.value = true;
  try {
    const { id, type, ...payload } = editForm.value;
    const cleanPayload = Object.fromEntries(
      Object.entries(payload).filter(([, v]) => v !== '')
    );
    await adminService.updateSubmission(type, id, cleanPayload);
    Swal.fire({
      icon: 'success',
      title: 'Saved Successfully',
      text: 'Submission data has been updated.',
      timer: 2000,
      showConfirmButton: false,
      toast: true,
      position: 'top-end',
      customClass: { popup: 'premium-toast' }
    });
    closeEdit();
    fetchSubmissions();
  } catch (e) {
    Swal.fire({
      icon: 'error',
      iconColor: '#ff0000',
      title: '<span style="font-family: \'Inter\', sans-serif; font-weight: 700;">Error</span>',
      html: `<span style="font-family: 'Inter', sans-serif;">${e.formattedMessage || 'Failed to save changes.'}</span>`,
      confirmButtonColor: '#1977F2',
    });
  } finally {
    editSaving.value = false;
  }
};

const searchQuery = ref('');
const filterType = ref('');
const filterChannel = ref('');
const filterStartDate = ref('');
const filterEndDate = ref('');
const currentPage = ref(1);
const itemsPerPage = ref(10);
const activeStatus = ref('all');
const submissions = ref([]);
const totalItems = ref(0);
const counts = ref({ total: 0, pending: 0, approved: 0, rejected: 0 });
const showPreviewModal = ref(false);
const previewId = ref(null);
const previewType = ref(null);
const previewSub = ref(null);
const detailRef = ref(null);
const footerProcessing = ref(false);
const showItemsPerPageDropdown = ref(false);

const toggleItemsPerPageDropdown = () => {
  showItemsPerPageDropdown.value = !showItemsPerPageDropdown.value;
};

const selectItemsPerPage = (val) => {
  itemsPerPage.value = val;
  currentPage.value = 1;
  showItemsPerPageDropdown.value = false;
};

const totalPages = computed(() => Math.max(1, Math.ceil(totalItems.value / itemsPerPage.value)));

const paginatedSubmissions = computed(() => submissions.value);
const filteredSubmissions = computed(() => submissions.value);

const displayedPages = computed(() => {
  const pages = [];
  const max = totalPages.value;
  const current = currentPage.value;
  
  if (max <= 7) {
    for (let i = 1; i <= max; i++) pages.push(i);
  } else {
    pages.push(1);
    if (current > 4) pages.push('...');
    
    let start = Math.max(2, current - 2);
    let end = Math.min(max - 1, current + 2);
    
    if (current <= 4) end = 5;
    if (current >= max - 3) start = max - 4;
    
    for (let i = start; i <= end; i++) pages.push(i);
    
    if (current < max - 3) pages.push('...');
    pages.push(max);
  }
  return pages;
});

let searchTimeout = null;
watch([searchQuery, filterType, filterChannel, filterStartDate, filterEndDate, activeStatus], () => {
  currentPage.value = 1;
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    fetchSubmissions();
  }, 300);
});

watch([currentPage, itemsPerPage], () => {
  fetchSubmissions();
});

const statusTabs = computed(() => {
  return [
    { label: t.value.tabAll, value: 'all', count: counts.value.total || 0 },
    { label: t.value.tabPending, value: 'pending', count: counts.value.pending || 0 },
    { label: t.value.tabApproved, value: 'approved', count: counts.value.approved || 0 },
    { label: t.value.tabRejected, value: 'rejected', count: counts.value.rejected || 0 },
  ];
});

const formatDate = (dateStr) => {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return d.toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const copyPublicLink = async (sub) => {
  const uuid = sub.public_id || sub.group_ref || sub.uuid || sub.id;
  const baseUrl = window.location.origin;
  const publicUrl = `${baseUrl}/${uuid}`;
  
  try {
    await navigator.clipboard.writeText(publicUrl);
    Swal.fire({
      icon: 'success',
      title: t.value.copySuccess,
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end',
      customClass: { popup: 'premium-toast' }
    });
  } catch (err) {
    Swal.fire({
      icon: 'error',
      title: t.value.copyError,
      toast: true,
      position: 'top-end',
      timer: 1500,
      showConfirmButton: false,
      customClass: { popup: 'premium-toast' }
    });
  }
};

const statusLabel = (status) => {
  if (status === 'pending') return t.value.tabPending;
  if (status === 'approved') return t.value.tabApproved;
  if (status === 'rejected') return t.value.tabRejected;
  return status;
};

const confirmDelete = (sub) => {
  Swal.fire({
    title: t.value.confDeleteTitle,
    text: t.value.confDeleteText,
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonColor: '#1977F2',
    cancelButtonColor: '#b91c1c',
    confirmButtonText: 'Proceed',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    customClass: { popup: 'admin-confirm-popup' }
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await adminService.deleteSubmission(sub.type, sub.id);
        Swal.fire(
          'Deleted!',
          'Submission has been deleted.',
          'success'
        );
        fetchSubmissions();
      } catch (e) {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: e.formattedMessage || 'Failed to delete submission'
        });
      }
    }
  });
};

const fetchSubmissions = async () => {
  try { 
    console.log('Fetching submissions from:', import.meta.env.VITE_API_BASE_URL);
    const params = {
      page: currentPage.value,
      limit: itemsPerPage.value
    };
    if (activeStatus.value !== 'all') params.status = activeStatus.value;
    if (filterType.value) params.type = filterType.value;
    if (searchQuery.value) params.search = searchQuery.value;
    if (filterStartDate.value) params.startDate = filterStartDate.value;
    if (filterEndDate.value) params.endDate = filterEndDate.value;

    const [res, countRes] = await Promise.all([
      adminService.getAllSubmissions(params),
      adminService.getCounts()
    ]);

    if (countRes && countRes.data) {
      counts.value = countRes.data;
    }

    if (!res || !res.data) {
      console.warn('No data in response');
      submissions.value = [];
      totalItems.value = 0;
      return;
    }

    totalItems.value = res.total || 0;

    submissions.value = res.data.map(sub => {
      const normalizedType = sub.form_type || sub.type;
      let ewpType = sub.ewp_type;
      let actualType = normalizedType;
      
      if (sub.form_type === 'EWP' && (sub.type === 'ID' || sub.type === 'JC')) {
        ewpType = sub.type;
        actualType = 'EWP';
      } else if (sub.form_type === 'EAS' || normalizedType === 'EAS') {
        actualType = 'EAS';
      }

      const finalLocation = sub.location || sub.ewp_data?.location;
      const finalDataCenter = sub.data_center || sub.eas_data?.data_center;

      return {
        ...sub,
        original_form_type: sub.form_type,
        original_type: sub.type,
        type: actualType,
        ewp_type: ewpType,
        submissionId: sub.submissionId, 
        location: finalLocation,
        data_center: finalDataCenter
      };
    }); 
  } catch (e) { 
    console.error('Fetch error:', e);
    submissions.value = [];
    totalItems.value = 0;
    
    if (e.response?.status === 401) {
      authService.logout();
      router.push('/');
    } else {
      Swal.fire({
        icon: 'error',
        title: 'Fetch Failed',
        text: e.formattedMessage || 'Failed to load submissions from server.'
      });
    }
  }
};

const openPreview = (sub) => {
  previewId.value = sub.uuid || sub.id;
  previewType.value = sub.type;
  previewSub.value = sub;
  showPreviewModal.value = true;
};

const closePreview = () => {
  showPreviewModal.value = false;
  setTimeout(() => {
    previewId.value = null;
    previewType.value = null;
    previewSub.value = null;
  }, 300);
};

const handleUpdate = () => {
  fetchSubmissions();

  if (previewSub.value && previewId.value) {
    const updated = submissions.value.find(s => (s.uuid || s.id) === previewId.value);
    if (updated) previewSub.value = updated;
  }
};

const footerAction = async (status) => {
  if (detailRef.value) {
    footerProcessing.value = true;
    await detailRef.value.updateStatus(status);
    footerProcessing.value = false;
  }
};

const exportExcel = async () => {
  try {
    const params = {};
    if (activeStatus.value !== 'all') params.status = activeStatus.value;
    if (filterType.value) params.type = filterType.value;
    if (searchQuery.value) params.search = searchQuery.value;
    if (filterStartDate.value) params.startDate = filterStartDate.value;
    if (filterEndDate.value) params.endDate = filterEndDate.value;

    Swal.fire({
      title: lang.value === 'id' ? 'Mengekspor...' : 'Exporting...',
      text: lang.value === 'id' ? 'Mohon tunggu sebentar, sedang membuat file Excel.' : 'Please wait a moment while creating the Excel file.',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    const res = await adminService.exportSubmissions(params);
    let blobData = res.data || res;
    const blob = new Blob([blobData], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
    
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    
    const fileName = `submissions_export_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();
    link.parentNode.removeChild(link);
    URL.revokeObjectURL(url);
    
    Swal.close();
  } catch (err) {
    console.error('Export error:', err);
    Swal.fire({
      icon: 'error',
      title: lang.value === 'id' ? 'Ekspor Gagal' : 'Export Failed',
      text: err.formattedMessage || 'Gagal mengekspor data ke Excel.'
    });
  }
};

const activeDropdownId = ref(null);
const toggleDropdown = (id) => {
  activeDropdownId.value = activeDropdownId.value === id ? null : id;
};

const copyDropdownId = async (sub, event) => {
  event.stopPropagation();
  try {
    await navigator.clipboard.writeText(sub.submissionId || sub.id);
    Swal.fire({
      icon: 'success',
      title: 'ID Copied!',
      timer: 1500,
      showConfirmButton: false,
      toast: true,
      position: 'top-end',
      customClass: { popup: 'premium-toast' }
    });
    activeDropdownId.value = null;
  } catch (err) {
    console.error('Failed to copy ID:', err);
  }
};

onMounted(fetchSubmissions);
</script>

<style scoped>
.submissions-page { display: flex; flex-direction: column; gap: 20px; }
.search-section { 
  background: #fff; 
  border-radius: 5px; 
  padding: 14px 20px; 
  display: flex;
  align-items: center;
  gap: 10px; 
  box-shadow: 0 4px 15px rgba(0,0,0,0.04); 
  margin-bottom: 24px;
  flex-wrap: nowrap;
  overflow: visible;
}
.search-bar { flex: 1; position: relative; min-width: 0; }
.search-bar i { position: absolute; left: 16px; top: 50%; transform: translateY(-50%); color: #94a3b8; font-size: 0.9rem; }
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
.search-bar input:focus { outline: none; border-color: #1977F2; background: #fff; box-shadow: 0 0 0 4px rgba(25, 119, 242, 0.1); }

.filter-controls-group { 
  display: flex; 
  gap: 8px; 
  align-items: center; 
  flex-wrap: nowrap;
  flex-shrink: 0;
}
.filter-select { 
  height: 48px; 
  padding: 0 12px; 
  border: 1.5px solid #e2e8f0; 
  border-radius: 5px; 
  font-size: 1.05rem; 
  color: #475569; 
  background: #f8fafc; 
  cursor: pointer; 
  outline: none; 
  width: 145px;
  flex-shrink: 0;
  transition: all 0.2s;
  appearance: none;
  -webkit-appearance: none;
  background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 24 24' stroke='%2394a3b8' stroke-width='2'%3E%3Cpath stroke-linecap='round' stroke-linejoin='round' d='M19.5 8.25l-7.5 7.5-7.5-7.5' /%3E%3C/svg%3E");
  background-repeat: no-repeat;
  background-position: right 10px center;
  background-size: 14px;
  padding-right: 34px;
}
.filter-select:focus { border-color: #1977F2; background: #fff; }

.date-input-single { 
  height: 48px; 
  background: #f8fafc; 
  border: 1.5px solid #e2e8f0; 
  border-radius: 5px; 
  padding: 0 12px; 
  display: flex; 
  align-items: center; 
  width: 145px; 
  box-sizing: border-box; 
  flex-shrink: 0;
  transition: all 0.2s;
}
.date-input-single:focus-within { border-color: #1977F2; background: #fff; box-shadow: 0 0 0 4px rgba(25, 119, 242, 0.1); }
.date-input-single input { width: 100%; border: none; background: transparent; font-size: 1.05rem; color: #475569; outline: none; cursor: pointer; }
.clear-date { background: #f1f5f9; border: none; color: #64748b; width: 26px; height: 26px; border-radius: 50%; display: flex; align-items: center; justify-content: center; cursor: pointer; font-size: 0.75rem; transition: all 0.2s; }
.clear-date:hover { background: #fee2e2; color: #ef4444; }

.export-actions { display: flex; gap: 8px; flex: 0 0 auto; }
.btn-export {
  display: flex; align-items: center; gap: 8px;
  height: 48px; padding: 0 20px; border: none; border-radius: 5px;
  font-size: 0.95rem; font-weight: 600; cursor: pointer;
  transition: all 0.2s; color: #fff; box-sizing: border-box;
}
.btn-export.excel { 
  background: #ecfdf5; 
  color: #059669; 
  border: 1.5px solid #10b981;
  padding: 0 28px; 
  border-radius: 5px;
  font-weight: 700;
  font-size: 1.1rem;
}
.btn-export.excel:hover { 
  background: #10b981; 
  color: #ffffff;
}

@media (max-width: 1024px) {
  .btn-export .btn-text { display: none; }
  .btn-export { padding: 8px 12px; }
  .search-bar { min-width: 250px; }
  .filter-select, .date-input-single { width: 110px; font-size: 0.8rem; }
}

@media (max-width: 768px) {
  .search-section { 
    display: flex; 
    flex-direction: column; 
    align-items: stretch; 
    gap: 16px; 
    padding: 16px; 
    flex-wrap: wrap;
    overflow: visible;
  }
  .filter-controls-group { 
    width: 100%; 
    display: grid; 
    grid-template-columns: 1fr 1fr; 
    gap: 10px;
    flex-shrink: 1;
  }
  .search-bar { width: 100%; min-width: 0; }
  .tabs-pagination-row { flex-direction: column; align-items: stretch; gap: 10px; }
  .status-tabs { width: 100%; overflow-x: auto; padding-bottom: 8px; }
  .export-actions { width: 100%; display: flex; justify-content: stretch; }
  .btn-export { flex: 1; justify-content: center; }
  .date-input-single { width: 100%; }
  .filter-select { width: 100%; }
}

@media (max-width: 640px) {
  .search-section { padding: 12px; }
  .filter-controls-group { display: flex; flex-direction: column; gap: 10px; }
}
.tabs-pagination-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; gap: 15px; width: 100%; }
.status-tabs { display: flex; gap: 8px; flex-wrap: nowrap; overflow-x: auto; padding-bottom: 6px; -webkit-overflow-scrolling: touch; }
.status-tabs::-webkit-scrollbar { display: none; }
.status-tab { 
  height: 48px; 
  padding: 0 32px; 
  border: 1.5px solid #e2e8f0; 
  background: #fff; 
  border-radius: 5px; 
  font-size: 1.05rem; 
  font-weight: 500; 
  color: #64748b; 
  cursor: pointer; 
  transition: all 0.2s; 
  display: flex; 
  align-items: center; 
  gap: 8px; 
  box-sizing: border-box; 
}
.status-tab:hover { background: #f8fafc; border-color: #94a3b8; }
.status-tab.active { background: #1977F2; color: #fff; border-color: #1977F2; box-shadow: 0 4px 12px rgba(25, 119, 242, 0.25); }
.table-container { 
  background: #fff; 
  border-radius: 5px; 
  overflow: hidden; 
  width: 100%; 
  box-shadow: 0 4px 15px rgba(0,0,0,0.04); 
  margin-bottom: 20px; 
  border: 1px solid #e2e8f0;
}
.data-table { width: 100%; border-collapse: collapse; min-width: 1100px; }
.data-table thead tr { background: #fef9e7; }
.data-table th { 
  padding: 14px 16px; 
  text-align: left; 
  font-size: 0.9rem; 
  font-weight: 600; 
  color: #1977F2; 
  text-transform: uppercase; 
  letter-spacing: 0.5px; 
  border-bottom: 2px solid #e2e8f0;
  white-space: nowrap; 
}
.data-table td { padding: 14px 16px; font-size: 1.0rem; color: #334155; border-bottom: 1px solid #f1f5f9; vertical-align: middle; box-sizing: border-box; }
.text-center { text-align: center !important; }
.font-medium { font-weight: 500; font-size: 0.85rem; }


.pagination-bar { 
  display: flex; 
  align-items: center; 
  justify-content: center;
  position: relative;
  padding: 24px 20px; 
  background: #fff; 
  border-top: 1px solid #f1f5f9; 
  border-radius: 0 0 5px 5px; 
  margin-top: -12px; 
  box-shadow: 0 1px 4px rgba(0,0,0,0.06); 
  min-height: 80px;
}
.pagination-info { 
  position: absolute;
  left: 24px;
  font-size: 0.95rem; 
  color: #64748b; 
}
.items-per-page { 
  height: 48px; 
  display: flex; 
  align-items: center; 
  justify-content: center;
  background: #fff; 
  padding: 0 5px; 
  border: 1.5px solid #e2e8f0; 
  border-radius: 8px; 
  font-size: 1.15rem; 
  color: #475569; 
  box-sizing: border-box; 
  box-shadow: 0 2px 6px rgba(0,0,0,0.02);
}
.custom-per-page-dropdown { position: relative; width: 100%; height: 100%; min-width: 80px; }
.per-page-trigger { width: 100%; height: 100%; display: flex; align-items: center; justify-content: space-between; padding: 0 10px 0 12px; background: transparent; border: none; font-size: 1.15rem; font-weight: 400; color: #1977F2; cursor: pointer; gap: 8px; }
.per-page-trigger i { font-size: 0.9rem; color: #1977F2; transition: transform 0.2s; }
.custom-per-page-dropdown.active .per-page-trigger i { transform: rotate(180deg); }
.per-page-menu { position: absolute; top: calc(100% + 10px); right: 0; background: #fff; border: 1.5px solid #e2e8f0; border-radius: 6px; box-shadow: 0 12px 30px rgba(0,0,0,0.12); z-index: 1000; min-width: 100px; overflow: hidden; }
.per-page-opt { padding: 12px 20px; font-size: 1.05rem; font-weight: 400; color: #475569; cursor: pointer; transition: all 0.2s; text-align: center; }
.per-page-opt:hover { background: #f0f7ff; color: #1977F2; }
.per-page-opt.selected { background: #1977F2 !important; color: #fff !important; }
.pagination-controls { display: flex; align-items: center; gap: 12px; }
.pag-numbers { display: flex; gap: 8px; align-items: center; }
.pag-dots { color: #64748b; font-weight: 600; padding: 0 4px; }
.pag-btn, .pag-num { min-width: 44px; height: 44px; padding: 0 10px; display: flex; align-items: center; justify-content: center; border-radius: 5px; border: 1.5px solid #e2e8f0; background: #fff; font-size: 1.05rem; font-weight: 700; color: #475569; cursor: pointer; transition: all 0.2s; }
.pag-btn.prev-next { padding: 0 18px; min-width: 60px; }
.pag-btn:hover:not(:disabled), .pag-num:hover { border-color: #1977F2; color: #1977F2; background: #f0f7ff; }
.pag-num.active { background: #1977F2; color: #fff; border-color: #1977F2; }
.pag-btn:disabled { opacity: 0.4; cursor: not-allowed; }
.data-table tbody tr:hover { background: #f8fafc; }

.data-table th:nth-child(1), .data-table td:nth-child(1) { width: 5%; }
.data-table th:nth-child(2), .data-table td:nth-child(2) { width: 10%; }
.data-table th:nth-child(3), .data-table td:nth-child(3) { width: 16%; }
.data-table th:nth-child(4), .data-table td:nth-child(4) { width: 14%; }
.data-table th:nth-child(5), .data-table td:nth-child(5) { width: 8%; }
.data-table th:nth-child(6), .data-table td:nth-child(6) { width: 14%; }
.data-table th:nth-child(7), .data-table td:nth-child(7) { width: 10%; }
.data-table th:nth-child(8), .data-table td:nth-child(8) { width: 12%; }
.empty-row { text-align: center; color: #94a3b8; padding: 40px 20px !important; font-style: italic; }
.submission-id { font-weight: 400; color: #1977F2; font-size: 0.95rem; }
.type-badge { padding: 4px 12px; border-radius: 5px; font-size: 0.8rem; font-weight: 600; }
.type-badge.eas { background: #fff9c4; color: #f57f17; }
.type-badge.ewp { background: #f0fdf4; color: #15803d; }

.subject-cell {
  max-width: 250px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: #1977F2;
  font-weight: 600;
}
.requested-by { color: #64748b; font-size: 0.85rem; font-weight: 500; }

.type-cell-wrapper {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}

.partial-icon {
  color: #f59e0b;
  font-size: 14px;
  cursor: help;
  animation: pulse-warn 2s infinite;
}

@keyframes pulse-warn {
  0% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.7; transform: scale(1.1); }
  100% { opacity: 1; transform: scale(1); }
}
.status-badge { padding: 4px 12px; border-radius: 5px; font-size: 0.82rem; font-weight: 600; text-transform: capitalize; letter-spacing: 0.3px; }
.status-badge.pending { background: #fff3e0; color: #e65100; }
.status-badge.approved { background: #e8f5e9; color: #2e7d32; }
.status-badge.rejected { background: #ffebee; color: #c62828; }
.action-cell { vertical-align: middle !important; }
.action-buttons { display: flex; justify-content: center; align-items: center; gap: 8px; }
.preview-btn { display: inline-flex; align-items: center; gap: 6px; padding: 6px 14px; background: #e3f2fd; color: #1977F2; border-radius: 5px; border: none; font-size: 0.8rem; font-weight: 500; transition: all 0.2s; cursor: pointer; }
.preview-btn:hover { background: #1977F2; color: #fff; }
.copy-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 6px 10px;
  background: #f8fafc;
  color: #64748b;
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  font-size: 0.8rem;
  cursor: pointer;
  transition: all 0.2s;
}
.copy-btn:hover {
  background: #eff6ff;
  color: #2563eb;
  border-color: #bfdbfe;
}
.delete-btn { display: inline-flex; align-items: center; justify-content: center; padding: 6px 10px; background: #fee2e2; color: #ef4444; border-radius: 5px; border: none; font-size: 0.8rem; cursor: pointer; transition: all 0.2s; }
.delete-btn:hover { background: #ef4444; color: #fff; }

.modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-card { background: #fff; border-radius: 5px; width: 100%; max-width: 480px; box-shadow: 0 20px 60px rgba(0,0,0,0.3); overflow: hidden; display: flex; flex-direction: column; max-height: 90vh; font-family: 'Segoe UI', 'Inter', sans-serif; }
.preview-modal { max-width: 1100px; width: 95%; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 20px 24px; border-bottom: 1px solid #e2e8f0; flex-shrink: 0; }
.modal-header h3 { margin: 0; font-size: 1.15rem; font-weight: 600; color: #1e293b; }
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
.preview-modal { 
  --scrollbar-color: #1977F2; 
}
.preview-modal.pending { --scrollbar-color: #f59e0b; }
.preview-modal.approved { --scrollbar-color: #16a34a; }
.preview-modal.rejected { --scrollbar-color: #dc2626; }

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
  background: var(--scrollbar-color, #eab308); 
  border-radius: 10px;
}

.modal-body::-webkit-scrollbar-thumb:hover,
.table-responsive::-webkit-scrollbar-thumb:hover {
  filter: brightness(0.9);
}

.modal-body {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-color) #f1f5f9;
}
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid #e2e8f0;
  background: #fff;
  flex-shrink: 0;
  border-radius: 0 0 16px 16px;
}
.btn { padding: 10px 24px; border-radius: 8px; font-weight: 700; border: none; cursor: pointer; font-size: 0.85rem; transition: all 0.2s ease; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-approve { background: #10b981; color: #fff; }
.btn-approve:hover:not(:disabled) { background: #059669; }
.btn-reject { background: #b91c1c; color: #fff; }
.btn-reject:hover:not(:disabled) { background: #991b1b; }
.btn-edit { background: #f7c81a; color: #000; border: none; display: inline-flex; align-items: center; justify-content: center; gap: 6px; }
.btn-edit:hover:not(:disabled) { background: #e0b410; color: #000; }
.btn-edit:active:not(:disabled) { background: #c9a10d; color: #000; }
.btn-save { background: #1977F2; color: #fff; display: inline-flex; align-items: center; gap: 6px; }
.btn-save:hover:not(:disabled) { background: #1565C0; }
.btn-cancel { background: #b91c1c; color: #fff; border: none; font-weight: 600; }
.btn-cancel:hover:not(:disabled) { background: #991b1b; }


.edit-modal { max-width: 680px; width: 95%; --scrollbar-color: #eab308; }
.edit-body { display: flex; flex-direction: column; gap: 16px; }
.edit-section-title {
  font-size: 0.75rem;
  font-weight: 700;
  color: #1977F2;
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
  font-family: inherit;
  resize: vertical;
}
.edit-field input:focus, .edit-field textarea:focus {
  outline: none;
  border-color: #1977F2;
  box-shadow: 0 0 0 3px rgba(0,73,153,0.08);
}
.edit-footer { justify-content: flex-end; }
.edit-footer-buttons { display: flex; gap: 12px; }


.edit-workers-section { margin-top: 12px; padding-top: 12px; border-top: 1px dashed #e2e8f0; }
.section-subtitle-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; }
.section-subtitle { font-size: 0.85rem; font-weight: 700; color: #1e293b; }
.btn-add-item { padding: 6px 12px; background: #f0f9ff; color: #1977F2; border: 1px solid #bae6fd; border-radius: 5px; font-size: 0.75rem; font-weight: 600; cursor: pointer; display: flex; align-items: center; gap: 6px; transition: all 0.2s; }
.btn-add-item:hover { background: #1977F2; color: #fff; border-color: #1977F2; }
.workers-edit-list { display: flex; flex-direction: column; gap: 10px; }
.worker-edit-card { padding: 12px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; position: relative; }
.worker-edit-grid { display: grid; grid-template-columns: 1fr 1fr 40px; gap: 12px; align-items: flex-end; }
.btn-remove-item { width: 32px; height: 32px; background: #fff1f2; color: #ef4444; border: 1px solid #fecaca; border-radius: 5px; display: flex; align-items: center; justify-content: center; cursor: pointer; transition: all 0.2s; }
.btn-remove-item:hover { background: #ef4444; color: #fff; border-color: #ef4444; }


.edit-equipment-section { margin-top: 12px; padding-top: 12px; border-top: 1px dashed #e2e8f0; }
.table-responsive { overflow-x: auto; -webkit-overflow-scrolling: touch; border: 1px solid #e2e8f0; border-radius: 8px; margin-top: 10px; }
.equipment-edit-table { width: 100%; min-width: 1400px; border-collapse: collapse; text-align: left; background: #fff; }
.equipment-edit-table th { background: #f8fafc; padding: 12px; font-size: 0.75rem; color: #64748b; font-weight: 600; white-space: nowrap; border-bottom: 1px solid #e2e8f0; }
.equipment-edit-table td { padding: 8px 10px; border-bottom: 1px solid #e2e8f0; vertical-align: middle; }
.equipment-edit-table tr:last-child td { border-bottom: none; }
.small-input { padding: 6px 8px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8rem; height: 32px; box-sizing: border-box; }
.small-input:focus { outline: none; border-color: #1977F2; }
.small-select { width: 100%; padding: 6px; border: 1px solid #cbd5e1; border-radius: 4px; font-size: 0.8rem; height: 32px; background-color: #fff; }


.desktop-only { display: block; }
.mobile-only { display: none; }
/* Override: flex containers must stay flex even with desktop-only class */
.filter-controls-group.desktop-only { display: flex !important; }
.export-actions.desktop-only { display: flex !important; }

/* Redundant media queries removed and consolidated above */

/* Clean up finished */

.filter-dropdown-container {
  position: relative;
}

.filter-dropdown-trigger {
  height: 40px;
  padding: 0 12px;
  background: #f8fafc;
  border: 1.5px solid #e2e8f0;
  border-radius: 5px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  cursor: pointer;
  transition: all 0.2s;
  width: 130px;
}

.filter-dropdown-trigger span {
  font-size: 0.85rem;
  color: #475569;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.filter-dropdown-trigger i {
  font-size: 0.75rem;
  color: #94a3b8;
  transition: transform 0.3s;
}

.filter-dropdown-trigger i.rotated {
  transform: rotate(180deg);
}

.filter-dropdown-menu {
  position: absolute;
  top: calc(100% + 5px);
  left: 0;
  min-width: 140px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 10px 25px rgba(0,0,0,0.1);
  z-index: 1000;
  border: 1px solid #e2e8f0;
  overflow: hidden;
}

.filter-opt {
  padding: 10px 16px;
  font-size: 0.85rem;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}

.filter-opt:hover {
  background: rgba(25, 119, 242, 0.08);
  color: #1977F2;
}

.filter-opt.active {
  background: #1977F2;
  color: #fff;
  font-weight: 600;
}

.dropdown-fade-enter-active, .dropdown-fade-leave-active {
  transition: all 0.2s ease;
}
.dropdown-fade-enter-from, .dropdown-fade-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}

@media (max-width: 480px) {
  .sub-mobile-card { padding: 16px; }
  .mob-subject { font-size: 0.95rem; }
  .btn-mob-action span { display: none; }
}

@media print {
  .search-section, .status-tabs, .action-cell, .action-buttons, .copy-btn, .preview-btn, .delete-btn, th:last-child, .mobile-only {
    display: none !important;
  }
}
</style>
