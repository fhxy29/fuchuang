<template>
  <div class="glass-panel upload-card fade-slide">
    <div class="upload-card__copy">
      <h3>上传简历以启动能力解析</h3>
      <p>支持 PDF / Word，系统会自动提取经历、技能、证书与能力维度，随后进入能力画像页面。</p>
    </div>

    <label class="upload-card__dropzone">
      <input class="upload-card__input" type="file" accept=".pdf,.doc,.docx" @change="handleChange" />
      <div class="upload-card__title">{{ file ? file.name : '拖拽或点击选择简历文件' }}</div>
      <div class="soft-text">{{ file ? formatSize(file.size) : '建议上传最近一次求职版本，便于能力拆解更准确。' }}</div>
    </label>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  file: File | null;
}>();

const emit = defineEmits<{
  select: [file: File | null];
}>();

function handleChange(event: Event) {
  const target = event.target as HTMLInputElement;
  emit('select', target.files?.[0] ?? null);
}

function formatSize(size: number) {
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / 1024 / 1024).toFixed(1)} MB`;
}
</script>

<style scoped lang="scss">
.upload-card {
  padding: 32px;
  display: grid;
  gap: 24px;
}

.upload-card__copy h3 {
  margin: 0 0 12px;
  font-size: 28px;
  color: var(--text-strong);
}

.upload-card__copy p {
  margin: 0;
  color: var(--muted);
  line-height: 1.8;
}

.upload-card__dropzone {
  display: grid;
  gap: 14px;
  padding: 28px;
  border-radius: 24px;
  border: 1px dashed color-mix(in srgb, var(--primary) 36%, transparent 64%);
  background:
    linear-gradient(180deg, color-mix(in srgb, var(--bg-elevated) 76%, transparent 24%), color-mix(in srgb, var(--bg-panel-strong) 88%, transparent 12%)),
    radial-gradient(circle at top right, color-mix(in srgb, var(--primary) 12%, transparent 88%), transparent 36%);
  cursor: pointer;
  transition: transform var(--transition-base), border-color var(--transition-base), box-shadow var(--transition-base);
}

.upload-card__dropzone:hover {
  transform: translateY(-3px);
  border-color: color-mix(in srgb, var(--primary) 56%, transparent 44%);
  box-shadow: var(--shadow-glow);
}

.upload-card__title {
  font-size: 18px;
  font-weight: 700;
  color: var(--text-strong);
}

.upload-card__input {
  display: none;
}
</style>
