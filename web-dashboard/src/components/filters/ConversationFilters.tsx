'use client';
import React from 'react';
import {
  Box,
  Flex,
  FormControl,
  FormLabel,
  Input,
  Select,
  Button,
  useColorModeValue,
} from '@chakra-ui/react';
import { IssueType, ConversationStatus, FilterConversationDto } from '../../types/api';

export interface ConversationFiltersProps {
  filters: FilterConversationDto;
  onFilterChange: (filters: FilterConversationDto) => void;
  onReset: () => void;
  staffOptions?: { id: number; name: string }[];
  customerOptions?: { id: number; fullName: string }[];
}

export default function ConversationFilters({
  filters,
  onFilterChange,
  onReset,
  staffOptions,
  customerOptions,
}: ConversationFiltersProps) {
  const bg = useColorModeValue('white', 'navy.800');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');

  return (
    <Box bg={bg} p={4} borderRadius="lg" border="1px" borderColor={borderColor} mb={4}>
      <Flex direction={{ base: 'column', md: 'row' }} gap={4} flexWrap="wrap">
        <FormControl flex="1" minW="200px">
          <FormLabel fontSize="sm">From Date</FormLabel>
          <Input
            type="date"
            size="sm"
            value={filters.startDate || ''}
            onChange={(e) => onFilterChange({ ...filters, startDate: e.target.value })}
          />
        </FormControl>

        <FormControl flex="1" minW="200px">
          <FormLabel fontSize="sm">To Date</FormLabel>
          <Input
            type="date"
            size="sm"
            value={filters.endDate || ''}
            onChange={(e) => onFilterChange({ ...filters, endDate: e.target.value })}
          />
        </FormControl>

        <FormControl flex="1" minW="200px">
          <FormLabel fontSize="sm">Issue Type</FormLabel>
          <Select
            size="sm"
            value={filters.issueType || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                issueType: e.target.value ? (e.target.value as IssueType) : undefined,
              })
            }
          >
            <option value="">All</option>
            {Object.values(IssueType).map((type) => (
              <option key={type} value={type}>
                {type}
              </option>
            ))}
          </Select>
        </FormControl>

        <FormControl flex="1" minW="200px">
          <FormLabel fontSize="sm">Status</FormLabel>
          <Select
            size="sm"
            value={filters.status || ''}
            onChange={(e) =>
              onFilterChange({
                ...filters,
                status: e.target.value ? (e.target.value as ConversationStatus) : undefined,
              })
            }
          >
            <option value="">All</option>
            {Object.values(ConversationStatus).map((status) => (
              <option key={status} value={status}>
                {status}
              </option>
            ))}
          </Select>
        </FormControl>

        {staffOptions && (
          <FormControl flex="1" minW="200px">
            <FormLabel fontSize="sm">Staff</FormLabel>
            <Select
              size="sm"
              value={filters.staffId || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  staffId: e.target.value ? parseInt(e.target.value) : undefined,
                })
              }
            >
              <option value="">All</option>
              {staffOptions.map((staff) => (
                <option key={staff.id} value={staff.id}>
                  {staff.name}
                </option>
              ))}
            </Select>
          </FormControl>
        )}

        {customerOptions && (
          <FormControl flex="1" minW="200px">
            <FormLabel fontSize="sm">Customer</FormLabel>
            <Select
              size="sm"
              value={filters.customerId || ''}
              onChange={(e) =>
                onFilterChange({
                  ...filters,
                  customerId: e.target.value ? parseInt(e.target.value) : undefined,
                })
              }
            >
              <option value="">All</option>
              {customerOptions.map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.fullName}
                </option>
              ))}
            </Select>
          </FormControl>
        )}

        <Flex align="end" gap={2}>
          <Button size="sm" onClick={onReset}>
            Reset
          </Button>
        </Flex>
      </Flex>
    </Box>
  );
}

