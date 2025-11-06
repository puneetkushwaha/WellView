'use client';

import { Box, HStack, Text, Avatar, Menu, MenuButton, MenuList, MenuItem, Button } from '@chakra-ui/react';
import { useAuth } from '@/context/Authcontext';
import { useRouter } from 'next/navigation';
import { MdLogout } from 'react-icons/md';

export default function TopNav() {
  const { user, signOut } = useAuth();
  const router = useRouter();

  const handleLogout = async () => {
    await signOut();
    router.push('/login');
  };

  return (
    <Box bg="white" px={8} py={4} borderBottom="1px" borderColor="gray.200">
      <HStack justify="space-between">
        <Text fontSize="xl" fontWeight="bold">WellView</Text>
        
        <Menu>
          <MenuButton as={Button} variant="ghost">
            <HStack>
              <Avatar size="sm" name={user?.email} />
              <Text>{user?.email?.split('@')[0]}</Text>
            </HStack>
          </MenuButton>
          <MenuList>
            <MenuItem icon={<MdLogout />} onClick={handleLogout}>
              Logout
            </MenuItem>
          </MenuList>
        </Menu>
      </HStack>
    </Box>
  );
}