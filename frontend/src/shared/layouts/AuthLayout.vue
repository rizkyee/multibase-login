<script setup>
import { 
  ShieldCheckIcon, 
  ArrowPathIcon, 
  DocumentTextIcon 
} from '@heroicons/vue/24/outline';
</script>

<template>
  <div class="min-h-screen w-full flex">
    <!-- Left Side: Branding / Info (Desktop only) -->
    <div class="hidden lg:flex lg:w-1/2 bg-gradient-to-br from-brand-950 via-brand-900 to-surface-900 text-white p-16 flex-col justify-between relative overflow-hidden">
      <!-- Grid pattern background overlay -->
      <div class="absolute inset-0 bg-[linear-gradient(to_right,#134e4a_1px,transparent_1px),linear-gradient(to_bottom,#134e4a_1px,transparent_1px)] bg-[size:3rem_3rem] opacity-30"></div>
      <div class="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-brand-500/20 blur-3xl"></div>
      <div class="absolute -bottom-16 -left-16 h-64 w-64 rounded-full bg-brand-400/10 blur-3xl"></div>
      
      <!-- Brand Logo -->
      <div class="flex items-center gap-3 relative z-10">
        <div class="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-600 text-white font-extrabold text-lg shadow-md">
          M
        </div>
        <span class="text-xl font-bold tracking-tight text-surface-100">MultiBase Platform</span>
      </div>

      <!-- Hero Message -->
      <div class="space-y-8 relative z-10 max-w-lg">
        <div class="space-y-4">
          <h1 class="text-4xl font-extrabold tracking-tight leading-tight text-white">
            Sistem Autentikasi & Artikel Terpadu
          </h1>
          <p class="text-surface-400 text-base leading-relaxed">
            Pondasi aplikasi UAS dengan manajemen pengguna tingkat lanjut, CRUD artikel dinamis, otorisasi berbasis peran (Role-Based Access Control), dan proteksi token JWT yang aman.
          </p>
        </div>
        
        <!-- Feature items using Heroicons -->
        <div class="space-y-5 pt-4 border-t border-surface-800 text-sm text-surface-300">
          <div class="flex items-center gap-3">
            <span class="p-2 rounded-xl bg-surface-800 text-brand-400">
              <ShieldCheckIcon class="h-5 w-5" />
            </span>
            <span>Role-Based Access Control (Admin & User)</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="p-2 rounded-xl bg-surface-800 text-brand-400">
              <ArrowPathIcon class="h-5 w-5" />
            </span>
            <span>JWT Authentication with Auto Token Refresh</span>
          </div>
          <div class="flex items-center gap-3">
            <span class="p-2 rounded-xl bg-surface-800 text-brand-400">
              <DocumentTextIcon class="h-5 w-5" />
            </span>
            <span>Clean, Robust Article and User Management</span>
          </div>
        </div>
      </div>

      <!-- Footer Info -->
      <div class="text-xs text-surface-500 relative z-10">
        &copy; 2026 MultiBase Login. Crafted for UAS Project.
      </div>
    </div>

    <!-- Right Side: Auth Forms -->
    <div class="w-full lg:w-1/2 flex items-center justify-center bg-gradient-to-br from-brand-50/50 to-surface-50 px-6 py-12">
      <div class="w-full max-w-md">
        <!-- Routing Outlet for login and register -->
        <router-view v-slot="{ Component }">
          <transition 
            name="fade-slide" 
            mode="out-in"
          >
            <component :is="Component" />
          </transition>
        </router-view>
      </div>
    </div>
  </div>
</template>

<style scoped>
.fade-slide-enter-active,
.fade-slide-leave-active {
  transition: all 0.2s ease;
}
.fade-slide-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-slide-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
