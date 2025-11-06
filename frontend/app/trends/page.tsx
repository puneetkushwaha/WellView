'use client';

import {
  Box,
  Container,
  Heading,
  Text,
  VStack,
  HStack,
  Card,
  CardBody,
  SimpleGrid,
  Badge,
  Spinner,
  Center,
  Button,
  useToast,
} from '@chakra-ui/react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useEffect, useState } from 'react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import { getMoodHistory, getPredictions } from '@/lib/api';

interface MoodData {
  mood_label: string;
  mood_score: number;
  emoji: string;
  timestamp: string;
}

export default function TrendsPage() {
  const [moodHistory, setMoodHistory] = useState<MoodData[]>([]);
  const [predictions, setPredictions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [moodData, predData] = await Promise.all([
        getMoodHistory('demo-user'),
        getPredictions('demo-user').catch(() => null),
      ]);

      setMoodHistory(moodData.moods || []);
      setPredictions(predData);
    } catch (error: any) {
      console.error('Load error:', error);
      toast({
        title: 'Failed to load trends',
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
            <Text color="gray.600">Loading your trends...</Text>
          </VStack>
        </Center>
      </DashboardLayout>
    );
  }

  // Prepare chart data
  const moodScoreData = moodHistory.map((m, idx) => ({
    name: `Scan ${idx + 1}`,
    score: m.mood_score,
    mood: m.mood_label,
    time: new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  }));

  // Mood distribution
  const moodCounts: { [key: string]: number } = {};
  moodHistory.forEach(m => {
    moodCounts[m.mood_label] = (moodCounts[m.mood_label] || 0) + 1;
  });

  const moodDistribution = Object.entries(moodCounts).map(([mood, count]) => ({
    name: mood,
    value: count,
  }));

  // Colors for pie chart
  const COLORS = ['#38A169', '#3182CE', '#D69E2E', '#E53E3E', '#805AD5', '#DD6B20'];

  const getMoodColor = (mood: string) => {
    const lower = mood.toLowerCase();
    if (lower.includes('happy') || lower.includes('excited')) return '#38A169';
    if (lower.includes('calm')) return '#3182CE';
    if (lower.includes('neutral')) return '#718096';
    if (lower.includes('anxious')) return '#D69E2E';
    if (lower.includes('sad') || lower.includes('stressed')) return '#E53E3E';
    return '#805AD5';
  };

  // Calculate average by mood type
  const avgByMood: { [key: string]: { total: number; count: number } } = {};
  moodHistory.forEach(m => {
    if (!avgByMood[m.mood_label]) {
      avgByMood[m.mood_label] = { total: 0, count: 0 };
    }
    avgByMood[m.mood_label].total += m.mood_score;
    avgByMood[m.mood_label].count += 1;
  });

  const avgScoreByMood = Object.entries(avgByMood).map(([mood, data]) => ({
    mood,
    avgScore: Math.round(data.total / data.count),
  }));

  return (
    <DashboardLayout>
      <Container maxW="container.xl" py={8}>
        <VStack spacing={8} align="stretch">
          {/* Header */}
          <HStack justify="space-between">
            <Box>
              <Heading size="lg" mb={2}>Health Trends 📊</Heading>
              <Text color="gray.600">
                {moodHistory.length > 0
                  ? `Showing ${moodHistory.length} mood scans`
                  : 'No data yet. Start scanning your mood!'}
              </Text>
            </Box>
            <Button colorScheme="blue" onClick={loadData}>
              Refresh
            </Button>
          </HStack>

          {moodHistory.length === 0 ? (
            <Card>
              <CardBody>
                <Center py={12}>
                  <VStack spacing={4}>
                    <Text fontSize="6xl">📊</Text>
                    <Heading size="md" color="gray.600">No data available yet</Heading>
                    <Text color="gray.500">
                      Scan your mood a few times to see trends and insights
                    </Text>
                    <Button colorScheme="blue" onClick={() => window.location.href = '/mood-scan'}>
                      Scan Mood Now
                    </Button>
                  </VStack>
                </Center>
              </CardBody>
            </Card>
          ) : (
            <>
              {/* Summary Cards */}
              <SimpleGrid columns={{ base: 1, md: 3 }} spacing={6}>
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={2}>
                      <Text fontSize="sm" color="gray.600">Total Scans</Text>
                      <Text fontSize="3xl" fontWeight="bold">{moodHistory.length}</Text>
                      <Text fontSize="sm" color="gray.500">Recorded</Text>
                    </VStack>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={2}>
                      <Text fontSize="sm" color="gray.600">Average Score</Text>
                      <Text fontSize="3xl" fontWeight="bold">
                        {Math.round(
                          moodHistory.reduce((sum, m) => sum + m.mood_score, 0) / moodHistory.length
                        )}
                      </Text>
                      <Text fontSize="sm" color="gray.500">Out of 100</Text>
                    </VStack>
                  </CardBody>
                </Card>

                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={2}>
                      <Text fontSize="sm" color="gray.600">Most Common Mood</Text>
                      <HStack>
                        <Text fontSize="3xl">{moodHistory[moodHistory.length - 1]?.emoji}</Text>
                        <Text fontSize="2xl" fontWeight="bold" textTransform="capitalize">
                          {moodDistribution[0]?.name}
                        </Text>
                      </HStack>
                      <Text fontSize="sm" color="gray.500">
                        {moodDistribution[0]?.value} times
                      </Text>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>

              {/* Mood Score Over Time */}
              <Card>
                <CardBody>
                  <VStack align="stretch" spacing={4}>
                    <Heading size="md">Mood Score Timeline</Heading>
                    <Box h="300px">
                      <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={moodScoreData}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="name" />
                          <YAxis domain={[0, 100]} />
                          <Tooltip
                            content={({ active, payload }) => {
                              if (active && payload && payload.length) {
                                return (
                                  <Box bg="white" p={3} borderRadius="md" shadow="lg" border="1px" borderColor="gray.200">
                                    <Text fontWeight="bold">{payload[0].payload.mood}</Text>
                                    <Text>Score: {payload[0].value}</Text>
                                    <Text fontSize="sm" color="gray.600">{payload[0].payload.time}</Text>
                                  </Box>
                                );
                              }
                              return null;
                            }}
                          />
                          <Legend />
                          <Line
                            type="monotone"
                            dataKey="score"
                            stroke="#3182CE"
                            strokeWidth={3}
                            dot={{ fill: '#3182CE', r: 6 }}
                            name="Mood Score"
                          />
                        </LineChart>
                      </ResponsiveContainer>
                    </Box>
                  </VStack>
                </CardBody>
              </Card>

              {/* Two Column Layout */}
              <SimpleGrid columns={{ base: 1, lg: 2 }} spacing={6}>
                {/* Mood Distribution Pie Chart */}
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="md">Mood Distribution</Heading>
                      <Box h="300px">
                        <ResponsiveContainer width="100%" height="100%">
                          <PieChart>
                            <Pie
                              data={moodDistribution}
                              cx="50%"
                              cy="50%"
                              labelLine={false}
                              label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                              outerRadius={80}
                              fill="#8884d8"
                              dataKey="value"
                            >
                              {moodDistribution.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Pie>
                            <Tooltip />
                          </PieChart>
                        </ResponsiveContainer>
                      </Box>
                    </VStack>
                  </CardBody>
                </Card>

                {/* Average Score by Mood */}
                <Card>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <Heading size="md">Average Score by Mood</Heading>
                      <Box h="300px">
                        <ResponsiveContainer width="100%" height="100%">
                          <BarChart data={avgScoreByMood}>
                            <CartesianGrid strokeDasharray="3 3" />
                            <XAxis dataKey="mood" />
                            <YAxis domain={[0, 100]} />
                            <Tooltip />
                            <Legend />
                            <Bar dataKey="avgScore" fill="#805AD5" name="Avg Score" />
                          </BarChart>
                        </ResponsiveContainer>
                      </Box>
                    </VStack>
                  </CardBody>
                </Card>
              </SimpleGrid>

              {/* Recent Mood History */}
              <Card>
                <CardBody>
                  <VStack align="stretch" spacing={4}>
                    <Heading size="md">Recent Mood History</Heading>
                    <VStack align="stretch" spacing={2}>
                      {moodHistory.slice(-10).reverse().map((mood, idx) => (
                        <HStack key={idx} justify="space-between" p={3} bg="gray.50" borderRadius="md">
                          <HStack>
                            <Text fontSize="2xl">{mood.emoji}</Text>
                            <Box>
                              <Text fontWeight="bold" textTransform="capitalize">
                                {mood.mood_label}
                              </Text>
                              <Text fontSize="sm" color="gray.600">
                                {new Date(mood.timestamp).toLocaleString()}
                              </Text>
                            </Box>
                          </HStack>
                          <Badge colorScheme={mood.mood_score > 60 ? 'green' : mood.mood_score > 40 ? 'yellow' : 'red'} fontSize="md" px={3} py={1}>
                            {mood.mood_score}
                          </Badge>
                        </HStack>
                      ))}
                    </VStack>
                  </VStack>
                </CardBody>
              </Card>

              {/* AI Predictions */}
              {predictions && (
                <Card bg="blue.50" borderColor="blue.200" borderWidth={2}>
                  <CardBody>
                    <VStack align="stretch" spacing={4}>
                      <HStack>
                        <Text fontSize="2xl">🤖</Text>
                        <Heading size="md">AI Health Insights</Heading>
                      </HStack>
                      <Text>{predictions.explanation}</Text>
                      <Box>
                        <Text fontWeight="bold" mb={2}>Recommendations:</Text>
                        <VStack align="stretch" spacing={2}>
                          {predictions.recommendations?.map((rec: string, idx: number) => (
                            <HStack key={idx}>
                              <Text>{rec}</Text>
                            </HStack>
                          ))}
                        </VStack>
                      </Box>
                    </VStack>
                  </CardBody>
                </Card>
              )}
            </>
          )}
        </VStack>
      </Container>
    </DashboardLayout>
  );
}
