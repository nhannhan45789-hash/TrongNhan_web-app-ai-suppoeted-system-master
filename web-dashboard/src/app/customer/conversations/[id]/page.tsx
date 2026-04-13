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

export default function CustomerConversationDetailPage() {
  const { isAuthenticated, isCustomer, customer } = useAuth();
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
  const customerMessageBg = useColorModeValue('blue.50', 'blue.900');
  const staffMessageBg = useColorModeValue('gray.100', 'gray.700');

  useEffect(() => {
    if (!isAuthenticated || !isCustomer) {
      router.push('/auth/sign-in');
      return;
    }
    loadConversation();
    loadMessages();
  }, [conversationId, isAuthenticated]);

  const loadConversation = async () => {
    setLoading(true);
    try {
      const data = await apiService.getConversation(conversationId);
      // Verify this conversation belongs to the customer
      if (data.customerId !== customer?.id) {
        toast({
          title: 'Error',
          description: 'You do not have permission to view this conversation',
          status: 'error',
        });
        router.push('/customer/conversations');
        return;
      }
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
    if (!newMessage.trim() || !conversation || !customer) return;

    setSending(true);
    try {
      await apiService.createMessage({
        conversationId: conversation.id,
        content: newMessage,
        senderType: SenderType.Customer,
        senderId: customer.id,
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
        <Button leftIcon={<MdArrowBack />} onClick={() => router.push('/customer/conversations')}>
          Back
        </Button>
        <Heading color={textColor}>Conversation Details</Heading>
      </HStack>

      <Card bg={bg} mb="20px">
        <CardBody>
          <VStack align="stretch" spacing={4}>
            <Flex justify="space-between" align="center">
              <Text fontWeight="bold">ID: {conversation.id}</Text>
              <Badge colorScheme={getStatusColor(conversation.status)}>
                {conversation.status}
              </Badge>
            </Flex>
            <Divider />
            {conversation.staff && (
              <Box>
                <Text fontSize="sm" color="gray.500">Staff:</Text>
                <Text fontWeight="medium">{conversation.staff.name}</Text>
                <Text fontSize="sm" color="gray.500">{conversation.staff.email}</Text>
              </Box>
            )}
            <Box>
              <Text fontSize="sm" color="gray.500">Issue Type:</Text>
              <Text fontWeight="medium">{conversation.issueType}</Text>
            </Box>
            {conversation.summary && (
              <Box>
                <Text fontSize="sm" color="gray.500">Summary:</Text>
                <Text>{conversation.summary}</Text>
              </Box>
            )}
            <Box>
              <Text fontSize="sm" color="gray.500">Created Date:</Text>
              <Text>{formatDateTime(conversation.createdAt)}</Text>
            </Box>
          </VStack>
        </CardBody>
      </Card>

      <Card bg={bg} mb="20px">
        <CardBody>
          <Heading size="md" mb="20px">Messages</Heading>
          <VStack align="stretch" spacing={4} maxH="500px" overflowY="auto">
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
              >
                <Text fontSize="sm" color="gray.500" mb={2}>
                  {message.senderType === SenderType.Customer ? 'You' : 'Staff'} -{' '}
                  {formatDateTime(message.createdAt)}
                </Text>
                <Text>{message.content}</Text>
              </Box>
            ))}
            {messages.length === 0 && (
              <Text textAlign="center" color="gray.500">
                No messages yet
              </Text>
            )}
          </VStack>
        </CardBody>
      </Card>

      <Card bg={bg}>
        <CardBody>
          <FormControl>
            <FormLabel>Send New Message</FormLabel>
            <HStack>
              <Textarea
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Enter message..."
                rows={3}
              />
              <Button
                leftIcon={<MdSend />}
                colorScheme="brand"
                onClick={handleSendMessage}
                isLoading={sending}
                loadingText="Sending..."
              >
                Send
              </Button>
            </HStack>
          </FormControl>
        </CardBody>
      </Card>
    </Box>
  );
}

