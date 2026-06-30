<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import { 
  HomeIcon, 
  UserIcon, 
  UsersIcon, 
  DocumentTextIcon, 
  ClipboardDocumentListIcon,
  XMarkIcon 
} from '@heroicons/vue/24/outline';

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
});

const emit = defineEmits(['close']);

const route = useRoute();
const authStore = useAuthStore();

const menuItems = computed(() => {
  const baseMenu = [
    { name: 'Dashboard', path: '/dashboard', icon: HomeIcon },
    { name: 'Profile', path: '/profile', icon: UserIcon },
  ];

  const isJournalist = authStore.user?.role === 'journalist';

  if (authStore.isAdmin) {
    return [
      ...baseMenu,
      { heading: 'Administrator' },
      { name: 'Manage Users', path: '/admin/users', icon: UsersIcon },
      { name: 'Manage Articles', path: '/admin/articles', icon: DocumentTextIcon },
      { name: 'Audit Logs', path: '/admin/audit-logs', icon: ClipboardDocumentListIcon },
    ];
  }

  if (isJournalist) {
    return [
      ...baseMenu,
      { heading: 'Journalist' },
      { name: 'Manage Articles', path: '/admin/articles', icon: DocumentTextIcon },
    ];
  }

  return baseMenu;
});

const isActive = (path) => {
  return route.path === path;
};
</script>

<template>
  <!-- Mobile Sidebar Overlay -->
  <div 
    v-if="isOpen" 
    @click="emit('close')"
    class="fixed inset-0 z-40 bg-surface-900/40 backdrop-blur-sm md:hidden"
  ></div>

  <!-- Sidebar Container -->
  <aside 
    class="fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col border-r border-surface-200 bg-white transition-transform duration-300 md:sticky md:translate-x-0"
    :class="isOpen ? 'translate-x-0' : '-translate-x-full'"
  >
    <!-- Brand / Logo Header -->
    <div class="flex h-16 items-center justify-between px-6 border-b border-surface-100">
      <div class="flex items-center gap-2">
        <div class="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-white font-bold">
          M
        </div>
        <span class="text-md font-bold text-surface-800 tracking-wide">MultiBase Auth</span>
      </div>
      <button 
        @click="emit('close')" 
        class="rounded-lg p-1.5 text-surface-500 hover:bg-surface-50 md:hidden cursor-pointer"
      >
        <XMarkIcon class="h-5 w-5" />
      </button>
    </div>

    <!-- Navigation Menu Items -->
    <nav class="flex-1 space-y-1 px-4 py-6 overflow-y-auto">
      <template v-for="(item, idx) in menuItems" :key="idx">
        <!-- Subheading -->
        <div 
          v-if="item.heading" 
          class="px-3 pt-4 pb-2 text-xs font-semibold text-surface-400 uppercase tracking-wider"
        >
          {{ item.heading }}
        </div>

        <!-- Navigation Link -->
        <router-link 
          v-else
          :to="item.path"
          @click="emit('close')"
          class="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-medium transition-all duration-200"
          :class="[
            isActive(item.path)
              ? 'bg-brand-50 text-brand-800 font-semibold border border-brand-100'
              : 'text-surface-600 hover:bg-brand-50/60 hover:text-brand-900'
          ]"
        >
          <component 
            :is="item.icon" 
            class="h-5 w-5"
            :class="isActive(item.path) ? 'text-brand-700' : 'text-surface-400 group-hover:text-brand-500'" 
          />
          <span>{{ item.name }}</span>
        </router-link>
      </template>
    </nav>

    <!-- Footer info -->
    <div class="border-t border-surface-100 p-4 bg-surface-50/50">
      <div class="flex items-center gap-3">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-100 text-brand-700 font-bold text-sm">
          {{ authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'U' }}
        </div>
        <div class="overflow-hidden">
          <p class="truncate text-xs font-semibold text-surface-700">{{ authStore.user?.name }}</p>
          <p class="text-[10px] text-brand-600 font-medium capitalize">{{ authStore.user?.role }}</p>
        </div>
      </div>
    </div>
  </aside>
</template>
