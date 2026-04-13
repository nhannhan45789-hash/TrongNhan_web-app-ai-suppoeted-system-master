/*eslint-disable*/

import {
  Flex,
  Link,
  Text,
  useColorModeValue,
} from '@chakra-ui/react';
import { getCurrentYear } from 'utils/date';

export default function Footer() {
  const textColor = useColorModeValue('gray.400', 'white');
  return (
    <Flex
      zIndex="3"
      flexDirection={{
        base: 'column',
        xl: 'row',
      }}
      alignItems={{
        base: 'center',
        xl: 'start',
      }}
      justifyContent="space-between"
      px={{ base: '30px', md: '50px' }}
      pb="30px"
    >
      <Text
        color={textColor}
        textAlign={{
          base: 'center',
          xl: 'start',
        }}
        mb={{ base: '20px', xl: '0px' }}
      >
        {' '}
        &copy; {getCurrentYear()}
        <Text as="span" fontWeight="500" ms="4px">
          AI assistant. All Rights Reserved.
        </Text>
      </Text>
    </Flex>
  );
}
