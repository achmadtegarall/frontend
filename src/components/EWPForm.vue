<template>
  <div class="ewp-wrapper">

    <button type="button" class="btn-back-header" @click="goBack">
      <i class="fas fa-arrow-left"></i> {{ t.back }}
    </button>
    <div class="header">
      <div class="logo">
        <img src="/img/pdg.png" alt="PDG Logo" class="logo-img" />
        <h1>{{ t.title }}</h1>
      </div>
      <p class="header-subtitle">{{ headerSubtitle }}</p>
    </div>

    <div class="form-container">
      <div v-if="alertMessage" :class="['alert', alertType]">
        {{ alertMessage }}
      </div>

      <Form ref="formRef" @submit="onValidSubmit" @invalid-submit="onInvalidSubmit" :validation-schema="schema">

        <fieldset :disabled="readonly" style="border: none; padding: 0; margin: 0; min-width: 0;">

        <div class="form-section">
          <div class="section-title">
            <i class="fas fa-user-circle"></i>
            <span>{{ t.secRequester }}</span>
          </div>

          <div v-if="mode !== 'EAS'" class="duplicate-block">
            <div class="form-row">
              <div class="form-group full-width">
                <label class="required">Subject Request</label>
                <Field
                  v-model="formData.subjectRequest"
                  name="subjectRequest"
                  type="text"
                  placeholder="Enter subject request"
                  maxlength="255"
                  class="form-control"
                />
                <ErrorMessage name="subjectRequest" class="error-text" />
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label class="required">{{ t.labelRequestDate }}</label>
                <Field v-model="formData.requestDate" name="requestDate" type="date" class="form-control" />
                <ErrorMessage name="requestDate" class="error-text" />
              </div>

              <div class="form-group">
                <label class="required">{{ t.labelCompany }}</label>
                <Field
                  v-model="formData.company"
                  name="company"
                  type="text"
                  :placeholder="t.companyPlaceholder"
                  class="form-control"
                />
                <ErrorMessage name="company" class="error-text" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="required">{{ t.labelPicName }}</label>
                <Field
                  v-model="formData.picName"
                  name="picName"
                  type="text"
                  :placeholder="t.picPlaceholder"
                  class="form-control"
                />
                <ErrorMessage name="picName" class="error-text" />
              </div>

              <div class="form-group">
                <label class="required">{{ t.labelEmail }}</label>
                <Field
                  v-model="formData.email"
                  name="email"
                  type="email"
                  :placeholder="t.emailPlaceholder"
                  class="form-control"
                />
                <ErrorMessage name="email" class="error-text" />
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="pic_phone" class="required">
                  {{ t.labelPhone }} 
                  <span class="phone-guidance">(<span class="ex-thin">Ex:</span> +62-8123-456-789)</span>
                </label>
                <Field
                  v-model="formData.phone"
                  name="phone"
                  type="tel"
                  :placeholder="t.phonePlaceholder"
                  class="form-control"
                />
                <ErrorMessage name="phone" class="error-text" />
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelVendor }}</label>
              <Field
                v-model="formData.vendor"
                name="vendor"
                type="text"
                :placeholder="t.vendorPlaceholder"
                class="form-control"
              />
              <ErrorMessage name="vendor" class="error-text" />
            </div>
          </div>
        </div>

        <div class="form-section">
          <div class="section-title">
            <i class="fas fa-briefcase"></i>
            <span>{{ t.secWorking }}</span>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelCategory }}</label>
              <div v-if="ewpType === 'ID'" class="category-options">
                <label class="category-option">
                  <Field v-model="formData.category" name="category" type="radio" value="Visitor" />
                  <span>Visitor</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.category" name="category" type="radio" value="Vendor & Contractor" />
                  <span>Vendor & Contractor</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.category" name="category" type="radio" value="Other" />
                  <span>Other:</span>
                </label>
              </div>

              <div v-else class="checkbox-group">
                <label class="checkbox-item">
                  <Field v-model="formData.category" name="category" type="radio" value="Electrical" />
                  <span>Electrical</span>
                </label>
                <label class="checkbox-item">
                  <Field v-model="formData.category" name="category" type="radio" value="Mechanical" />
                  <span>Mechanical</span>
                </label>
                <label class="checkbox-item">
                  <Field v-model="formData.category" name="category" type="radio" value="Civil" />
                  <span>Civil</span>
                </label>
                <label class="checkbox-item">
                  <Field v-model="formData.category" name="category" type="radio" value="IT" />
                  <span>IT</span>
                </label>
                <label class="checkbox-item">
                  <Field v-model="formData.category" name="category" type="radio" value="Other" />
                  <span>Other</span>
                </label>
              </div>
              <ErrorMessage name="category" class="error-text" />

              <div v-if="formData.category === 'Other'" class="other-input">
                <input
                  v-model="formData.otherCategory"
                  type="text"
                  :placeholder="t.valRequired"
                  class="form-control"
                />
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelWorkCategory }}</label>
              <div class="category-options work-category-options">
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Project" />
                  <span>Project</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Maintenance" />
                  <span>Maintenance</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Troubleshoot" />
                  <span>Troubleshoot</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Take in or Take out" />
                  <span>Take in or Take out</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Survey" />
                  <span>Survey</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Visit" />
                  <span>Visit</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workCategory" name="workCategory" type="radio" value="Other" />
                  <span>Other</span>
                </label>
              </div>
              <ErrorMessage name="workCategory" class="error-text" />

              <div v-if="formData.workCategory === 'Other'" class="other-input mt-2">
                <input
                  v-model="formData.otherWorkCategory"
                  type="text"
                  :placeholder="t.valRequired"
                  class="form-control"
                />
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelWorkDetail }}</label>
              <Field
                v-model="formData.workDetail"
                name="workDetail"
                as="textarea"
                rows="3"
                :placeholder="t.workDetailPlaceholder"
                class="form-control"
                style="min-height: 100px; resize: vertical"
              />
              <ErrorMessage name="workDetail" class="error-text" />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelNumWorkers }}</label>
              <input
                v-model.number="formData.numWorkers"
                type="number"
                min="1"
                max="50"
                class="form-control"
                @input="updateWorkerRows"
              />
              <p class="info-text">{{ t.workersNote }}</p>
            </div>

            <div class="form-group">
              <label class="required">{{ t.labelFloor }}</label>
              <input
                v-model="formData.floor"
                type="text"
                :placeholder="t.floorPlaceholder"
                class="form-control"
              />
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelWorkArea }}</label>
              <div class="category-options work-area-options">
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="IT" />
                  <span>IT</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="Telco" />
                  <span>Telco</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="ICR" />
                  <span>ICR</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="SDP" />
                  <span>SDP</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="MMR" />
                  <span>MMR</span>
                </label>
                <label class="category-option">
                  <Field v-model="formData.workAreaCategory" name="workAreaCategory" type="radio" value="Other Area" />
                  <span>Other Area</span>
                </label>
              </div>
              <ErrorMessage name="workAreaCategory" class="error-text" />
              <div class="mt-2" v-if="formData.workAreaCategory === 'Other Area'">
                <Field
                  v-model="formData.workArea"
                  name="workArea"
                  type="text"
                  :placeholder="t.workAreaPlaceholder"
                  class="form-control"
                />
                <ErrorMessage name="workArea" class="error-text" />
              </div>
            </div>
          </div>

          <div class="form-row">
            <div class="form-group">
              <label class="required">{{ t.labelLoc }}</label>
              <div v-if="ewpType === 'ID'" class="data-center-options">
                <label v-if="!locParam || locParam === 'Bintaro'" class="data-center-option">
                  <Field v-model="formData.location" name="location" type="radio" value="JB1 (Bintaro)" />
                  <span>JB1 (Bintaro)</span>
                </label>
                <label v-if="!locParam || locParam === 'Bandung'" class="data-center-option">
                  <Field v-model="formData.location" name="location" type="radio" value="BD1 (Bandung)" />
                  <span>BD1 (Bandung)</span>
                </label>
                <label v-if="!locParam || locParam === 'Surabaya'" class="data-center-option">
                  <Field v-model="formData.location" name="location" type="radio" value="SB1 (Surabaya)" />
                  <span>SB1 (Surabaya)</span>
                </label>
                <label v-if="!locParam || locParam === 'Pekanbaru'" class="data-center-option">
                  <Field v-model="formData.location" name="location" type="radio" value="PE1 (Pekanbaru)" />
                  <span>PE1 (Pekanbaru)</span>
                </label>
              </div>

              <label v-else class="data-center-option-single">
                <Field
                  v-model="formData.location"
                  name="location"
                  type="radio"
                  value="JC1 Cibitung"
                />
                <div style="display: flex; flex-direction: column;">
                  <span>JC1 Cibitung</span>
                  <span class="info-text" style="font-weight: normal; margin-top: 4px;">{{ t.locJC }}</span>
                </div>
              </label>
              <ErrorMessage name="location" class="error-text" />
            </div>
          </div>

          <div v-if="ewpType === 'ID'" class="form-row">
            <div class="form-group">
              <label class="required" style="font-weight: 400;">{{ t.secActivityDate }}</label>
              <div class="date-range-container">
                <div class="date-range-item">
                  <label>{{ t.labelStartDate }}</label>
                  <input v-model="formData.startDate" type="date" class="form-control" />
                </div>
                <div class="date-range-item">
                  <label>{{ t.labelEndDate }}</label>
                  <input v-model="formData.endDate" type="date" class="form-control" />
                </div>
              </div>
              <p class="info-text">{{ t.activityDateNote }}</p>
            </div>
          </div>
        </div>

        <div v-if="ewpType === 'JC'" class="form-section">
          <div class="section-title">
            <i class="fas fa-calendar-alt"></i>
            <span>{{ t.secActivitySchedule }}</span>
          </div>

          <div class="table-scroll-hint" v-if="ewpType === 'JC'">
            <span><i class="fas fa-arrows-left-right"></i> {{ t.scrollHint }}</span>
          </div>

          <div class="table-responsive">
            <table class="activity-table">
              <thead>
                <tr>
                  <th>{{ t.colDay }}</th>
                  <th>{{ t.colDate }}</th>
                  <th>{{ t.colStart }}</th>
                  <th>{{ t.colEnd }}</th>
                </tr>
              </thead>
              <tbody>
                <tr v-for="day in days" :key="day">
                  <td class="day-name">{{ capitalizeDay(day) }}</td>
                  <td>
                    <input v-model="activitySchedule[day].date" type="date" class="time-input" />
                  </td>
                  <td>
                    <input v-model="activitySchedule[day].startTime" type="time" class="time-input" />
                  </td>
                  <td>
                    <input v-model="activitySchedule[day].endTime" type="time" class="time-input" />
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p class="info-text">
            {{ t.scheduleNote }}
          </p>
        </div>

        <div class="form-section">
          <div class="section-title">
            <i class="fas fa-users"></i>
            <span>{{ t.secWorkers }}</span>
          </div>

          <div v-if="ewpType === 'ID'" class="workers-list-id">
            <div class="table-responsive">
              <table class="workers-table">
                <thead>
                  <tr>
                    <th width="50px">No.</th>
                    <th>{{ t.colName }}</th>
                    <th>{{ t.colId }}</th>
                    <th width="50px"></th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(worker, index) in workerRows" :key="index">
                    <td>{{ index + 1 }}</td>
                    <td>
                      <input v-model="worker.name" type="text" :placeholder="t.picPlaceholder" required />
                    </td>
                    <td>
                      <input
                        v-model="worker.idCard"
                        type="text"
                        :placeholder="t.idPlaceholder"
                        required
                      />
                    </td>
                    <td style="text-align: center;">
                      <button
                        type="button"
                        class="btn-trash-table"
                        @click="removeWorkerRow(index)"
                        :disabled="workerRows.length === 1"
                      >
                        <i class="fas fa-trash" style="pointer-events: none;"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <button
              type="button"
              class="btn btn-add"
              @click="addWorkerRow"
            >
              <i class="fas fa-plus"></i> {{ t.btnAddWorker }}
            </button>
            <p class="info-text">
              {{ t.workersCountNote }}
            </p>
          </div>

          <div v-else class="workers-list-jc">
            <div v-for="(worker, index) in workerRows" :key="index" class="form-row worker-row">
              <div class="form-group">
                <label class="required">{{ t.colName }}</label>
                <input v-model="worker.name" type="text" :placeholder="t.picPlaceholder" required />
              </div>

              <div class="form-group">
                <label class="required">{{ t.colId }}</label>
                <input
                  v-model="worker.idCard"
                  type="text"
                  :placeholder="t.idPlaceholder"
                  required
                />
              </div>

              <div class="form-group">
                <label class="required">{{ t.labelPhone }}</label>
                <input
                  v-model="worker.phone"
                  type="tel"
                  :placeholder="t.phonePlaceholder"
                  required
                />
              </div>

              <div class="form-group button-group-worker">
                <button
                  type="button"
                  class="btn btn-remove"
                  @click="removeWorkerRow(index)"
                  :disabled="workerRows.length === 1"
                  style="
                    background-color: #dc3545;
                    color: white;
                    padding: 8px 12px;
                    font-size: 13px;
                    border-radius: 4px;
                    margin-top: 24px;
                  "
                >
                  <i class="fas fa-trash"></i>
                </button>
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <button
                  type="button"
                  class="btn btn-add"
                  @click="addWorkerRow"
                >
                  <i class="fas fa-plus"></i> {{ t.btnAddWorker }}
                </button>
                <p class="info-text">{{ t.workersCountNote }}</p>
              </div>
            </div>
          </div>
        </div>

        </fieldset>

        <div class="form-footer" v-if="!readonly">
          <button v-if="mode !== 'EAS'" type="button" @click="handleLogout" class="btn btn-logout">
            {{ t.btnLogout }}
          </button>
          <button type="button" @click="handleReset" class="btn btn-secondary">
            {{ t.btnReset }}
          </button>
          <button v-if="mode !== 'EAS'" type="submit" class="btn btn-primary" :disabled="countdown > 0">
            {{ countdown > 0 ? t.btnSubmitting : (loadId ? t.btnSaveUpdate : t.btnSubmit) }}
          </button>
        </div>
      </Form>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, watch } from 'vue'
