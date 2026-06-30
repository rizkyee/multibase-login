<script setup>
import { ref, onMounted, onUnmounted } from 'vue';
import { useRouter } from 'vue-router';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import { 
  Bars3Icon, 
  ChevronDownIcon, 
  UserIcon, 
  ArrowRightOnRectangleIcon, 
  IdentificationIcon 
} from '@heroicons/vue/24/outline';

const props = defineProps({
  title: {
    type: String,
    default: 'Dashboard',
  },
});

const emit = defineEmits(['toggle-sidebar']);

const router = useRouter();
const authStore = useAuthStore();
const dropdownOpen = ref(false);
const dropdownRef = ref(null);

const toggleDropdown = () => {
  dropdownOpen.value = !dropdownOpen.value;
};

const closeDropdown = (e) => {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    dropdownOpen.value = false;
  }
};

onMounted(() => {
  window.addEventListener('click', closeDropdown);
});

onUnmounted(() => {
  window.removeEventListener('click', closeDropdown);
});

const handleLogout = async () => {
  await authStore.logout();
  router.push('/login');
};
</script>

<template>
  <header class="sticky top-0 z-30 flex h-16 w-full items-center justify-between border-b border-brand-100 bg-white/90 px-6 backdrop-blur-md">
    <!-- Left: Menu Toggle & Title -->
    <div class="flex items-center gap-4">
      <button 
        @click="emit('toggle-sidebar')" 
        class="rounded-lg p-2 text-surface-500 hover:bg-surface-50 hover:text-surface-800 md:hidden cursor-pointer"
      >
        <Bars3Icon class="h-6 w-6" />
      </button>
      <h1 class="text-lg font-semibold text-surface-800">{{ title }}</h1>
    </div>

    <!-- Right: User Profile Dropdown -->
    <div class="flex items-center gap-4">
      <div ref="dropdownRef" class="relative">
        <button 
          @click="toggleDropdown"
          class="flex items-center gap-2 rounded-xl p-1.5 hover:bg-surface-50 text-surface-700 transition-all duration-200 cursor-pointer"
        >
          <div class="flex h-9 w-9 items-center justify-center rounded-xl bg-brand-50 text-brand-600 font-bold text-sm">
            {{ authStore.user?.name ? authStore.user.name.charAt(0).toUpperCase() : 'U' }}
          </div>
          <div class="hidden text-left md:block">
            <p class="text-sm font-semibold text-surface-800 leading-tight">{{ authStore.user?.name }}</p>
            <p class="text-xs text-surface-500 capitalize leading-tight">{{ authStore.user?.role }}</p>
          </div>
          <ChevronDownIcon class="h-4 w-4 text-surface-400" />
        </button>

        <!-- Dropdown Menu -->
        <transition
          enter-active-class="transition duration-100 ease-out"
          enter-from-class="transform scale-95 opacity-0"
          enter-to-class="transform scale-100 opacity-100"
          leave-active-class="transition duration-75 ease-in"
          leave-from-class="transform scale-100 opacity-100"
          leave-to-class="transform scale-95 opacity-0"
        >
          <div 
            v-if="dropdownOpen"
            class="absolute right-0 mt-2 w-56 origin-top-right rounded-2xl border border-surface-100 bg-white p-2 shadow-xl ring-1 ring-black/5 focus:outline-none"
          >
            <div class="px-3 py-2 border-b border-surface-50">
              <p class="text-xs text-surface-400">Signed in as</p>
              <p class="truncate text-sm font-medium text-surface-700">{{ authStore.user?.email }}</p>
            </div>
            
            <div class="py-1">
              <router-link 
                to="/profile"
                class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-sm text-surface-600 hover:bg-surface-50 hover:text-surface-900"
              >
                <UserIcon class="h-4 w-4" />
                <span>My Profile</span>
              </router-link>
            </div>

            <div class="border-t border-surface-50 pt-1">
              <button 
                @click="handleLogout"
                class="flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm text-rose-600 hover:bg-rose-50 cursor-pointer"
              >
                <ArrowRightOnRectangleIcon class="h-4 w-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </div>
        </transition>
      </div>
    </div>
  </header>
</template>
