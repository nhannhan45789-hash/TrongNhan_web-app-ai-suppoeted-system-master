/* eslint-disable */

// chakra imports
import { Box, Flex, HStack, Text, useColorModeValue, Tooltip } from '@chakra-ui/react';
import Link from 'next/link';
import { IRoute } from 'types/navigation';
import { usePathname } from 'next/navigation';
import { useCallback, useContext } from 'react';
import { SidebarContext } from 'contexts/SidebarContext';

interface SidebarLinksProps {
  routes: IRoute[];
}

export function SidebarLinks(props: SidebarLinksProps) {
  const { routes } = props;
  const { toggleSidebar } = useContext(SidebarContext);

  //   Chakra color mode
  const pathname = usePathname();

  let activeColor = useColorModeValue('gray.700', 'white');
  let inactiveColor = useColorModeValue(
    'secondaryGray.600',
    'secondaryGray.600',
  );
  let activeIcon = useColorModeValue('brand.500', 'white');
  let textColor = useColorModeValue('secondaryGray.500', 'white');
  let brandColor = useColorModeValue('brand.500', 'brand.400');

  // verifies if routeName is the one active (in browser input)
  const activeRoute = useCallback(
    (routeName: string) => {
      return pathname?.includes(routeName);
    },
    [pathname],
  );

  // this function creates the links from the secondary accordions (for example auth -> sign-in -> default)
  const createLinks = (routes: IRoute[]) => {
    return routes.map((route, index: number) => {
      if (
        route.layout === '/admin' ||
        route.layout === '/auth' ||
        route.layout === '/rtl'
      ) {
        const isActive = activeRoute(route.path.toLowerCase());
        const linkContent = route.icon ? (
          <Box>
            <HStack
              spacing="0"
              py="8px"
              ps={toggleSidebar ? '10px' : '20px'}
              pe={toggleSidebar ? '10px' : '16px'}
              justifyContent={toggleSidebar ? 'center' : 'flex-start'}
              alignItems="center"
            >
              <Flex 
                w="100%" 
                alignItems="center" 
                justifyContent={toggleSidebar ? 'center' : 'flex-start'}
                position="relative"
                gap="0"
              >
                <Box
                  display="flex"
                  alignItems="center"
                  justifyContent="center"
                  w="20px"
                  h="20px"
                  minW="20px"
                  minH="20px"
                  color={isActive ? activeIcon : textColor}
                  me={toggleSidebar ? '0' : '18px'}
                  transition="color 0.2s ease"
                >
                  {route.icon}
                </Box>
                {!toggleSidebar && (
                  <Text
                    me="auto"
                    color={isActive ? activeColor : textColor}
                    fontWeight={isActive ? 'bold' : 'normal'}
                    fontSize="md"
                    transition="opacity 0.2s ease"
                  >
                    {route.name}
                  </Text>
                )}
              </Flex>
              {!toggleSidebar && (
                <Box
                  h="36px"
                  w="4px"
                  bg={isActive ? brandColor : 'transparent'}
                  borderRadius="5px"
                  flexShrink={0}
                />
              )}
            </HStack>
          </Box>
        ) : (
          <Box>
            <HStack
              spacing="0"
              py="8px"
              ps={toggleSidebar ? '10px' : '20px'}
              pe={toggleSidebar ? '10px' : '16px'}
              justifyContent={toggleSidebar ? 'center' : 'flex-start'}
              alignItems="center"
            >
              {!toggleSidebar && (
                <>
                  <Text
                    me="auto"
                    color={isActive ? activeColor : inactiveColor}
                    fontWeight={isActive ? 'bold' : 'normal'}
                    fontSize="md"
                  >
                    {route.name}
                  </Text>
                  <Box h="36px" w="4px" bg="brand.400" borderRadius="5px" flexShrink={0} />
                </>
              )}
            </HStack>
          </Box>
        );

        const linkElement = (
          <Link key={index} href={route.layout + route.path}>
            {linkContent}
          </Link>
        );

        return toggleSidebar ? (
          <Tooltip
            label={route.name}
            placement="right"
            hasArrow
          >
            {linkElement}
          </Tooltip>
        ) : (
          linkElement
        );
      }
    });
  };
  //  BRAND
  return <>{createLinks(routes)}</>;
}

export default SidebarLinks;