import { Form, Field, ErrorMessage, configure } from 'vee-validate'
import * as yup from 'yup'
import { useSweetAlert } from '@/composables/useSweetAlert'
import { useFormPersistence } from '@/composables/useFormPersistence'
import { ewpService } from '@/services/ewpService'
import { usePreferenceStore } from '@/stores/preference'
import authService from '@/services/authService'
import { useRouter, useRoute } from 'vue-router'
import Swal from 'sweetalert2'

const _formToken = ref('')
const countdown = ref(0)

const preferenceStore = usePreferenceStore()
const router = useRouter()
const route = useRoute()

const locParam = computed(() => route.query.loc || '')

const translations = {
  en: {
    title: 'ELECTRONIC WORKING PERMIT FORM (EWP)',
    headerDescID: 'International Data Center Access (Bintaro, Bandung, Surabaya, Pekanbaru)',
    headerDescJC: 'Jakarta Cibitung Data Center (JC1)',
    secRequester: 'Requester Information',
    labelRequestDate: 'Request Date',
    labelCompany: 'Company',
    labelPicName: 'PIC Name',
    labelEmail: 'Email',
    labelPhone: 'Phone Number',
    labelVendor: 'Vendor/Contractor',
    secWorking: 'Working Details',
    labelCategory: 'Work Category',
    labelWorkCategory: 'Work Type',
    labelWorkDetail: 'Working Detail',
    labelNumWorkers: 'No. of Workers',
    labelFloor: 'Floor',
    labelWorkArea: 'Working Area',
    labelLoc: 'Data Center Location',
    secWorkers: 'Worker Details',
    colName: 'Name',
    colId: 'Identity No.',
    colVehicle: 'Vehicle No.',
    colCompany: 'Company',
    btnSubmit: 'Submit',
    btnReset: 'Reset',
    btnSubmitting: 'Sending form...',
    btnLogout: 'Logout',
    valRequired: 'This field is required',
    valEmail: 'Must be a valid email',
    selectCategory: '-- Select Category --',
    workersNote: 'This will determine how many rows appear in the workers table',
    locJC: 'Currently only JC1 Cibitung is available for selection',
    idPlaceholder: 'Identity number (ID/Passport)',
    vehiclePlaceholder: 'Vehicle Plate Number',
    companyPlaceholder: 'Enter company name',
    picPlaceholder: 'Enter PIC name',
    emailPlaceholder: 'Enter email address',
    phonePlaceholder: 'Enter phone number',
    vendorPlaceholder: 'Enter vendor/contractor name',
    workDetailPlaceholder: 'Describe the work details here...',
    floorPlaceholder: 'Enter floor (e.g. Floor 2)',
    workAreaPlaceholder: 'Enter working area (e.g. Data Hall A, IT/Telco/ICR/SDP/MMR)',
    workersCountNote: 'Number of workers will automatically match the count above',
    btnAddWorker: 'Add Another Worker',
    secActivityDate: 'Activity Date (max. 7 days)',
    labelStartDate: 'Start Date',
    labelEndDate: 'End Date',
    activityDateNote: 'Select the date range for work activities (maximum 7 days)',
    secActivitySchedule: 'Activity Schedule (max. 7 days)',
    colDay: 'Day',
    colDate: 'Date',
    colStart: 'Start Hour',
    colEnd: 'End Hour',
    scheduleNote: 'Note: Please fill only the dates and times when work will actually be performed',
    labelRemoval: 'Remove',
    back: 'Back',
    btnSaveUpdate: 'Save Changes',
  }
}

