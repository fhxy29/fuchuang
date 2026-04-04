<template>
  <div class="auth-page">
    <button class="auth-theme-switch" type="button" @click="toggleTheme">
      {{ isDark ? '切换到浅色模式' : '切换到深色模式' }}
    </button>
    <div class="auth-page__hero">
      <div class="status-pill">职业规划工作台</div>
      <h1>大学生职业规划智能体</h1>
      <p>围绕简历解析、能力画像、人岗匹配、报告生成和 AI 咨询，构建一套清晰、可信、可持续更新的职业规划界面。</p>
      <ul>
        <li>上传简历后自动生成学生能力画像</li>
        <li>对比岗位要求输出多维匹配结果</li>
        <li>沉淀可编辑、可导出的成长报告与行动计划</li>
      </ul>
    </div>

    <div class="auth-card glass-panel">
      <h2>登录系统</h2>
      <el-form @submit.prevent>
        <el-form-item label="用户名">
          <el-input v-model="form.username" placeholder="输入用户名，例如 demo" />
        </el-form-item>
        <el-form-item label="密码">
          <el-input v-model="form.password" type="password" placeholder="输入密码" show-password />
        </el-form-item>
        <el-alert v-if="authStore.errorMessage" :title="authStore.errorMessage" type="error" :closable="false" />
        <el-button class="auth-card__submit" type="primary" :loading="authStore.state === 'loading'" @click="handleLogin">进入工作台</el-button>
        <el-button text @click="router.push('/auth/register')">没有账号？去注册</el-button>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive } from 'vue';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import { useTheme } from '@/composables/useTheme';
import { useAuthStore } from '@/stores/auth';
import { useProfileStore } from '@/stores/profile';

const router = useRouter();
const authStore = useAuthStore();
const profileStore = useProfileStore();
const { isDark, toggleTheme } = useTheme();

const form = reactive({
  username: 'demo',
  password: '123456'
});

async function handleLogin() {
  try {
    await authStore.login(form.username, form.password);
    const profile = await profileStore.fetchProfile();
    ElMessage.success('登录成功');
    router.push(profile ? '/dashboard' : '/resume/upload');
  } catch {
    // handled in store
  }
}
</script>

<style scoped lang="scss">
@use './auth-page.scss';
</style>
