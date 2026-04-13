'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { Box } from '@chakra-ui/react';
import { ApexOptions } from 'apexcharts';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

export interface BarChartProps {
  chartData: Array<{ name: string; data: number[] }>;
  chartOptions: ApexOptions;
}

export default function BarChart({ chartData, chartOptions }: BarChartProps) {
  const series = chartData.map((item) => ({
    name: item.name,
    data: item.data,
  }));

  return (
    <Box w="100%" h="100%">
      <Chart
        options={chartOptions}
        series={series}
        type="bar"
        width="100%"
        height="100%"
      />
    </Box>
  );
}

