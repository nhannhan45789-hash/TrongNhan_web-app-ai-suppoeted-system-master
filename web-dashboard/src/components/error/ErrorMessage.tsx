'use client';
import { Alert, AlertIcon, AlertTitle, AlertDescription, Button, Box } from '@chakra-ui/react';

export interface ErrorMessageProps {
  title?: string;
  message: string;
  onRetry?: () => void;
}

export default function ErrorMessage({
  title = 'An error occurred',
  message,
  onRetry,
}: ErrorMessageProps) {
  return (
    <Alert status="error" borderRadius="md" flexDirection="column" alignItems="stretch">
      <Box display="flex" alignItems="center">
        <AlertIcon />
        <AlertTitle mr={2}>{title}</AlertTitle>
      </Box>
      <AlertDescription>{message}</AlertDescription>
      {onRetry && (
        <Button mt={4} colorScheme="red" onClick={onRetry} size="sm">
          Retry
        </Button>
      )}
    </Alert>
  );
}

