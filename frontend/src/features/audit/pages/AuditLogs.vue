<script setup>
import { ref, onMounted, computed } from 'vue';
import { authService } from '@/features/auth/services/auth.service.js';
import Card from '@/shared/components/Card.vue';
import { 
  ClipboardDocumentListIcon, 
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  UserCircleIcon,
  ComputerDesktopIcon
} from '@heroicons/vue/24/outline';

const logs = ref([]);
const loading = ref(true);
const searchQuery = ref('');

const loadAuditLogs = async () => {
  try {
    loading.value = true;
    const res = await authService.adminGetAuditLogs();
    logs.value = res.data;
  } catch (error) {
    console.error('Error loading audit logs:', error);
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadAuditLogs();
});

// Search filter
const filteredLogs = computed(() => {
  if (!searchQuery.value) return logs.value;
  const query = searchQuery.value.toLowerCase();
  return logs.value.filter(l => 
    l.action.toLowerCase().includes(query) || 
    l.details.toLowerCase().includes(query) ||
    (l.user?.name && l.user.name.toLowerCase().includes(query)) ||
    (l.ipAddress && l.ipAddress.toLowerCase().includes(query))
  );
});

const formatDateTime = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getActionClass = (action) => {
  const act = action.toUpperCase();
  if (act.includes('DELETE')) {
    return 'bg-rose-50 text-rose-700 border-rose-100';
  }
  if (act.includes('CREATE') || act.includes('REGISTER')) {
    return 'bg-emerald-50 text-emerald-700 border-emerald-100';
  }
  if (act.includes('UPDATE')) {
    return 'bg-amber-50 text-amber-700 border-amber-100';
  }
  if (act.includes('LOGIN')) {
    return 'bg-brand-50 text-brand-700 border-brand-100';
  }
  return 'bg-surface-50 text-surface-700 border-surface-100';
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page -->
    <div class="space-y-1">
      <h2 class="text-2xl font-bold text-surface-800">Audit Logs</h2>
      <p class="text-surface-500 text-sm">Monitor security events, system operations, and administrative activities</p>
    </div>

    <!-- Table Card -->
    <Card>
      <!-- Search & Filters -->
      <div class="flex items-center mb-6">
        <div class="relative w-full max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <MagnifyingGlassIcon class="h-5 w-5" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by action, details, user, or IP..."
            class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 hover:bg-surface-50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
          />
        </div>
      </div>

      <!-- Table Container -->
      <div class="overflow-x-auto rounded-xl border border-surface-100">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-100 text-xs font-semibold text-surface-500 uppercase tracking-wider">
              <th class="px-6 py-4">Action</th>
              <th class="px-6 py-4">Details</th>
              <th class="px-6 py-4">Performed By</th>
              <th class="px-6 py-4">IP Address</th>
              <th class="px-6 py-4">Timestamp</th>
            </tr>
          </thead>
          
          <tbody class="divide-y divide-surface-100/60 text-sm">
            <!-- Loading -->
            <tr v-if="loading">
              <td colspan="5" class="px-6 py-12 text-center text-surface-400">
                <div class="flex justify-center items-center gap-2">
                  <svg class="animate-spin h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Fetching activity history...</span>
                </div>
              </td>
            </tr>

            <!-- Empty -->
            <tr v-else-if="filteredLogs.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-surface-400">
                No activity logs found.
              </td>
            </tr>

            <!-- Data Row -->
            <tr 
              v-else 
              v-for="log in filteredLogs" 
              :key="log.id"
              class="hover:bg-surface-50/50 transition-colors"
            >
              <td class="px-6 py-4">
                <span 
                  class="inline-flex px-2.5 py-0.5 rounded-lg text-xs font-semibold tracking-wide uppercase border"
                  :class="getActionClass(log.action)"
                >
                  {{ log.action }}
                </span>
              </td>
              <td class="px-6 py-4 text-surface-600 max-w-xs md:max-w-md truncate" :title="log.details">
                {{ log.details }}
              </td>
              <td class="px-6 py-4">
                <span v-if="log.user" class="flex items-center gap-1.5 font-medium text-surface-800">
                  <UserCircleIcon class="h-4 w-4 text-surface-400" />
                  {{ log.user.name }}
                  <span class="text-[10px] text-surface-400 capitalize bg-surface-100 px-1.5 py-0.2 rounded-md">
                    {{ log.user.role }}
                  </span>
                </span>
                <span v-else class="text-surface-400 font-medium">Guest / System</span>
              </td>
              <td class="px-6 py-4 text-surface-500 font-mono text-xs">
                <span class="flex items-center gap-1">
                  <ComputerDesktopIcon class="h-3.5 w-3.5 text-surface-400" />
                  {{ log.ipAddress || 'Unknown' }}
                </span>
              </td>
              <td class="px-6 py-4 text-surface-400 text-xs">
                <span class="flex items-center gap-1.5">
                  <CalendarDaysIcon class="h-4 w-4 text-surface-400" />
                  {{ formatDateTime(log.createdAt) }}
                </span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>
  </div>
</template>
