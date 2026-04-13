'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';
import React, { useState, useCallback } from 'react';
import {
  Box,
  Heading,
  Button,
  useColorModeValue,
  useToast,
  VStack,
  Text,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Select,
  Input,
  Textarea,
  Progress,
  HStack,
} from '@chakra-ui/react';
import { useAuth } from '../../../contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { apiService } from '../../../services/api';
import { IssueType, Customer, SenderType } from '../../../types/api';
import { getErrorMessage } from '../../../types/error';
import { useDropzone } from 'react-dropzone';
import { MdCloudUpload, MdCheckCircle } from 'react-icons/md';

export default function UploadAudioPage() {
  const { isAuthenticated, isStaff, isAdmin, user } = useAuth();
  const router = useRouter();
  const toast = useToast();
  
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [formData, setFormData] = useState({
    customerId: '',
    issueType: '',
    summary: '',
  });
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [transcription, setTranscription] = useState('');

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');

  React.useEffect(() => {
    if (!isAuthenticated || (!isStaff && !isAdmin)) {
      router.push('/auth/sign-in');
      return;
    }
    loadCustomers();
  }, [isAuthenticated, isStaff, isAdmin, router]);

  const loadCustomers = async () => {
    try {
      const data = await apiService.getCustomers();
      setCustomers(data);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const onDrop = useCallback((acceptedFiles: File[]) => {
    if (acceptedFiles.length > 0) {
      const file = acceptedFiles[0];
      if (file.type.startsWith('audio/')) {
        setAudioFile(file);
      } else {
        toast({
          title: 'Error',
          description: 'Please select an audio file',
          status: 'error',
        });
      }
    }
  }, [toast]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: [
      'audio/mpeg',
      'audio/wav',
      'audio/x-m4a',
      'audio/ogg',
      'audio/mp4',
      'audio/mp3',
      'audio/wave',
      'audio/x-wav',
    ],
    maxFiles: 1,
  });

  const handleUpload = async () => {
    if (!audioFile || !formData.customerId || !formData.issueType) {
      toast({
        title: 'Error',
        description: 'Please fill in all required fields and select an audio file',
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
      // Step 1: Create conversation first
      setUploadProgress(20);
      toast({
        title: 'Creating conversation...',
        description: 'Initializing conversation',
        status: 'info',
      });

      const conversation = await apiService.createConversation({
        customerId: parseInt(formData.customerId),
        staffId: user.id,
        issueType: formData.issueType as IssueType,
        summary: formData.summary || '',
      });

      setUploadProgress(30);

      // Step 2: Upload audio and process with AI (speaker diarization)
      toast({
        title: 'Processing audio...',
        description: 'AI is converting audio to text and separating by speaker',
        status: 'info',
      });

      setUploadProgress(50);

      const uploadResult = await apiService.uploadAudio(audioFile, {
        conversationId: conversation.id,
        senderType: SenderType.Staff,
        senderId: user.id,
        languageCode: 'en-US',
      });

      setUploadProgress(90);

      // Display transcription
      setTranscription(uploadResult.transcription);

      // Step 3: Update conversation summary if not provided
      if (!formData.summary && uploadResult.transcription) {
        const summary = uploadResult.transcription.substring(0, 500);
        await apiService.updateConversation(conversation.id, {
          summary: summary,
        });
      }

      setUploadProgress(100);

      toast({
        title: 'Success',
        description: `Audio processed successfully and created ${uploadResult.totalMessages} messages in conversation`,
        status: 'success',
        duration: 5000,
      });

      // Reset form
      setAudioFile(null);
      setFormData({ customerId: '', issueType: '', summary: '' });
      setTranscription('');

      // Redirect to conversation detail
      setTimeout(() => {
        router.push(`/admin/conversations/${conversation.id}`);
      }, 1500);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error) || 'An error occurred while processing audio',
        status: 'error',
        duration: 5000,
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
    }
  };

  if (!isAuthenticated || (!isStaff && !isAdmin)) {
    return null;
  }

  return (
    <Box>
      <Heading mb="20px" color={textColor}>
        Upload Audio and Create Conversation
      </Heading>

      <Card bg={bg} mb="20px">
        <CardBody>
          <VStack align="stretch" spacing={6}>
            <FormControl>
              <FormLabel>Customer *</FormLabel>
              <Select
                value={formData.customerId}
                onChange={(e) => setFormData({ ...formData, customerId: e.target.value })}
                placeholder="Select customer"
              >
                {customers.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.fullName} - {c.email}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Issue Type *</FormLabel>
              <Select
                value={formData.issueType}
                onChange={(e) => setFormData({ ...formData, issueType: e.target.value })}
                placeholder="Select issue type"
              >
                {Object.values(IssueType).map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </Select>
            </FormControl>

            <FormControl>
              <FormLabel>Summary (optional)</FormLabel>
              <Textarea
                value={formData.summary}
                onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                placeholder="Enter conversation summary..."
                rows={3}
              />
            </FormControl>

            <FormControl>
              <FormLabel>Audio File *</FormLabel>
              <Box
                {...getRootProps()}
                p={8}
                border="2px dashed"
                borderColor={isDragActive ? 'brand.500' : borderColor}
                borderRadius="lg"
                textAlign="center"
                cursor="pointer"
                _hover={{ borderColor: 'brand.500' }}
                bg={isDragActive ? 'brand.50' : 'transparent'}
              >
                <input {...getInputProps()} />
                {audioFile ? (
                  <VStack>
                    <MdCheckCircle size="48px" color="green" />
                    <Text fontWeight="bold">{audioFile.name}</Text>
                    <Text fontSize="sm" color="gray.500">
                      {(audioFile.size / 1024 / 1024).toFixed(2)} MB
                    </Text>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={(e) => {
                        e.stopPropagation();
                        setAudioFile(null);
                      }}
                    >
                      Remove File
                    </Button>
                  </VStack>
                ) : (
                  <VStack>
                    <MdCloudUpload size="48px" />
                    <Text>
                      {isDragActive
                        ? 'Drop file here'
                        : 'Drag and drop audio file here or click to select'}
                    </Text>
                    <Text fontSize="sm" color="gray.500">
                      Supported: MP3, WAV, M4A, OGG
                    </Text>
                  </VStack>
                )}
              </Box>
            </FormControl>

            {uploading && (
              <Box>
                <Text mb={2}>Processing...</Text>
                <Progress value={uploadProgress} colorScheme="brand" />
                <Text fontSize="sm" color="gray.500" mt={2}>
                  {uploadProgress < 30 && 'Creating conversation...'}
                  {uploadProgress >= 30 && uploadProgress < 90 && 'AI is processing audio and separating speakers...'}
                  {uploadProgress >= 90 && 'Completing...'}
                </Text>
              </Box>
            )}

            {transcription && (
              <Box p={4} bg="gray.50" borderRadius="lg">
                <Text fontWeight="bold" mb={2}>
                  Converted Content:
                </Text>
                <Text>{transcription}</Text>
              </Box>
            )}

            <Button
              colorScheme="brand"
              size="lg"
              onClick={handleUpload}
              isLoading={uploading}
              loadingText="Processing..."
              isDisabled={!audioFile || !formData.customerId || !formData.issueType}
            >
              Upload and Process
            </Button>
          </VStack>
        </CardBody>
      </Card>
    </Box>
  );
}

