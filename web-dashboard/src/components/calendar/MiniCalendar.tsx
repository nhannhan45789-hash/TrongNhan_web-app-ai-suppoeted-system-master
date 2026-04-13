'use client';
import { useState, useEffect } from 'react';
import Calendar from 'react-calendar';
import { Text, Icon } from '@chakra-ui/react';
import 'react-calendar/dist/Calendar.css';
// Chakra imports
import { MdChevronLeft, MdChevronRight } from 'react-icons/md';
// Custom components
import Card from 'components/card/Card';

export default function MiniCalendar(props: {
  selectRange: boolean;
  [x: string]: any;
}) {
  const { selectRange, ...rest } = props;
  const [value, onChange] = useState<Date | null>(null);
  
  // Initialize date on client side only to avoid hydration mismatch
  useEffect(() => {
    if (value === null) {
      onChange(new Date());
    }
  }, [value]);
  return (
    <Card
      alignItems="center"
      flexDirection="column"
      w="100%"
      maxW="max-content"
      p="20px 15px"
      h="max-content"
      {...rest}
    >
      {value && (
        <Calendar
          onChange={onChange}
          value={value}
          selectRange={selectRange}
          view={'month'}
          tileContent={<Text color="brand.500" />}
          prevLabel={<Icon as={MdChevronLeft} w="24px" h="24px" mt="4px" />}
          nextLabel={<Icon as={MdChevronRight} w="24px" h="24px" mt="4px" />}
        />
      )}
    </Card>
  );
}
