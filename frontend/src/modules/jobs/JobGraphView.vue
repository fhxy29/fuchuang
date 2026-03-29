<template>
  <div>
    <div ref="chartRef" class="chart"></div>
    <div v-if="edges.length" class="relation-grid">
      <article v-for="edge in edges" :key="`${edge.source}-${edge.target}-${edge.relationType}`" class="relation-card">
        <div class="relation-card__head">
          <strong>{{ findNode(edge.source) }}</strong>
          <span>{{ edge.relationType }}</span>
          <strong>{{ findNode(edge.target) }}</strong>
        </div>
        <ul>
          <li v-for="suggestion in edge.suggestions" :key="suggestion">{{ suggestion }}</li>
        </ul>
      </article>
    </div>
  </div>
</template>

<script setup lang="ts">
import * as echarts from 'echarts';
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { useTheme } from '@/composables/useTheme';
import type { JobGraphEdge, JobGraphNode } from '@/types/domain';

const props = defineProps<{
  nodes: JobGraphNode[];
  edges: JobGraphEdge[];
}>();

const chartRef = ref<HTMLDivElement | null>(null);
let chart: echarts.ECharts | null = null;
const { theme } = useTheme();

const nodeNameMap = computed(() =>
  Object.fromEntries(props.nodes.map((item) => [item.id, item.name]))
);

function renderChart() {
  if (!chartRef.value) {
    return;
  }

  const style = getComputedStyle(document.documentElement);
  const primary = style.getPropertyValue('--primary').trim();
  const accent = style.getPropertyValue('--accent').trim();
  const secondary = style.getPropertyValue('--secondary').trim();
  const text = style.getPropertyValue('--text').trim();
  const line = style.getPropertyValue('--line').trim();

  chart ??= echarts.init(chartRef.value);
  chart.setOption({
    backgroundColor: 'transparent',
    tooltip: {
      trigger: 'item'
    },
    animationDuration: 450,
    series: [
      {
        type: 'graph',
        layout: 'force',
        roam: true,
        draggable: false,
        force: {
          repulsion: 230,
          edgeLength: 140
        },
        label: {
          show: true,
          color: text,
          fontSize: 13
        },
        lineStyle: {
          color: line,
          width: 1.5,
          curveness: 0.18
        },
        edgeLabel: {
          show: true,
          formatter: ({ data }: { data: JobGraphEdge }) => data.relationType,
          color: text,
          fontSize: 11
        },
        data: props.nodes.map((item) => ({
          ...item,
          symbolSize: item.type === 'entry' ? 64 : item.type === 'growth' ? 54 : 48,
          itemStyle: {
            color: item.type === 'entry' ? primary : item.type === 'growth' ? accent : secondary,
            shadowBlur: 18,
            shadowColor: item.type === 'entry' ? withAlpha(primary, 0.35) : withAlpha(accent, 0.28)
          }
        })),
        links: props.edges.map((item) => ({
          source: item.source,
          target: item.target,
          value: item.relationType
        }))
      }
    ]
  });
}

function findNode(id: string) {
  return nodeNameMap.value[id] ?? id;
}

onMounted(renderChart);
watch(() => props.nodes, renderChart, { deep: true });
watch(() => props.edges, renderChart, { deep: true });
watch(theme, renderChart);
onBeforeUnmount(() => chart?.dispose());

function withAlpha(color: string, alpha: number) {
  if (color.startsWith('#')) {
    const hex = color.slice(1);
    const values = hex.length === 3
      ? hex.split('').map((item) => Number.parseInt(item.repeat(2), 16))
      : [hex.slice(0, 2), hex.slice(2, 4), hex.slice(4, 6)].map((item) => Number.parseInt(item, 16));
    return `rgba(${values.join(', ')}, ${alpha})`;
  }

  if (color.startsWith('rgb(')) {
    return color.replace('rgb(', 'rgba(').replace(')', `, ${alpha})`);
  }

  return color;
}
</script>

<style scoped lang="scss">
.chart {
  min-height: 320px;
}

.relation-grid {
  display: grid;
  gap: 12px;
  margin-top: 16px;
}

.relation-card {
  padding: 16px 18px;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: color-mix(in srgb, var(--bg-elevated) 80%, transparent 20%);
}

.relation-card__head {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: center;
}

.relation-card__head span {
  color: var(--primary);
  font-size: 13px;
}

.relation-card ul {
  margin: 12px 0 0;
  padding-left: 18px;
  color: var(--muted);
  display: grid;
  gap: 8px;
  line-height: 1.7;
}
</style>
