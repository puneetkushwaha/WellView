'use client';

import Link from 'next/link';
import { 
  Box, 
  Container, 
  Heading, 
  Text, 
  Button, 
  Flex, 
  SimpleGrid,
  VStack
} from '@chakra-ui/react';
import { MdFavorite, MdPsychology, MdChat, MdTrendingUp } from 'react-icons/md';

export default function Home() {
  return (
    <Box minH="100vh" bg="gray.50">
      {/* Header */}
      <Container maxW="container.xl" py={6}>
        <Flex justify="space-between" align="center">
          <Flex align="center" gap={2}>
            <Box as={MdFavorite} w={8} h={8} color="blue.600" />
            <Heading size="lg">WellView</Heading>
          </Flex>
          <Link href="/dashboard">
            <Button colorScheme="blue">Login with Google</Button>
          </Link>
        </Flex>
      </Container>

      {/* Hero */}
      <Container maxW="container.xl" py={20}>
        <VStack spacing={6} textAlign="center">
          <Heading as="h1" size="3xl" lineHeight="1.2">
            Your AI-Powered <br />
            <Text as="span" color="blue.600">Digital Health Twin</Text>
          </Heading>
          <Text fontSize="xl" color="gray.600" maxW="2xl">
            Decode medical reports, track your mood, and predict wellness risks
          </Text>
          <Link href="/dashboard">
            <Button colorScheme="blue" size="lg" px={8}>
              Get Started Free
            </Button>
          </Link>
        </VStack>
      </Container>

      {/* Features */}
      <Container maxW="container.xl" py={20}>
        <Heading size="xl" textAlign="center" mb={12}>Powerful Features</Heading>
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={8}>
          <FeatureCard
            icon={MdFavorite}
            title="Report Decoder"
            description="Upload medical reports and get instant explanations"
            color="blue.600"
          />
          <FeatureCard
            icon={MdPsychology}
            title="MoodSense AI"
            description="Track emotional wellness with AI"
            color="green.600"
          />
          <FeatureCard
            icon={MdChat}
            title="AI Health Chat"
            description="Get personalized health answers"
            color="purple.600"
          />
          <FeatureCard
            icon={MdTrendingUp}
            title="Predictive Wellness"
            description="Forecast health risks"
            color="orange.600"
          />
        </SimpleGrid>
      </Container>

      {/* Footer */}
      <Container maxW="container.xl" py={8} mt={20} borderTop="1px" borderColor="gray.200">
        <VStack>
          <Text fontSize="sm" color="gray.600">© 2025 WellView. All rights reserved.</Text>
          <Text fontSize="xs" color="gray.500" textAlign="center">
            Medical Disclaimer: AI-assisted tool. Consult healthcare provider.
          </Text>
        </VStack>
      </Container>
    </Box>
  );
}

function FeatureCard({ icon, title, description, color }: any) {
  return (
    <Box bg="white" p={6} borderRadius="xl" shadow="sm" _hover={{ shadow: 'md' }}>
      <Box as={icon} w={12} h={12} color={color} mb={4} />
      <Heading size="md" mb={2}>{title}</Heading>
      <Text color="gray.600">{description}</Text>
    </Box>
  );
}