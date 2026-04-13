'use client';
export const dynamic = 'force-dynamic';

import React from 'react';
import {
  Box,
  Heading,
  useColorModeValue,
  VStack,
  HStack,
  Text,
  Divider,
  Card,
  CardBody,
  Badge,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { UserRole } from '../../../types/api';
import { formatDate } from '../../../utils/date';

export default function ProfilePage() {
  const { user, customer, isAuthenticated, isAdmin, isStaff } = useAuth();
  const router = useRouter();

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const secondaryTextColor = useColorModeValue('gray.600', 'gray.400');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.200');

  React.useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
    }
  }, [isAuthenticated, router]);

  if (!isAuthenticated) {
    return null;
  }

  const displayData = user
    ? {
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      }
    : customer
    ? {
        name: customer.fullName,
        email: customer.email,
        phone: customer.phone,
        dateOfBirth: customer.dateOfBirth,
        address: customer.address,
        createdAt: customer.createdAt,
        updatedAt: customer.updatedAt,
      }
    : null;

  if (!displayData) {
    return null;
  }

  return (
    <Box>
      <Heading color={textColor} mb="30px">
        Profile
      </Heading>

      <Card bg={bg} borderRadius="15px" boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
        <CardBody p="30px">
          <VStack spacing={6} align="stretch">
            <Box>
              <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                Name
              </Text>
              <Text fontSize="lg" fontWeight="600" color={textColor}>
                {displayData.name}
              </Text>
            </Box>

            <Divider borderColor={borderColor} />

            <Box>
              <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                Email
              </Text>
              <Text fontSize="lg" fontWeight="600" color={textColor}>
                {displayData.email}
              </Text>
            </Box>

            <Divider borderColor={borderColor} />

            <Box>
              <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                Phone
              </Text>
              <Text fontSize="lg" fontWeight="600" color={textColor}>
                {displayData.phone}
              </Text>
            </Box>

            {user && (
              <>
                <Divider borderColor={borderColor} />
                <Box>
                  <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                    Role
                  </Text>
                  <HStack>
                    <Badge
                      colorScheme={user.role === UserRole.Admin ? 'purple' : 'blue'}
                      fontSize="md"
                      px={3}
                      py={1}
                    >
                      {user.role}
                    </Badge>
                  </HStack>
                </Box>
              </>
            )}

            {customer && customer.dateOfBirth && (
              <>
                <Divider borderColor={borderColor} />
                <Box>
                  <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                    Date of Birth
                  </Text>
                  <Text fontSize="lg" fontWeight="600" color={textColor}>
                    {formatDate(customer.dateOfBirth)}
                  </Text>
                </Box>
              </>
            )}

            {customer && customer.address && (
              <>
                <Divider borderColor={borderColor} />
                <Box>
                  <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                    Address
                  </Text>
                  <Text fontSize="lg" fontWeight="600" color={textColor}>
                    {customer.address}
                  </Text>
                </Box>
              </>
            )}

            <Divider borderColor={borderColor} />

            <Box>
              <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                Account Created
              </Text>
              <Text fontSize="lg" fontWeight="600" color={textColor}>
                {formatDate(displayData.createdAt)}
              </Text>
            </Box>

            <Divider borderColor={borderColor} />

            <Box>
              <Text fontSize="sm" color={secondaryTextColor} mb="8px">
                Last Updated
              </Text>
              <Text fontSize="lg" fontWeight="600" color={textColor}>
                {formatDate(displayData.updatedAt)}
              </Text>
            </Box>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}

