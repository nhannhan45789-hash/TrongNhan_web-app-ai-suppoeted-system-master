'use client';
import React from 'react';
import {
  Table,
  Thead,
  Tbody,
  Tr,
  Th,
  Td,
  TableContainer,
  Box,
  Text,
  useColorModeValue,
  Center,
} from '@chakra-ui/react';

export interface Column<T> {
  header: string;
  accessor: keyof T | ((row: T) => React.ReactNode);
  isNumeric?: boolean;
}

export interface DataTableProps<T> {
  data: T[];
  columns: Column<T>[];
  onRowClick?: (row: T) => void;
  emptyMessage?: string;
}

export default function DataTable<T extends { id: number }>({
  data,
  columns,
  onRowClick,
  emptyMessage = 'No data available',
}: DataTableProps<T>) {
  const borderColor = useColorModeValue('gray.200', 'whiteAlpha.100');
  const hoverBg = useColorModeValue('gray.50', 'whiteAlpha.50');
  const textColor = useColorModeValue('gray.500', 'gray.400');

  const renderCell = (row: T, accessor: Column<T>['accessor']) => {
    if (typeof accessor === 'function') {
      return accessor(row);
    }
    return String(row[accessor as keyof T] ?? '');
  };

  if (data.length === 0) {
    return (
      <Center py={10}>
        <Text color={textColor} fontSize="md">
          {emptyMessage}
        </Text>
      </Center>
    );
  }

  return (
    <TableContainer>
      <Table variant="simple" colorScheme="gray">
        <Thead>
          <Tr>
            {columns.map((column, index) => (
              <Th
                key={index}
                isNumeric={column.isNumeric}
                borderColor={borderColor}
              >
                {column.header}
              </Th>
            ))}
          </Tr>
        </Thead>
        <Tbody>
          {data.map((row) => (
            <Tr
              key={row.id}
              onClick={() => onRowClick?.(row)}
              cursor={onRowClick ? 'pointer' : 'default'}
              _hover={onRowClick ? { bg: hoverBg } : {}}
              transition="background-color 0.2s"
            >
              {columns.map((column, index) => (
                <Td key={index} borderColor={borderColor} isNumeric={column.isNumeric}>
                  {renderCell(row, column.accessor)}
                </Td>
              ))}
            </Tr>
          ))}
        </Tbody>
      </Table>
    </TableContainer>
  );
}