const t = computed(() => translations.en)

configure({
  validateOnInput: true,
  validateOnBlur: true,
})

const { showSuccess, showError, showLoading, showValidationError, closeAlert } = useSweetAlert()

const props = defineProps({
  ewpType: {
    type: String,
    required: true,
  },
  mode: {
    type: String,
    default: 'EWP',
  },
  easData: {
    type: Object,
    default: null,
  },
  loadId: {
    type: [String, Number],
    default: ''
  },
  groupRef: {
    type: String,
    default: ''
  },
  readonly: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['ewp-submit'])

const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

const formData = reactive({
  subjectRequest: '',
  requestDate: '',
  company: '',
  picName: '',
  email: '',
  phone: '',
  vendor: '',
  category: '',
  otherCategory: '',
  workCategory: '',
  otherWorkCategory: '',
  workDetail: '',
  numWorkers: 1,
  floor: '',
  workAreaCategory: '',
  workArea: '',
  location: props.ewpType === 'JC' ? 'JC1 Cibitung' : '',
  startDate: '',
  endDate: '',
})

const activitySchedule = reactive({
  monday: { date: '', startTime: '', endTime: '' },
  tuesday: { date: '', startTime: '', endTime: '' },
  wednesday: { date: '', startTime: '', endTime: '' },
  thursday: { date: '', startTime: '', endTime: '' },
  friday: { date: '', startTime: '', endTime: '' },
  saturday: { date: '', startTime: '', endTime: '' },
  sunday: { date: '', startTime: '', endTime: '' },
})

const workerRows = ref([{ name: '', idCard: '', phone: '' }])

const formRef = ref(null)

const alertMessage = ref('')
const alertType = ref('')

const headerSubtitle = computed(() => {
  const displayType = props.ewpType === 'ID' ? 'ID1' : (props.ewpType === 'JC' ? 'JC1' : props.ewpType)
  
  if (locParam.value) {
    
    return `${locParam.value} (${displayType})`
  }
  
  
  const base = props.ewpType === 'JC' ? 'Jakarta Cibitung' : 'International Data Center'
  return `${base} (${displayType})`
})

const schema = computed(() => {

  let shape = {
    vendor: yup.string().required(t.value.valRequired),
    workCategory: yup.string().required(t.value.valRequired),
    workAreaCategory: yup.string().required(t.value.valRequired),
    workArea: yup.string().when('workAreaCategory', {
      is: 'Other Area',
      then: (schema) => schema.required(t.value.valRequired),
      otherwise: (schema) => schema.notRequired()
    }),
    workDetail: yup.string().required(t.value.valRequired),
    location: yup.string().required(t.value.valRequired),
    category: yup.string().required(t.value.valRequired),
  }

  if (props.mode !== 'EAS') {
    shape = {
      ...shape,
      subjectRequest: yup.string().required(t.value.valRequired).max(255),
      requestDate: yup.string().required(t.value.valRequired),
      company: yup.string().required(t.value.valRequired),
      picName: yup.string().required(t.value.valRequired),
      email: yup.string().required(t.value.valRequired).email(t.value.valEmail),
      phone: yup.string().required(t.value.valRequired),
    }
  }

  return yup.object(shape)
})

const storageKey = 'pdg_ewp_draft'

const { clearLocalStorage } = useFormPersistence(storageKey, formData, {
  debounceMs: 500,
  excludeFields: ['requestDate'],
  extraSources: {
    activitySchedule: activitySchedule,
    workerRows: workerRows
  }
})

formData._clearLocalStorage = clearLocalStorage

onMounted(() =>{
  if (props.loadId) {
    fetchSubmission(props.loadId)
  } else {
    const today = new Date().toISOString().split('T')[0]
    if (!formData.requestDate) formData.requestDate = today
    if (!formData.startDate) formData.startDate = today

    if (props.ewpType === 'ID') {
      if (!formData.endDate) {
        const endDate = new Date()
        endDate.setDate(endDate.getDate() + 3)
        formData.endDate = endDate.toISOString().split('T')[0]
      }
    } else {
      const todayObj = new Date()
      if (!formData.endDate) {
        const weekLater = new Date(todayObj)
        weekLater.setDate(todayObj.getDate() + 7)
        formData.endDate = weekLater.toISOString().split('T')[0]
      }

      days.forEach((day, index) => {
        const nextDate = new Date(todayObj)
        nextDate.setDate(todayObj.getDate() + index)
        activitySchedule[day].date = nextDate.toISOString().split('T')[0]
        activitySchedule[day].startTime = '09:00'
        activitySchedule[day].endTime = '17:00'
      })
    }
  }

  
  if (locParam.value) {
    const mapping = {
      'Bintaro': 'JB1 (Bintaro)',
      'Jakarta Cibitung': 'JC1 Cibitung',
      'Bandung': 'BD1 (Bandung)',
      'Surabaya': 'SB1 (Surabaya)',
      'Pekanbaru': 'PE1 (Pekanbaru)'
    }
    if (mapping[locParam.value]) {
      formData.location = mapping[locParam.value]
    }
  }

  if (props.mode === 'EAS' && props.easData) {
    syncFromEAS()
  }
  fetchToken()
})

const goBack = () => {
  const mode = route.params.formMode || preferenceStore.mode;
  if (mode) {
    router.push({ name: 'LocationSelection', params: { formMode: mode } });
  } else {
    router.push({ name: 'SelectForm' });
  }
}

const fetchSubmission = async (id) => {
  try {
    let data;
    if (props.mode === 'EAS') {
      const { default: adminService } = await import('@/services/adminService')
      const res = await adminService.getUnifiedDetail(id)
      data = res.data.ewp_data || res.data.linked_form || res.data
    } else {
      const { default: adminService } = await import('@/services/adminService')
      const res = await adminService.getEWPDetail(id)
      data = res.data
    }

    formData.subjectRequest = data.subject_request || ''
    formData.requestDate = (data.request_date || '').slice(0, 10)
    formData.company = data.company || ''
    formData.picName = data.pic_name || ''
    formData.email = data.email || ''
    formData.phone = data.phone || ''
    formData.vendor = data.vendor || ''
    const cat = data.category || ''
    if (cat.includes(' - ')) {
      const parts = cat.split(' - ')
      const mainCat = parts[0]
      formData.workCategory = parts[1] || ''
      const defaultCategories = ['Visitor', 'Vendor & Contractor', 'Electrical', 'Mechanical', 'Civil', 'IT']
      if (mainCat && !defaultCategories.includes(mainCat) && mainCat !== 'Other') {
        formData.category = 'Other'
        formData.otherCategory = mainCat
      } else {
        formData.category = mainCat
        formData.otherCategory = ''
      }
    } else {
      const defaultCategories = ['Visitor', 'Vendor & Contractor', 'Electrical', 'Mechanical', 'Civil', 'IT']
      if (cat && !defaultCategories.includes(cat) && cat !== 'Other') {
        formData.category = 'Other'
        formData.otherCategory = cat
      } else {
        formData.category = cat
        formData.otherCategory = ''
      }
      formData.workCategory = ''
    }
    formData.workDetail = data.work_detail || ''
    formData.numWorkers = data.num_workers || 1
    formData.floor = data.floor || ''
    
    const area = data.work_area || ''
    if (area.includes(' - ')) {
      const parts = area.split(' - ')
      const categories = ['IT', 'Telco', 'ICR', 'SDP', 'MMR', 'Other Area']
      if (categories.includes(parts[0])) {
        formData.workAreaCategory = parts[0]
        formData.workArea = parts[1] || ''
      } else {
        formData.workAreaCategory = ''
        formData.workArea = area
      }
    } else {
      const categories = ['IT', 'Telco', 'ICR', 'SDP', 'MMR', 'Other Area']
      if (categories.includes(area)) {
        formData.workAreaCategory = area
        formData.workArea = ''
      } else {
        formData.workAreaCategory = ''
        formData.workArea = area
      }
    }
    formData.location = data.location || ''
    formData.startDate = (data.start_date || '').slice(0, 10)
    formData.endDate = (data.end_date || '').slice(0, 10)
    const workersList = data.workers || data.ewp_workers || []
    
    
    const channel = data.form_source || data.form || ''
    if (channel) {
      preferenceStore.setChannel(channel)
    }

    if (Array.isArray(workersList) && workersList.length > 0) {
      workerRows.value = workersList.map(w => ({
        name: w.worker_name || w.name || '',
        idCard: w.id_card || w.idCard || '',
        phone: w.phone || ''
      }))
    }

    if (props.ewpType === 'JC' && data.activity_schedule) {
      const schedule = data.activity_schedule
      if (Array.isArray(schedule)) {
        
        const formatTime = (t) => {
          if (!t) return ''
          if (t.includes('T')) return t.slice(11, 16)
          return t.slice(0, 5)
        }
        schedule.forEach(sch => {
          const day = sch.day
          if (day && activitySchedule[day]) {
            activitySchedule[day].date = (sch.date || '').slice(0, 10)
            activitySchedule[day].startTime = formatTime(sch.startTime || sch.start_time)
            activitySchedule[day].endTime = formatTime(sch.endTime || sch.end_time)
          }
        })
      } else {
        
        const formatTime = (t) => {
          if (!t) return ''
          if (t.includes('T')) return t.slice(11, 16)
          return t.slice(0, 5)
        }
        Object.keys(schedule).forEach(day => {
          if (activitySchedule[day]) {
            activitySchedule[day].date = (schedule[day].date || '').slice(0, 10)
            activitySchedule[day].startTime = formatTime(schedule[day].startTime || schedule[day].start_time)
            activitySchedule[day].endTime = formatTime(schedule[day].endTime || schedule[day].end_time)
          }
        })
      }
    }
  } catch (err) {
    console.error('Failed to fetch EWP submission', err)
  }
}

const fetchToken = async () => {
  try {
    if (props.mode === 'EAS') {
      const { unifiedService } = await import('@/services/unifiedService')
      const res = await unifiedService.getFormToken()
      if (res && res.token) _formToken.value = res.token
    } else {
      const res = await ewpService.getFormToken()
      if (res && res.token) _formToken.value = res.token
    }
  } catch (e) {
    console.warn('Failed to fetch token', e)
  }
}

const startCountdown = () => {
  countdown.value = 10
  const timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) clearInterval(timer)
  }, 1000)
}

