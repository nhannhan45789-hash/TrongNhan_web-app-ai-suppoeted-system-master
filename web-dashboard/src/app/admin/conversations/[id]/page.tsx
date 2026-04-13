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
  Text,
  VStack,
  HStack,
  Badge,
  FormControl,
  FormLabel,
  Textarea,
  Divider,
  Card,
  CardBody,
  Flex,
} from '@chakra-ui/react';
import { useAuth } from '../../../../contexts/AuthContext';
import { useRouter, useParams } from 'next/navigation';
import { apiService } from '../../../../services/api';
import { Conversation, Message, SenderType, ConversationStatus } from '../../../../types/api';
import { getErrorMessage } from '../../../../types/error';
import LoadingSpinner from '../../../../components/loading/LoadingSpinner';
import { MdArrowBack, MdSend } from 'react-icons/md';
import { formatDate, formatDateTime } from '../../../../utils/date';

export default function ConversationDetailPage() {
  const { isAuthenticated, isAdmin, isStaff, isCustomer, user, customer } = useAuth();
  const router = useRouter();
  const params = useParams();
  const toast = useToast();
  const conversationId = parseInt(params.id as string);
  
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [newMessage, setNewMessage] = useState('');

  const bg = useColorModeValue('white', 'navy.800');
  const textColor = useColorModeValue('navy.700', 'white');
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const customerMessageBg = useColorModeValue('blue.50', 'blue.900');
  const staffMessageBg = useColorModeValue('gray.100', 'gray.700');
  const infoBoxBg = useColorModeValue('gray.50', 'gray.700');

  useEffect(() => {
    if (!isAuthenticated) {
      router.push('/auth/sign-in');
      return;
    }
    loadConversation();
    loadMessages();
    
    // Auto-refresh messages every 5 seconds
    const interval = setInterval(() => {
      loadMessages();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [conversationId, isAuthenticated]);

  const loadConversation = async () => {
    setLoading(true);
    try {
      const data = await apiService.getConversation(conversationId);
      setConversation(data);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
      router.back();
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = async () => {
    try {
      const data = await apiService.getMessages(conversationId);
      setMessages(data);
    } catch (error: unknown) {
      toast({
        title: 'Error',
        description: getErrorMessage(error),
        status: 'error',
      });
    }
  };

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !conversation) return;

    setSending(true);
    try {
      const senderId = isCustomer ? customer?.id! : user?.id!;
      const senderType = isCustomer ? SenderType.Customer : SenderType.Staff;

      await apiService.createMessage({
        conversationId: conversation.id,
        content: newMessage,
        senderType,
        senderId,
      });

      setNewMessage('');
      await loadMessages();
      toast({
        title: 'Message sent',
        description: 'Your message has been sent successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error: unknown) {
      toast({
        title: 'Failed to send message',
        description: getErrorMessage(error) || 'An error occurred while sending the message',
        status: 'error',
        duration: 4000,
        isClosable: true,
      });
    } finally {
      setSending(false);
    }
  };

  const getStatusColor = (status: ConversationStatus) => {
    switch (status) {
      case ConversationStatus.Open:
        return 'blue';
      case ConversationStatus.InProgress:
        return 'yellow';
      case ConversationStatus.Resolved:
        return 'green';
      case ConversationStatus.Closed:
        return 'gray';
      default:
        return 'gray';
    }
  };

  if (loading || !conversation) {
    return (
      <Box>
        <LoadingSpinner message="Loading conversation..." />
      </Box>
    );
  }

  return (
    <Box>
      <HStack mb="20px" spacing={4}>
        <Button leftIcon={<MdArrowBack />} onClick={() => router.back()}>
          Back
        </Button>
        <Heading color={textColor}>Conversation Details</Heading>
      </HStack>

      <Card bg={bg} mb="20px" boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Flex justify="space-between" align="center">
              <Text fontWeight="bold" fontSize="lg" color={textColor}>ID: {conversation.id}</Text>
              <Badge colorScheme={getStatusColor(conversation.status)} fontSize="sm" px={3} py={1} borderRadius="full">
                {conversation.status}
              </Badge>
            </Flex>
            <Divider />
            <Box p={3} bg={infoBoxBg} borderRadius="md">
              <Text fontSize="sm" color="gray.500" mb={1}>Customer:</Text>
              <Text fontWeight="medium" color={textColor}>{conversation.customer?.fullName || 'N/A'}</Text>
              <Text fontSize="sm" color="gray.500">{conversation.customer?.email}</Text>
            </Box>
            {conversation.staff && (
              <Box p={3} bg={infoBoxBg} borderRadius="md">
                <Text fontSize="sm" color="gray.500" mb={1}>Staff:</Text>
                <Text fontWeight="medium" color={textColor}>{conversation.staff.name}</Text>
                <Text fontSize="sm" color="gray.500">{conversation.staff.email}</Text>
              </Box>
            )}
            <Box p={3} bg={infoBoxBg} borderRadius="md">
              <Text fontSize="sm" color="gray.500" mb={1}>Issue Type:</Text>
              <Text fontWeight="medium" color={textColor}>{conversation.issueType}</Text>
            </Box>
            {conversation.summary && (
              <Box p={3} bg={infoBoxBg} borderRadius="md">
                <Text fontSize="sm" color="gray.500" mb={1}>Summary:</Text>
                <Text color={textColor}>{conversation.summary}</Text>
              </Box>
            )}
            <Box p={3} bg={infoBoxBg} borderRadius="md">
              <Text fontSize="sm" color="gray.500" mb={1}>Created Date:</Text>
              <Text color={textColor}>{formatDateTime(conversation.createdAt)}</Text>
            </Box>
          </VStack>
        </CardBody>
      </Card>

      <Card bg={bg} mb="20px" boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
        <CardBody>
          <Heading size="md" mb="20px" color={textColor}>Messages</Heading>
          <Box maxH="500px" overflowY="auto" pr={2}>
            <VStack align="stretch" spacing={4}>
              {messages.map((message) => (
                <Box
                  key={message.id}
                  p={4}
                  borderRadius="lg"
                  bg={
                    message.senderType === SenderType.Customer
                      ? customerMessageBg
                      : staffMessageBg
                  }
                  alignSelf={
                    message.senderType === SenderType.Customer ? 'flex-start' : 'flex-end'
                  }
                  maxW="70%"
                  boxShadow="0px 2px 8px rgba(0, 0, 0, 0.1)"
                >
                  <Text fontSize="sm" color="gray.500" mb={2} fontWeight="medium">
                    {message.senderType === SenderType.Customer ? 'Customer' : 'Staff'} -{' '}
                    {formatDateTime(message.createdAt)}
                  </Text>
                  <Text color={textColor} whiteSpace="pre-wrap">{message.content}</Text>
                </Box>
              ))}
              {messages.length === 0 && (
                <Text textAlign="center" color="gray.500" py={8}>
                  No messages yet. Start the conversation!
                </Text>
              )}
            </VStack>
          </Box>
        </CardBody>
      </Card>

      {(isAdmin || isStaff || isCustomer) && (
        <Card bg={bg} boxShadow="0px 4px 20px rgba(0, 0, 0, 0.05)">
          <CardBody>
            <FormControl>
              <FormLabel color={textColor} mb={2} fontWeight="500">Send New Message</FormLabel>
              <HStack align="flex-end" spacing={3}>
                <Textarea
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && e.ctrlKey) {
                      handleSendMessage();
                    }
                  }}
                  placeholder="Enter message... (Ctrl+Enter to send)"
                  rows={3}
                  resize="none"
                />
                <Button
                  leftIcon={<MdSend />}
                  colorScheme="brand"
                  onClick={handleSendMessage}
                  isLoading={sending}
                  loadingText="Sending..."
                  isDisabled={!newMessage.trim()}
                  h="100%"
                  minH="80px"
                >
                  Send
                </Button>
              </HStack>
            </FormControl>
          </CardBody>
        </Card>
      )}
    </Box>
  );
}

