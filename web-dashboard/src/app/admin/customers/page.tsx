'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useRef } from 'react';
import {
  Box,
  Heading,
  Button,
  useColorModeValue,
  useToast,
  Input,
  InputGroup,
  InputLeftElement,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Textarea,
  Text,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { Customer, FilterCustomerDto } from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import DataTable from '../../../components/tables/DataTable';
import LoadingSpinner from '../../../components/loading/LoadingSpinner';
import { MdSearch, MdAdd, MdEdit, MdDelete } from 'react-icons/md';
import { FORM_CONSTANTS } from '../../../constants/form';
import { formatDate } from '../../../utils/date';

export default function CustomersPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const hasInitialLoaded = useRef(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    password: '',
  });

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const brandStars = useColorModeValue('brand.500', 'brand.400');

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      router.push('/auth/sign-in');
      return;
    }
    loadCustomers();
    hasInitialLoaded.current = true;
  }, [isAuthenticated, isAdmin, router]);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const filters: FilterCustomerDto = {};
      if (searchTerm) {
        filters.fullName = searchTerm;
      }
      const data = await apiService.getCustomers(filters);
      setCustomers(data);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) return;
    if (!hasInitialLoaded.current) return;

    const timeoutId = setTimeout(() => {
      loadCustomers();
    }, 500);
    return () => clearTimeout(timeoutId);
  }, [searchTerm, isAuthenticated, isAdmin]);

  const handleCreate = async () => {
    if (!formData.fullName || !formData.dateOfBirth || !formData.phone || !formData.email) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.REQUIRED_FIELDS,
        status: 'error',
      });
      return;
    }
    if (!editingCustomer && !formData.password) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.PASSWORD_REQUIRED,
        status: 'error',
      });
      return;
    }
    try {
      if (editingCustomer) {
        const updateData: any = {
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          phone: formData.phone,
          email: formData.email,
          address: formData.address || undefined,
        };
        if (formData.password) {
          updateData.password = formData.password;
        }
        await apiService.updateCustomer(editingCustomer.id, updateData);
        toast({
          title: 'Success',
          description: 'Customer updated successfully',
          status: 'success',
        });
      } else {
        await apiService.createCustomer({
          fullName: formData.fullName,
          dateOfBirth: formData.dateOfBirth,
          phone: formData.phone,
          email: formData.email,
          address: formData.address || undefined,
          password: formData.password,
        });
        toast({
          title: 'Success',
          description: 'Customer created successfully',
          status: 'success',
        });
      }
      onClose();
      resetForm();
      loadCustomers();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this customer?')) return;
    try {
      await apiService.deleteCustomer(id);
      toast({
        title: 'Success',
        description: 'Customer deleted successfully',
        status: 'success',
      });
      loadCustomers();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      fullName: '',
      dateOfBirth: '',
      phone: '',
      email: '',
      address: '',
      password: '',
    });
    setEditingCustomer(null);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      fullName: customer.fullName,
      dateOfBirth: customer.dateOfBirth.split('T')[0], // Format date for input
      phone: customer.phone,
      email: customer.email,
      address: customer.address || '',
      password: '',
    });
    onOpen();
  };

  const columns = [
    {
      header: 'ID',
      accessor: 'id' as const,
    },
    {
      header: 'Full Name',
      accessor: 'fullName' as const,
    },
    {
      header: 'Email',
      accessor: 'email' as const,
    },
    {
      header: 'Phone',
      accessor: 'phone' as const,
    },
    {
      header: 'Date of Birth',
      accessor: (row: Customer) => formatDate(row.dateOfBirth),
    },
    {
      header: 'Address',
      accessor: (row: Customer) => row.address || 'N/A',
    },
    {
      header: 'Actions',
      accessor: (row: Customer) => (
        <Box>
          <Button
            size="sm"
            leftIcon={<MdEdit />}
            mr={2}
            onClick={(e) => {
              e.stopPropagation();
              openEditModal(row);
            }}
          >
            Edit
          </Button>
          <Button
            size="sm"
            leftIcon={<MdDelete />}
            colorScheme="red"
            onClick={(e) => {
              e.stopPropagation();
              handleDelete(row.id);
            }}
          >
            Delete
          </Button>
        </Box>
      ),
    },
  ];

  if (!isAuthenticated || !isAdmin) {
    return null;
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb="20px">
        <Heading color={textColor}>Manage Customers</Heading>
        <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={() => {
          resetForm();
          onOpen();
        }}>
          Create New
        </Button>
      </Box>

      <Box mb="20px">
        <InputGroup>
          <InputLeftElement pointerEvents="none">
            <MdSearch color="gray.300" />
          </InputLeftElement>
          <Input
            placeholder="Search by name..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </InputGroup>
      </Box>

      <Box bg={bg} borderRadius="15px" p="20px" boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
        {loading ? (
          <LoadingSpinner message="Loading customers..." />
        ) : (
          <DataTable
            data={customers}
            columns={columns}
            emptyMessage="No customers found. Try adjusting your search criteria."
          />
        )}
      </Box>

      <Modal isOpen={isOpen} onClose={() => { onClose(); resetForm(); }} size="xl">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
        <ModalContent>
          <ModalHeader color={textColor}>
            {editingCustomer ? 'Edit Customer' : 'Create New Customer'}
          </ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Full Name<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Input
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.FULL_NAME}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Date of Birth<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Input
                type="date"
                value={formData.dateOfBirth}
                onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Phone<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.PHONE}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Email<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.EMAIL}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Address
              </FormLabel>
              <Textarea
                value={formData.address}
                onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.ADDRESS}
                rows={3}
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Password {!editingCustomer && <Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>}
              </FormLabel>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingCustomer ? FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.PASSWORD_EDIT : FORM_CONSTANTS.PLACEHOLDERS.CUSTOMER.PASSWORD}
                size="lg"
              />
            </FormControl>

            <Box display="flex" justifyContent="flex-end" gap={3} mt={6}>
              <Button onClick={() => { onClose(); resetForm(); }} variant="outline">
                Cancel
              </Button>
              <Button colorScheme="brand" onClick={handleCreate}>
                {editingCustomer ? 'Update' : 'Create'}
              </Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

