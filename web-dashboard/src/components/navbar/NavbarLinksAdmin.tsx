'use client';
// Chakra Imports
import {
  Box,
  Button,
  Center,
  Flex,
  Icon,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  Text,
  useColorMode,
  useColorModeValue,
  keyframes,
} from '@chakra-ui/react';
// Custom Components
import { SidebarResponsive } from 'components/sidebar/Sidebar';
import { useAuth } from 'contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { IoMdMoon, IoMdSunny } from 'react-icons/io';
import { MdLogout } from 'react-icons/md';
import routes from 'routes';

// Shimmer animation
const shimmer = keyframes`
  0% {
    background-position: -1000px 0;
  }
  100% {
    background-position: 1000px 0;
  }
`;

// Pulse glow animation
const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 10px rgba(79, 70, 229, 0.4), 0 0 20px rgba(79, 70, 229, 0.2);
  }
  50% {
    box-shadow: 0 0 20px rgba(79, 70, 229, 0.6), 0 0 30px rgba(79, 70, 229, 0.4);
  }
`;

// Gradient rotate animation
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

export default function HeaderLinks(props: {
  secondary: boolean;
}) {
  const { secondary } = props;
  const { colorMode, toggleColorMode } = useColorMode();
  const { user, customer, logout } = useAuth();
  const router = useRouter();
  
  // Chakra Color Mode with enhanced gradients
  const navbarIcon = useColorModeValue('gray.600', 'yellow.300');
  const navbarIconHover = useColorModeValue('blue.500', 'yellow.200');
  let menuBg = useColorModeValue(
    'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(249, 250, 251, 0.95) 100%)',
    'linear-gradient(135deg, rgba(26, 32, 44, 0.95) 0%, rgba(30, 41, 59, 0.95) 100%)'
  );
  const textColor = useColorModeValue('secondaryGray.900', 'white');
  const borderColor = useColorModeValue('#E6ECFA', 'rgba(135, 140, 189, 0.3)');
  const shadow = useColorModeValue(
    '0 10px 40px rgba(79, 70, 229, 0.15), 0 0 0 1px rgba(79, 70, 229, 0.05)',
    '0 10px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.1)',
  );
  const avatarGradient = useColorModeValue(
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #4299e1 0%, #9f7aea 100%)'
  );

  const handleLogout = () => {
    logout();
    router.push('/auth/sign-in');
  };

  const displayName = user ? user.name : customer ? customer.fullName : 'User';
  const displayEmail = user ? user.email : customer ? customer.email : '';
  const initials = displayName
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .substring(0, 2);

  return (
    <Flex
      w={{ sm: '100%', md: 'auto' }}
      alignItems="center"
      flexDirection="row"
      bg={menuBg}
      flexWrap={secondary ? { base: 'wrap', md: 'nowrap' } : 'unset'}
      p="12px"
      borderRadius="20px"
      boxShadow={shadow}
      backdropFilter="blur(10px)"
      border="1px solid"
      borderColor={useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(255, 255, 255, 0.1)')}
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        left: '-100%',
        width: '100%',
        height: '100%',
        background: useColorModeValue(
          'linear-gradient(90deg, transparent, rgba(79, 70, 229, 0.1), transparent)',
          'linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.05), transparent)'
        ),
        animation: `${shimmer} 3s infinite`,
      }}
      transition="all 0.3s ease"
      _hover={{
        boxShadow: useColorModeValue(
          '0 15px 50px rgba(79, 70, 229, 0.2), 0 0 0 1px rgba(79, 70, 229, 0.1)',
          '0 15px 50px rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.15)'
        ),
        transform: 'translateY(-2px)',
      }}
    >
      <SidebarResponsive routes={routes} />

      <Button
        variant="no-hover"
        bg="transparent"
        p="8px"
        minW="unset"
        minH="unset"
        h="40px"
        w="40px"
        borderRadius="12px"
        onClick={toggleColorMode}
        position="relative"
        transition="all 0.3s ease"
        _hover={{
          bg: useColorModeValue('blue.50', 'whiteAlpha.100'),
          transform: 'scale(1.1) rotate(15deg)',
        }}
        _active={{
          transform: 'scale(0.95)',
        }}
      >
        <Icon
          h="22px"
          w="22px"
          color={navbarIcon}
          as={colorMode === 'light' ? IoMdMoon : IoMdSunny}
          transition="all 0.3s ease"
          _hover={{
            color: navbarIconHover,
            filter: 'drop-shadow(0 0 8px rgba(79, 70, 229, 0.5))',
          }}
        />
      </Button>
      <Menu>
        <MenuButton
          as={Button}
          variant="unstyled"
          p="0px"
          minW="unset"
          minH="unset"
          h="auto"
          w="auto"
          borderRadius="50%"
          position="relative"
          transition="all 0.3s ease"
          _hover={{
            transform: 'scale(1.1)',
            '& > div': {
              animation: `${pulseGlow} 1.5s ease-in-out infinite`,
              _before: {
                opacity: 1,
              },
            },
          }}
          _active={{
            transform: 'scale(0.95)',
          }}
        >
          <Box
            color="white"
            bg={avatarGradient}
            w="44px"
            h="44px"
            borderRadius="50%"
            position="relative"
            transition="all 0.3s ease"
            boxShadow="0 4px 15px rgba(79, 70, 229, 0.4)"
            cursor="pointer"
            _before={{
              content: '""',
              position: 'absolute',
              inset: '-2px',
              borderRadius: '50%',
              padding: '2px',
              background: 'linear-gradient(45deg, #667eea, #764ba2, #f093fb, #4facfe)',
              backgroundSize: '400% 400%',
              animation: `${gradientRotate} 3s ease infinite`,
              WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
              WebkitMaskComposite: 'xor',
              maskComposite: 'exclude',
              opacity: 0,
              transition: 'opacity 0.3s ease',
            }}
          >
            <Center 
              position="absolute"
              top="0"
              left="0"
              w="100%" 
              h="100%"
              zIndex={2}
              pointerEvents="none"
            >
              <Text 
                fontSize="sm" 
                fontWeight="bold" 
                color="white"
                textShadow="0 2px 4px rgba(0, 0, 0, 0.2)"
              >
                {initials}
              </Text>
            </Center>
          </Box>
        </MenuButton>
        <MenuList
          boxShadow={useColorModeValue(
            '0 20px 60px rgba(79, 70, 229, 0.25), 0 0 0 1px rgba(79, 70, 229, 0.1)',
            '0 20px 60px rgba(0, 0, 0, 0.5), 0 0 0 1px rgba(255, 255, 255, 0.15)'
          )}
          p="0px"
          mt="16px"
          borderRadius="20px"
          bg={useColorModeValue(
            'linear-gradient(135deg, rgba(255, 255, 255, 0.98) 0%, rgba(249, 250, 251, 0.98) 100%)',
            'linear-gradient(135deg, rgba(26, 32, 44, 0.98) 0%, rgba(30, 41, 59, 0.98) 100%)'
          )}
          border="1px solid"
          borderColor={useColorModeValue('rgba(79, 70, 229, 0.15)', 'rgba(255, 255, 255, 0.15)')}
          backdropFilter="blur(30px)"
          overflow="hidden"
          minW="300px"
          w="300px"
          zIndex={9999}
          position="relative"
          _before={{
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: useColorModeValue(
              'linear-gradient(90deg, #667eea 0%, #764ba2 50%, #f093fb 100%)',
              'linear-gradient(90deg, #4299e1 0%, #9f7aea 50%, #f093fb 100%)'
            ),
            backgroundSize: '200% 100%',
            animation: `${gradientRotate} 3s ease infinite`,
          }}
        >
          <Flex 
            w="100%" 
            mb="0px"
            flexDirection="column"
            bg={useColorModeValue(
              'linear-gradient(135deg, rgba(79, 70, 229, 0.08) 0%, rgba(139, 92, 246, 0.08) 100%)',
              'linear-gradient(135deg, rgba(79, 70, 229, 0.15) 0%, rgba(139, 92, 246, 0.15) 100%)'
            )}
            pt="4px"
          >
            <Box
              ps="24px"
              pt="24px"
              pb="16px"
              w="100%"
              borderBottom="1px solid"
              borderColor={useColorModeValue('rgba(79, 70, 229, 0.1)', 'rgba(255, 255, 255, 0.1)')}
            >
              <Flex alignItems="center" gap="12px">
                <Box
                  as="span"
                  fontSize="2xl"
                  filter="drop-shadow(0 2px 8px rgba(0, 0, 0, 0.15))"
                  display="inline-block"
                  animation={`${pulseGlow} 2s ease-in-out infinite`}
                >
                  👋
                </Box>
                <Flex flexDirection="column" gap="2px">
                  <Text
                    fontSize="md"
                    fontWeight="700"
                    color={textColor}
                    letterSpacing="0.3px"
                  >
                    {displayName}
                  </Text>
                  {displayEmail && (
                    <Text
                      fontSize="xs"
                      color={useColorModeValue('gray.500', 'gray.400')}
                      fontWeight="400"
                      mt="2px"
                    >
                      {displayEmail}
                    </Text>
                  )}
                </Flex>
              </Flex>
            </Box>
          </Flex>
          <Flex flexDirection="column" p="16px" gap="8px">
            <MenuItem
              _hover={{ 
                bg: useColorModeValue(
                  'linear-gradient(135deg, rgba(248, 113, 113, 0.1) 0%, rgba(239, 68, 68, 0.1) 100%)',
                  'linear-gradient(135deg, rgba(185, 28, 28, 0.3) 0%, rgba(153, 27, 27, 0.3) 100%)'
                ),
                transform: 'translateX(6px) scale(1.02)',
                boxShadow: '0 6px 20px rgba(248, 113, 113, 0.4)',
                borderColor: useColorModeValue('red.200', 'red.700'),
                '& svg': {
                  transform: 'rotate(-15deg)',
                },
                _before: {
                  left: '100%',
                },
              }}
              _focus={{ 
                bg: useColorModeValue(
                  'linear-gradient(135deg, rgba(248, 113, 113, 0.1) 0%, rgba(239, 68, 68, 0.1) 100%)',
                  'linear-gradient(135deg, rgba(185, 28, 28, 0.3) 0%, rgba(153, 27, 27, 0.3) 100%)'
                ),
                outline: 'none',
                boxShadow: '0 0 0 3px rgba(248, 113, 113, 0.2)',
              }}
              color="red.400"
              borderRadius="12px"
              px="18px"
              py="14px"
              onClick={handleLogout}
              transition="all 0.3s cubic-bezier(0.4, 0, 0.2, 1)"
              fontWeight="600"
              cursor="pointer"
              border="1px solid"
              borderColor="transparent"
              display="flex"
              alignItems="center"
              position="relative"
              overflow="hidden"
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
              <Icon 
                as={MdLogout} 
                me="14px" 
                fontSize="20px"
                transition="all 0.3s ease"
              />
              <Text fontSize="sm" fontWeight="600" letterSpacing="0.2px">Logout</Text>
            </MenuItem>
          </Flex>
        </MenuList>
      </Menu>
    </Flex>
  );
}
