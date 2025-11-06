'use client';

import { Flex, Input, InputGroup, InputLeftAddon, Box, Avatar, Text } from '@chakra-ui/react';
import { MdSearch, MdNotifications } from 'react-icons/md';
import { mockUser } from '@/lib/mockData';

export default function TopNav() {
  return (
    <Flex bg="white" borderBottom="1px" borderColor="gray.200" px={6} py={4} justify="space-between" align="center">
      {/* Search */}
      <InputGroup maxW="md">
        <InputLeftAddon>
          <Box as={MdSearch} color="gray.400" />
        </InputLeftAddon>
        <Input placeholder="Search..." />
      </InputGroup>

      {/* Right Side */}
      <Flex align="center" gap={4}>
        <Box position="relative" cursor="pointer">
          <Box as={MdNotifications} w={6} h={6} color="gray.600" />
          <Box position="absolute" top={0} right={0} w={2} h={2} bg="red.500" borderRadius="full" />
        </Box>
        <Flex align="center" gap={3} cursor="pointer" _hover={{ bg: 'gray.50' }} px={3} py={2} borderRadius="lg">
          <Avatar size="sm" name={mockUser.name} bg="blue.500" />
          <Text fontWeight="medium">{mockUser.name}</Text>
        </Flex>
      </Flex>
    </Flex>
  );
}