'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  useColorModeValue,
  useToast,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { Conversation, FilterConversationDto } from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import DataTable from '../../../components/tables/DataTable';
import ConversationFilters from '../../../components/filters/ConversationFilters';
import LoadingSpinner from '../../../components/loading/LoadingSpinner';
import ErrorMessage from '../../../components/error/ErrorMessage';
import { formatDate } from '../../../utils/date';

export default function CustomerConversationsPage() {
  const { isAuthenticated, isCustomer } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterConversationDto>({});

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');

  const loadConversations = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getMyConversations(filters);
      setConversations(data);
    } catch (error: unknown) {
      const errorMessage = getErrorMessage(error);
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !isCustomer) {
      router.push('/auth/sign-in');
      return;
    }
    loadConversations();
  }, [isAuthenticated, isCustomer, router]);

  useEffect(() => {
    if (isAuthenticated && isCustomer) {
      loadConversations();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const columns = [
    {
      header: 'ID',
      accessor: 'id' as const,
    },
    {
      header: 'Staff',
      accessor: (row: Conversation) => row.staff?.name || 'Unassigned',
    },
    {
      header: 'Issue Type',
      accessor: 'issueType' as const,
    },
    {
      header: 'Status',
      accessor: 'status' as const,
    },
    {
      header: 'Created Date',
      accessor: (row: Conversation) => formatDate(row.createdAt),
    },
  ];

  if (!isAuthenticated || !isCustomer) {
    return null;
  }

  return (
    <Box>
      <Heading mb="20px" color={textColor}>
        Conversation History
      </Heading>

      <ConversationFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={() => setFilters({})}
      />

      <Box bg={bg} borderRadius="15px" p="20px">
        {loading ? (
          <LoadingSpinner message="Loading conversations..." />
        ) : error ? (
          <ErrorMessage message={error} />
        ) : (
          <DataTable
            data={conversations}
            columns={columns}
            onRowClick={(row) => router.push(`/customer/conversations/${row.id}`)}
            emptyMessage="No conversations found. Start a new conversation to get help."
          />
        )}
      </Box>
    </Box>
  );
}

