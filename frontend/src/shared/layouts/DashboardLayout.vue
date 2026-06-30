<script setup>
import { ref, computed } from 'vue';
import { useRoute } from 'vue-router';
import Sidebar from '@/shared/components/Sidebar.vue';
import Navbar from '@/shared/components/Navbar.vue';

const route = useRoute();
const sidebarOpen = ref(false);

const pageTitle = computed(() => {
  return route.meta?.title || 'Dashboard';
});

const toggleSidebar = () => {
  sidebarOpen.value = !sidebarOpen.value;
};

const closeSidebar = () => {
  sidebarOpen.value = false;
};
</script>

<template>
  <div class="flex min-h-screen w-full bg-brand-50/30">
    <!-- Sidebar Component -->
    <Sidebar :is-open="sidebarOpen" @close="closeSidebar" />

    <!-- Main Content Area -->
    <div class="flex flex-1 flex-col overflow-hidden">
      <!-- Navbar Component -->
      <Navbar :title="pageTitle" @toggle-sidebar="toggleSidebar" />

      <!-- Content Outlet -->
      <main class="flex-1 overflow-y-auto p-6 md:p-8">
        <div class="mx-auto max-w-7xl">
          <router-view v-slot="{ Component }">
            <transition name="fade" mode="out-in">
              <component :is="Component" />
            </transition>
          </router-view>
        </div>
      </main>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s ease;
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
