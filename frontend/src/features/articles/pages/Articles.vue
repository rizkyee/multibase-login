<script setup>
import { ref, onMounted, computed } from 'vue';
import Swal from 'sweetalert2';
import { articleService } from '@/features/articles/services/article.service.js';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { 
  DocumentPlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  MagnifyingGlassIcon,
  XMarkIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  UserCircleIcon
} from '@heroicons/vue/24/outline';

const authStore = useAuthStore();

const articles = ref([]);
const loading = ref(true);
const searchQuery = ref('');

const canModifyArticle = (article) => {
  if (authStore.isAdmin) return true;
  return article.createdBy === authStore.user?.id;
};

// Modal state
const modalOpen = ref(false);
const isEditing = ref(false);
const editingArticleId = ref(null);

// Form fields
const title = ref('');
const content = ref('');
const formError = ref('');
const modalLoading = ref(false);

const loadArticles = async () => {
  try {
    loading.value = true;
    const res = await articleService.getAllArticles();
    articles.value = res.data;
  } catch (error) {
    console.error('Error loading articles:', error);
    Swal.fire('Error', 'Failed to retrieve articles list.', 'error');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadArticles();
});

// Search filter
const filteredArticles = computed(() => {
  if (!searchQuery.value) return articles.value;
  const query = searchQuery.value.toLowerCase();
  return articles.value.filter(a => 
    a.title.toLowerCase().includes(query) || 
    a.content.toLowerCase().includes(query) ||
    (a.user?.name && a.user.name.toLowerCase().includes(query))
  );
});

const openCreateModal = () => {
  isEditing.value = false;
  editingArticleId.value = null;
  title.value = '';
  content.value = '';
  formError.value = '';
  modalOpen.value = true;
};

const openEditModal = (article) => {
  isEditing.value = true;
  editingArticleId.value = article.id;
  title.value = article.title;
  content.value = article.content;
  formError.value = '';
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
};

const handleSubmit = async () => {
  formError.value = '';
  
  if (!title.value || !content.value) {
    formError.value = 'Please fill in both title and content.';
    return;
  }

  modalLoading.value = true;
  try {
    const payload = {
      title: title.value,
      content: content.value
    };

    if (isEditing.value) {
      await articleService.updateArticle(editingArticleId.value, payload);
      Swal.fire({
        title: 'Updated!',
        text: 'Article content has been updated successfully.',
        icon: 'success',
        confirmButtonText: 'OK',
        customClass: { confirmButton: 'bg-brand-600 hover:bg-brand-500 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 cursor-pointer shadow-md' },
        buttonsStyling: false
      });
    } else {
      await articleService.createArticle(payload);
      Swal.fire({
        title: 'Created!',
        text: 'New article has been published.',
        icon: 'success',
        confirmButtonText: 'OK',
        customClass: { confirmButton: 'bg-brand-600 hover:bg-brand-500 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 cursor-pointer shadow-md' },
        buttonsStyling: false
      });
    }
    
    closeModal();
    loadArticles();
  } catch (error) {
    console.error('Error saving article:', error);
    formError.value = error.response?.data?.message || 'Error occurred while saving.';
  } finally {
    modalLoading.value = false;
  }
};

