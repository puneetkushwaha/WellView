'use client';

import { Box, Flex } from '@chakra-ui/react';
import Sidebar from "./sidebar";

import TopNav from './TopNav';
import { ReactNode } from 'react';

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return (
    <Flex h="100vh">
      <Sidebar />
      <Box flex="1" overflow="auto">
        <TopNav />
        <Box p={8} bg="gray.50" minH="calc(100vh - 64px)">
          {children}
        </Box>
      </Box>
    </Flex>
  );
}