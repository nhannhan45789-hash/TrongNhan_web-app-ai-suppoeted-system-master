'use client';
import React from 'react';
import dynamic from 'next/dynamic';
import { Box } from '@chakra-ui/react';
import { ApexOptions } from 'apexcharts';

const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

export interface PieChartProps {
  chartData: number[];
  chartOptions: ApexOptions;
  h?: string;
  w?: string;
}

export default function PieChart({ chartData, chartOptions, h = '100%', w = '100%' }: PieChartProps) {
  const series = chartData;

  return (
    <Box w={w} h={h}>
      <Chart
        options={chartOptions}
        series={series}
        type="donut"
        width="100%"
        height="100%"
      />
    </Box>
  );
}

