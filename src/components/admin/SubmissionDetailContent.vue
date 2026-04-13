<template>
  <div v-if="submission" :class="['submission-detail-content', (submission.status || '').toLowerCase()]">

    <div class="header-actions">
      <div class="header-left">
        <h3 class="header-submission-id">
          {{ submission.submissionId || (type + '-' + id) }}
          <span v-if="type === 'EAS' && submission.ewp_data" class="id-linked-tag">
            &nbsp;·&nbsp; {{ t.linkedEWP }}
          </span>
        </h3>
        <div class="header-subject-area">
          <div v-if="submission.subject_request" class="header-subject-value">
            {{ submission.subject_request }}
          </div>
          <div v-else class="header-subject-warning">
            <i class="fas fa-exclamation-triangle"></i> Subject Request Empty
          </div>
          <p class="header-type-subtitle">
            <span v-if="type === 'EAS' && submission.ewp_data">EAS &amp; EWP Integrated</span>
            <span v-else>{{ type }} Request</span>
            &nbsp;·&nbsp; #{{ id }}
          </p>
        </div>
      </div>
      <div class="header-right">
        <button v-if="submission.public_id || submission.group_ref || submission.uuid" 
                @click="copyPublicLink" 
                class="btn-copy-link" 
                :title="t.btnCopyLink">
          <i class="fas fa-link"></i> {{ t.btnCopyLink }}
        </button>
      </div>
    </div>

    <div v-if="type === 'EAS'" :class="['form-block', 'eas-block', submission.status]">

      <div class="block-header">
        <div class="block-header-left">
          <div class="block-icon eas-icon">
            <i :class="submission.ewp_data ? 'fas fa-people-carry' : 'fas fa-file-signature'"></i>
          </div>
          <div>
            <div class="block-title">{{ t.blockTitleEAS }}</div>
            <div class="block-meta">
              <span><i class="fa-regular fa-calendar"></i> {{ t.submitted }}: {{ formatDate(submission.created_at) }}</span>
              <span><i class="fas fa-location-dot"></i> {{ formatLocation(submission.data_center) }}</span>
              <span><i class="fa-regular fa-user"></i> {{ t.by }}: {{ submission.pic_name || '-' }}</span>
            </div>
          </div>
        </div>
        <span v-if="!hideStatus" :class="['status-pill', submission.status]">
          <i :class="statusIcon(submission.status)"></i>
          {{ statusLabel(submission.status) }}
        </span>
      </div>

      <div class="block-grid" :style="hideLogs ? 'grid-template-columns: 1fr;' : ''">
        <div class="block-left">

          <div class="info-card">
            <div class="info-card-header">{{ t.secRequester }}</div>
            <div class="info-grid-2">
              <div class="info-item">
                <div class="info-label"><i class="fa-regular fa-calendar-check"></i> {{ t.labelRequestDate }}</div>
                <div class="info-value bold">{{ formatDate(submission.created_at) }}</div>
              </div>
              <div class="info-item">
                <div class="info-label"><i class="fa-regular fa-building"></i> {{ t.labelCompany }}</div>
                <div class="info-value bold">{{ submission.company || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label"><i class="fa-regular fa-user"></i> {{ t.labelPicName }}</div>
                <div class="info-value bold">{{ submission.pic_name || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label"><i class="fa-regular fa-envelope"></i> {{ t.labelEmail }}</div>
                <div class="info-value">{{ submission.email || '-' }}</div>
              </div>
              <div class="info-item">
                <div class="info-label"><i class="fa-solid fa-phone"></i> {{ t.labelPhone }}</div>
                <div class="info-value">
                  {{ maskValue(submission.phone, 'phone') }}
                  <button v-if="!isPrivileged && submission.phone && submission.phone !== '-'" 
                          @click="showSensitive = !showSensitive" 
                          class="btn-inline-toggle"
                          :title="showSensitive ? t.maskHide : t.maskShow">
                    <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                  </button>
                </div>
              </div>
              <div class="info-item">
                <div class="info-label"><i class="fas fa-map-pin"></i> {{ t.labelArea }}</div>
                <div class="info-value">{{ submission.working_area || '-' }}</div>
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-header">{{ t.secDCActivity }}</div>
            <div class="info-grid-2">
              <div class="info-item">
                <div class="info-label">{{ t.labelDCLoc }}</div>
                <div class="info-value bold">{{ formatLocation(submission.data_center) }}</div>
              </div>
              <div class="info-item">
                <div class="info-label">{{ t.labelPeriod }}</div>
                <div class="info-value bold">
                  {{ formatDate(submission.start_date) }} – {{ formatDate(submission.end_date) }}
                </div>
              </div>
            </div>
            <div v-if="submission.workers" class="info-item mt-item">
              <div class="info-label">{{ t.labelWorkers }}</div>
              <div class="info-value pre-wrap">{{ submission.workers }}</div>
            </div>
          </div>

          <div v-if="submission.equipment_details && submission.equipment_details.length" class="info-card">
            <div class="info-card-header">{{ t.secEquipment }}</div>
            <div class="table-responsive">
              <table class="detail-table wide-table">
                <thead>
                  <tr>
                    <th>{{ t.colNo }}</th>
                    <th>{{ t.colEquipmentName }}</th>
                    <th>{{ t.colType }}</th>
                    <th>{{ t.colInOut }}</th>
                    <th>{{ t.labelPower }}</th>
                    <th>{{ t.labelHeat }}</th>
                    <th>{{ t.labelWeight }}</th>
                    <th>{{ t.labelDimension }}</th>
                    <th>{{ t.colPhase }}</th>
                    <th>{{ t.labelPowerType }}</th>
                    <th>{{ t.colRedundant }}</th>
                    <th>{{ t.labelRackId }}</th>
                    <th>{{ t.labelFloor }}</th>
                    <th>{{ t.labelProjectName }}</th>
                    <th>{{ t.labelUser }}</th>
                    <th>{{ t.labelVendor }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(eq, idx) in submission.equipment_details" :key="eq.id || idx">
                    <td class="center">{{ idx + 1 }}</td>
                    <td><span class="bold">{{ eq.equipment_name || eq.equipmentName || '-' }}</span></td>
                    <td>
                      <span :class="['mini-badge', (eq.new_existing || eq.newExisting) === 'New' ? 'badge-green' : 'badge-gray']">
                        {{ eq.new_existing || eq.newExisting || '-' }}
                      </span>
                    </td>
                    <td>{{ eq.in_out || eq.inOut || '-' }}</td>
                    <td>{{ eq.power || '-' }}</td>
                    <td>{{ eq.heat || '-' }}</td>
                    <td>{{ eq.weight || '-' }}</td>
                    <td>{{ eq.dimension || '-' }}</td>
                    <td>{{ eq.phase ? 'Phase ' + eq.phase : '-' }}</td>
                    <td>{{ eq.power_type || eq.powerType || '-' }}</td>
                    <td>{{ eq.redundant || '-' }}</td>
                    <td class="bold">{{ eq.rack_id || eq.rackId || '-' }}</td>
                    <td>{{ eq.floor || '-' }}</td>
                    <td class="bold">{{ eq.project_name || eq.projectName || '-' }}</td>
                    <td>{{ eq.user || '-' }}</td>
                    <td>{{ eq.vendor || '-' }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        </div>

        <div v-if="!hideLogs" class="block-right">
          <div class="info-card">
            <div class="info-card-header">{{ t.logTitle }}</div>
            <div class="activity-log">
              <div v-for="log in (submission.activity_logs || [])" :key="log.id" class="activity-item">
                <div :class="['act-icon', log.action]">
                  <i :class="logIcon(log.action)"></i>
                </div>
                <div class="act-content">
                  <div class="act-title">{{ logTitle(log.action) }}</div>
                  <div class="act-time">{{ formatFullDate(log.created_at) }}</div>
                  <div class="act-detail">
                    <div class="log-message">{{ parseLogDetails(log.details)?.message }}</div>
                    <div v-if="parseLogDetails(log.details)?.reason" class="log-reason">{{ t.labelReason }}: {{ parseLogDetails(log.details).reason }}</div>
                    <div v-if="log.users" class="log-author">
                      {{ t.by }} {{ log.users.full_name }} ({{ capitalize(log.users.role) }})
                    </div>
                  </div>
                </div>
              </div>
              <div v-if="!submission.activity_logs?.length" class="empty-logs">
                {{ t.logEmpty || 'No activity recorded yet.' }}
              </div>
            </div>
          </div>

          <div class="info-card">
            <div class="info-card-header">{{ t.easInfo }}</div>
            <div class="info-item"><div class="info-label">{{ t.labelSubmissionId }}</div><div class="info-value bold">{{ submission.submissionId || 'EAS-' + id }}</div></div>
            <div class="info-item mt-item"><div class="info-label">{{ t.secEquipment }}</div>
              <div class="info-value bold">{{ (submission.equipment_details && submission.equipment_details.length) || 0 }} {{ t.labelItems }}</div>
            </div>
            <div class="info-item mt-item"><div class="info-label">{{ t.labelNumWorkers }}</div>
              <div class="info-value bold">{{ (submission.workers || '').split(/,|\n/).filter(s => s.trim().length > 0).length }} {{ t.labelPersons }}</div>
            </div>
            <div v-if="submission.ewp_data" class="info-item mt-item"><div class="info-label">{{ t.linkedEWP }}</div>
              <div class="info-value">✓ {{ t.yes }}</div>
            </div>
          </div>
        </div>
      </div>
      
      <div v-if="showAdminActions" class="section-actions">
        <button class="btn-section-orange" @click="$emit('edit')">
          Edit
        </button>
        <template v-if="submission.status === 'pending'">
          <button class="btn-section-red" @click="handleSectionAction('EAS', submission.id || id, 'rejected', $event)" :disabled="processing">
            Reject
          </button>
          <button class="btn-section-green" @click="handleSectionAction('EAS', submission.id || id, 'approved', $event)" :disabled="processing">
            Approve
          </button>
        </template>
      </div>

    </div>

    <!-- Missing EWP Warning for EAS -->
    <div v-if="type === 'EAS' && !submission.ewp_data" class="missing-ewp-notice">
      <div class="notice-card">
        <div class="notice-icon"><i class="fas fa-exclamation-triangle"></i></div>
        <div class="notice-content">
          <h3>EWP Not Yet Filled</h3>
          <p>The visitor has submitted an EAS request but has not yet completed the linked Extra Working Permit (EWP). You can still process the EAS, but the worker details and activity schedule are currently empty.</p>
        </div>
      </div>
    </div>

    <div v-if="(type === 'EAS') && submission.ewp_data" class="block-separator">
      <span class="separator-label"><i class="fas fa-link"></i> {{ t.ewpLinkedToEAS }}</span>
    </div>

    <div v-if="type === 'EWP' || ((type === 'EAS') && submission.ewp_data)" :class="['form-block', 'ewp-block', type === 'EWP' ? submission.status : submission.ewp_data.status]">

      <template v-if="type === 'EWP'">

        <div class="block-header">
          <div class="block-header-left">
            <div class="block-icon ewp-icon"><i class="fas fa-user"></i></div>
            <div>
              <div class="block-title">
                {{ t.blockTitleEWP }}
              </div>
              <div class="block-meta">
                <span><i class="fa-regular fa-calendar"></i> {{ t.requestTitle }}: {{ formatDate(submission.request_date) }}</span>
                <span><i class="fas fa-location-dot"></i> {{ formatLocation(submission.location) }}</span>
                <span><i class="fa-regular fa-users"></i> {{ submission.num_workers || '-' }} {{ t.labelPersons }}</span>
              </div>
            </div>
          </div>
          <span v-if="!hideStatus" :class="['status-pill', submission.status]">
            <i :class="statusIcon(submission.status)"></i>
            {{ statusLabel(submission.status) }}
          </span>
        </div>

        <div class="block-grid" :style="hideLogs ? 'grid-template-columns: 1fr;' : ''">
          <div class="block-left">

            <div class="info-card">
              <div class="info-card-header">{{ t.secRequester }}</div>
              <div class="info-grid-2">
                <div class="info-item"><div class="info-label"><i class="fa-regular fa-calendar-check"></i> {{ t.labelRequestDate }}</div><div class="info-value bold">{{ formatDate(submission.request_date) }}</div></div>
                <div class="info-item"><div class="info-label"><i class="fa-regular fa-building"></i> {{ t.labelCompany }}</div><div class="info-value bold">{{ submission.company || '-' }}</div></div>
                <div class="info-item"><div class="info-label"><i class="fa-regular fa-user"></i> {{ t.labelPicName }}</div><div class="info-value bold">{{ submission.pic_name || '-' }}</div></div>
                <div class="info-item"><div class="info-label"><i class="fa-regular fa-envelope"></i> {{ t.labelEmail }}</div><div class="info-value">{{ submission.email || '-' }}</div></div>
                <div class="info-item">
                  <div class="info-label"><i class="fa-solid fa-phone"></i> {{ t.labelPhone }}</div>
                  <div class="info-value">
                    {{ maskValue(submission.phone, 'phone') }}
                    <button v-if="!isPrivileged && submission.phone && submission.phone !== '-'" 
                            @click="showSensitive = !showSensitive" 
                            class="btn-inline-toggle"
                            :title="showSensitive ? t.maskHide : t.maskShow">
                      <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                    </button>
                  </div>
                </div>
                <div class="info-item"><div class="info-label"><i class="fa-solid fa-truck-fast"></i> {{ t.labelVendorContractor }}</div><div class="info-value bold">{{ submission.vendor || '-' }}</div></div>
              </div>
            </div>

            <div class="info-card">
              <div class="info-card-header">{{ t.secWorking }}</div>
              <div class="info-grid-2">
                <div class="info-item"><div class="info-label">{{ t.labelCategory }}</div><div class="info-value bold">{{ submission.category === 'Other' ? (submission.other_category || 'Other') : (submission.category || '-') }}</div></div>
                <div class="info-item"><div class="info-label">{{ t.labelNumWorkers }}</div><div class="info-value bold">{{ submission.num_workers || '-' }}</div></div>
                <div class="info-item"><div class="info-label">{{ t.labelFloor }}</div><div class="info-value">{{ submission.floor || '-' }}</div></div>
                <div class="info-item">
                  <div class="info-label">{{ t.labelLoc }}</div>
                  <div class="info-value bold">{{ submission.work_area || submission.working_area || '-' }}</div>
                </div>
                <div class="info-item"><div class="info-label">{{ t.labelDCLoc }}</div><div class="info-value bold">{{ formatLocation(submission.location) }}</div></div>
                <div v-if="(submission.ewp_type || submission.ewpType) === 'ID'" class="info-item">
                  <div class="info-label">{{ t.labelPeriod }}</div>
                  <div class="info-value bold">{{ formatDate(submission.start_date) }} – {{ formatDate(submission.end_date) }}</div>
                </div>
              </div>
              <div class="info-item mt-item">
                <div class="info-label">{{ t.labelWorkDetail }}</div>
                <div class="info-value pre-wrap">{{ submission.work_detail || '-' }}</div>
              </div>
            </div>

            <div v-if="(submission.ewp_type || submission.ewpType) === 'JC' && submission.activity_schedule" class="info-card">
              <div class="info-card-header">{{ t.secSchedule }} {{ t.labelMax7Days }}</div>
              <table class="detail-table">
                <thead><tr><th>{{ t.colNo }}</th><th>{{ t.colDay }}</th><th>{{ t.colDate }}</th><th>{{ t.colStartHour }}</th><th>{{ t.colEndHour }}</th></tr></thead>
                <tbody>
                  <tr v-for="(sch, day, idx) in submission.activity_schedule" :key="day">
                    <td>{{ idx + 1 }}</td>
                    <td>{{ capitalize(day) }}</td>
                    <td>{{ formatDate(sch.date) }}</td>
                    <td>{{ formatTime(sch.startTime) }}</td>
                    <td>{{ formatTime(sch.endTime) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div v-if="submission.workers && submission.workers.length" class="info-card">
              <div class="info-card-header">{{ t.secWorkers }}</div>
              <table class="detail-table">
                <thead>
                  <tr>
                    <th>No</th><th>{{ t.colName }}</th><th>{{ t.colId }}</th>
                    <th v-if="(submission.ewp_type || submission.ewpType) === 'JC'">{{ t.labelPhone }}</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(w, i) in submission.workers" :key="i">
                    <td>{{ i + 1 }}</td>
                    <td class="bold">{{ w.worker_name || w.name || '-' }}</td>
                    <td>
                      {{ maskValue(w.id_card || w.idCard, 'nik') }}
                      <button v-if="!isPrivileged && (w.id_card || w.idCard)" 
                              @click="showSensitive = !showSensitive" 
                              class="btn-inline-toggle"
                              :title="showSensitive ? t.maskHide : t.maskShow">
                        <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                      </button>
                    </td>
                    <td v-if="(submission.ewp_type || submission.ewpType) === 'JC'">
                      {{ maskValue(w.phone, 'phone') }}
                      <button v-if="!isPrivileged && w.phone" 
                              @click="showSensitive = !showSensitive" 
                              class="btn-inline-toggle"
                              :title="showSensitive ? t.maskHide : t.maskShow">
                        <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                      </button>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div v-if="!hideLogs" class="block-right">
            <div class="info-card">
              <div class="info-card-header">{{ t.logTitle }}</div>
              <div class="activity-log">
                <div v-for="log in (submission.activity_logs || [])" :key="log.id" class="activity-item">
                  <div :class="['act-icon', log.action]">
                    <i :class="logIcon(log.action)"></i>
                  </div>
                  <div class="act-content">
                    <div class="act-title">{{ logTitle(log.action) }}</div>
                    <div class="act-time">{{ formatFullDate(log.created_at) }}</div>
                    <div class="act-detail">
                      <div class="log-message">{{ parseLogDetails(log.details)?.message }}</div>
                      <div v-if="parseLogDetails(log.details)?.reason" class="log-reason">{{ t.labelReason }}: {{ parseLogDetails(log.details).reason }}</div>
                      <div v-if="log.users" class="log-author">
                        {{ t.by }} {{ log.users.full_name }} ({{ capitalize(log.users.role) }})
                      </div>
                    </div>
                  </div>
                </div>
                <div v-if="!submission.activity_logs?.length" class="empty-logs">
                  {{ t.logEmpty || 'No activity recorded yet.' }}
                </div>
              </div>
            </div>

            <div class="info-card">
              <div class="info-card-header">{{ t.ewpInfo }}</div>
              <div class="info-item"><div class="info-label">{{ t.labelRequestId }}</div><div class="info-value bold">{{ submission.submissionId || 'EWP-' + id }}</div></div>
              <div class="info-item mt-item"><div class="info-label">{{ t.labelEWPType }}</div><div class="info-value bold">{{ ewpTypeLabel(submission.ewp_type || submission.ewpType) }}</div></div>
              <div v-if="!hideStatus" class="info-item mt-item"><div class="info-label">{{ t.labelStatus }}</div>
                <div class="info-value"><span :class="['mini-status', submission.status]">{{ statusLabel(submission.status) }}</span></div>
              </div>
              <div class="info-item mt-item"><div class="info-label">{{ t.labelSubmittedDate }}</div><div class="info-value">{{ formatDate(submission.created_at || submission.request_date) }}</div></div>
            </div>
          </div>
        </div>

        <div v-if="showAdminActions" class="section-actions">
          <button class="btn-section-orange" @click="$emit('edit')">
            Edit
          </button>
          <template v-if="submission.status === 'pending'">
            <button class="btn-section-red" @click="handleSectionAction('EWP', submission.id || id, 'rejected', $event)" :disabled="processing">
              Reject
            </button>
            <button class="btn-section-green" @click="handleSectionAction('EWP', submission.id || id, 'approved', $event)" :disabled="processing">
              Approve
            </button>
          </template>
        </div>

      </template>

      <template v-else-if="(type === 'EAS') && submission.ewp_data">
        <div class="block-header">
          <div class="block-header-left">
            <div class="block-icon ewp-icon"><i class="fas fa-user"></i></div>
            <div>
              <div class="block-title">
                {{ t.blockTitleEWP }}
              </div>
              <div class="block-meta">
                <span><i class="fa-regular fa-calendar"></i> {{ t.requestTitle }}: {{ formatDate(submission.ewp_data.request_date) }}</span>
                <span><i class="fas fa-location-dot"></i> {{ formatLocation(submission.ewp_data.location) }}</span>
                <span><i class="fa-regular fa-users"></i> {{ submission.ewp_data.num_workers || '-' }} {{ t.labelWorkers }}</span>
              </div>
            </div>
          </div>
          <span v-if="!hideStatus" :class="['status-pill', submission.ewp_data.status]">
            <i :class="statusIcon(submission.ewp_data.status)"></i>
            {{ statusLabel(submission.ewp_data.status) }}
          </span>
        </div>

        <div class="block-grid" :style="hideLogs ? 'grid-template-columns: 1fr;' : ''">
          <div class="block-left">

            <div class="info-card">
              <div class="info-card-header">{{ t.secWorking }}</div>
              <div class="info-grid-2">
                <div class="info-item"><div class="info-label">{{ t.labelVendorContractor }}</div><div class="info-value bold">{{ submission.ewp_data.vendor || submission.vendor || '-' }}</div></div>
                <div class="info-item"><div class="info-label">{{ t.labelCategory }}</div><div class="info-value bold">{{ submission.ewp_data.category === 'Other' ? (submission.ewp_data.other_category || 'Other') : (submission.ewp_data.category || '-') }}</div></div>
                <div class="info-item"><div class="info-label">{{ t.labelNumWorkers }}</div><div class="info-value bold">{{ submission.ewp_data.num_workers || '-' }}</div></div>
                <div class="info-item"><div class="info-label">{{ t.labelFloor }}</div><div class="info-value bold">{{ submission.ewp_data.floor || '-' }}</div></div>
                <div class="info-item">
                  <div class="info-label">{{ t.labelArea }}</div>
                  <div class="info-value bold">{{ submission.ewp_data.work_area || '-' }}</div>
                </div>
                <div class="info-item"><div class="info-label">{{ t.labelDCLoc }}</div><div class="info-value bold">{{ formatLocation(submission.ewp_data.location) }}</div></div>
              </div>
              <div class="info-item mt-item">
                <div class="info-label">{{ t.labelWorkDetail }}</div>
                <div class="info-value pre-wrap">{{ submission.ewp_data.work_detail || '-' }}</div>
              </div>
            </div>

            <div v-if="(submission.ewp_data.type || submission.ewp_data.ewp_type || submission.ewp_data.ewpType) === 'JC' && submission.ewp_data.activity_schedule" class="info-card">
              <div class="info-card-header">{{ t.secSchedule }}</div>
              <div class="table-responsive">
                <table class="detail-table">
                  <thead><tr><th>{{ t.colNo }}</th><th>{{ t.colDay }}</th><th>{{ t.colDate }}</th><th>{{ t.colStartHour }}</th><th>{{ t.colEndHour }}</th></tr></thead>
                  <tbody>
                    <template v-if="Array.isArray(submission.ewp_data.activity_schedule)">
                      <tr v-for="(sch, idx) in submission.ewp_data.activity_schedule" :key="sch.id || idx">
                        <td>{{ idx + 1 }}</td>
                        <td>{{ capitalize(sch.day || '') }}</td>
                        <td>{{ formatDate(sch.date) }}</td>
                        <td>{{ formatTime(sch.startTime || sch.start_time) }}</td>
                        <td>{{ formatTime(sch.endTime || sch.end_time) }}</td>
                      </tr>
                    </template>
                    <template v-else>
                      <tr v-for="(sch, day, idx) in submission.ewp_data.activity_schedule" :key="day">
                        <td>{{ idx + 1 }}</td>
                        <td>{{ capitalize(day) }}</td>
                        <td>{{ formatDate(sch.date) }}</td>
                        <td>{{ formatTime(sch.startTime) }}</td>
                        <td>{{ formatTime(sch.endTime) }}</td>
                      </tr>
                    </template>
                  </tbody>
                </table>
              </div>
            </div>

            <div v-if="(submission.ewp_data.ewp_workers || submission.ewp_data.workers)?.length" class="info-card">
              <div class="info-card-header">{{ t.secWorkers }}</div>
              <div class="table-responsive">
                <table class="detail-table">
                  <thead>
                    <tr>
                      <th>No</th><th>{{ t.colName }}</th><th>{{ t.colId }}</th>
                      <th v-if="(submission.ewp_data.type || submission.ewp_data.ewp_type || submission.ewp_data.ewpType) === 'JC'">{{ t.labelPhone }}</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr v-for="(w, i) in (submission.ewp_data.ewp_workers || submission.ewp_data.workers)" :key="i">
                      <td>{{ i + 1 }}</td>
                      <td class="bold">{{ w.worker_name || w.name || '-' }}</td>
                      <td>
                        {{ maskValue(w.id_card || w.idCard, 'nik') }}
                        <button v-if="!isPrivileged && (w.id_card || w.idCard)" 
                                @click="showSensitive = !showSensitive" 
                                class="btn-inline-toggle"
                                :title="showSensitive ? t.maskHide : t.maskShow">
                          <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                        </button>
                      </td>
                      <td v-if="(submission.ewp_data.type || submission.ewp_data.ewp_type || submission.ewp_data.ewpType) === 'JC'">
                        {{ maskValue(w.phone, 'phone') }}
                        <button v-if="!isPrivileged && w.phone" 
                                @click="showSensitive = !showSensitive" 
                                class="btn-inline-toggle"
                                :title="showSensitive ? t.maskHide : t.maskShow">
                          <i :class="['fas', showSensitive ? 'fa-eye-slash' : 'fa-eye']"></i>
                        </button>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div v-if="!hideLogs" class="block-right">
            <div class="info-card">
              <div class="info-card-header">{{ t.logEWPTitle }}</div>
              <div class="activity-log">
                <div v-for="log in (submission.activity_logs || [])" :key="log.id" class="activity-item">
                  <div :class="['act-icon', log.action]">
                    <i :class="logIcon(log.action)"></i>
                  </div>
                  <div class="act-content">
                    <div class="act-title">{{ logTitle(log.action) }}</div>
                    <div class="act-time">{{ formatFullDate(log.created_at) }}</div>
                    <div class="act-detail">
                      <div class="log-message">{{ parseLogDetails(log.details)?.message }}</div>
                      <div v-if="parseLogDetails(log.details)?.reason" class="log-reason">{{ t.labelReason }}: {{ parseLogDetails(log.details).reason }}</div>
                      <div v-if="log.users" class="log-author">
                        {{ t.by }} {{ log.users.full_name }} ({{ capitalize(log.users.role) }})
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div class="info-card">
              <div class="info-card-header">{{ t.ewpInfo }}</div>
              <div class="info-item"><div class="info-label">{{ t.labelEWPType }}</div><div class="info-value bold">{{ ewpTypeLabel(submission.ewp_data.ewp_type || submission.ewp_data.ewpType) }}</div></div>
              <div v-if="!hideStatus" class="info-item mt-item"><div class="info-label">EWP {{ t.labelStatus }}</div>
                <div class="info-value"><span :class="['mini-status', submission.ewp_data.status]">{{ statusLabel(submission.ewp_data.status) }}</span></div>
              </div>
              <div class="info-item mt-item"><div class="info-label">{{ t.labelDCLoc }}</div><div class="info-value">{{ formatLocation(submission.ewp_data.location) }}</div></div>
            </div>
          </div>
        </div>

        <div v-if="showAdminActions" class="section-actions">
          <button class="btn-section-orange" @click="$emit('edit')">
            Edit
          </button>
          <template v-if="submission.ewp_data.status === 'pending'">
            <button class="btn-section-red" @click="handleSectionAction('EWP', submission.ewp_data.id, 'rejected', $event)" :disabled="processing">
              Reject
            </button>
            <button class="btn-section-green" @click="handleSectionAction('EWP', submission.ewp_data.id, 'approved', $event)" :disabled="processing">
              Approve
            </button>
          </template>
        </div>

      </template>
    </div>
  </div>

  <div v-else-if="loading" class="loading">{{ t.loading }}</div>
  <div v-else class="error">{{ t.errorNotFound }}</div>
</template>

<script setup>
import { ref, watch, onMounted, computed } from 'vue';
import authService from '@/services/authService';
import adminService from '@/services/adminService';
import publicService from '@/services/publicService';
import { useSweetAlert } from '@/composables/useSweetAlert';
import { usePreferenceStore } from '@/stores/preference';
import Swal from 'sweetalert2';

const preferenceStore = usePreferenceStore();
const lang = computed(() => preferenceStore.lang);

const translations = {
  en: {
    requestTitle: 'Request',
    linkedEWP: 'EWP linked',
    submitted: 'Submitted',
    by: 'By',
    secRequester: 'Requester Information',
    labelRequestDate: 'Request Date',
    labelCompany: 'Company',
    labelPicName: 'PIC Name',
    labelEmail: 'Email Address',
    labelPhone: 'Phone Number',
    labelArea: 'Floor / Working Area',
    secDCActivity: 'Data Center & Activity Details',
    labelDCLoc: 'Data Center Location',
    labelPeriod: 'Activity Period',
    labelWorkers: 'Name of Workers',
    secEquipment: 'Equipment Details',
    colEquipmentName: 'Equipment Name',
    colType: 'Type (N/E)',
    colInOut: 'In/Out',
    colPhase: 'Phase',
    colPower: 'Power',
    colRedundant: 'Redundant',
    secWorking: 'Working Details',
    labelCategory: 'Category',
    labelWorkCategory: 'Work Category',
    labelWorkDetail: 'Working Detail',
    labelNumWorkers: 'No. of Workers',
    labelFloor: 'Floor',
    labelLoc: 'Working Area',
    secWorkers: 'List of Workers',
    colName: 'Name of Workers',
    colId: 'ID Card No.',
    colIdentity: 'Identity No.',
    colVehicle: 'Vehicle No.',
    btnReject: 'Reject',
    btnApprove: 'Approve',
    statusPending: 'Pending Approval',
    statusApproved: 'Approved',
    statusRejected: 'Rejected',
    confirmTitle: 'Confirmation',
    confirmReject: 'Are you sure you want to reject this request?',
    confirmApprove: 'Are you sure you want to approve this request?',
    confirmYes: 'Yes, Proceed',
    confirmBatal: 'Cancel',
    successApprove: 'Request has been approved',
    successReject: 'Request has been rejected',
    loading: 'Loading details...',
    errorNotFound: 'Submission not found.',
    logTitle: 'Activity Log',
    logEASSubmitted: 'EAS Form Submitted',
    logEWPAttached: 'EWP Form Attached',
    easInfo: 'EAS Info',
    labelSubmissionId: 'Submission ID',
    labelStatus: 'Status',
    labelItems: 'items',
    labelPersons: 'person(s)',
    ewpLinkedToEAS: 'EWP Linked to EAS',
    yes: 'Yes',
    no: 'No',
    ewpInfo: 'EWP Information',
    labelRequestId: 'Request ID',
    labelEWPType: 'EWP Type',
    labelSubmittedDate: 'Submitted Date',
    secSchedule: 'Activity Schedule',
    colDay: 'Day',
    colDate: 'Date',
    colStart: 'Start Hour',
    colEnd: 'End Hour',
    logEWPTitle: 'EWP Activity Log',
    blockTitleEAS: 'Electronic Access Submission (EAS)',
    blockTitleEWP: 'Electronic Working Permit (EWP)',
    labelVendorContractor: 'Vendor / Contractor',
    colNo: 'No',
    labelPower: 'Power (W)',
    labelHeat: 'Heat (BTU)',
    labelWeight: 'Weight (kg)',
    labelDimension: 'Dimension',
    labelPowerType: 'Power Type',
    labelProjectName: 'Project Name',
    labelUser: 'User',
    labelVendor: 'Vendor',
    colStartHour: 'Start Hour',
    colEndHour: 'End Hour',
    labelRackId: 'Rack ID',
    labelMax7Days: '(Max 7 Days)',
    labelAdmin: 'Admin',
    logEASApproved: 'EAS Approved',
    logEASRejected: 'EAS Rejected',
    logEWPApproved: 'EWP Approved',
    logEWPRejected: 'EWP Rejected',
    btnCopyLink: 'Copy Public Link',
    copySuccess: 'Link copied to clipboard!',
    copyError: 'Failed to copy link',
    maskShow: 'Show Sensitive Data',
    maskHide: 'Hide Sensitive Data'
  }
};

const t = computed(() => translations.en);

const props = defineProps({
  id: { type: [String, Number], required: true },
  type: { type: String, required: true },
  readonly: { type: Boolean, default: false },
  publicData: { type: Object, default: null },
  showAdminActions: { type: Boolean, default: false },
  hideLogs: { type: Boolean, default: false },
  hideStatus: { type: Boolean, default: false }
});

const { showSuccess, showError } = useSweetAlert();

const emit = defineEmits(['updated', 'edit']);

const submission = ref(null);
const loading = ref(true);
const processing = ref(false);
const showSensitive = ref(false);

const userRole = computed(() => authService.getUserRole());
const isPrivileged = computed(() => userRole.value === 'agent' || userRole.value === 'superadmin');

const maskValue = (val, mode = 'phone') => {
  if (!val || val === '-') return '-';
  if (isPrivileged.value || showSensitive.value) return val;

  const s = String(val).trim();
  if (mode === 'nik') {
    if (s.length > 8) return s.slice(0, 4) + '********' + s.slice(-4);
    return s.slice(0, 2) + '********' + s.slice(-2);
  }

  if (s.length > 8) return s.slice(0, 4) + '****' + s.slice(-4);
  return s.slice(0, 3) + '****' + s.slice(-2);
};

const fetchDetail = async () => {
  loading.value = true;
  submission.value = null;
  
  let data = null;
  try {
    if (props.publicData) {
      data = JSON.parse(JSON.stringify(props.publicData));
    } else {
      if (!props.id || !props.type) return;
      
      if (props.type === 'EAS') {
        const res = await adminService.getEASDetail(props.id);
        data = res.data;
      } else if (props.type === 'EWP') {
        const res = await adminService.getEWPDetail(props.id);
        data = res.data;
      }
    }

    if (data) {
      if (data.linked_form && !data.ewp_data) {
        data.ewp_data = data.linked_form;
      }
      const ewpPart = (props.type === 'EWP') ? data : data.ewp_data;
      if (ewpPart) {
        if (ewpPart.ewp_workers && !ewpPart.workers) {
          ewpPart.workers = ewpPart.ewp_workers;
        }
        if (ewpPart.activity_schedule) {
          ewpPart.activity_schedule = ewpPart.activity_schedule.map(sch => ({
            ...sch,
            startTime: sch.startTime || sch.start_time,
            endTime: sch.endTime || sch.end_time
          }));
        }
      }
      
      submission.value = data;
    }
  } catch (err) {
    console.error('Failed to load submission detail', err);
  } finally {
    loading.value = false;
  }
};

const handleAction = async (status, event) => {
  const btn = event.currentTarget;
  btn.classList.add('pressed');
  await new Promise(resolve => setTimeout(resolve, 150));
  btn.classList.remove('pressed');
  updateStatus(status);
};

const updateStatus = async (status) => {
  const isReject = status === 'rejected';
  let reason = '';

  if (isReject) {
    const res = await Swal.fire({
      title: 'Reason for submission rejection',
      input: 'textarea',
      inputPlaceholder: 'Description of rejection reason...',
      showCancelButton: true,
      confirmButtonText: 'Reject Submission',
      cancelButtonText: 'Cancel',
      confirmButtonColor: '#b91c1c',
      cancelButtonColor: '#eab308',
      reverseButtons: true,
      width: '650px',
      customClass: { popup: 'admin-confirm-popup' }
    });
    if (res.isConfirmed && res.value) {
      reason = res.value;
    } else {
      return; 
    }
  } else {
    const confirm = await Swal.fire({
      title: 'Confirmation',
      text: 'Are you sure you want to approve this request?',
      icon: 'question',
      iconColor: '#eab308',
      showCancelButton: true,
      confirmButtonColor: '#004999',
      cancelButtonColor: '#b91c1c',
      confirmButtonText: 'Yes, Proceed',
      cancelButtonText: 'Cancel',
      reverseButtons: true,
      width: '450px',
      customClass: { popup: 'admin-confirm-popup' }
    });
    if (!confirm.isConfirmed) return;
  }

  processing.value = true;
  try {
    if (props.type === 'EAS') {
      await adminService.updateEASStatus(props.id, status, reason);
    } else if (props.type === 'EWP') {
      await adminService.updateEWPStatus(props.id, status, reason);
    }
    const successMsg = status === 'approved' ? t.value.successApprove : t.value.successReject;
    await showSuccess('Success', successMsg);
    fetchDetail();
    emit('updated');
  } catch {
    showError('Error', 'Failed to update status');
  } finally {
    processing.value = false;
  }
};

const handleSectionAction = async (section, idToUpdate, status, event) => {
  const btn = event.currentTarget;
  btn.classList.add('pressed');
  await new Promise(resolve => setTimeout(resolve, 150));
  btn.classList.remove('pressed');

  const isReject = status === 'rejected';
  let reason = '';

  if (isReject) {
    const res = await Swal.fire({
      title: lang.value === 'id' ? `Alasan Penolakan Pengajuan` : `Reason for submission rejection`,
      input: 'textarea',
      inputPlaceholder: lang.value === 'id' ? 'Deskripsi alasan penolakan...' : 'Description of rejection reason...',
      showCancelButton: true,
      confirmButtonText: lang.value === 'id' ? `Tolak ${section}` : `Reject ${section}`,
      cancelButtonText: t.value.confirmBatal,
      confirmButtonColor: '#b91c1c',
      cancelButtonColor: '#f59e0b',
      reverseButtons: true,
      width: '650px',
      customClass: { popup: 'admin-confirm-popup' }
    });
    if (res.isConfirmed && res.value) {
      reason = res.value;
    } else {
      return; 
    }
  } else {
    let confirmText = lang.value === 'id' ? `Apakah anda yakin ingin menyetujui permohonan ${section} ini?` : `Are you sure you want to approve this ${section} request?`;

    const confirm = await Swal.fire({
      title: t.value.confirmTitle,
      text: confirmText,
      icon: 'question',
      iconColor: '#f59e0b',
      showCancelButton: true,
      confirmButtonColor: '#004999',
      cancelButtonColor: '#b91c1c',
      confirmButtonText: t.value.confirmYes,
      cancelButtonText: t.value.confirmBatal,
      reverseButtons: true,
      width: '450px',
      customClass: { popup: 'admin-confirm-popup' }
    });

    if (!confirm.isConfirmed) return;
  }

  processing.value = true;
  
  try {
    if (section === 'EAS') {
      await adminService.updateEASStatus(idToUpdate, status, reason);
    } else if (section === 'EWP') {
      await adminService.updateEWPStatus(idToUpdate, status, reason);
    }
    const successMsg = status === 'approved' ? `${section} disetujui` : `${section} ditolak`;
    await showSuccess('Success', successMsg);
    fetchDetail();
    emit('updated');
  } catch (e) {
    showError('Error', `Failed to update ${section} status`);
  } finally {
    processing.value = false;
  }
};

const formatDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleDateString('en-US', { day: 'numeric', month: 'numeric', year: 'numeric' });
};

const formatTime = (timeStr) => {
  if (!timeStr) return '-';
  try {
    const d = new Date(timeStr);
    if (isNaN(d.getTime())) return timeStr;
    return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  } catch (e) {
    return timeStr;
  }
};

const capitalize = (str) => str ? str.charAt(0).toUpperCase() + str.slice(1) : '';

const copyPublicLink = async () => {
  const uuid = submission.value.public_id || submission.value.group_ref || submission.value.uuid || props.id;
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

const statusIcon = (status) => {
  const map = { pending: 'fa-regular fa-clock', approved: 'fas fa-circle-check', rejected: 'fas fa-circle-xmark' };
  return map[status] || 'fa-regular fa-clock';
};

const statusLabel = (status) => {
  if (status === 'pending') return t.value.statusPending;
  if (status === 'approved') return t.value.statusApproved;
  if (status === 'rejected') return t.value.statusRejected;
  return status;
};

const ewpTypeLabel = (type) => {
  if (type === 'JC') return 'JC – Jakarta Cibitung';
  if (type === 'ID') return lang.value === 'id' ? 'ID – Pusat Data Internasional' : 'ID – International Data Center';
  return type || '-';
};

const formatFullDate = (date) => {
  if (!date) return '-';
  return new Date(date).toLocaleString('en-US', {
    day: 'numeric', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
};

const parseLogDetails = (details) => {
  if (!details) return null;
  try {
    const d = typeof details === 'string' ? JSON.parse(details) : details;
    return d;
  } catch (e) {
    return { message: details };
  }
};

const logIcon = (action) => {
  const map = {
    created: 'fas fa-plus-circle',
    updated: 'fas fa-edit',
    approved: 'fas fa-check-circle',
    rejected: 'fas fa-times-circle',
    deleted: 'fas fa-trash-alt'
  };
  return map[action] || 'fas fa-info-circle';
};

const logTitle = (action) => {
  const map = {
    created: 'Form Created',
    updated: 'Form Updated',
    approved: 'Form Approved',
    rejected: 'Form Rejected',
    deleted: 'Form Deleted'
  };
  return map[action] || action.charAt(0).toUpperCase() + action.slice(1);
};

const formatLocation = (loc) => {
  if (!loc) return '-';
  const mapping = {
    'JB1': 'JB1 (Bintaro)',
    'BD1': 'BD1 (Bandung)',
    'SB1': 'SB1 (Surabaya)',
    'PE1': 'PE1 (Pekanbaru)',
    'JC1': 'JC1 (Cibitung)',
    'JB': 'JB1 (Bintaro)',
    'BD': 'BD1 (Bandung)',
    'SB': 'SB1 (Surabaya)',
    'PE': 'PE1 (Pekanbaru)',
    'JC': 'JC1 (Cibitung)',
    
    'JB1 (Bintaro)': 'JB1 (Bintaro)',
    'BD1 (Bandung)': 'BD1 (Bandung)',
    'SB1 Surabaya': 'SB1 (Surabaya)',
    'SB1 (Surabaya)': 'SB1 (Surabaya)',
    'PE1 (Pekanbaru)': 'PE1 (Pekanbaru)',
    'JC1 (Cibitung)': 'JC1 (Cibitung)',
    'Bintaro': 'JB1 (Bintaro)',
    'Bandung': 'BD1 (Bandung)',
    'Surabaya': 'SB1 (Surabaya)',
    'Pekanbaru': 'PE1 (Pekanbaru)',
    'Cibitung': 'JC1 (Cibitung)',
  };
  return mapping[loc] || loc;
};

onMounted(fetchDetail);
watch(() => [props.id, props.type], fetchDetail);
defineExpose({ updateStatus });
</script>

<style scoped>
.submission-detail-content {
  font-family: 'Segoe UI', 'Inter', sans-serif;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.submission-detail-content {
  --scrollbar-color: #004897; 
  --header-bg: #ffffff;
}
.submission-detail-content.pending { 
  --scrollbar-color: #f59e0b; 
  --header-bg: linear-gradient(135deg, #fffbeb, #ffffff);
}
.submission-detail-content.approved { 
  --scrollbar-color: #16a34a; 
  --header-bg: linear-gradient(135deg, #f0fdf4, #ffffff);
}
.submission-detail-content.rejected { 
  --scrollbar-color: #dc2626; 
  --header-bg: linear-gradient(135deg, #fef2f2, #ffffff);
}

:deep(*)::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

:deep(*)::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

:deep(*)::-webkit-scrollbar-thumb {
  background: var(--scrollbar-color);
  border-radius: 10px;
}

:deep(*)::-webkit-scrollbar-thumb:hover {
  filter: brightness(0.9);
}

:deep(*) {
  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-color) #f1f5f9;
}

.header-actions {
  background: var(--header-bg);
  padding: 20px 24px;
  border-radius: 5px;
  border: 1px solid var(--scrollbar-color); 
  box-shadow: 0 2px 12px rgba(0,0,0,0.04);
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.header-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.btn-copy-link {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 16px;
  background: rgba(255, 255, 255, 0.8);
  border: 1px solid #e2e8f0;
  border-radius: 5px;
  font-size: 0.85rem;
  font-weight: 500;
  color: #475569;
  cursor: pointer;
  transition: all 0.2s;
}
.btn-copy-link:hover {
  background: #fff;
  border-color: #2563eb;
  color: #2563eb;
  transform: translateY(-1px);
  box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05);
}
.btn-copy-link i {
  font-size: 0.9rem;
}
:deep(.premium-toast) {
  border-radius: 5px !important;
  font-family: 'Inter', sans-serif !important;
}
.header-submission-id { 
  font-size: 1.1rem; 
  font-weight: 600; 
  color: #1e293b; 
  margin: 0 0 8px;
  letter-spacing: -0.3px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.id-linked-tag {
  font-size: 0.85rem;
  font-weight: 600;
  color: #6366f1;
}
.header-subject-area {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.header-subject-value {
  font-size: 1.4rem;
  font-weight: 800;
  color: #0f172a;
  letter-spacing: -0.5px;
  line-height: 1.2;
}
.header-subject-warning {
  font-size: 1rem;
  font-weight: 600;
  color: #dc2626;
  background: #fef2f2;
  padding: 6px 12px 6px 5px;
  border-radius: 6px;
  border: 1px solid #fee2e2;
  width: fit-content;
  display: flex;
  align-items: center;
  gap: 8px;
}
.header-type-subtitle {
  font-size: 0.85rem;
  color: #64748b;
  margin: 4px 0 0;
  font-weight: 600;
}

.form-block {
  border-radius: 5px;
  overflow: hidden;
  border: 1px solid #e2e8f0;
  box-shadow: 0 4px 20px rgba(0,0,0,0.06);
}

.eas-block.pending  { border: 1px solid #f59e0b; border-radius: 5px; }
.eas-block.approved { border: 1px solid #16a34a; border-radius: 5px; }
.eas-block.rejected { border: 1px solid #dc2626; border-radius: 5px; }
.ewp-block.pending  { border: 1px solid #f59e0b; border-radius: 5px; }
.ewp-block.approved { border: 1px solid #16a34a; border-radius: 5px; }
.ewp-block.rejected { border: 1px solid #dc2626; border-radius: 5px; }

.block-header {
  background: linear-gradient(135deg, #eef5ff, #fff);
  padding: 20px 24px;
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 16px;
  flex-wrap: wrap;
}

.block-header-left {
  display: flex;
  align-items: flex-start;
  gap: 14px;
}

.block-icon {
  width: 42px; height: 42px;
  border-radius: 5px;
  display: flex; align-items: center; justify-content: center;
  font-size: 1.1rem;
  flex-shrink: 0;
}
.eas-icon { background: #eef2ff; color: #4338ca; }
.ewp-icon { background: #fffbeb; color: #d97706; }

.pending .block-header { background: linear-gradient(135deg, #fffbeb, #fff); }
.pending .block-icon { background: #fef3c7; color: #d97706; border: 1px solid #fde68a; }

.approved .block-header { background: linear-gradient(135deg, #f0fdf4, #fff); }
.approved .block-icon { background: #dcfce7; color: #16a34a; border: 1px solid #bbf7d0; }

.rejected .block-header { background: linear-gradient(135deg, #fef2f2, #fff); }
.rejected .block-icon { background: #fee2e2; color: #dc2626; border: 1px solid #fecaca; }

.block-title {
  font-size: 1.05rem;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.block-meta {
  display: flex;
  gap: 16px;
  color: #64748b;
  font-size: 12px;
  flex-wrap: wrap;
}
.block-meta span { display: flex; align-items: center; gap: 5px; }

.status-pill {
  padding: 6px 16px;
  border-radius: 4px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  flex-shrink: 0;
}
.status-pill.pending  { background: linear-gradient(135deg, #fff3e0, #ffe0b2); color: #e65100; }
.status-pill.approved { background: linear-gradient(135deg, #e8f5e9, #c8e6c9); color: #2e7d32; }
.status-pill.rejected { background: linear-gradient(135deg, #ffebee, #ffcdd2); color: #c62828; }

.block-separator {
  display: flex;
  align-items: center;
  gap: 12px;
  color: #94a3b8;
  font-size: 0.8rem;
  font-weight: 600;
}
.block-separator::before,
.block-separator::after {
  content: '';
  flex: 1;
  height: 1px;
  background: #e2e8f0;
}
.separator-label {
  display: flex;
  align-items: center;
  gap: 6px;
  white-space: nowrap;
  background: #f8fafc;
  padding: 4px 14px;
  border-radius: 6px;
  border: 1px solid #e2e8f0;
}

.block-grid {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: 0;
  background: #f8fafc;
  border-top: 1px solid #e2e8f0;
}

.block-left,
.block-right {
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  min-width: 0; 
}



.info-card {
  background: #fff;
  border-radius: 5px;
  padding: 18px 20px;
  border: 1px solid #e2e8f0;
}

.info-card-header {
  font-size: 0.9rem;
  font-weight: 700;
  color: #1e293b;
  padding-bottom: 12px;
  margin-bottom: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}
.info-card-header i { color: #004999; }

.info-grid-2 {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 20px 24px;
}

.info-item { display: flex; flex-direction: column; margin-bottom: 24px; }
.info-item.full-width-item {
  grid-column: 1 / -1;
  border-bottom: 1px dashed #e2e8f0;
  padding-bottom: 14px;
  margin-bottom: 10px;
}
.large-text {
  font-size: 1.1rem;
  color: #004999;
}
.info-item:last-child { margin-bottom: 0; }
.info-item + .info-item { margin-top: 0; }
.mt-item { margin-top: 20px; }

.info-label {
  font-size: 10px;
  text-transform: uppercase;
  color: #94a3b8;
  font-weight: 700;
  letter-spacing: 0.5px;
  margin-bottom: 6px;
  display: flex;
  align-items: center;
  gap: 6px;
}
.info-label i { font-size: 9px; }

.info-value {
  font-size: 13px;
  color: #1e293b;
  line-height: 1.5;
  display: flex;
  align-items: center;
  gap: 8px;
}
.info-value.bold, .bold { font-weight: 600; }
.pre-wrap { white-space: pre-wrap; }

.btn-inline-toggle {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  font-size: 0.8rem;
}

.btn-inline-toggle:hover {
  background: #f1f5f9;
  color: #2563eb;
}

.mini-status {
  font-size: 13px;
  font-weight: 500;
  display: inline-block;
  margin-top: 2px;
  text-transform: capitalize;
}
.mini-status.pending  { color: #f59e0b; }
.mini-status.approved { color: #16a34a; }
.mini-status.rejected { color: #dc2626; }

.mini-badge { padding: 2px 8px; border-radius: 5px; font-size: 11px; font-weight: 600; }
.badge-green { background: #dcfce7; color: #15803d; }
.badge-gray  { background: #f1f5f9; color: #475569; }

.table-responsive {
  width: 100%;
  overflow-x: auto;
  margin-top: 5px;

  scrollbar-width: thin;
  scrollbar-color: var(--scrollbar-color) #f1f5f9;
}

.table-responsive::-webkit-scrollbar {
  height: 6px;
}

.table-responsive::-webkit-scrollbar-track {
  background: #f1f5f9;
  border-radius: 10px;
}

.table-responsive::-webkit-scrollbar-thumb {
  background: var(--scrollbar-color);
  border-radius: 10px;
}

.detail-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
}

.detail-table.wide-table {
  min-width: 1800px; 
}

.detail-table th,
.detail-table td {
  white-space: nowrap; 
}

.detail-table th {
  background: #f8fafc;
  padding: 14px 12px;
  text-align: left;
  font-size: 10px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 2px solid #e2e8f0;
  white-space: nowrap;
}
.detail-table td {
  padding: 10px 12px;
  border-bottom: 1px solid #f1f5f9;
  color: #334155;
  white-space: nowrap;
}
.detail-table tr:last-child td { border-bottom: none; }
.detail-table tr:hover td { background: #f8fafc; }
.center { text-align: center; }

.activity-log { display: flex; flex-direction: column; position: relative; padding-left: 4px; }
.activity-log::before {
  content: '';
  position: absolute;
  left: 20px;
  top: 0; bottom: 0;
  width: 2px;
  background: #f1f5f9;
  z-index: 1;
}
.activity-item {
  display: flex;
  gap: 14px;
  padding: 14px 0;
  position: relative;
  z-index: 2;
}
.activity-item:first-child { padding-top: 0; }
.activity-item:last-child { padding-bottom: 0; }

.act-icon {
  width: 30px; height: 30px;
  border-radius: 50%;
  display: flex; align-items: center; justify-content: center;
  font-size: 12px;
  flex-shrink: 0;
  border: 3px solid #fff;
}
.act-icon.created { background: #e3f2fd; color: #004999; box-shadow: 0 0 0 2px #e3f2fd; }
.act-icon.linked  { background: #f3e5f5; color: #7b1fa2; box-shadow: 0 0 0 2px #f3e5f5; }
.act-icon.approved{ background: #e8f5e9; color: #2e7d32; box-shadow: 0 0 0 2px #e8f5e9; }
.act-icon.rejected{ background: #ffebee; color: #c62828; box-shadow: 0 0 0 2px #ffebee; }

.act-detail { font-size: 11.5px; color: #475569; margin-top: 6px; padding: 8px 12px; background: #f8fafc; border-radius: 6px; border: 1px solid #f1f5f9; line-height: 1.4; }
.act-title { font-size: 13px; font-weight: 600; color: #1e293b; }
.act-time  { font-size: 12px; color: #64748b; margin-top: 7px; }
.log-message { font-weight: 500; color: #334155; }
.log-reason { margin-top: 4px; padding-top: 4px; border-top: 1px dashed #e2e8f0; color: #dc2626; font-style: italic; }
.log-author { margin-top: 6px; font-size: 10px; color: #94a3b8; font-weight: 600; text-transform: uppercase; }
.empty-logs { padding: 20px; text-align: center; color: #94a3b8; font-size: 0.85rem; font-style: italic; }

.missing-ewp-notice { padding: 0 0 20px 0; }
.notice-card { background: #fffcf0; border: 1px solid #fef3c7; border-radius: 5px; padding: 20px; display: flex; gap: 16px; align-items: flex-start; }
.notice-icon { width: 40px; height: 40px; background: #fef3c7; color: #d97706; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.2rem; flex-shrink: 0; }
.notice-content h3 { margin: 0 0 6px 0; font-size: 1rem; font-weight: 700; color: #92400e; }
.notice-content p { margin: 0; font-size: 0.85rem; color: #b45309; line-height: 1.5; }

.divider { height: 1px; background: #e2e8f0; margin: 8px 0; }
.actions-container { display: flex; justify-content: flex-end; gap: 20px; padding-top: 8px; }
.btn { padding: 10px 24px; border-radius: 5px; font-weight: 700; border: none; cursor: pointer; font-size: 0.85rem; transition: all 0.2s ease; }
.btn:disabled { opacity: 0.5; cursor: not-allowed; }
.btn-approve { background: #10b981; color: #fff; }
.btn-approve:hover:not(:disabled) { background: #059669; }
.btn-reject { background: #b91c1c; color: #fff; }
.btn-reject:hover:not(:disabled) { background: #991b1b; }

.section-actions {
  display: flex;
  justify-content: flex-end;
  gap: 14px;
  padding: 16px 24px;
  background: transparent;
  border: none;
  box-shadow: none;
  margin: 10px 0 20px 0;
  }
.btn-section-orange {
  background: #f7c81a; color: #1e293b; border: none; padding: 10px 20px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;
}
.btn-section-orange:hover { background: #e0b410; transform: translateY(-1px); }
.btn-section-red {
  background: #c62828; color: #fff; border: none; padding: 10px 20px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;
}
.btn-section-red:hover { background: #a51f1f; transform: translateY(-1px); }
.btn-section-green {
  background: #00995e; color: #fff; border: none; padding: 10px 20px; border-radius: 5px; font-weight: 700; cursor: pointer; font-size: 0.9rem; transition: all 0.2s;
}
.btn-section-green:hover { background: #007a4b; transform: translateY(-1px); }

.loading, .error { padding: 40px; text-align: center; color: #64748b; }

@media (max-width: 768px) {
  .block-grid { grid-template-columns: 1fr; }
  .block-right { border-left: none; border-top: 1px solid #e2e8f0; }
}
</style>
