'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect } from 'react';
import {
  Box,
  Heading,
  Button,
  useColorModeValue,
  useToast,
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalCloseButton,
  useDisclosure,
  FormControl,
  FormLabel,
  Input,
  Select,
  Text,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { User, UserRole } from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import DataTable from '../../../components/tables/DataTable';
import LoadingSpinner from '../../../components/loading/LoadingSpinner';
import { MdAdd, MdEdit, MdDelete } from 'react-icons/md';
import { FORM_CONSTANTS } from '../../../constants/form';

export default function UsersPage() {
  const { isAuthenticated, isAdmin } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    role: UserRole.Staff,
  });

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const brandStars = useColorModeValue('brand.500', 'brand.400');

  useEffect(() => {
    if (!isAuthenticated || !isAdmin) {
      router.push('/auth/sign-in');
      return;
    }
    loadUsers();
  }, [isAuthenticated, isAdmin, router]);

  const loadUsers = async () => {
    setLoading(true);
    try {
      const data = await apiService.getUsers();
      setUsers(data);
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

  const handleCreate = async () => {
    if (!formData.name || !formData.email || !formData.phone || !formData.password) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.REQUIRED_FIELDS,
        status: 'error',
      });
      return;
    }
    if (formData.password.length < FORM_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.PASSWORD_MIN_LENGTH,
        status: 'error',
      });
      return;
    }
    try {
      await apiService.createUser(formData);
      toast({
        title: 'Success',
        description: 'User created successfully',
        status: 'success',
      });
      onClose();
      resetForm();
      loadUsers();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const handleUpdate = async () => {
    if (!editingUser) return;
    if (!formData.name || !formData.email || !formData.phone) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.REQUIRED_FIELDS,
        status: 'error',
      });
      return;
    }
    if (formData.password && formData.password.length < FORM_CONSTANTS.VALIDATION.PASSWORD_MIN_LENGTH) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.PASSWORD_MIN_LENGTH,
        status: 'error',
      });
      return;
    }
    try {
      const updateData: any = {
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
      };
      if (formData.password) {
        updateData.password = formData.password;
      }
      await apiService.updateUser(editingUser.id, updateData);
      toast({
        title: 'Success',
        description: 'User updated successfully',
        status: 'success',
      });
      onClose();
      resetForm();
      loadUsers();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this user?')) return;
    try {
      await apiService.deleteUser(id);
      toast({
        title: 'Success',
        description: 'User deleted successfully',
        status: 'success',
      });
      loadUsers();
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
      name: '',
      email: '',
      phone: '',
      password: '',
      role: UserRole.Staff,
    });
    setEditingUser(null);
  };

  const openEditModal = (user: User) => {
    setEditingUser(user);
    setFormData({
      name: user.name,
      email: user.email,
      phone: user.phone,
      password: '',
      role: user.role,
    });
    onOpen();
  };

  const columns = [
    {
      header: 'ID',
      accessor: 'id' as const,
    },
    {
      header: 'Name',
      accessor: 'name' as const,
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
      header: 'Role',
      accessor: 'role' as const,
    },
    {
      header: 'Actions',
      accessor: (row: User) => (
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
        <Heading color={textColor}>Manage Staff</Heading>
        <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={() => {
          resetForm();
          onOpen();
        }}>
          Create New
        </Button>
      </Box>

      <Box bg={bg} borderRadius="15px" p="20px" boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
        {loading ? (
          <LoadingSpinner message="Loading users..." />
        ) : (
          <DataTable
            data={users}
            columns={columns}
            emptyMessage="No staff members found. Create a new staff member to get started."
          />
        )}
      </Box>

      <Modal isOpen={isOpen} onClose={() => { onClose(); resetForm(); }} size="xl">
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
        <ModalContent>
          <ModalHeader color={textColor}>{editingUser ? 'Edit User' : 'Create New User'}</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Name<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Input
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.USER.NAME}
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
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.USER.EMAIL}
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
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.USER.PHONE}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Password {!editingUser && <Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>}
              </FormLabel>
              <Input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder={editingUser ? FORM_CONSTANTS.PLACEHOLDERS.USER.PASSWORD_EDIT : FORM_CONSTANTS.PLACEHOLDERS.USER.PASSWORD}
                size="lg"
              />
            </FormControl>

            <FormControl mb={4} isRequired>
              <FormLabel display="flex" fontSize="sm" fontWeight="500" color={textColor} mb="8px">
                Role<Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
                size="lg"
              >
                <option value={UserRole.Staff}>Staff</option>
                <option value={UserRole.Admin}>Admin</option>
              </Select>
            </FormControl>

            <Box display="flex" justifyContent="flex-end" gap={3} mt={6}>
              <Button onClick={() => { onClose(); resetForm(); }} variant="outline">
                Cancel
              </Button>
              <Button
                colorScheme="brand"
                onClick={editingUser ? handleUpdate : handleCreate}
              >
                {editingUser ? 'Update' : 'Create'}
              </Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}

