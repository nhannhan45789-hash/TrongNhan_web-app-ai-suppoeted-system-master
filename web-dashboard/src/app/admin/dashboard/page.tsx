'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  SimpleGrid,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  useColorModeValue,
  Card,
  CardBody,
  Text,
  useToast,
  Spinner,
  Flex,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { Conversation, User, Customer } from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import { MdPeople, MdChat, MdPerson, MdTrendingUp } from 'react-icons/md';
import LoadingSpinner from '../../../components/loading/LoadingSpinner';

export default function AdminDashboard() {
  const { isAuthenticated, isAdmin, isStaff, user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');

  const [stats, setStats] = useState({
    totalConversations: 0,
    openConversations: 0,
    totalUsers: 0,
    totalCustomers: 0,
    loading: true,
  });

  useEffect(() => {
    // Check localStorage first to avoid race conditions after login
    const token = localStorage.getItem('token');
    const storedUser = localStorage.getItem('user');
    
    // If no token, redirect immediately
    if (!token) {
      router.replace('/auth/sign-in');
      return;
    }
    
    // Check role from localStorage if state not ready yet
    let hasValidRole = isAdmin || isStaff;
    if (!hasValidRole && storedUser) {
      try {
        const user = JSON.parse(storedUser);
        hasValidRole = user.role === 'Admin' || user.role === 'Staff';
        if (!hasValidRole) {
          router.replace('/auth/sign-in');
          return;
        }
      } catch (e) {
        router.replace('/auth/sign-in');
        return;
      }
    }
    
    // If we have token and valid role, proceed (state will catch up)
    if (token && hasValidRole) {
      // Wait a bit for state to update, then load stats
      const timer = setTimeout(() => {
        if (isAuthenticated && (isAdmin || isStaff)) {
          loadStats();
        } else if (isAuthenticated) {
          // State updated but role check failed
          router.replace('/auth/sign-in');
        }
      }, 200);
      
      return () => clearTimeout(timer);
    } else if (!hasValidRole) {
      router.replace('/auth/sign-in');
    }
  }, [isAuthenticated, isAdmin, isStaff, router]);

  const loadStats = async () => {
    try {
      setStats((prev) => ({ ...prev, loading: true }));
      const [conversations, users, customers] = await Promise.all([
        apiService.getConversations(),
        isAdmin ? apiService.getUsers() : Promise.resolve([]),
        isAdmin ? apiService.getCustomers() : Promise.resolve([]),
      ]);

      const openConversations = conversations.filter(
        (c: Conversation) => c.status === 'Open' || c.status === 'InProgress'
      ).length;

      setStats({
        totalConversations: conversations.length,
        openConversations,
        totalUsers: users.length,
        totalCustomers: customers.length,
        loading: false,
      });
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error) || 'Failed to load dashboard statistics',
        status: 'error',
      });
      setStats((prev) => ({ ...prev, loading: false }));
    }
  };

  if (!isAuthenticated || (!isAdmin && !isStaff)) {
    return null;
  }

  if (stats.loading) {
    return (
      <Box>
        <LoadingSpinner message="Loading dashboard..." />
      </Box>
    );
  }

  return (
    <Box>
      <Heading mb="20px" color={textColor}>
        Dashboard
      </Heading>
      {user && (
        <Text mb="20px" color={textColor} fontSize="lg">
          Welcome back, {user.name}!
        </Text>
      )}

      <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} gap="20px" mb="30px">
        <Card bg={bg} borderColor={borderColor} borderWidth="1px">
          <CardBody>
            <Stat>
              <Flex align="center" justify="space-between">
                <Box>
                  <StatLabel color="gray.500">Total Conversations</StatLabel>
                  <StatNumber color={textColor}>{stats.totalConversations}</StatNumber>
                  <StatHelpText m={0}>
                    {stats.openConversations} currently open
                  </StatHelpText>
                </Box>
                <Box color="brand.500" fontSize="3xl">
                  <MdChat />
                </Box>
              </Flex>
            </Stat>
          </CardBody>
        </Card>

        <Card bg={bg} borderColor={borderColor} borderWidth="1px">
          <CardBody>
            <Stat>
              <Flex align="center" justify="space-between">
                <Box>
                  <StatLabel color="gray.500">Open Conversations</StatLabel>
                  <StatNumber color={textColor}>{stats.openConversations}</StatNumber>
                  <StatHelpText m={0}>
                    Requiring attention
                  </StatHelpText>
                </Box>
                <Box color="blue.500" fontSize="3xl">
                  <MdTrendingUp />
                </Box>
              </Flex>
            </Stat>
          </CardBody>
        </Card>

        {isAdmin && (
          <>
            <Card bg={bg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <Flex align="center" justify="space-between">
                    <Box>
                      <StatLabel color="gray.500">Total Staff</StatLabel>
                      <StatNumber color={textColor}>{stats.totalUsers}</StatNumber>
                      <StatHelpText m={0}>
                        Active users
                      </StatHelpText>
                    </Box>
                    <Box color="green.500" fontSize="3xl">
                      <MdPeople />
                    </Box>
                  </Flex>
                </Stat>
              </CardBody>
            </Card>

            <Card bg={bg} borderColor={borderColor} borderWidth="1px">
              <CardBody>
                <Stat>
                  <Flex align="center" justify="space-between">
                    <Box>
                      <StatLabel color="gray.500">Total Customers</StatLabel>
                      <StatNumber color={textColor}>{stats.totalCustomers}</StatNumber>
                      <StatHelpText m={0}>
                        Registered customers
                      </StatHelpText>
                    </Box>
                    <Box color="purple.500" fontSize="3xl">
                      <MdPerson />
                    </Box>
                  </Flex>
                </Stat>
              </CardBody>
            </Card>
          </>
        )}
      </SimpleGrid>
    </Box>
  );
}

