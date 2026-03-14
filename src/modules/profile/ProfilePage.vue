<template>
  <div class="fade-slide">
    <div class="page-header">
      <div>
        <h1 class="page-title">学生能力画像</h1>
        <p class="page-subtitle">允许在 AI 解析结果基础上进行人工修订，并以完整度、竞争力和能力维度评分形成可视化画像。</p>
      </div>
      <div class="status-pill">{{ profileStore.dirty ? '存在未保存修改' : '画像已同步' }}</div>
    </div>

    <el-empty v-if="!editableProfile" description="暂未生成能力画像，请先上传简历。">
      <el-button type="primary" @click="router.push('/resume/upload')">前往上传</el-button>
    </el-empty>

    <template v-else>
      <div class="metric-grid">
        <div class="metric-card">
          <div class="metric-card__label">画像完整度</div>
          <div class="metric-card__value">{{ editableProfile.completeness }}%</div>
        </div>
        <div class="metric-card">
          <div class="metric-card__label">竞争力评分</div>
          <div class="metric-card__value">{{ editableProfile.competitiveness }}</div>
        </div>
        <div class="metric-card">
          <div class="metric-card__label">目标方向</div>
          <div class="metric-card__value profile-card__value">{{ editableProfile.targetDirection }}</div>
        </div>
      </div>

      <div class="two-column profile-grid">
        <section class="section-card">
          <h2 class="section-title">基础信息</h2>
          <div class="form-grid">
            <el-input v-model="editableProfile.fullName" placeholder="姓名" />
            <el-input v-model="editableProfile.school" placeholder="学校" />
            <el-input v-model="editableProfile.major" placeholder="专业" />
            <el-input v-model="editableProfile.graduationYear" placeholder="毕业年份" />
          </div>
          <el-input v-model="editableProfile.targetDirection" class="block" placeholder="目标方向" />

          <h2 class="section-title">技能标签</h2>
          <EditableTagList :items="editableProfile.skills" placeholder="输入技能后回车" @add="addItem('skills', $event)" @remove="removeItem('skills', $event)" />

          <h2 class="section-title">证书</h2>
          <EditableTagList :items="editableProfile.certificates" placeholder="输入证书后回车" @add="addItem('certificates', $event)" @remove="removeItem('certificates', $event)" />

          <h2 class="section-title">个人优势</h2>
          <EditableTagList :items="editableProfile.strengths" placeholder="输入优势描述" @add="addItem('strengths', $event)" @remove="removeItem('strengths', $event)" />
        </section>

        <section class="section-card">
          <h2 class="section-title">能力评分</h2>
          <div class="score-grid">
            <label v-for="item in scoreItems" :key="item.key" class="score-row">
              <span>{{ item.label }}</span>
              <el-slider v-model="editableProfile.abilityScores[item.key]" :max="100" />
            </label>
          </div>

          <h2 class="section-title">项目经历</h2>
          <EditableTagList :items="editableProfile.projectExperiences" placeholder="补充项目经历" @add="addItem('projectExperiences', $event)" @remove="removeItem('projectExperiences', $event)" />

          <h2 class="section-title">实习经历</h2>
          <EditableTagList :items="editableProfile.internshipExperiences" placeholder="补充实习经历" @add="addItem('internshipExperiences', $event)" @remove="removeItem('internshipExperiences', $event)" />
        </section>
      </div>

      <div class="actions">
        <el-button type="primary" :loading="profileStore.state === 'loading'" @click="saveProfile">保存画像</el-button>
        <el-button @click="resetProfile">恢复上次保存内容</el-button>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { onBeforeRouteLeave, useRouter } from 'vue-router';
import EditableTagList from '@/components/EditableTagList.vue';
import { useProfileStore } from '@/stores/profile';
import type { StudentProfile } from '@/types/domain';

const router = useRouter();
const profileStore = useProfileStore();
const editableProfile = ref<StudentProfile | null>(null);
const syncing = ref(true);

const scoreItems = [
  { key: 'learning', label: '学习能力' },
  { key: 'communication', label: '沟通能力' },
  { key: 'resilience', label: '抗压能力' },
  { key: 'innovation', label: '创新能力' },
  { key: 'execution', label: '执行能力' }
] as const;

function cloneProfile(profile: StudentProfile) {
  return JSON.parse(JSON.stringify(profile)) as StudentProfile;
}

onMounted(async () => {
  const profile = profileStore.profile ?? (await profileStore.fetchProfile());
  syncEditableProfile(profile ? cloneProfile(profile) : null);
  window.addEventListener('beforeunload', beforeUnloadHandler);
});

watch(
  editableProfile,
  (value) => {
    if (!value || syncing.value) {
      return;
    }
    profileStore.markDirty(true);
  },
  { deep: true }
);

function addItem(key: keyof Pick<StudentProfile, 'skills' | 'certificates' | 'strengths' | 'projectExperiences' | 'internshipExperiences'>, value: string) {
  editableProfile.value?.[key].push(value);
}

function removeItem(key: keyof Pick<StudentProfile, 'skills' | 'certificates' | 'strengths' | 'projectExperiences' | 'internshipExperiences'>, index: number) {
  editableProfile.value?.[key].splice(index, 1);
}

async function saveProfile() {
  if (!editableProfile.value) {
    return;
  }
  profileStore.setProfile(editableProfile.value);
  await profileStore.saveProfile();
  syncEditableProfile(profileStore.profile ? cloneProfile(profileStore.profile) : null);
  ElMessage.success('能力画像已保存');
}

function resetProfile() {
  syncEditableProfile(profileStore.profile ? cloneProfile(profileStore.profile) : null);
  profileStore.markDirty(false);
}

function syncEditableProfile(profile: StudentProfile | null) {
  syncing.value = true;
  editableProfile.value = profile;
  queueMicrotask(() => {
    syncing.value = false;
  });
}

function beforeUnloadHandler(event: BeforeUnloadEvent) {
  if (!profileStore.dirty) {
    return;
  }
  event.preventDefault();
  event.returnValue = '';
}

onBeforeRouteLeave(async () => {
  if (!profileStore.dirty) {
    return true;
  }
  try {
    await ElMessageBox.confirm('画像存在未保存修改，确认离开当前页面？', '离开确认', { type: 'warning' });
    return true;
  } catch {
    return false;
  }
});

onBeforeUnmount(() => {
  window.removeEventListener('beforeunload', beforeUnloadHandler);
});
</script>

<style scoped lang="scss">
.profile-grid {
  margin-top: 24px;
}

.profile-card__value {
  font-size: 20px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 12px;
  margin-bottom: 12px;
}

.block {
  margin-bottom: 20px;
}

.score-grid {
  display: grid;
  gap: 12px;
}

.score-row {
  display: grid;
  gap: 10px;
}

.actions {
  display: flex;
  gap: 12px;
  margin-top: 20px;
}

@media (max-width: 720px) {
  .form-grid {
    grid-template-columns: 1fr;
  }

  .actions {
    flex-direction: column;
  }
}
</style>
