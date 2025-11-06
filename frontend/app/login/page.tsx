'use client';

import {
  Box,
  Container,
  Heading,
  VStack,
  Input,
  Button,
  Card,
  CardBody,
  Text,
  useToast,
  Tabs,
  TabList,
  TabPanels,
  Tab,
  TabPanel,
  FormControl,
  FormLabel,
} from '@chakra-ui/react';
import { useState } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [loading, setLoading] = useState(false);
  const { signIn, signUp } = useAuth();
  const router = useRouter();
  const toast = useToast();

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signIn(email, password);
      toast({
        title: 'Welcome back!',
        status: 'success',
        duration: 2000,
      });
      router.push('/dashboard');
    } catch (error: any) {
      toast({
        title: 'Login failed',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await signUp(email, password, fullName);
      toast({
        title: 'Account created!',
        description: 'You can now sign in',
        status: 'success',
        duration: 3000,
      });
    } catch (error: any) {
      toast({
        title: 'Signup failed',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Box minH="100vh" bg="gray.50" py={20}>
      <Container maxW="md">
        <VStack spacing={8}>
          <VStack spacing={2}>
            <Heading size="xl">🏥 WellView</Heading>
            <Text color="gray.600">Your Digital Health Twin</Text>
          </VStack>

          <Card w="full">
            <CardBody>
              <Tabs isFitted variant="enclosed">
                <TabList>
                  <Tab>Sign In</Tab>
                  <Tab>Sign Up</Tab>
                </TabList>

                <TabPanels>
                  {/* Sign In Tab */}
                  <TabPanel>
                    <form onSubmit={handleSignIn}>
                      <VStack spacing={4}>
                        <FormControl isRequired>
                          <FormLabel>Email</FormLabel>
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                          />
                        </FormControl>

                        <FormControl isRequired>
                          <FormLabel>Password</FormLabel>
                          <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                          />
                        </FormControl>

                        <Button
                          type="submit"
                          colorScheme="blue"
                          w="full"
                          size="lg"
                          isLoading={loading}
                        >
                          Sign In
                        </Button>
                      </VStack>
                    </form>
                  </TabPanel>

                  {/* Sign Up Tab */}
                  <TabPanel>
                    <form onSubmit={handleSignUp}>
                      <VStack spacing={4}>
                        <FormControl isRequired>
                          <FormLabel>Full Name</FormLabel>
                          <Input
                            type="text"
                            value={fullName}
                            onChange={(e) => setFullName(e.target.value)}
                            placeholder="John Doe"
                          />
                        </FormControl>

                        <FormControl isRequired>
                          <FormLabel>Email</FormLabel>
                          <Input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="your@email.com"
                          />
                        </FormControl>

                        <FormControl isRequired>
                          <FormLabel>Password</FormLabel>
                          <Input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="••••••••"
                          />
                        </FormControl>

                        <Button
                          type="submit"
                          colorScheme="green"
                          w="full"
                          size="lg"
                          isLoading={loading}
                        >
                          Create Account
                        </Button>
                      </VStack>
                    </form>
                  </TabPanel>
                </TabPanels>
              </Tabs>
            </CardBody>
          </Card>
        </VStack>
      </Container>
    </Box>
  );
}