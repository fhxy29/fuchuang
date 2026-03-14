import { computed, ref } from 'vue';
import { defineStore } from 'pinia';
import { careerService } from '@/services';
import type { AsyncState, StudentProfile } from '@/types/domain';

function cloneProfile(profile: StudentProfile) {
  return JSON.parse(JSON.stringify(profile)) as StudentProfile;
}

export const useProfileStore = defineStore('profile', () => {
  const profile = ref<StudentProfile | null>(null);
  const state = ref<AsyncState>('idle');
  const errorMessage = ref('');
  const dirty = ref(false);

  const hasProfile = computed(() => Boolean(profile.value));

  async function fetchProfile() {
    state.value = 'loading';
    errorMessage.value = '';
    try {
      const result = await careerService.getStudentProfile();
      profile.value = result ? cloneProfile(result) : null;
      dirty.value = false;
      state.value = 'success';
      return profile.value;
    } catch (error) {
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '获取画像失败';
      throw error;
    }
  }

  function setProfile(next: StudentProfile) {
    profile.value = cloneProfile(next);
    dirty.value = true;
  }

  async function saveProfile() {
    if (!profile.value) {
      return null;
    }
    state.value = 'loading';
    try {
      profile.value = await careerService.updateStudentProfile(profile.value);
      dirty.value = false;
      state.value = 'success';
      return profile.value;
    } catch (error) {
      state.value = 'error';
      errorMessage.value = error instanceof Error ? error.message : '保存画像失败';
      throw error;
    }
  }

  function markDirty(next = true) {
    dirty.value = next;
  }

  return {
    profile,
    state,
    errorMessage,
    dirty,
    hasProfile,
    fetchProfile,
    setProfile,
    saveProfile,
    markDirty
  };
});
