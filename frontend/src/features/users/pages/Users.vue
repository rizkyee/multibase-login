<script setup>
import { ref, onMounted, computed } from 'vue';
import Swal from 'sweetalert2';
import { authService } from '@/features/auth/services/auth.service.js';
import { useAuthStore } from '@/features/auth/stores/auth.js';
import Card from '@/shared/components/Card.vue';
import Button from '@/shared/components/Button.vue';
import { 
  UserPlusIcon, 
  PencilSquareIcon, 
  TrashIcon, 
  MagnifyingGlassIcon,
  XMarkIcon,
  EnvelopeIcon,
  UserIcon,
  KeyIcon,
  TagIcon,
  CheckIcon,
  NoSymbolIcon,
  CheckCircleIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/vue/24/outline';

const authStore = useAuthStore();

const users = ref([]);
const loading = ref(true);
const searchQuery = ref('');

// Modal state
const modalOpen = ref(false);
const isEditing = ref(false);
const editingUserId = ref(null);

// Form fields
const name = ref('');
const email = ref('');
const password = ref('');
const role = ref('user');
const userStatus = ref('pending');
const showPassword = ref(false);
const formError = ref('');
const modalLoading = ref(false);

const loadUsers = async () => {
  try {
    loading.value = true;
    const res = await authService.adminGetUsers();
    users.value = res.data;
  } catch (error) {
    console.error('Error loading users:', error);
    Swal.fire('Error', 'Failed to retrieve users list.', 'error');
  } finally {
    loading.value = false;
  }
};

onMounted(() => {
  loadUsers();
});

// Search filter
const filteredUsers = computed(() => {
  if (!searchQuery.value) return users.value;
  const query = searchQuery.value.toLowerCase();
  return users.value.filter(u => 
    u.name.toLowerCase().includes(query) || 
    u.email.toLowerCase().includes(query) || 
    u.role.toLowerCase().includes(query) ||
    u.status.toLowerCase().includes(query)
  );
});

const openCreateModal = () => {
  isEditing.value = false;
  editingUserId.value = null;
  name.value = '';
  email.value = '';
  password.value = '';
  role.value = 'user';
  userStatus.value = 'active'; // Default active when created manually by Admin
  showPassword.value = false;
  formError.value = '';
  modalOpen.value = true;
};

const openEditModal = (user) => {
  isEditing.value = true;
  editingUserId.value = user.id;
  name.value = user.name;
  email.value = user.email;
  password.value = ''; // leave empty unless modifying
  role.value = user.role;
  userStatus.value = user.status;
  showPassword.value = false;
  formError.value = '';
  modalOpen.value = true;
};

const closeModal = () => {
  modalOpen.value = false;
};

const handleSubmit = async () => {
  formError.value = '';
  
  if (!name.value || !email.value || (!isEditing.value && !password.value)) {
    formError.value = 'Please complete all required fields.';
    return;
  }

  modalLoading.value = true;
  try {
    const payload = {
      name: name.value,
      email: email.value,
      role: role.value,
      status: userStatus.value,
    };

    if (password.value) {
      payload.password = password.value;
    }

    if (isEditing.value) {
      await authService.adminUpdateUser(editingUserId.value, payload);
      Swal.fire('Berhasil!', 'Akun pengguna berhasil diperbarui.', 'success');
    } else {
      await authService.adminCreateUser(payload);
      Swal.fire('Berhasil!', 'Akun pengguna baru berhasil dibuat.', 'success');
    }
    
    closeModal();
    loadUsers();
  } catch (error) {
    console.error('Submit user error:', error);
    formError.value = error.response?.data?.message || 'Proses gagal. Silakan coba lagi.';
  } finally {
    modalLoading.value = false;
  }
};

const handleDelete = async (user) => {
  try {
    const confirmResult = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: `Menghapus akun ${user.name} (${user.email}). Aksi ini bersifat permanen!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal',
      customClass: {
        confirmButton: 'bg-rose-600 hover:bg-rose-700 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-rose-500 cursor-pointer shadow-md mr-2',
        cancelButton: 'bg-surface-100 hover:bg-surface-200 text-surface-700 font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-surface-500 cursor-pointer shadow-md'
      },
      buttonsStyling: false
    });

    if (confirmResult.isConfirmed) {
      await authService.adminDeleteUser(user.id);
      Swal.fire('Terhapus!', 'Pengguna telah dihapus dari sistem.', 'success');
      loadUsers();
    }
  } catch (error) {
    console.error('Delete user error:', error);
    Swal.fire('Error', 'Gagal menghapus pengguna.', 'error');
  }
};

const updateUserStatus = async (user, newStatus) => {
  try {
    const actionText = newStatus === 'active' ? 'mengaktifkan' : (newStatus === 'suspended' ? 'menonaktifkan' : 'memodifikasi');
    const confirmResult = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: `Anda akan ${actionText} akun ${user.name} (${user.email}).`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Ya, Lakukan!',
      cancelButtonText: 'Batal',
      customClass: {
        confirmButton: 'bg-brand-600 hover:bg-brand-700 text-white font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-brand-500 cursor-pointer shadow-md mr-2',
        cancelButton: 'bg-surface-100 hover:bg-surface-200 text-surface-700 font-medium px-4 py-2 rounded-xl text-sm border-0 focus:outline-none focus:ring-2 focus:ring-surface-500 cursor-pointer shadow-md'
      },
      buttonsStyling: false
    });

    if (confirmResult.isConfirmed) {
      await authService.adminUpdateUser(user.id, { status: newStatus });
      Swal.fire('Berhasil!', `Status akun berhasil diubah menjadi ${newStatus.toUpperCase()}.`, 'success');
      loadUsers();
    }
  } catch (error) {
    console.error('Error updating user status:', error);
    Swal.fire('Error', 'Gagal memperbarui status pengguna.', 'error');
  }
};
</script>

<template>
  <div class="space-y-6">
    <!-- Header Page -->
    <div class="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
      <div class="space-y-1">
        <h2 class="text-2xl font-bold text-surface-800">Manage Users</h2>
        <p class="text-surface-500 text-sm">Create, edit, suspend, and delete user accounts</p>
      </div>
      <Button @click="openCreateModal" class="self-start sm:self-auto flex items-center gap-2">
        <UserPlusIcon class="h-4.5 w-4.5" />
        Add User
      </Button>
    </div>

    <!-- Table Card -->
    <Card>
      <!-- Search -->
      <div class="flex items-center mb-6">
        <div class="relative w-full max-w-md">
          <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
            <MagnifyingGlassIcon class="h-5 w-5" />
          </div>
          <input
            v-model="searchQuery"
            type="text"
            placeholder="Search by name, email, role, status..."
            class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 hover:bg-surface-50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent transition-all duration-200 text-sm"
          />
        </div>
      </div>

      <!-- Table Container -->
      <div class="overflow-x-auto rounded-xl border border-surface-100">
        <table class="w-full text-left border-collapse">
          <thead>
            <tr class="bg-surface-50 border-b border-surface-100 text-xs font-semibold text-surface-500 uppercase tracking-wider">
              <th class="px-6 py-4">Name</th>
              <th class="px-6 py-4">Email</th>
              <th class="px-6 py-4">Role</th>
              <th class="px-6 py-4">Status</th>
              <th class="px-6 py-4">Created At</th>
              <th class="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          
          <tbody class="divide-y divide-surface-100/60 text-sm">
            <!-- Loading -->
            <tr v-if="loading">
              <td colspan="6" class="px-6 py-12 text-center text-surface-400">
                <div class="flex justify-center items-center gap-2">
                  <svg class="animate-spin h-5 w-5 text-brand-500" fill="none" viewBox="0 0 24 24">
                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  <span>Fetching users list...</span>
                </div>
              </td>
            </tr>

            <!-- Empty -->
            <tr v-else-if="filteredUsers.length === 0">
              <td colspan="6" class="px-6 py-12 text-center text-surface-400">
                No users found.
              </td>
            </tr>

            <!-- Data Row -->
            <tr 
              v-else 
              v-for="user in filteredUsers" 
              :key="user.id"
              class="hover:bg-surface-50/50 transition-colors"
            >
              <td class="px-6 py-4 font-semibold text-surface-800">{{ user.name }}</td>
              <td class="px-6 py-4 text-surface-500">{{ user.email }}</td>
              <td class="px-6 py-4">
                <span 
                  class="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wide border"
                  :class="{
                    'bg-brand-50 text-brand-700 border-brand-100': user.role === 'admin',
                    'bg-amber-50 text-amber-700 border-amber-100': user.role === 'journalist',
                    'bg-surface-50 text-surface-600 border-surface-200': user.role === 'user',
                  }"
                >
                  {{ user.role }}
                </span>
              </td>
              <td class="px-6 py-4">
                <span 
                  class="inline-flex px-2.5 py-1 rounded-lg text-xs font-semibold uppercase tracking-wide border"
                  :class="{
                    'bg-emerald-50 text-emerald-700 border-emerald-100': user.status === 'active',
                    'bg-amber-50 text-amber-700 border-amber-100': user.status === 'pending',
                    'bg-rose-50 text-rose-700 border-rose-100': user.status === 'suspended',
                  }"
                >
                  {{ user.status }}
                </span>
              </td>
              <td class="px-6 py-4 text-surface-400">
                {{ new Date(user.createdAt).toLocaleDateString('id-ID') }}
              </td>
              <td class="px-6 py-4 text-right">
                <div class="flex items-center justify-end gap-1.5">
                  <!-- Quick status approval for pending users -->
                  <button 
                    v-if="user.status === 'pending'"
                    @click="updateUserStatus(user, 'active')"
                    class="p-2 text-surface-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                    title="Approve User"
                  >
                    <CheckIcon class="h-4.5 w-4.5" />
                  </button>
                  
                  <!-- Quick suspend for active users -->
                  <button 
                    v-if="user.status === 'active' && user.id !== authStore.user.id"
                    @click="updateUserStatus(user, 'suspended')"
                    class="p-2 text-surface-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer"
                    title="Suspend User"
                  >
                    <NoSymbolIcon class="h-4.5 w-4.5" />
                  </button>
                  
                  <!-- Quick unsupend for suspended users -->
                  <button 
                    v-if="user.status === 'suspended'"
                    @click="updateUserStatus(user, 'active')"
                    class="p-2 text-surface-400 hover:text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors cursor-pointer"
                    title="Activate User"
                  >
                    <CheckCircleIcon class="h-4.5 w-4.5" />
                  </button>

                  <button 
                    @click="openEditModal(user)"
                    class="p-2 text-surface-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors cursor-pointer"
                    title="Edit User"
                  >
                    <PencilSquareIcon class="h-4.5 w-4.5" />
                  </button>
                  
                  <button 
                    @click="handleDelete(user)"
                    class="p-2 text-surface-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                    :disabled="user.id === authStore.user.id"
                    :class="user.id === authStore.user.id ? 'opacity-30 cursor-not-allowed' : ''"
                    title="Delete User"
                  >
                    <TrashIcon class="h-4.5 w-4.5" />
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </Card>

    <!-- Create/Edit Modal -->
    <transition
      enter-active-class="ease-out duration-150"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="ease-in duration-100"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div v-if="modalOpen" class="fixed inset-0 z-50 overflow-y-auto bg-surface-900/40 flex items-center justify-center p-4">
        <div class="relative w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden border border-surface-200">
          
          <!-- Modal Header -->
          <div class="flex items-center justify-between p-6 border-b border-surface-100 bg-surface-50/50">
            <h3 class="text-lg font-bold text-surface-800">
              {{ isEditing ? 'Edit User Details' : 'Create User Account' }}
            </h3>
            <button 
              @click="closeModal"
              class="p-2 text-surface-400 hover:bg-surface-100 hover:text-surface-700 rounded-xl cursor-pointer"
            >
              <XMarkIcon class="h-5 w-5" />
            </button>
          </div>

          <!-- Modal Body -->
          <form @submit.prevent="handleSubmit" class="p-6 space-y-4">
            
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

            <!-- Name Field -->
            <div>
              <label for="modal-name" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Name</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <UserIcon class="h-4.5 w-4.5" />
                </div>
                <input
                  id="modal-name"
                  v-model="name"
                  type="text"
                  required
                  placeholder="John Doe"
                  class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
                />
              </div>
            </div>

            <!-- Email Field -->
            <div>
              <label for="modal-email" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Email Address</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <EnvelopeIcon class="h-4.5 w-4.5" />
                </div>
                <input
                  id="modal-email"
                  v-model="email"
                  type="email"
                  required
                  placeholder="john@example.com"
                  class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
                />
              </div>
            </div>

            <!-- Password Field with Show/Hide Toggle -->
            <div>
              <label for="modal-password" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">
                Password {{ isEditing ? '(Leave blank to keep current)' : '' }}
              </label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <KeyIcon class="h-4.5 w-4.5" />
                </div>
                <input
                  id="modal-password"
                  v-model="password"
                  :type="showPassword ? 'text' : 'password'"
                  :required="!isEditing"
                  placeholder="••••••••"
                  class="block w-full pl-11 pr-11 py-2 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all"
                />
                <button
                  type="button"
                  @click="showPassword = !showPassword"
                  class="absolute inset-y-0 right-0 pr-3.5 flex items-center text-surface-400 hover:text-surface-600 cursor-pointer"
                >
                  <EyeIcon v-if="!showPassword" class="h-4.5 w-4.5" />
                  <EyeSlashIcon v-else class="h-4.5 w-4.5" />
                </button>
              </div>
            </div>

            <!-- Role Field -->
            <div>
              <label for="modal-role" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Role</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <TagIcon class="h-4.5 w-4.5" />
                </div>
                <select
                  id="modal-role"
                  v-model="role"
                  class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all appearance-none cursor-pointer"
                >
                  <option value="user">User</option>
                  <option value="journalist">Journalist</option>
                  <option value="admin">Admin</option>
                </select>
              </div>
            </div>

            <!-- Status Field -->
            <div>
              <label for="modal-status" class="block text-xs font-semibold text-surface-500 uppercase tracking-wider mb-2">Account Status</label>
              <div class="relative">
                <div class="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-surface-400">
                  <span class="text-surface-400 text-xs">⚙️</span>
                </div>
                <select
                  id="modal-status"
                  v-model="userStatus"
                  class="block w-full pl-11 pr-4 py-2 bg-surface-50/50 focus:bg-white border border-surface-200 rounded-xl text-surface-800 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent text-sm transition-all appearance-none cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="active">Active</option>
                  <option value="suspended">Suspended</option>
                </select>
              </div>
            </div>

            <!-- Action buttons inside modal footer -->
            <div class="flex justify-end gap-3 pt-4 border-t border-surface-100">
              <Button type="button" variant="secondary" @click="closeModal">Cancel</Button>
              <Button type="submit" :loading="modalLoading">Save Account</Button>
            </div>

          </form>
        </div>
      </div>
    </transition>
  </div>
</template>
