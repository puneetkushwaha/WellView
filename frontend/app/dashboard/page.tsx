'use client';

import {
  Box,
  Container,
  Heading,
  SimpleGrid,
  Card,
  CardBody,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  VStack,
  HStack,
  Text,
  Badge,
  Button,
  useToast,
  Spinner,
  Center,
} from '@chakra-ui/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { MdTrendingUp, MdTrendingDown, MdTrendingFlat, MdWarning, MdCheckCircle } from 'react-icons/md';
import { getPredictions, getMoodHistory, healthCheck } from '@/lib/api';

interface DashboardData {
  predictions: any;
  moodHistory: any;
  apiStatus: string;
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const toast = useToast();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setLoading(true);

      // Fetch all data in parallel
      const [predictionsData, moodData, healthData] = await Promise.all([
        getPredictions('demo-user').catch(() => null),
        getMoodHistory('demo-user').catch(() => ({ moods: [] })),
        healthCheck().catch(() => ({ status: 'unknown' })),
      ]);

      setData({
        predictions: predictionsData,
        moodHistory: moodData,
        apiStatus: healthData.status,
      });

    } catch (error: any) {
      console.error('Dashboard load error:', error);
      toast({
        title: 'Failed to load dashboard',
        description: error.message,
        status: 'error',
        duration: 3000,
      });
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <DashboardLayout>
        <Center h="50vh">
          <VStack spacing={4}>
            <Spinner size="xl" color="blue.500" />
            <Text color="gray.600">Loading your health dashboard...</Text>
          </VStack>
        </Center>
      </DashboardLayout>
    );
  }

  if (!data) {
    return (
      <DashboardLayout>
        <Center h="50vh">
          <VStack spacing={4}>
            <Text color="gray.600">Failed to load dashboard</Text>
            <Button colorScheme="blue" onClick={loadDashboardData}>
              Retry
            </Button>
          </VStack>
        </Center>
      </DashboardLayout>
    );
  }

  const getRiskColor = (risk: number) => {
    if (risk < 30) return 'green';
    if (risk < 60) return 'yellow';
    return 'red';
  };

  const getTrendIcon = (trend: string) => {
    if (trend === 'improving') return MdTrendingUp;
    if (trend === 'declining') return MdTrendingDown;
    return MdTrendingFlat;
  };

  const getTrendColor = (trend: string) => {
    if (trend === 'improving') return 'green';
    if (trend === 'declining') return 'red';
    return 'gray';
  };

  const latestMood = data.moodHistory?.moods?.[data.moodHistory.moods.length - 1];
  const moodCount = data.moodHistory?.moods?.length || 0;
  const burnoutRisk = data.predictions?.burnout_risk || 0;
  const trend = data.predictions?.trend || 'stable';

  return (
    <DashboardLayout>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8} align="stretch">
          {/* Header */}
          <Box>
            <Heading size="lg" mb={2}>Welcome back! 👋</Heading>
            <Text color="gray.600">Here's your health overview</Text>
          </Box>

          {/* Stats Grid */}
          <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
            {/* Burnout Risk */}
            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Burnout Risk</StatLabel>
                  <HStack>
                    <StatNumber color={`${getRiskColor(burnoutRisk)}.500`}>
                      {burnoutRisk}%
                    </StatNumber>
                    {burnoutRisk > 60 && <MdWarning color="#E53E3E" size={24} />}
                    {burnoutRisk <= 30 && <MdCheckCircle color="#38A169" size={24} />}
                  </HStack>
                  <StatHelpText>
                    <Badge colorScheme={getRiskColor(burnoutRisk)}>
                      {burnoutRisk < 30 ? 'Low' : burnoutRisk < 60 ? 'Moderate' : 'High'}
                    </Badge>
                  </StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            {/* Mood Trend */}
            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Mood Trend</StatLabel>
                  <HStack>
                    <StatNumber textTransform="capitalize">{trend}</StatNumber>
                    <Box as={getTrendIcon(trend)} color={`${getTrendColor(trend)}.500`} size="24px" />
                  </HStack>
                  <StatHelpText>Based on recent scans</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            {/* Latest Mood */}
            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>Latest Mood</StatLabel>
                  <HStack>
                    <Text fontSize="3xl">{latestMood?.emoji || '😊'}</Text>
                    <StatNumber fontSize="lg" textTransform="capitalize">
                      {latestMood?.mood_label || 'No data'}
                    </StatNumber>
                  </HStack>
                  <StatHelpText>{moodCount} scans recorded</StatHelpText>
                </Stat>
              </CardBody>
            </Card>

            {/* API Status */}
            <Card>
              <CardBody>
                <Stat>
                  <StatLabel>System Status</StatLabel>
                  <HStack>
                    <StatNumber color={data.apiStatus === 'healthy' ? 'green.500' : 'red.500'}>
                      {data.apiStatus === 'healthy' ? 'Online' : 'Offline'}
                    </StatNumber>
                    <Box
                      w={3}
                      h={3}
                      borderRadius="full"
                      bg={data.apiStatus === 'healthy' ? 'green.500' : 'red.500'}
                    />
                  </HStack>
                  <StatHelpText>All systems operational</StatHelpText>
                </Stat>
              </CardBody>
            </Card>
          </SimpleGrid>

          {/* AI Insights */}
          {data.predictions && (
            <Card>
              <CardBody>
                <VStack spacing={4} align="stretch">
                  <Heading size="md">🤖 AI Health Insights</Heading>
                  <Text color="gray.700">{data.predictions.explanation}</Text>

                  <Box>
                    <Heading size="sm" mb={3}>Personalized Recommendations:</Heading>
                    <VStack align="stretch" spacing={2}>
                      {data.predictions.recommendations?.map((rec: string, idx: number) => (
                        <HStack key={idx}>
                          <Text fontSize="lg">{rec.split(' ')[0]}</Text>
                          <Text>{rec.split(' ').slice(1).join(' ')}</Text>
                        </HStack>
                      ))}
                    </VStack>
                  </Box>
                </VStack>
              </CardBody>
            </Card>
          )}

          {/* Quick Actions */}
          <SimpleGrid columns={{ base: 1, md: 3 }} spacing={4}>
            <Button
              colorScheme="blue"
              size="lg"
              onClick={() => router.push('/upload')}
            >
              📄 Upload Report
            </Button>
            <Button
              colorScheme="purple"
              size="lg"
              onClick={() => router.push('/mood-scan')}
            >
              🎭 Scan Mood
            </Button>
            <Button
              colorScheme="green"
              size="lg"
              onClick={() => router.push('/chat')}
            >
              💬 Chat with AI
            </Button>
          </SimpleGrid>
        </VStack>
      </Container>
    </DashboardLayout>
  );
}