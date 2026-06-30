<script setup>
import { ref, onMounted } from 'vue';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import { articleService } from '@/features/articles/services/article.service.js';
import { authService } from '@/features/auth/services/auth.service.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { 
  DocumentTextIcon, 
  UsersIcon, 
  ShieldCheckIcon,
  BookOpenIcon,
  CalendarDaysIcon,
  UserCircleIcon,
  XMarkIcon
} from '@heroicons/vue/24/outline';

const authStore = useAuthStore();

const articles = ref([]);
const usersCount = ref(0);
const loading = ref(true);

// Article Modal state
const selectedArticle = ref(null);
const modalOpen = ref(false);

onMounted(async () => {
  try {
    loading.value = true;
    
    // Fetch articles
    const articleRes = await articleService.getAllArticles();
    articles.value = articleRes.data;

    // If Admin, fetch users to display statistic
    if (authStore.isAdmin) {
      const usersRes = await authService.adminGetUsers();
      usersCount.value = usersRes.data.length;
    }
  } catch (error) {
    console.error('Error loading dashboard data:', error);
  } finally {
    loading.value = false;
  }
});

const formatDate = (dateStr) => {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
};

const openArticle = (article) => {
  selectedArticle.value = article;
  modalOpen.value = true;
};

const closeArticle = () => {
  modalOpen.value = false;
  selectedArticle.value = null;
};
</script>

