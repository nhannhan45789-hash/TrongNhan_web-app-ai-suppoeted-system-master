'use client';
// Disable static generation - requires authentication
export const dynamic = 'force-dynamic';

import {
  Box,
  useColorModeValue,
  useDisclosure,
} from '@chakra-ui/react';
import Footer from '../../components/footer/FooterAdmin';
import Navbar from '../../components/navbar/NavbarAdmin';
import Sidebar from '../../components/sidebar/Sidebar';
import { SidebarContext } from '../../contexts/SidebarContext';
import { ReactNode, useEffect, useState } from 'react';
import { customerRoutes } from '../../routes';
import {
  getActiveNavbar,
  getActiveNavbarText,
  getActiveRoute,
} from '../../utils/navigation';
import { useAuth } from '../../contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function CustomerLayout({ children }: { children: ReactNode }) {
  const { isAuthenticated, isCustomer } = useAuth();
  const router = useRouter();
  const [fixed] = useState(false);
  const [toggleSidebar, setToggleSidebar] = useState(false);
  const { onOpen } = useDisclosure();

  useEffect(() => {
    if (!isAuthenticated || !isCustomer) {
      router.push('/auth/sign-in');
      return;
    }
    window.document.documentElement.dir = 'ltr';
  }, [isAuthenticated, isCustomer, router]);

  const bg = useColorModeValue('secondaryGray.300', 'navy.900');

  if (!isAuthenticated || !isCustomer) {
    return null;
  }

  return (
    <Box h="100vh" w="100vw" bg={bg}>
      <SidebarContext.Provider
        value={{
          toggleSidebar,
          setToggleSidebar,
        }}
      >
        <Sidebar routes={customerRoutes} display="none" />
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
        >
          {/* <Box position="sticky" top={0} zIndex={10} bg={bg}>
            <Navbar
              logoText={'Customer Dashboard'}
              brandText={getActiveRoute(customerRoutes)}
              secondary={getActiveNavbar(customerRoutes)}
              message={getActiveNavbarText(customerRoutes)}
              fixed={fixed}
              onOpen={onOpen}
            />
          </Box> */}

          <Box
            mx="auto"
            p={{ base: '20px', md: '30px' }}
            pe="20px"
            minH="100vh"
            pt="20px"
          >
            {children}
          </Box>
          <Box>
            <Footer />
          </Box>
        </Box>
      </SidebarContext.Provider>
    </Box>
  );
}

