'use client';
// Chakra imports
import {
  Box,
  useDisclosure,
  useColorModeValue,
} from '@chakra-ui/react';
import Footer from 'components/footer/FooterAdmin';
// Layout components
import Navbar from 'components/navbar/NavbarAdmin';
import Sidebar from 'components/sidebar/Sidebar';
import { SidebarContext } from 'contexts/SidebarContext';
import { ReactNode, useEffect, useState } from 'react';
import routes, { adminRoutes, staffRoutes } from 'routes';
import {
  getActiveNavbar,
  getActiveNavbarText,
  getActiveRoute,
} from 'utils/navigation';
import { useAuth } from 'contexts/AuthContext';

// Disable static generation for admin routes
export const dynamic = 'force-dynamic';

// Custom Chakra theme
export default function AdminLayout({ children }: { children: ReactNode }) {
  const { isAdmin, isStaff } = useAuth();
  // states and functions
  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);
  // functions for changing the states from components
  const { onOpen } = useDisclosure();
  
  // Get routes based on user role
  const userRoutes = isAdmin ? adminRoutes : isStaff ? staffRoutes : [];

  useEffect(() => {
    window.document.documentElement.dir = 'ltr';
  }, []);

  // Enhanced color scheme with gradients
  const bgGradient = useColorModeValue(
    'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
    'linear-gradient(135deg, #0c0c0c 0%, #1a1a2e 50%, #16213e 100%)'
  );
  
  const contentBg = useColorModeValue(
    'rgba(255, 255, 255, 0.8)',
    'rgba(26, 32, 44, 0.6)'
  );

  const overlayGradient = useColorModeValue(
    'radial-gradient(circle at 20% 50%, rgba(120, 119, 198, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(255, 119, 198, 0.1) 0%, transparent 50%)',
    'radial-gradient(circle at 20% 50%, rgba(66, 153, 225, 0.1) 0%, transparent 50%), radial-gradient(circle at 80% 80%, rgba(139, 92, 246, 0.1) 0%, transparent 50%)'
  );

  const contentShadow = useColorModeValue(
    '0 8px 32px 0 rgba(31, 38, 135, 0.15), 0 0 0 1px rgba(255, 255, 255, 0.5)',
    '0 8px 32px 0 rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(255, 255, 255, 0.05)'
  );

  const contentShadowHover = useColorModeValue(
    '0 12px 40px 0 rgba(31, 38, 135, 0.2), 0 0 0 1px rgba(255, 255, 255, 0.6)',
    '0 12px 40px 0 rgba(0, 0, 0, 0.4), 0 0 0 1px rgba(255, 255, 255, 0.08)'
  );

  const contentBorder = useColorModeValue(
    '1px solid rgba(255, 255, 255, 0.6)',
    '1px solid rgba(255, 255, 255, 0.1)'
  );

  return (
    <Box 
      h="100vh" 
      w="100vw" 
      bg={bgGradient}
      position="relative"
      overflow="hidden"
      _before={{
        content: '""',
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: overlayGradient,
        pointerEvents: 'none',
        zIndex: 0,
      }}
    >
      <SidebarContext.Provider
        value={{
          toggleSidebar,
          setToggleSidebar,
        }}
      >
        <Sidebar routes={userRoutes} display="none" />
        <Box
          float="right"
          minHeight="100vh"
          height="100%"
          overflow="auto"
          position="relative"
          maxHeight="100%"
          w={{ base: '100%', xl: toggleSidebar ? 'calc( 100% - 80px )' : 'calc( 100% - 300px )' }}
          maxWidth={{ base: '100%', xl: toggleSidebar ? 'calc( 100% - 80px )' : 'calc( 100% - 300px )' }}
          transition="all 0.3s ease"
          zIndex={1}
        >
          {/* <Box
            position="sticky"
            top={0}
            zIndex={10}
            bg={bgGradient}
            backdropFilter="blur(10px)"
          >
            <Navbar
              onOpen={onOpen}
              logoText={'AI Assistant'}
              brandText={getActiveRoute(userRoutes)}
              secondary={getActiveNavbar(userRoutes)}
              message={getActiveNavbarText(userRoutes)}
              fixed={fixed}
            />
          </Box> */}

          <Box
            mx="auto"
            p={{ base: '20px', md: '30px', lg: '40px' }}
            pe="20px"
            minH="100vh"
            pt="20px"
            position="relative"
            zIndex={1}
          >
            <Box
              bg={contentBg}
              backdropFilter="blur(10px)"
              borderRadius={{ base: '20px', md: '24px', lg: '28px' }}
              p={{ base: '20px', md: '30px', lg: '40px' }}
              boxShadow={contentShadow}
              border={contentBorder}
              transition="all 0.3s ease"
              _hover={{
                boxShadow: contentShadowHover,
                transform: 'translateY(-2px)',
              }}
            >
              {children}
            </Box>
          </Box>
          <Box
            position="relative"
            zIndex={1}
            mt="40px"
            pb="20px"
          >
            <Footer />
          </Box>
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}
