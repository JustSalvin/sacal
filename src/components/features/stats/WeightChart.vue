<script setup>
import { ref } from 'vue'
import { Line } from 'vue-chartjs'
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend)

const chartData = ref({
  labels: ['1 Mar', '2 Mar', '3 Mar', '4 Mar', '5 Mar', '6 Mar', '7 Mar'],
  datasets: [
    {
      label: 'Peso (kg)',
      data: [80.5, 80.2, 80.1, 79.8, 79.6, 79.4, 79.2],
      borderColor: '#10B981',
      backgroundColor: '#10B981',
      tension: 0.4,
    },
  ],
})

const chartOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
  },
  scales: {
    y: {
      min: Math.min(...chartData.value.datasets[0].data) - 1,
      max: Math.max(...chartData.value.datasets[0].data) + 1,
      ticks: {
        stepSize: 0.5,
      },
    },
  },
}
</script>

<template>
  <div class="h-[300px]">
    <Line :data="chartData" :options="chartOptions" />
  </div>
</template>