watch(() => props.easData, (newVal) => {
    if (props.mode === 'EAS' && newVal) {
        syncFromEAS()
    }
}, { deep: true })

const syncFromEAS = () => {
  if (props.easData) {
    formData.requestDate    = props.easData.requestDate || ''
    formData.company        = props.easData.company || ''
    formData.picName        = props.easData.picName || ''
    formData.email          = props.easData.email || ''
    formData.phone          = props.easData.phone || ''
  }
}

const updateWorkerRows = () => {
  const num = Math.max(1, formData.numWorkers)
  if (num < workerRows.value.length) {
    workerRows.value = workerRows.value.slice(0, num)
  } else if (num > workerRows.value.length) {
    for (let i = workerRows.value.length; i < num; i++) {
      workerRows.value.push({ name: '', idCard: '', phone: '' })
    }
  }
}

const addWorkerRow = () => {
  workerRows.value.push({ name: '', idCard: '', phone: '' })
  formData.numWorkers = workerRows.value.length
}

const removeWorkerRow = (index) => {
  if (workerRows.value.length > 1) {
    workerRows.value.splice(index, 1)
    formData.numWorkers = workerRows.value.length
  }
}

const capitalizeDay = (day) => {
  return day.charAt(0).toUpperCase() + day.slice(1)
}

