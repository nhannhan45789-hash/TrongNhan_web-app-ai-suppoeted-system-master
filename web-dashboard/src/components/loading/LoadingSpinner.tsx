'use client';
import { 
  Box, 
  Spinner, 
  Text, 
  VStack,
  useColorModeValue,
} from '@chakra-ui/react';

export interface LoadingSpinnerProps {
  message?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullScreen?: boolean;
}

export default function LoadingSpinner({ 
  message = '', 
  size = 'xl',
  fullScreen = false 
}: LoadingSpinnerProps) {
  const spinnerColor = useColorModeValue('blue.500', 'blue.400');
  const spinnerEmptyColor = useColorModeValue('gray.200', 'gray.700');
  const textColor = useColorModeValue('gray.600', 'gray.300');

  const spinnerSizeMap = {
    sm: 'sm',
    md: 'md',
    lg: 'lg',
    xl: 'xl',
  };

  const containerStyles = fullScreen
    ? {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 9999,
        width: '100%',
        height: '100%',
      }
    : {
        width: '100%',
        height: '100%',
        minH: '200px',
      };

  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      gap={4}
      {...containerStyles}
      suppressHydrationWarning
    >
      <Spinner
        size={spinnerSizeMap[size]}
        thickness="4px"
        speed="0.65s"
        color={spinnerColor}
        emptyColor={spinnerEmptyColor}
        suppressHydrationWarning
      />
      {message && (
        <Text
          color={textColor}
          fontSize={{ base: 'sm', md: 'md' }}
          fontWeight="500"
          textAlign="center"
          suppressHydrationWarning
        >
          {message}
        </Text>
      )}
    </Box>
  );
}

