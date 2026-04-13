'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import React, { useState, useEffect, useCallback } from 'react';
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
  Textarea,
  Text,
  Radio,
  RadioGroup,
  Stack,
  VStack,
  HStack,
  Badge,
  Progress,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import {
  Conversation,
  IssueType,
  ConversationStatus,
  User,
  Customer,
  FilterConversationDto,
  UserRole,
  SenderType,
} from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import DataTable from '../../../components/tables/DataTable';
import ConversationFilters from '../../../components/filters/ConversationFilters';
import LoadingSpinner from '../../../components/loading/LoadingSpinner';
import ErrorMessage from '../../../components/error/ErrorMessage';
import {
  MdAdd,
  MdEdit,
  MdCloudUpload,
  MdCheckCircle,
  MdAudiotrack,
} from 'react-icons/md';
import { FORM_CONSTANTS } from '../../../constants/form';
import { formatDate } from '../../../utils/date';
import { useDropzone } from 'react-dropzone';

export default function ConversationsPage() {
  const { isAuthenticated, isAdmin, isStaff, user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  const { isOpen, onOpen, onClose } = useDisclosure();
  const {
    isOpen: isEditOpen,
    onOpen: onEditOpen,
    onClose: onEditClose,
  } = useDisclosure();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [filters, setFilters] = useState<FilterConversationDto>({});
  const [users, setUsers] = useState<User[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [editingConversation, setEditingConversation] =
    useState<Conversation | null>(null);
  const [formData, setFormData] = useState({
    customerId: '',
    staffId: '',
    issueType: '',
    summary: '',
    status: '',
  });
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [editAudioFile, setEditAudioFile] = useState<File | null>(null);
  const [uploadMode, setUploadMode] = useState<'replace' | 'append'>('append');
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const brandStars = useColorModeValue('brand.500', 'brand.400');

  useEffect(() => {
    if (!isAuthenticated || (!isAdmin && !isStaff)) {
      router.push('/auth/sign-in');
      return;
    }
    loadData();
    if (isAdmin) {
      loadUsers();
      loadCustomers();
    }
  }, [isAuthenticated, isAdmin, isStaff, router]);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiService.getConversations(filters);
      // Load messages for each conversation to check if has audio
      const conversationsWithMessages = await Promise.all(
        data.map(async (conv) => {
          try {
            const messages = await apiService.getMessages(conv.id);
            return { ...conv, messages };
          } catch {
            return { ...conv, messages: [] };
          }
        }),
      );
      setConversations(conversationsWithMessages);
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

  const loadUsers = async () => {
    try {
      const data = await apiService.getUsers();
      setUsers(data);
    } catch (error: unknown) {
      toast({
        title: 'Warning',
        description: getErrorMessage(error) || 'Failed to load users list',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  const loadCustomers = async () => {
    try {
      const data = await apiService.getCustomers();
      setCustomers(data);
    } catch (error: unknown) {
      toast({
        title: 'Warning',
        description: getErrorMessage(error) || 'Failed to load customers list',
        status: 'warning',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    loadData();
  }, [filters]);

  const handleCreate = async () => {
    if (!formData.customerId || !formData.issueType) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.REQUIRED_FIELDS,
        status: 'error',
      });
      return;
    }

    if (!user?.id) {
      toast({
        title: 'Error',
        description: 'User information not found',
        status: 'error',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Step 1: Create conversation
      setUploadProgress(20);
      const conversation = await apiService.createConversation({
        customerId: parseInt(formData.customerId),
        staffId: formData.staffId ? parseInt(formData.staffId) : undefined,
        issueType: formData.issueType as IssueType,
        summary: formData.summary || undefined,
      });

      setUploadProgress(40);

      // Step 2: Upload audio if provided
      if (audioFile) {
        setUploadProgress(50);
        toast({
          title: 'Processing audio...',
          description: 'AI is converting audio to text',
          status: 'info',
        });

        await apiService.uploadAudio(audioFile, {
          conversationId: conversation.id,
          senderType: SenderType.Staff,
          senderId: user.id,
          languageCode: 'vi',
        });

        setUploadProgress(90);
      }

      setUploadProgress(100);
      toast({
        title: 'Success',
        description: audioFile
          ? 'Conversation created and audio processed successfully'
          : 'Conversation created successfully',
        status: 'success',
      });
      onClose();
      resetForm();
      loadData();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const handleUpdate = async () => {
    if (!editingConversation) return;
    if (!formData.customerId || !formData.issueType) {
      toast({
        title: 'Validation Error',
        description: FORM_CONSTANTS.VALIDATION.MESSAGES.REQUIRED_FIELDS,
        status: 'error',
      });
      return;
    }

    if (!user?.id) {
      toast({
        title: 'Error',
        description: 'User information not found',
        status: 'error',
      });
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    try {
      // Step 1: Update conversation
      setUploadProgress(20);
      await apiService.updateConversation(editingConversation.id, {
        customerId: parseInt(formData.customerId),
        staffId: formData.staffId ? parseInt(formData.staffId) : undefined,
        issueType: formData.issueType as IssueType,
        status: formData.status
          ? (formData.status as ConversationStatus)
          : undefined,
        summary: formData.summary || undefined,
      });

      setUploadProgress(40);

      // Step 2: Handle audio upload if provided
      if (editAudioFile) {
        // If replace mode, delete existing messages first
        if (uploadMode === 'replace') {
          setUploadProgress(50);
          toast({
            title: 'Removing old messages...',
            description: 'Deleting existing messages',
            status: 'info',
          });

          try {
            const result = await apiService.deleteMessagesByConversation(
              editingConversation.id,
            );
            if (result.deletedCount > 0) {
              toast({
                title: 'Success',
                description: `Đã xóa ${result.deletedCount} messages cũ`,
                status: 'success',
                duration: 2000,
              });
            }
          } catch (error: unknown) {
            toast({
              title: 'Warning',
              description:
                'Could not delete all old messages: ' + getErrorMessage(error),
              status: 'warning',
            });
          }
        }

        setUploadProgress(60);
        toast({
          title: 'Processing audio...',
          description: 'AI is converting audio to text',
          status: 'info',
        });

        await apiService.uploadAudio(editAudioFile, {
          conversationId: editingConversation.id,
          senderType: SenderType.Staff,
          senderId: user.id,
          languageCode: 'vi',
        });

        setUploadProgress(90);
      }

      setUploadProgress(100);
      toast({
        title: 'Success',
        description: editAudioFile
          ? `Conversation updated and audio processed successfully (${uploadMode === 'replace' ? 'replaced' : 'appended'})`
          : 'Conversation updated successfully',
        status: 'success',
      });
      onEditClose();
      resetForm();
      loadData();
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  const resetForm = () => {
    setFormData({
      customerId: '',
      staffId: '',
      issueType: '',
      summary: '',
      status: '',
    });
    setEditingConversation(null);
    setAudioFile(null);
    setEditAudioFile(null);
    setUploadMode('append');
  };

  const openEditModal = async (conversation: Conversation) => {
    setEditingConversation(conversation);
    setFormData({
      customerId: conversation.customerId.toString(),
      staffId: conversation.staffId?.toString() || '',
      issueType: conversation.issueType,
      summary: conversation.summary || '',
      status: conversation.status,
    });
    setEditAudioFile(null);
    setUploadMode('append');

    // Load messages to check if conversation has audio
    try {
      const messages = await apiService.getMessages(conversation.id);
      // If has messages, it likely has audio
    } catch (error) {
      // Ignore error
    }

    onEditOpen();
  };

  const onDropCreate = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.type.startsWith('audio/')) {
          setAudioFile(file);
        } else {
          toast({
            title: 'Error',
            description: 'Vui lòng chọn file audio',
            status: 'error',
          });
        }
      }
    },
    [toast],
  );

  const onDropEdit = useCallback(
    (acceptedFiles: File[]) => {
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        if (file.type.startsWith('audio/')) {
          setEditAudioFile(file);
        } else {
          toast({
            title: 'Error',
            description: 'Vui lòng chọn file audio',
            status: 'error',
          });
        }
      }
    },
    [toast],
  );

  const acceptAudio: string[] = [
    'audio/mpeg',
    'audio/mp3',
    'audio/wav',
    'audio/wave',
    'audio/x-wav',
    'audio/x-m4a',
    'audio/m4a',
    'audio/ogg',
    'audio/mp4',
    'audio/flac',
    'audio/webm',
    'audio/amr',
    'audio/amr-wb',
  ];

  const {
    getRootProps: getRootPropsCreate,
    getInputProps: getInputPropsCreate,
    isDragActive: isDragActiveCreate,
  } = useDropzone({
    onDrop: onDropCreate,
    accept: acceptAudio,
    maxFiles: 1,
  });

  const {
    getRootProps: getRootPropsEdit,
    getInputProps: getInputPropsEdit,
    isDragActive: isDragActiveEdit,
  } = useDropzone({
    onDrop: onDropEdit,
    accept: acceptAudio,
    maxFiles: 1,
  });

  const columns = [
    {
      header: 'ID',
      accessor: 'id' as const,
    },
    {
      header: 'Customer',
      accessor: (row: Conversation) => row.customer?.fullName || 'N/A',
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
      header: 'Audio',
      accessor: (row: Conversation) =>
        row.messages && row.messages.length > 0 ? (
          <Badge colorScheme="green">
            <HStack spacing={1} display="inline-flex">
              <MdAudiotrack size={14} />
              <Text as="span">Có audio</Text>
            </HStack>
          </Badge>
        ) : (
          <Badge colorScheme="gray">Không có</Badge>
        ),
    },
    {
      header: 'Created Date',
      accessor: (row: Conversation) => formatDate(row.createdAt),
    },
    ...(isAdmin
      ? [
          {
            header: 'Actions',
            accessor: (row: Conversation) => (
              <Button
                size="sm"
                leftIcon={<MdEdit />}
                onClick={(e) => {
                  e.stopPropagation();
                  openEditModal(row);
                }}
              >
                Edit
              </Button>
            ),
          },
        ]
      : []),
  ];

  if (!isAuthenticated || (!isAdmin && !isStaff)) {
    return null;
  }

  return (
    <Box>
      <Box
        display="flex"
        justifyContent="space-between"
        alignItems="center"
        mb="20px"
      >
        <Heading color={textColor}>Manage Conversations</Heading>
        {(isAdmin || isStaff) && (
          <Button leftIcon={<MdAdd />} colorScheme="brand" onClick={onOpen}>
            Create New
          </Button>
        )}
      </Box>

      <ConversationFilters
        filters={filters}
        onFilterChange={setFilters}
        onReset={() => setFilters({})}
        staffOptions={users.map((u) => ({ id: u.id, name: u.name }))}
        customerOptions={customers.map((c) => ({
          id: c.id,
          fullName: c.fullName,
        }))}
      />

      <Box
        bg={bg}
        borderRadius="15px"
        p="20px"
        boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)"
      >
        {loading ? (
          <LoadingSpinner message="Loading conversations..." />
        ) : error ? (
          <ErrorMessage message={error} onRetry={loadData} />
        ) : (
          <DataTable
            data={conversations}
            columns={columns}
            onRowClick={(row) => router.push(`/admin/conversations/${row.id}`)}
            emptyMessage="No conversations found. Create a new conversation to get started."
          />
        )}
      </Box>

      <Modal
        isOpen={isOpen}
        onClose={() => {
          onClose();
          resetForm();
        }}
        size="xl"
      >
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
        <ModalContent>
          <ModalHeader color={textColor}>Create New Conversation</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl mb={4} isRequired>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Customer *
              </FormLabel>
              <Select
                value={formData.customerId}
                onChange={(e) =>
                  setFormData({ ...formData, customerId: e.target.value })
                }
                size="lg"
                placeholder={
                  FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_CUSTOMER
                }
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} - {c.email}
                  </option>
                ))}
              </Select>
            </FormControl>

            {isAdmin && (
              <FormControl mb={4}>
                <FormLabel
                  fontSize="sm"
                  fontWeight="500"
                  color={textColor}
                  mb="8px"
                >
                  Staff
                </FormLabel>
                <Select
                  value={formData.staffId}
                  onChange={(e) =>
                    setFormData({ ...formData, staffId: e.target.value })
                  }
                  size="lg"
                  placeholder={
                    FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_STAFF
                  }
                >
                  <option value="">
                    {FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_STAFF}
                  </option>
                  {users
                    .filter((u) => u.role === UserRole.Staff)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} - {u.email}
                      </option>
                    ))}
                </Select>
              </FormControl>
            )}

            <FormControl mb={4} isRequired>
              <FormLabel
                display="flex"
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Issue Type
                <Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Select
                value={formData.issueType}
                onChange={(e) =>
                  setFormData({ ...formData, issueType: e.target.value })
                }
                size="lg"
                placeholder={
                  FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_ISSUE_TYPE
                }
              >
                {Object.values(IssueType).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl mb={4}>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Summary
              </FormLabel>
              <Textarea
                value={formData.summary}
                onChange={(e) =>
                  setFormData({ ...formData, summary: e.target.value })
                }
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SUMMARY}
                rows={4}
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Audio File (Tùy chọn)
              </FormLabel>
              <Box
                {...getRootPropsCreate()}
                p={4}
                border="2px dashed"
                borderColor={isDragActiveCreate ? 'brand.500' : 'gray.300'}
                borderRadius="md"
                cursor="pointer"
                bg={isDragActiveCreate ? 'brand.50' : 'transparent'}
                _hover={{ borderColor: 'brand.400' }}
                transition="all 0.2s"
              >
                <input {...getInputPropsCreate()} />
                <VStack spacing={2}>
                  <MdCloudUpload
                    size={32}
                    color={isDragActiveCreate ? '#3182CE' : '#718096'}
                  />
                  {audioFile ? (
                    <HStack>
                      <MdCheckCircle color="green" />
                      <Text fontSize="sm" color={textColor}>
                        {audioFile.name}
                      </Text>
                      <Button
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setAudioFile(null);
                        }}
                      >
                        Xóa
                      </Button>
                    </HStack>
                  ) : (
                    <Text fontSize="sm" color={textColor} textAlign="center">
                      Kéo thả file audio vào đây hoặc click để chọn
                    </Text>
                  )}
                </VStack>
              </Box>
            </FormControl>

            {uploading && (
              <Box mb={4}>
                <Progress value={uploadProgress} colorScheme="brand" />
                <Text fontSize="xs" mt={1} color={textColor}>
                  Đang xử lý... {uploadProgress}%
                </Text>
              </Box>
            )}

            <Box display="flex" justifyContent="flex-end" gap={3} mt={6}>
              <Button
                onClick={() => {
                  onClose();
                  resetForm();
                }}
                variant="outline"
                isDisabled={uploading}
              >
                Cancel
              </Button>
              <Button
                colorScheme="brand"
                onClick={handleCreate}
                isLoading={uploading}
              >
                Create
              </Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>

      <Modal
        isOpen={isEditOpen}
        onClose={() => {
          onEditClose();
          resetForm();
        }}
        size="xl"
      >
        <ModalOverlay bg="blackAlpha.300" backdropFilter="blur(10px)" />
        <ModalContent>
          <ModalHeader color={textColor}>Edit Conversation</ModalHeader>
          <ModalCloseButton />
          <ModalBody pb={6}>
            <FormControl mb={4} isRequired>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Customer *
              </FormLabel>
              <Select
                value={formData.customerId}
                onChange={(e) =>
                  setFormData({ ...formData, customerId: e.target.value })
                }
                size="lg"
                placeholder={
                  FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_CUSTOMER
                }
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} - {c.email}
                  </option>
                ))}
              </Select>
            </FormControl>

            {isAdmin && (
              <FormControl mb={4}>
                <FormLabel
                  fontSize="sm"
                  fontWeight="500"
                  color={textColor}
                  mb="8px"
                >
                  Staff
                </FormLabel>
                <Select
                  value={formData.staffId}
                  onChange={(e) =>
                    setFormData({ ...formData, staffId: e.target.value })
                  }
                  size="lg"
                  placeholder={
                    FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_STAFF
                  }
                >
                  <option value="">
                    {FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_STAFF}
                  </option>
                  {users
                    .filter((u) => u.role === UserRole.Staff)
                    .map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} - {u.email}
                      </option>
                    ))}
                </Select>
              </FormControl>
            )}

            <FormControl mb={4} isRequired>
              <FormLabel
                display="flex"
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Issue Type
                <Text color={brandStars}>{FORM_CONSTANTS.LABELS.REQUIRED}</Text>
              </FormLabel>
              <Select
                value={formData.issueType}
                onChange={(e) =>
                  setFormData({ ...formData, issueType: e.target.value })
                }
                size="lg"
                placeholder={
                  FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_ISSUE_TYPE
                }
              >
                {Object.values(IssueType).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl mb={4}>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Status
              </FormLabel>
              <Select
                value={formData.status}
                onChange={(e) =>
                  setFormData({ ...formData, status: e.target.value })
                }
                size="lg"
                placeholder={
                  FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SELECT_STATUS
                }
              >
                {Object.values(ConversationStatus).map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl mb={4}>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Summary
              </FormLabel>
              <Textarea
                value={formData.summary}
                onChange={(e) =>
                  setFormData({ ...formData, summary: e.target.value })
                }
                placeholder={FORM_CONSTANTS.PLACEHOLDERS.CONVERSATION.SUMMARY}
                rows={4}
              />
            </FormControl>

            <FormControl mb={4}>
              <FormLabel
                fontSize="sm"
                fontWeight="500"
                color={textColor}
                mb="8px"
              >
                Audio File (Tùy chọn)
              </FormLabel>
              {editAudioFile && (
                <FormControl mb={3}>
                  <FormLabel fontSize="xs" color={textColor} mb="8px">
                    Chế độ upload
                  </FormLabel>
                  <RadioGroup
                    value={uploadMode}
                    onChange={(value) =>
                      setUploadMode(value as 'replace' | 'append')
                    }
                  >
                    <Stack direction="row" spacing={4}>
                      <Radio value="replace" colorScheme="brand">
                        Thay thế (Xóa audio cũ)
                      </Radio>
                      <Radio value="append" colorScheme="brand">
                        Tiếp nối (Giữ audio cũ)
                      </Radio>
                    </Stack>
                  </RadioGroup>
                </FormControl>
              )}
              <Box
                {...getRootPropsEdit()}
                p={4}
                border="2px dashed"
                borderColor={isDragActiveEdit ? 'brand.500' : 'gray.300'}
                borderRadius="md"
                cursor="pointer"
                bg={isDragActiveEdit ? 'brand.50' : 'transparent'}
                _hover={{ borderColor: 'brand.400' }}
                transition="all 0.2s"
              >
                <input {...getInputPropsEdit()} />
                <VStack spacing={2}>
                  <MdCloudUpload
                    size={32}
                    color={isDragActiveEdit ? '#3182CE' : '#718096'}
                  />
                  {editAudioFile ? (
                    <HStack>
                      <MdCheckCircle color="green" />
                      <Text fontSize="sm" color={textColor}>
                        {editAudioFile.name}
                      </Text>
                      <Button
                        size="xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          setEditAudioFile(null);
                        }}
                      >
                        Xóa
                      </Button>
                    </HStack>
                  ) : (
                    <Text fontSize="sm" color={textColor} textAlign="center">
                      Kéo thả file audio vào đây hoặc click để chọn
                    </Text>
                  )}
                </VStack>
              </Box>
            </FormControl>

            {uploading && (
              <Box mb={4}>
                <Progress value={uploadProgress} colorScheme="brand" />
                <Text fontSize="xs" mt={1} color={textColor}>
                  Đang xử lý... {uploadProgress}%
                </Text>
              </Box>
            )}

            <Box display="flex" justifyContent="flex-end" gap={3} mt={6}>
              <Button
                onClick={() => {
                  onEditClose();
                  resetForm();
                }}
                variant="outline"
                isDisabled={uploading}
              >
                Cancel
              </Button>
              <Button
                colorScheme="brand"
                onClick={handleUpdate}
                isLoading={uploading}
              >
                Update
              </Button>
            </Box>
          </ModalBody>
        </ModalContent>
      </Modal>
    </Box>
  );
}