const handleDelete = (article) => {
  Swal.fire({
    title: 'Are you sure?',
    text: `You are about to delete article: "${article.title}". This action cannot be undone.`,
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#e11d48',
    cancelButtonColor: '#71717a',
    confirmButtonText: 'Yes, delete it!',
    cancelButtonText: 'Cancel'
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        await articleService.deleteArticle(article.id);
        Swal.fire('Deleted!', 'Article has been deleted.', 'success');
        loadArticles();
      } catch (error) {
        console.error('Error deleting article:', error);
        Swal.fire('Error', 'Failed to delete article.', 'error');
      }
    }
  });
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="space-y-1">
        <h2 class="text-2xl font-bold text-surface-800">Article Management</h2>
        <p class="text-surface-500 text-sm">Write, edit, and delete informational articles on the platform</p>
      </div>
      <Button variant="primary" class="shrink-0" @click="openCreateModal">
        <DocumentPlusIcon class="h-4.5 w-4.5 mr-2" />
        Add New Article
      </Button>
    </div>

    <!-- Article Table Card -->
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
            placeholder="Search by title, snippet, or author..."
            class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 hover:bg-surface-50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
          />
        </div>
      </div>

      <!-- Table Container -->
      <div class="overflow-x-auto rounded-xl border border-surface-100">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-100 text-xs font-semibold text-surface-500 uppercase tracking-wider">
              <th class="px-6 py-4">Article Title</th>
              <th class="px-6 py-4">Snippet</th>
              <th class="px-6 py-4">Author</th>
              <th class="px-6 py-4">Created At</th>
              <th class="px-6 py-4 text-right">Actions</th>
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
                  <span>Fetching articles list...</span>
                </div>
              </td>
            </tr>

            <!-- Empty -->
            <tr v-else-if="filteredArticles.length === 0">
              <td colspan="5" class="px-6 py-12 text-center text-surface-400">
                No articles found. Write your first article today!
              </td>
            </tr>

            <!-- Data Row -->
            <tr 
              v-else 
              v-for="article in filteredArticles" 
              :key="article.id"
              class="hover:bg-surface-50/50 transition-colors"
            >
              <td class="px-6 py-4 font-semibold text-surface-800 max-w-[200px] truncate" :title="article.title">
                {{ article.title }}
              </td>
              <td class="px-6 py-4 text-surface-500 max-w-[300px] truncate" :title="article.content">
                {{ article.content }}
              </td>
              <td class="px-6 py-4 text-surface-600 font-medium">
                <span class="flex items-center gap-1.5">
                  <UserCircleIcon class="h-4 w-4 text-surface-400" />
                  {{ article.user?.name || 'Admin' }}
                </span>
              </td>
              <td class="px-6 py-4 text-surface-400">
                <span class="flex items-center gap-1.5">
                  <CalendarDaysIcon class="h-4 w-4 text-surface-400" />
                  {{ new Date(article.createdAt).toLocaleDateString('id-ID') }}
                </span>
              </td>
              <td class="px-6 py-4 text-right">
                <div v-if="canModifyArticle(article)" class="flex items-center justify-end gap-2">
                  <button 
                    @click="openEditModal(article)"
                    class="p-2 text-surface-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors cursor-pointer"
                    title="Edit Article"
                  >
                    <PencilSquareIcon class="h-4.5 w-4.5" />
                  </button>
                  <button 
                    @click="handleDelete(article)"
                    class="p-2 text-surface-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    title="Delete Article"
                  >
                    <TrashIcon class="h-4.5 w-4.5" />
                  </button>
                </div>
                <span v-else class="text-xs text-surface-400 italic">Read-only</span>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>

    <!-- Create/Edit Modal -->
    <transition
      enter-active-class="ease-out duration-300"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="ease-in duration-200"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modalOpen" class="fixed inset-0 z-50 overflow-y-auto bg-surface-900/60 backdrop-blur-xs flex items-center justify-center p-4">
        <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-surface-100 animate-in fade-in zoom-in-95 duration-200">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-6 border-b border-surface-100 bg-surface-50/50">
            <h3 class="text-lg font-bold text-surface-800">
              {{ isEditing ? 'Edit Article Content' : 'Compose New Article' }}
            </h3>
            <button 
              @click="closeModal"
              class="p-2 text-surface-400 hover:bg-surface-100 hover:text-surface-700 rounded-xl cursor-pointer"
            >
              <XMarkIcon class="h-5 w-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <form @submit.prevent="handleSubmit" class="p-6 space-y-5">
            
            <!-- Error message inside modal -->
            <div 
              v-if="formError" 
              class="rounded-xl bg-rose-50 border border-rose-100 p-3 text-xs text-rose-600 flex items-start gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" class="h-4.5 w-4.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              <span>{{ formError }}</span>
            </div>

            <!-- Title Field -->
            <div>
              <label for="modal-title" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Article Title</label>
              <input
                id="modal-title"
                v-model="title"
                type="text"
                required
                placeholder="Give your article a clear, catchy title..."
                class="block w-full px-4 py-2.5 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
              />
            </div>

            <!-- Content Field -->
            <div>
              <label for="modal-content" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Body Content</label>
              <textarea
                id="modal-content"
                v-model="content"
                required
                rows="8"
                placeholder="Write the full content of your article here..."
                class="block w-full px-4 py-2.5 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all resize-y"
              ></textarea>
            </div>

            <!-- Action buttons inside modal footer -->
            <div class="flex justify-end gap-3 pt-4 border-t border-surface-100">
              <Button type="button" variant="secondary" @click="closeModal">Cancel</Button>
              <Button type="submit" :loading="modalLoading">Publish Article</Button>
            </div>

          </form>
        </div>
      </div>
    </transition>
  </div>
</template>
