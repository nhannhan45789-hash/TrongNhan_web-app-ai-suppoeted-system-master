// Chakra imports
import { Flex, useColorModeValue, Box } from '@chakra-ui/react';
import { useContext } from 'react';
import { SidebarContext } from 'contexts/SidebarContext';

// Custom components
import { HorizonLogo } from 'components/icons/Icons';
import { HSeparator } from 'components/separator/Separator';

export function SidebarBrand() {
	//   Chakra color mode
	let logoColor = useColorModeValue('navy.700', 'white');
	const { toggleSidebar } = useContext(SidebarContext);

	return (
		<Flex alignItems='center' flexDirection='column'>
			<Box
				my='32px'
				transition="all 0.3s ease"
				overflow="hidden"
				w={toggleSidebar ? '40px' : '175px'}
			>
				<HorizonLogo 
					h='50px' 
					w={toggleSidebar ? '80px' : '200px'} 
					color={logoColor}
					transition="all 0.3s ease"
				/>
			</Box>
			<HSeparator mb='20px' />
		</Flex>
	);
}

export default SidebarBrand;