const onValidSubmit = async (values) => {
  try {
    
    if (props.mode !== 'EAS' && !preferenceStore.channel) {
      const { value: source } = await Swal.fire({
        title: '',
        html: `
          <p style="margin-bottom: 25px; font-family: 'Inter', sans-serif !important; font-size: 1.3rem; color: #475569; font-weight: 400;">
            You accessed the raw link. Please select the source of this link:
          </p>
          <div style="display: flex; justify-content: center; gap: 40px; margin: 25px 0; font-family: 'Inter', sans-serif !important;">
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Whatsapp" checked style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fab fa-whatsapp" style="color: #25D366; font-size: 1.6rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Whatsapp</span>
            </label>
            <label style="display: flex; align-items: center; gap: 6px; cursor: pointer;">
              <input type="radio" name="source" value="Email" style="width: 18px; height: 18px; cursor: pointer; accent-color: #004999;" />
              <i class="fas fa-envelope" style="color: #ea4335; font-size: 1.4rem;"></i>
              <span style="font-weight: 500; color: #334155; font-size: 1.3rem;">Email</span>
            </label>
          </div>
        `,
        icon: 'question',
        iconColor: '#eab308',
        showCancelButton: true,
        confirmButtonText: 'Continue',
        cancelButtonText: 'Cancel',
        confirmButtonColor: '#004999',
        cancelButtonColor: '#dc2626',
        reverseButtons: true,
        width: '550px',
        padding: '1.5rem 1rem',
        customClass: {
          popup: 'admin-confirm-popup',
          confirmButton: 'premium-swal-confirm-button',
          cancelButton: 'premium-swal-confirm-button'
        },
        preConfirm: () => {
          const selected = document.querySelector('input[name="source"]:checked');
          if (!selected) {
            Swal.showValidationMessage('Please select a source');
            return false;
          }
          return selected.value;
        }
      });

      if (source) {
        preferenceStore.setChannel(source);
      } else {
        return; 
      }
    }

    showLoading('Submitting EWP Form...')

    
    const { _clearLocalStorage: cLocal, workCategory, workAreaCategory, ...restVals } = values

    const ewpPayload = {
      _formToken: _formToken.value,
      type: props.ewpType, 
      ewpType: props.ewpType, 
      numWorkers: formData.numWorkers,
      form: preferenceStore.channel || '',
      ...restVals,

      ...(props.mode === 'EAS' ? {
        requestDate: formData.requestDate,
        company: formData.company,
        picName: formData.picName,
        email: formData.email,
        phone: formData.phone,
        subjectRequest: formData.subjectRequest
      } : {}),

      category: (() => {
        let cat = formData.category === 'Other' ? formData.otherCategory : formData.category;
        if (formData.workCategory) {
          cat = `${cat} - ${formData.workCategory}`;
        }
        return cat;
      })(),
      workArea: (() => {
        if (formData.workAreaCategory === 'Other Area') {
          return formData.workArea;
        }
        return formData.workAreaCategory;
      })(),
      startDate: formData.startDate,
      endDate: formData.endDate,
      floor: formData.floor,
      workers: workerRows.value,
    }

    if (props.ewpType === 'JC') {
      ewpPayload.activitySchedule = activitySchedule
    }

    if (props.mode === 'EAS') {
      const { unifiedService } = await import('@/services/unifiedService')
      
      try {
        const _res = await unifiedService.getFormToken()
        if (_res && _res.token) _formToken.value = _res.token
      } catch (e) {
        console.warn('Token fetch for EWP continuous failed', e);
      }

      const payloadWithoutToken = { ...ewpPayload }
      delete payloadWithoutToken._formToken

      const payload = {
        _formToken: _formToken.value,
        easData: null,
        ewpData: payloadWithoutToken
      }
      
      let res
      if (props.loadId) {
        res = await unifiedService.update(props.loadId, payload)
      } else if (props.groupRef) {
        payload.group_ref = props.groupRef
        payload.easData = null
        res = await unifiedService.submit(payload)
      } else {
        res = await unifiedService.submit(payload)
      }

      closeAlert()
      const result = await Swal.fire({
        icon: 'success',
        title: 'All Forms Submitted!',
        text: 'Both your EAS and EWP forms have been submitted.',
        showDenyButton: true,
        confirmButtonText: 'Dashboard',
        denyButtonText: 'Home Page',
        confirmButtonColor: '#004999',
        denyButtonColor: '#28a745',
        allowOutsideClick: false
      })

      clearLocalStorage()
      handleReset()
      emit('ewp-submit', ewpPayload)

      if (result.isConfirmed) {
        router.push('/visitor/submissions')
      } else {
        router.push('/type-form')
      }
      return
    }

    if (props.loadId && props.mode !== 'EAS') {
      const { default: adminService } = await import('@/services/adminService')
      await adminService.updateSubmission('EWP', props.loadId, ewpPayload)
    } else if (props.mode !== 'EAS') {
      await ewpService.submit(ewpPayload)
    }

    closeAlert()
    
    const result = await Swal.fire({
      icon: 'success',
      title: 'Success!',
      text: `EWP-${props.ewpType} Form submitted successfully!`,
      showDenyButton: true,
      confirmButtonText: 'Dashboard',
      denyButtonText: 'Home Page',
      confirmButtonColor: '#004999',
      denyButtonColor: '#28a745',
      allowOutsideClick: false
    });

    if (formData._clearLocalStorage) {
      formData._clearLocalStorage()
    }

    preferenceStore.clearChannel()

    handleReset()

    emit('ewp-submit', ewpPayload)

    if (result.isConfirmed) {
      router.push('/visitor/submissions')
    } else {
      router.push('/type-form')
    }

  } catch (error) {
    closeAlert()
    console.error(error)
    const errorMsg = error.formattedMessage || 'Failed to submit form'
    await showError('Submission Failed', errorMsg)
  }
}

