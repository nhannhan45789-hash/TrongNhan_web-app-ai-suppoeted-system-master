'use client';
// Disable static generation - uses AuthContext
export const dynamic = 'force-dynamic';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Box,
  Button,
  Flex,
  FormControl,
  FormLabel,
  Heading,
  Icon,
  Input,
  InputGroup,
  InputRightElement,
  Text,
  useColorModeValue,
  useToast,
  keyframes,
} from '@chakra-ui/react';
import DefaultAuthLayout from '../../../layouts/auth/Default';
import { MdOutlineRemoveRedEye } from 'react-icons/md';
import { RiEyeCloseLine } from 'react-icons/ri';
import { useAuth } from '../../../contexts/AuthContext';
import { getErrorMessage } from '../../../types/error';

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 20px rgba(79, 70, 229, 0.4), 0 0 40px rgba(79, 70, 229, 0.2);
  }
  50% {
    box-shadow: 0 0 30px rgba(79, 70, 229, 0.6), 0 0 60px rgba(79, 70, 229, 0.4);
  }
`;

const gradientRotate = keyframes`
  0% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
  100% {
    background-position: 0% 50%;
  }
`;

export default function SignUp() {
  const router = useRouter();
  const toast = useToast();
  const { registerCustomer } = useAuth();
  const [show, setShow] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    dateOfBirth: '',
    phone: '',
    email: '',
    address: '',
    password: '',
    confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);

  const textColor = useColorModeValue('navy.700', 'white');
  const textColorSecondary = useColorModeValue('gray.500', 'gray.400');
  const textColorDetails = useColorModeValue('navy.700', 'secondaryGray.600');
  const textColorBrand = useColorModeValue('brand.500', 'white');
  const brandStars = useColorModeValue('brand.500', 'brand.400');
  
  // Enhanced colors with gradients
  const cardBg = useColorModeValue(
    'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(249, 250, 251, 0.95) 100%)',
    'linear-gradient(135deg, rgba(26, 32, 44, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)'
  );
  const inputBg = useColorModeValue('white', 'navy.800');
  const inputBorder = useColorModeValue('gray.200', 'whiteAlpha.200');
  const inputFocusBorder = useColorModeValue('brand.500', 'brand.400');
  const buttonGradient = useColorModeValue(
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #4299e1 0%, #9f7aea 100%)'
  );
  const shadow = useColorModeValue(
    '0 20px 60px rgba(79, 70, 229, 0.15), 0 0 0 1px rgba(79, 70, 229, 0.05)',
    '0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)'
  );

  const handleClick = () => setShow(!show);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.password !== formData.confirmPassword) {
      toast({
        title: 'Error',
        description: 'Password confirmation does not match',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    if (formData.password.length < 6) {
      toast({
        title: 'Error',
        description: 'Password must be at least 6 characters',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
      return;
    }

    setLoading(true);

    try {
      await registerCustomer({
        fullName: formData.fullName,
        dateOfBirth: formData.dateOfBirth,
        phone: formData.phone,
        email: formData.email,
        address: formData.address || undefined,
        password: formData.password,
      });
      toast({
        title: 'Registration successful',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      router.push('/customer/conversations');
    } catch (error: unknown) {
      toast({
        title: 'Registration failed',
        description: getErrorMessage(error) || 'An error occurred',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <DefaultAuthLayout illustrationBackground={'/img/auth/auth.png'}>
      <Flex
        maxW={{ base: '100%', md: 'max-content' }}
        w="100%"
        mx={{ base: 'auto', lg: '0px' }}
        me="auto"
        h="100%"
        alignItems="start"
        justifyContent="center"
        mb={{ base: '30px', md: '60px' }}
        px={{ base: '25px', md: '0px' }}
        mt={{ base: '40px', md: '14vh' }}
        flexDirection="column"
      >
        <Box 
          me="auto"
          animation={`${fadeInUp} 0.6s ease-out`}
        >
          <Heading 
            color={textColor} 
            fontSize="36px" 
            mb="10px"
            fontWeight="700"
            bg={useColorModeValue(
              'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              'linear-gradient(135deg, #4299e1 0%, #9f7aea 100%)'
            )}
            bgClip="text"
            css={{
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
            }}
            position="relative"
            _after={{
              content: '""',
              position: 'absolute',
              bottom: '-4px',
              left: 0,
              width: '60px',
              height: '4px',
              background: useColorModeValue(
                'linear-gradient(90deg, #667eea, #764ba2)',
                'linear-gradient(90deg, #4299e1, #9f7aea)'
              ),
              borderRadius: '2px',
              animation: `${gradientRotate} 3s ease infinite`,
              backgroundSize: '200% 100%',
            }}
          >
            Sign Up
          </Heading>
          <Text
            mb="36px"
            ms="4px"
            color={textColorSecondary}
            fontWeight="400"
            fontSize="md"
            animation={`${fadeInUp} 0.6s ease-out 0.1s both`}
          >
            Create a new customer account! ✨
          </Text>
        </Box>
        <Flex
          zIndex="2"
          direction="column"
          w={{ base: '100%', md: '420px' }}
          maxW="100%"
          background={cardBg}
          borderRadius="20px"
          mx={{ base: 'auto', lg: 'unset' }}
          me="auto"
          mb={{ base: '20px', md: 'auto' }}
          p="32px"
          boxShadow={shadow}
          backdropFilter="blur(20px)"
          border="1px solid"
          borderColor={useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(255, 255, 255, 0.1)')}
          position="relative"
          overflow="hidden"
          animation={`${fadeInUp} 0.6s ease-out 0.2s both`}
          _before={{
            content: '""',
            position: 'absolute',
            top: 0,
            left: '-100%',
            width: '100%',
            height: '100%',
            background: useColorModeValue(
              'linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.05), transparent)',
              'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.03), transparent)'
            ),
            animation: `${shimmer} 3s infinite`,
          }}
          transition="all 0.3s ease"
          _hover={{
            boxShadow: useColorModeValue(
              '0 25px 70px rgba(79, 70, 229, 0.2), 0 0 0 1px rgba(79, 70, 229, 0.1)',
              '0 25px 70px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.15)'
            ),
            transform: 'translateY(-2px)',
          }}
        >
          <form onSubmit={handleSubmit}>
            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Full Name<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <Input
                isRequired={true}
                variant="auth"
                fontSize="sm"
                placeholder="John Doe"
                mb="24px"
                fontWeight="500"
                size="lg"
                name="fullName"
                value={formData.fullName}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Date of Birth<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <Input
                isRequired={true}
                variant="auth"
                fontSize="sm"
                type="date"
                mb="24px"
                fontWeight="500"
                size="lg"
                name="dateOfBirth"
                value={formData.dateOfBirth}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Phone Number<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <Input
                isRequired={true}
                variant="auth"
                fontSize="sm"
                placeholder="1234567890"
                mb="24px"
                fontWeight="500"
                size="lg"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Email<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <Input
                isRequired={true}
                variant="auth"
                fontSize="sm"
                type="email"
                placeholder="mail@example.com"
                mb="24px"
                fontWeight="500"
                size="lg"
                name="email"
                value={formData.email}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Address
              </FormLabel>
              <Input
                variant="auth"
                fontSize="sm"
                placeholder="123 Main St, City, State"
                mb="24px"
                fontWeight="500"
                size="lg"
                name="address"
                value={formData.address}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Password<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <InputGroup size="md">
                <Input
                  isRequired={true}
                  fontSize="sm"
                  placeholder="Minimum 6 characters"
                  mb="24px"
                  size="lg"
                  type={show ? 'text' : 'password'}
                  variant="auth"
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  bg={inputBg}
                  borderColor={inputBorder}
                  transition="all 0.3s ease"
                  _hover={{
                    borderColor: inputFocusBorder,
                    boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                  }}
                  _focus={{
                    borderColor: inputFocusBorder,
                    boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                  }}
                />
                <InputRightElement display="flex" alignItems="center" mt="4px" mr="12px">
                  <Icon
                    color={textColorSecondary}
                    _hover={{ 
                      cursor: 'pointer',
                      color: inputFocusBorder,
                      transform: 'scale(1.2)',
                    }}
                    transition="all 0.2s ease"
                    as={show ? RiEyeCloseLine : MdOutlineRemoveRedEye}
                    onClick={handleClick}
                    fontSize="20px"
                  />
                </InputRightElement>
              </InputGroup>
            </FormControl>

            <FormControl mb="24px">
              <FormLabel
                display="flex"
                ms="4px"
                fontSize="sm"
                fontWeight="600"
                color={textColor}
                mb="8px"
              >
                Confirm Password<Text color={brandStars} ml="2px">*</Text>
              </FormLabel>
              <Input
                isRequired={true}
                fontSize="sm"
                placeholder="Re-enter password"
                mb="24px"
                size="lg"
                type="password"
                variant="auth"
                name="confirmPassword"
                value={formData.confirmPassword}
                onChange={handleChange}
                bg={inputBg}
                borderColor={inputBorder}
                transition="all 0.3s ease"
                _hover={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 1px ${useColorModeValue('rgba(79, 70, 229, 0.2)', 'rgba(79, 70, 229, 0.4)')}`,
                }}
                _focus={{
                  borderColor: inputFocusBorder,
                  boxShadow: `0 0 0 3px ${useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(79, 70, 229, 0.2)')}`,
                }}
              />
            </FormControl>

            <Button
              fontSize="sm"
              fontWeight="600"
              w="100%"
              h="50"
              mb="24px"
              type="submit"
              isLoading={loading}
              loadingText="Registering..."
              bg={buttonGradient}
              color="white"
              borderRadius="12px"
              position="relative"
              overflow="hidden"
              transition="all 0.3s ease"
              boxShadow="0 4px 15px rgba(79, 70, 229, 0.4)"
              _hover={{
                transform: 'translateY(-2px)',
                boxShadow: '0 8px 25px rgba(79, 70, 229, 0.5)',
                animation: `${pulseGlow} 1.5s ease-in-out infinite`,
                _before: {
                  left: '100%',
                },
              }}
              _active={{
                transform: 'translateY(0)',
              }}
              _before={{
                content: '""',
                position: 'absolute',
                top: 0,
                left: '-100%',
                width: '100%',
                height: '100%',
                background: 'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.2), transparent)',
                transition: 'left 0.5s ease',
              }}
            >
              Sign Up
            </Button>
          </form>

          <Flex
            flexDirection="column"
            justifyContent="center"
            alignItems="start"
            maxW="100%"
            mt="0px"
          >
            <Text color={textColorDetails} fontWeight="400" fontSize="14px">
              Already have an account?
              <Text
                color={textColorBrand}
                as="span"
                ms="5px"
                fontWeight="600"
                cursor="pointer"
                onClick={() => router.push('/auth/sign-in')}
                position="relative"
                transition="all 0.3s ease"
                _hover={{
                  color: useColorModeValue('brand.600', 'brand.300'),
                  _after: {
                    width: '100%',
                  },
                }}
                _after={{
                  content: '""',
                  position: 'absolute',
                  bottom: '-2px',
                  left: 0,
                  width: '0%',
                  height: '2px',
                  background: useColorModeValue(
                    'linear-gradient(90deg, #667eea, #764ba2)',
                    'linear-gradient(90deg, #4299e1, #9f7aea)'
                  ),
                  transition: 'width 0.3s ease',
                }}
              >
                Sign in
              </Text>
            </Text>
          </Flex>
        </Flex>
      </Flex>
    </DefaultAuthLayout>
  );
}