<template>
  <div class="space-y-8">
    <!-- Welcome Header -->
    <div class="rounded-2xl bg-gradient-to-r from-brand-800 via-brand-700 to-brand-600 border border-brand-600/30 p-8 text-white relative overflow-hidden shadow-lg shadow-brand-900/20">
      <div class="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/4 blur-2xl"></div>
      <div class="space-y-2 max-w-xl">
        <h2 class="text-2xl md:text-3xl font-bold tracking-tight">Welcome back, {{ authStore.user?.name }}!</h2>
        <p class="text-brand-100 text-sm md:text-base leading-relaxed">
          Here is an overview of the articles and platform statistics. You can view all articles posted here.
        </p>
      </div>
    </div>

    <!-- Quick Stats Widgets -->
    <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
      <Card>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-brand-100 text-brand-700 rounded-xl">
            <ShieldCheckIcon class="h-6 w-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wider">Role Access</p>
            <p class="text-lg font-bold text-surface-800 capitalize mt-0.5">{{ authStore.user?.role }}</p>
          </div>
        </div>
      </Card>

      <Card>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-brand-100 text-brand-700 rounded-xl">
            <DocumentTextIcon class="h-6 w-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wider">Total Articles</p>
            <p class="text-lg font-bold text-surface-800 mt-0.5">{{ articles.length }}</p>
          </div>
        </div>
      </Card>

      <Card v-if="authStore.isAdmin">
        <div class="flex items-center gap-4">
          <div class="p-3 bg-brand-100 text-brand-700 rounded-xl">
            <UsersIcon class="h-6 w-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wider">Total Users</p>
            <p class="text-lg font-bold text-surface-800 mt-0.5">{{ usersCount }}</p>
          </div>
        </div>
      </Card>
      
      <Card v-else>
        <div class="flex items-center gap-4">
          <div class="p-3 bg-brand-100 text-brand-700 rounded-xl">
            <BookOpenIcon class="h-6 w-6" />
          </div>
          <div>
            <p class="text-xs font-bold text-surface-400 uppercase tracking-wider">Status Platform</p>
            <p class="text-lg font-bold text-surface-800 mt-0.5">Online & Secure</p>
          </div>
        </div>
      </Card>
    </div>

    <!-- Article Directory Section -->
    <div class="space-y-4">
      <div class="flex items-center justify-between border-b border-surface-200 pb-3">
        <h3 class="text-xl font-bold text-surface-800">Recent Articles</h3>
        <span v-if="loading" class="text-sm text-surface-400 animate-pulse">Loading articles...</span>
      </div>

      <!-- Loading State -->
      <div v-if="loading" class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div v-for="i in 4" :key="i" class="h-44 bg-surface-100 rounded-2xl animate-pulse"></div>
      </div>

      <!-- Empty State -->
      <div v-else-if="articles.length === 0" class="text-center py-12 bg-white border border-dashed border-surface-200 rounded-2xl">
        <BookOpenIcon class="h-12 w-12 text-surface-300 mx-auto mb-3" />
        <h4 class="font-bold text-surface-700">No articles posted yet</h4>
        <p class="text-sm text-surface-400 mt-1">Please log in as an administrator to create the first article.</p>
      </div>

      <!-- Articles Grid -->
      <div v-else class="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card 
          v-for="article in articles" 
          :key="article.id" 
          class="flex flex-col justify-between cursor-pointer hover:border-surface-300 transition-colors"
          @click="openArticle(article)"
        >
          <div class="space-y-3">
            <div class="flex items-center gap-2">
              <span class="inline-flex items-center gap-1 text-xs text-surface-600 bg-surface-100 px-2.5 py-1 rounded-lg font-medium">
                <CalendarDaysIcon class="h-3.5 w-3.5" />
                {{ formatDate(article.createdAt) }}
              </span>
            </div>
            
            <h4 class="text-lg font-bold text-surface-800 line-clamp-1 hover:text-brand-600 transition-colors">
              {{ article.title }}
            </h4>
            
            <p class="text-surface-500 text-sm line-clamp-2 leading-relaxed">
              {{ article.content }}
            </p>
          </div>

          <div class="flex items-center justify-between border-t border-surface-100 pt-4 mt-4 text-xs text-surface-400">
            <span class="flex items-center gap-1">
              <UserCircleIcon class="h-4 w-4" />
              Posted by <strong class="font-semibold text-surface-600">{{ article.user?.name || 'Admin' }}</strong>
            </span>
            <span class="text-brand-600 font-semibold">Read Article →</span>
          </div>
        </Card>
      </div>
    </div>

    <!-- Article Detail Modal -->
    <transition
      enter-active-class="ease-out duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modalOpen" class="fixed inset-0 z-50 overflow-y-auto bg-surface-900/40 flex items-center justify-center p-4">
        <div class="relative w-full max-w-2xl bg-white rounded-2xl shadow-xl overflow-hidden border border-surface-200">
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-6 border-b border-surface-100 bg-surface-50/50">
            <div class="space-y-1">
              <span class="inline-flex items-center gap-1 text-xs text-surface-600 bg-surface-100 px-2.5 py-1 rounded-lg font-medium">
                <CalendarDaysIcon class="h-3.5 w-3.5" />
                {{ formatDate(selectedArticle?.createdAt) }}
              </span>
              <p class="text-xs text-surface-400 flex items-center gap-1 mt-1">
                <UserCircleIcon class="h-3.5 w-3.5" />
                Author: <strong class="text-surface-500 font-semibold">{{ selectedArticle?.user?.name || 'Admin' }}</strong>
              </p>
            </div>
            <button 
              @click="closeArticle"
              class="p-2 text-surface-400 hover:bg-surface-100 hover:text-surface-700 rounded-xl cursor-pointer"
            >
              <XMarkIcon class="h-5 w-5" />
            </button>
          </div>
          
          <!-- Modal Body -->
          <div class="p-6 overflow-y-auto max-h-[60vh] space-y-4">
            <h3 class="text-xl md:text-2xl font-bold text-surface-800">{{ selectedArticle?.title }}</h3>
            <p class="text-surface-600 leading-relaxed text-sm md:text-base whitespace-pre-wrap">
              {{ selectedArticle?.content }}
            </p>
          </div>

          <!-- Modal Footer -->
          <div class="p-6 border-t border-surface-100 bg-surface-50/30 flex justify-end">
            <Button variant="secondary" @click="closeArticle">Close</Button>
          </div>
        </div>
      </div>
    </transition>
  </div>
</template>