const handleReset = async () => {
  const today = new Date().toISOString().split('T')[0]

  const emptyFormData = {
    requestDate: today,
    company: '',
    picName: '',
    email: '',
    phone: '',
    vendor: '',
    category: '',
    otherCategory: '',
    workCategory: '',
    otherWorkCategory: '',
    workDetail: '',
    numWorkers: 1,
    floor: '',
    workAreaCategory: '',
    workArea: '',
    location: props.ewpType === 'JC' ? 'JC1 Cibitung' : '',
    startDate: today,
    endDate: '',
  };

  Object.assign(formData, emptyFormData);

  if (props.ewpType === 'ID') {
    const endDate = new Date()
    endDate.setDate(endDate.getDate() + 3)
    formData.endDate = endDate.toISOString().split('T')[0]
  } else {
    const todayObj = new Date()
    const weekLater = new Date(todayObj)
    weekLater.setDate(todayObj.getDate() + 7)
    formData.endDate = weekLater.toISOString().split('T')[0]

    days.forEach((day, index) => {
      const nextDate = new Date(todayObj)
      nextDate.setDate(todayObj.getDate() + index)
      activitySchedule[day].date = nextDate.toISOString().split('T')[0]
      activitySchedule[day].startTime = '09:00'
      activitySchedule[day].endTime = '17:00'
    })
  }

  workerRows.value = [{ name: '', idCard: '', phone: '' }]

  if (formRef.value) {
    formRef.value.resetForm({
      values: emptyFormData
    })
    
    if (formRef.value.$el) {
      formRef.value.$el.reset()
    }
  }
  if (formData._clearLocalStorage) {
    formData._clearLocalStorage()
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
}

const onInvalidSubmit = () => {
  showValidationError('Validation Error', 'Please complete your data in the form')

  setTimeout(() => {
    const errorElement = document.querySelector('.error-text, .is-invalid')
    if (errorElement) {
      errorElement.scrollIntoView({ behavior: 'smooth', block: 'center' })

      const input = errorElement.parentElement.querySelector('input, select, textarea')
      if (input) input.focus()
    }
  }, 100)
}

const getFormData = () => {
  
  const data = {
    type: props.ewpType, 
    ewpType: props.ewpType, 
    requestDate: formData.requestDate,
    company: formData.company,
    picName: formData.picName,
    email: formData.email,
    phone: formData.phone,
    subjectRequest: formData.subjectRequest,
    vendor: formData.vendor,
    category: (() => {
      let cat = formData.category === 'Other' ? formData.otherCategory : formData.category;
      if (formData.workCategory) {
        cat = `${cat} - ${formData.workCategory}`;
      }
      return cat;
    })(),
    otherCategory: formData.otherCategory || '',
    workDetail: formData.workDetail,
    numWorkers: formData.numWorkers,
    floor: formData.floor || '',
    workArea: (() => {
      if (formData.workAreaCategory === 'Other Area') {
        return formData.workArea;
      }
      return formData.workAreaCategory;
    })(),
    location: formData.location,
    startDate: formData.startDate || '',
    endDate: formData.endDate || '',
    workers: workerRows.value.map(w => ({
      name: w.name,
      idCard: w.idCard,
      phone: w.phone || ''
    })),
    form: preferenceStore.channel || ''
  };

  if (props.ewpType === 'JC') {
    data.activitySchedule = activitySchedule;
  }

  return data;
}

const validate = async () => {
  if (!formRef.value) return { valid: false, errors: {} }

  const result = await formRef.value.validate()
  if (!result.valid) {
    onInvalidSubmit({ errors: result.errors })
  }
  return result
}

defineExpose({
  getFormData,
  validate,
  reset: handleReset,
  onValidSubmit,
  formData
})

const handleLogout = async () => {
  const result = await  Swal.fire({
    title: '',
    html: `<div style="font-family: 'Inter', sans-serif !important; color: #475569; font-size: 1.3rem; line-height: 1.6; font-weight: 400; margin-top: 10px;">Are you sure you want to end this session?</div>`,
    icon: 'question',
    iconColor: '#eab308',
    showCancelButton: true,
    confirmButtonColor: '#004999',
    cancelButtonColor: '#dc2626',
    confirmButtonText: 'Logout',
    cancelButtonText: 'Cancel',
    reverseButtons: true,
    width: '550px',
    padding: '1.5rem 1rem',
    customClass: {
      popup: 'admin-confirm-popup',
      confirmButton: 'premium-swal-confirm-button',
      cancelButton: 'premium-swal-confirm-button'
    }
  });

  if (result.isConfirmed) {
    showLoading('Logging out...')
    await new Promise(resolve => setTimeout(resolve, 800))
    closeAlert()
    authService.logout()
    router.push('/')
  }
}

</script>

<style scoped>
.form-section-compact {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.section-title-sm {
  font-size: 1.3rem !important;
  margin-bottom: 15px !important;
}

.ewp-wrapper {
  width: 100%;
  max-width: 1300px;
  margin: 0 auto;
  overflow: hidden;
  border: 1px solid #d1d9e6;
  background-color: #ffffff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.15);
  position: relative; 
}

@media (max-width: 768px) {
  .ewp-wrapper {
    border: 1.2px solid rgba(0, 0, 0, 0.08) !important;
    border-radius: 12px;
    box-shadow: 0 4px 15px rgba(0, 0, 0, 0.05) !important;
    width: 100% !important;
    max-width: none;
    margin: 0 auto;
    overflow: hidden;
  }
}

.btn-back-header {
  position: fixed !important; 
  top: 25px; 
  left: 20px;
  display: flex;
  align-items: center;
  gap: 8px;
  background: #f5c518;
  color: #1a1a1a;
  border: none;
  padding: 8px 16px;
  border-radius: 8px;
  font-weight: 700;
  font-size: 0.9rem;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(245, 197, 24, 0.4);
  transition: all 0.2s ease;
  z-index: 20000 !important;
}

.btn-back-header:hover {
  background: #e0b200;
  transform: translateY(-2px);
  box-shadow: 0 6px 16px rgba(245, 197, 24, 0.5);
}

@media (max-width: 768px) {
  .btn-back-header {
    padding: 6px 10px;
    font-size: 0.75rem;
    gap: 6px;
    border-radius: 6px;
    top: 12px;
    left: 12px;
  }
}



.header {
  background: linear-gradient(135deg, #0056b3 0%, #003d82 100%);
  color: white;
  padding: 25px 30px;
  text-align: center;
  border-bottom: 5px solid #ffcc00;
  position: relative;
}

.logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.logo-img {
  height: 60px;
  width: auto;
  object-fit: contain;
}

.header h1 {
  font-size: 28px;
  margin-bottom: 5px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.header-subtitle {
  font-size: 0.95rem;
  opacity: 0.9;
}

.form-container {
  padding: 30px;
}

.alert {
  padding: 12px 15px;
  border-radius: 6px;
  margin-bottom: 20px;
  font-weight: 500;
}

.alert.success {
  background-color: #d4edda;
  color: #155724;
  border: 1px solid #c3e6cb;
}

.alert.error {
  background-color: #f8d7da;
  color: #721c24;
  border: 1px solid #f5c6cb;
}

.form-section {
  margin-bottom: 0;
  padding-bottom: 5px;
  border-bottom: 1px solid #f1f5f9;
}

.form-section:last-of-type {
  border-bottom: none;
}

.section-title {
  font-size: 1.3rem;
  color: #0056b3;
  margin-bottom: 8px;
  padding-bottom: 2px;
  border-bottom: 1px solid #eaeaea;
  display: flex;
  align-items: center;
  font-weight: 600;
}

.section-title i {
  margin-right: 10px;
  background: #eef5ff;
  padding: 8px;
  border-radius: 50%;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #0056b3;
  flex-shrink: 0;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  margin: 0 -10px 5px;
}

.form-group {
  flex: 1 1 0%;
  padding: 0 10px;
  margin-bottom: 10px;
  min-width: 0;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #444;
  font-size: 0.95rem;
}

.required::after {
  content: ' *';
  color: #e53935;
}

input,
select,
textarea {
  width: 100%;
  padding: 12px 15px;
  border: 1px solid #ddd;
  border-radius: 6px;
  font-size: 1rem;
  transition: all 0.3s;
  font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
}

input:focus,
select:focus,
textarea:focus {
  outline: none;
  border-color: #0056b3;
  box-shadow: 0 0 0 2px rgba(0, 86, 179, 0.2);
}

.category-options,
.checkbox-group {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 15px 20px;
  margin-top: 10px;
}

@media (max-width: 900px) {
  .category-options,
  .checkbox-group {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 600px) {
  .category-options,
  .checkbox-group {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 12px 10px !important;
    margin-bottom: 15px !important;
  }
  .category-option,
  .checkbox-item {
    font-size: 0.78rem !important;
    align-items: flex-start !important;
    gap: 8px !important;
    display: flex !important;
  }
  .category-option input,
  .checkbox-item input,
  .category-option .Field,
  .checkbox-item .Field {
    flex-shrink: 0 !important;
    margin-top: 3px !important;
  }
  .category-option span,
  .checkbox-item span {
    flex: 1 !important;
    text-align: left !important;
    line-height: 1.3 !important;
  }
  .data-center-options {
    grid-template-columns: 1fr 1fr !important;
    gap: 8px;
    margin-bottom: 15px !important;
  }
  .data-center-option {
    padding: 8px 10px !important;
    font-size: 0.8rem;
  }
}

.category-option,
.checkbox-item {
  display: flex;
  align-items: center;
  cursor: pointer;
  margin-bottom: 0;
  font-weight: 400 !important;
  min-width: 0;
}

.category-option input,
.checkbox-item input {
  width: auto;
  margin-right: 8px;
  cursor: pointer;
}

.category-option span,
.checkbox-item span {
  cursor: pointer;
}

.other-input {
  margin-top: 10px;
}

.other-input input {
  width: 100%;
}

.data-center-options {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.data-center-option,
.data-center-option-single {
  display: flex;
  align-items: center;
  padding: 12px 15px;
  background-color: #eef5ff;
  border-radius: 6px;
  border: 1px solid #d1d9e6;
  cursor: pointer;
  margin-bottom: 0;
  font-weight: 400 !important;
}

.data-center-option input,
.data-center-option-single input {
  width: auto;
  margin-right: 10px;
  cursor: pointer;
}

.data-center-option span,
.data-center-option-single span {
  cursor: pointer;
}

.date-range-container {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-top: 10px;
}

.date-range-item {
  flex: 1 1 auto;
  min-width: 150px;
}

.date-range-item label {
  display: block;
  margin-bottom: 8px;
  font-weight: 600;
  color: #444;
}

.workers-list-id {
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin-bottom: 10px;
}

.activity-table,
.workers-table {
  width: 100%;
  min-width: 500px; 
  border-collapse: collapse;
  margin-top: 10px;
  box-shadow: 0 2px 5px rgba(0, 0, 0, 0.05);
}

.activity-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 700px;
}

.workers-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 600px;
}

.activity-table th,
.workers-table th {
  background-color: #f1f5fd;
  padding: 12px 15px;
  text-align: left;
  font-weight: 600;
  color: #0056b3;
  border-bottom: 2px solid #d1d9e6;
  white-space: nowrap;
}

.activity-table td,
.workers-table td {
  padding: 12px 15px;
  border-bottom: 1px solid #eaeaea;
}

.activity-table tr:hover,
.workers-table tr:hover {
  background-color: #f9f9f9;
}

.day-name {
  font-weight: 600;
  color: #444;
  min-width: 80px;
}

.time-input {
  width: 100%;
}

.worker-row {
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 6px;
  margin-bottom: 15px;
  border: 1px solid #e0e0e0;
}

.worker-row .form-group {
  flex: 1 0 150px;
}

.button-group-worker {
  display: flex;
  align-items: flex-end;
}

.btn {
  padding: 12px 28px;
  border: none;
  border-radius: 6px;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  font-size: 1.2rem;
}

.btn-primary {
  background-color: #28a745;
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background-color: #145c22 !important;
}

.btn-secondary {
  background-color: #eab308;
  color: white;
  border: none;
}

.btn-secondary:hover {
  background-color: #ca8a04 !important;
  box-shadow: 0 4px 12px rgba(234, 179, 8, 0.3);
}

.btn-logout {
  background-color: #dc2626;
  color: white;
}

.btn-logout:hover {
  background-color: #b91c1c !important;
  box-shadow: 0 4px 12px rgba(220, 38, 38, 0.3);
}

.btn-add {
  background-color: #28a745;
  color: white;
  padding: 10px 20px;
  border-radius: 6px;
}

.btn-add:hover {
  background-color: #145c22 !important;
}

.btn-remove {
  background-color: #dc3545;
  color: white;
  padding: 8px 12px;
  font-size: 0.85rem;
}

.btn-remove:hover:not(:disabled) {
  background-color: #c82333;
}

.btn-remove:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-trash-table {
  background-color: transparent;
  color: #dc3545;
  border: none;
  cursor: pointer;
  padding: 8px;
  width: 38px;
  height: 38px;
  font-size: 1.2rem;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto;
  border-radius: 50%;
}

.btn-trash-table:hover:not(:disabled) {
  background-color: #fff1f0;
  color: #c82333;
}

.btn-trash-table:disabled {
  color: #ccc;
  cursor: not-allowed;
  background-color: transparent;
}

.form-footer {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  gap: 12px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eaeaea;
  flex-wrap: wrap;
}

.form-footer .btn {
  flex: 0 0 auto;
  min-width: 120px;
  text-align: center;
  font-size: 1.15rem;
}

@media (min-width: 769px) {
  .work-category-options {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 15px;
  }
}

.table-responsive {
  width: 100%;
  overflow-x: auto;
  -webkit-overflow-scrolling: touch;
  margin-bottom: 1rem;
}

.table-scroll-hint {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 8px;
  animation: fadeIn 0.5s ease;
}

.table-scroll-hint span {
  font-size: 0.75rem;
  color: #004999;
  background: #edf2f7;
  padding: 4px 10px;
  border-radius: 20px;
  display: flex;
  align-items: center;
  gap: 5px;
  border: 1px solid #cbd5e0;
}

@media (max-width: 768px) {
  .form-group {
    margin-bottom: 15px !important;
    width: 100% !important;
    flex: 1 0 100% !important;
    box-sizing: border-box !important;
  }
  .form-container {
    padding: 15px;
  }
  .header h1 {
    font-size: 1.15rem !important; 
    line-height: 1.3;
    padding: 0 40px;
  }
  .header-subtitle {
    font-size: 0.8rem !important;
    padding: 0 10px;
  }
  .logo-img {
    height: 45px;
  }
   .section-title {
     font-size: 1rem !important; 
     padding-bottom: 5px;
     margin-top: 20px !important;
   }
  .section-title i {
    width: 25px;
    height: 25px;
    font-size: 0.8rem;
    margin-right: 8px;
  }
  .form-group label {
    font-size: 0.8rem !important; 
    margin-bottom: 4px;
  }
  input,
  select,
  textarea {
    font-size: 0.85rem !important; 
    padding: 10px 12px !important;
  }
  .form-footer {
    display: flex;
    flex-direction: row;
    justify-content: center;
    align-items: center;
    gap: 8px;
    margin-top: 20px;
    padding-top: 15px;
  }
  .form-footer .btn {
    flex: 1 1 auto !important;
    min-width: 90px !important;
    max-width: 150px !important;
    padding: 10px 14px;
    font-size: 0.85rem;
    white-space: nowrap;
    text-align: center;
  }

  .btn-add {
    padding: 8px 14px;
    font-size: 0.8rem;
  }

  .workers-table th, 
  .workers-table td {
    padding: 10px 8px; 
    font-size: 0.8rem;
  }

  .workers-table th {
    white-space: normal; 
  }

  .floating-nav {
    bottom: 80px;
    right: 15px;
    gap: 10px;
  }
  .nav-btn {
    width: 38px;
    height: 38px;
    font-size: 16px;
  }
}

@media (max-width: 480px) {
  .header h1 {
    font-size: 1.3rem;
  }
  .category-options {
    display: grid !important;
    grid-template-columns: repeat(3, 1fr) !important;
    gap: 10px 8px !important;
  }
}

.info-text {
  font-size: 0.85rem;
  color: #666;
  margin-top: 5px;
  width: 100%;
  max-width: none;
  line-height: 1.4;
}

@media (max-width: 600px) {
  .info-text {
    width: 100% !important;
    max-width: none !important;
    display: block !important;
  }
}

.form-group.full-width {
  flex-basis: 100%;
}
.error-text {
  color: #e53935;
  font-size: 0.85rem;
  margin-top: 4px;
}

.duplicate-block {
  margin-bottom: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #eaeaea;
}

.phone-guidance {
  font-size: 0.8rem;
  color: #6c757d;
  font-weight: 500;
  margin-left: 5px;
}

.ex-thin {
  font-weight: 300;
  color: #999;
}
</style>
