// chakra imports
import { Box, Flex, Stack, HStack, Text, useColorModeValue, Tooltip } from '@chakra-ui/react';
//   Custom components
import Brand from 'components/sidebar/components/Brand';
import Links from 'components/sidebar/components/Links';
import { IRoute } from 'types/navigation';
import { useContext } from 'react';
import { SidebarContext } from 'contexts/SidebarContext';
import { useAuth } from 'contexts/AuthContext';
import { useRouter } from 'next/navigation';
import { Icon } from '@chakra-ui/react';
import { MdLogout } from 'react-icons/md';

// FUNCTIONS

interface SidebarContentProps {
	routes: IRoute[];
}

function SidebarContent(props: SidebarContentProps) {
	const { routes } = props;
	const { toggleSidebar } = useContext(SidebarContext);
	const { logout } = useAuth();
	const router = useRouter();

	const textColor = useColorModeValue('secondaryGray.500', 'white');
	const activeIcon = useColorModeValue('brand.500', 'white');
	const brandColor = useColorModeValue('brand.500', 'brand.400');

	const handleLogout = () => {
		logout();
		router.push('/auth/sign-in');
	};

	const logoutContent = (
		<Box
			onClick={handleLogout}
			cursor="pointer"
			py="8px"
			ps={toggleSidebar ? '10px' : '20px'}
			pe={toggleSidebar ? '10px' : '16px'}
			_hover={{
				bg: useColorModeValue('gray.50', 'whiteAlpha.100'),
			}}
			transition="all 0.2s ease"
		>
			<HStack
				spacing="0"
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
						color={textColor}
						me={toggleSidebar ? '0' : '18px'}
						transition="color 0.2s ease"
					>
						<Icon as={MdLogout} width="20px" height="20px" />
					</Box>
					{!toggleSidebar && (
						<Text
							me="auto"
							color={textColor}
							fontWeight="normal"
							fontSize="md"
							transition="opacity 0.2s ease"
						>
							Logout
						</Text>
					)}
				</Flex>
				{!toggleSidebar && (
					<Box
						h="36px"
						w="4px"
						bg="transparent"
						borderRadius="5px"
						flexShrink={0}
					/>
				)}
			</HStack>
		</Box>
	);

	// SIDEBAR
	return (
		<Flex direction='column' height='100%' pt='25px' pb='20px' borderRadius='30px' position='relative'>
			<Brand />
			<Stack direction='column' mt='8px' flex='1'>
				<Box ps={toggleSidebar ? '10px' : '20px'} pe={{ lg: toggleSidebar ? '10px' : '16px', '2xl': toggleSidebar ? '10px' : '16px' }}>
					<Links routes={routes} />
				</Box>
			</Stack>
			<Box mt='auto' ps={toggleSidebar ? '10px' : '20px'} pe={{ lg: toggleSidebar ? '10px' : '16px', '2xl': toggleSidebar ? '10px' : '16px' }}>
				{toggleSidebar ? (
					<Tooltip
						label="Logout"
						placement="right"
						hasArrow
					>
						{logoutContent}
					</Tooltip>
				) : (
					logoutContent
				)}
			</Box>
		</Flex>
	);
}

export default SidebarContent;
