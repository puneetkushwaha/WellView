'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Box, VStack, Flex, Text } from '@chakra-ui/react';
import { 
  MdDashboard, 
  MdUpload, 
  MdMood, 
  MdChat, 
  MdTrendingUp,
  MdSettings,
  MdLogout,
  MdFavorite
} from 'react-icons/md';

const navItems = [
  { icon: MdDashboard, label: 'Dashboard', href: '/dashboard' },
  { icon: MdUpload, label: 'Upload Report', href: '/upload' },
  { icon: MdMood, label: 'Mood Scan', href: '/mood-scan' },
  { icon: MdChat, label: 'Chat', href: '/chat' },
  { icon: MdTrendingUp, label: 'Trends', href: '/trends' },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <Box w="64" bg="white" borderRight="1px" borderColor="gray.200" h="100vh">
      {/* Logo */}
      <Flex p={6} borderBottom="1px" borderColor="gray.200" align="center" gap={2}>
        <Box as={MdFavorite} w={8} h={8} color="blue.600" />
        <Text fontSize="2xl" fontWeight="bold">WellView</Text>
      </Flex>

      {/* Nav */}
      <VStack p={4} spacing={2} align="stretch">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link key={item.href} href={item.href}>
              <Flex
                px={4}
                py={3}
                borderRadius="lg"
                align="center"
                gap={3}
                bg={isActive ? 'blue.50' : 'transparent'}
                color={isActive ? 'blue.600' : 'gray.600'}
                fontWeight={isActive ? 'medium' : 'normal'}
                _hover={{ bg: isActive ? 'blue.50' : 'gray.50' }}
                cursor="pointer"
              >
                <Box as={item.icon} w={5} h={5} />
                <Text>{item.label}</Text>
              </Flex>
            </Link>
          );
        })}
      </VStack>

      {/* Bottom */}
      <Box position="absolute" bottom={0} w="64" p={4} borderTop="1px" borderColor="gray.200">
        <VStack spacing={2}>
          <Flex px={4} py={3} borderRadius="lg" align="center" gap={3} w="full" cursor="pointer" _hover={{ bg: 'gray.50' }}>
            <Box as={MdSettings} w={5} h={5} />
            <Text>Settings</Text>
          </Flex>
          <Flex px={4} py={3} borderRadius="lg" align="center" gap={3} w="full" cursor="pointer" color="red.600" _hover={{ bg: 'red.50' }}>
            <Box as={MdLogout} w={5} h={5} />
            <Text>Logout</Text>
          </Flex>
        </VStack>
      </Box>
    </Box>
  );
}